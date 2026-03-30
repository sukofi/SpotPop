import { supabase } from './supabase';

// ========================================
// 型定義
// ========================================

export interface Profile {
  id: string;
  name: string;
  avatar: string;
}

export interface Bubble {
  id: string;
  user_id: string;
  comment: string;
  lat: number;
  lng: number;
  expires_at: string;
  created_at: string;
  profiles: { name: string; avatar: string } | null;
}

// duration 文字列 → 分数
const durationToMinutes: Record<string, number> = {
  '30分': 30,
  '1時間': 60,
  '2時間': 120,
};

// 近隣バブルの検索範囲 (約1km)
const NEARBY_DELTA = 0.009;

// ========================================
// 認証
// ========================================

export async function signInAnonymously(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  if (session) return session.user.id;

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) {
    console.error('匿名ログイン失敗:', error.message);
    return null;
  }
  return data.user?.id ?? null;
}

// ========================================
// プロフィール
// ========================================

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, avatar')
    .eq('id', userId)
    .single();

  if (error) return null;
  return data as Profile;
}

export async function saveProfile(userId: string, name: string, avatar: string): Promise<boolean> {
  const { error } = await supabase
    .from('profiles')
    .upsert({ id: userId, name, avatar });

  if (error) {
    console.error('プロフィール保存失敗:', error.message);
    return false;
  }
  return true;
}

// ========================================
// バブル
// ========================================

export async function postBubble(
  userId: string,
  comment: string,
  lat: number,
  lng: number,
  duration: string
): Promise<Bubble | null> {
  const minutes = durationToMinutes[duration] ?? 60;
  const expiresAt = new Date(Date.now() + minutes * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from('bubbles')
    .insert({ user_id: userId, comment, lat, lng, expires_at: expiresAt })
    .select('*, profiles(name, avatar)')
    .single();

  if (error) {
    console.error('バブル投稿失敗:', error.message);
    return null;
  }
  return data as Bubble;
}

export async function fetchNearbyBubbles(lat: number, lng: number): Promise<Bubble[]> {
  const { data, error } = await supabase
    .from('bubbles')
    .select('*, profiles(name, avatar)')
    .gte('lat', lat - NEARBY_DELTA)
    .lte('lat', lat + NEARBY_DELTA)
    .gte('lng', lng - NEARBY_DELTA)
    .lte('lng', lng + NEARBY_DELTA)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false });

  if (error) {
    console.error('バブル取得失敗:', error.message);
    return [];
  }
  return (data ?? []) as Bubble[];
}

export async function deleteMyBubble(bubbleId: string): Promise<boolean> {
  const { error } = await supabase
    .from('bubbles')
    .delete()
    .eq('id', bubbleId);

  if (error) {
    console.error('バブル削除失敗:', error.message);
    return false;
  }
  return true;
}

export async function getMyBubbles(userId: string): Promise<Bubble[]> {
  const { data, error } = await supabase
    .from('bubbles')
    .select('*, profiles(name, avatar)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) return [];
  return (data ?? []) as Bubble[];
}

// ========================================
// リアクション
// ========================================

export async function sendReaction(
  fromUserId: string,
  toBubbleId: string,
  emoji: string
): Promise<boolean> {
  const { error } = await supabase
    .from('reactions')
    .insert({ from_user_id: fromUserId, to_bubble_id: toBubbleId, emoji });

  if (error) {
    console.error('リアクション送信失敗:', error.message);
    return false;
  }
  return true;
}
