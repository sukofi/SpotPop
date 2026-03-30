import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { saveProfile, getMyBubbles, Bubble } from '../../lib/db';

const AVATAR_OPTIONS = ['😊', '🌸', '🎮', '🏃', '🎨'];

function formatExpiry(expiresAt: string): string {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return '終了済み';
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `残り ${minutes}分`;
  return `残り ${Math.floor(minutes / 60)}時間`;
}

function formatTimestamp(createdAt: string): string {
  const d = new Date(createdAt);
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { userId, profile, refreshProfile } = useAuth();

  const [selectedAvatar, setSelectedAvatar] = useState(profile?.avatar ?? '😊');
  const [name, setName] = useState(profile?.name ?? 'あなた');
  const [saving, setSaving] = useState(false);
  const [pastBubbles, setPastBubbles] = useState<Bubble[]>([]);

  // profile が読み込まれたら同期
  useEffect(() => {
    if (profile) {
      setSelectedAvatar(profile.avatar);
      setName(profile.name);
    }
  }, [profile]);

  // 過去のバブルを取得
  useEffect(() => {
    if (!userId) return;
    getMyBubbles(userId).then(setPastBubbles);
  }, [userId]);

  const handleSave = async () => {
    if (!userId) return;
    setSaving(true);
    const ok = await saveProfile(userId, name.trim() || 'あなた', selectedAvatar);
    setSaving(false);
    if (ok) {
      await refreshProfile();
      Alert.alert('保存しました ✅');
    } else {
      Alert.alert('保存に失敗しました');
    }
  };

  const activeBubble = pastBubbles.find((b) => new Date(b.expires_at) > new Date());

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 30 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.screenTitle}>プロフィール</Text>

      {/* アバターセクション */}
      <View style={styles.avatarSection}>
        <View style={styles.bigAvatar}>
          <Text style={styles.bigAvatarEmoji}>{selectedAvatar}</Text>
        </View>
        <Text style={styles.sectionLabel}>アバターを選ぶ</Text>
        <View style={styles.avatarPicker}>
          {AVATAR_OPTIONS.map((emoji) => (
            <TouchableOpacity
              key={emoji}
              style={[styles.avatarOption, selectedAvatar === emoji && styles.avatarOptionSelected]}
              onPress={() => setSelectedAvatar(emoji)}
            >
              <Text style={styles.avatarOptionEmoji}>{emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* ニックネーム */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>ニックネーム</Text>
        <TextInput
          style={styles.nameInput}
          value={name}
          onChangeText={setName}
          placeholder="名前を入力"
          placeholderTextColor="#AAA"
          maxLength={20}
        />
      </View>

      {/* 保存ボタン */}
      <TouchableOpacity
        style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
        onPress={handleSave}
        disabled={saving}
        activeOpacity={0.85}
      >
        <Text style={styles.saveBtnText}>{saving ? '保存中...' : 'プロフィールを保存'}</Text>
      </TouchableOpacity>

      {/* 現在のバブルプレビュー */}
      {activeBubble && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>現在のバブル</Text>
          <View style={styles.bubblePreview}>
            <Text style={styles.bubblePreviewEmoji}>{selectedAvatar}</Text>
            <View style={styles.bubblePreviewBubble}>
              <Text style={styles.bubblePreviewText}>{activeBubble.comment}</Text>
            </View>
          </View>
        </View>
      )}

      {/* 過去のバブル */}
      {pastBubbles.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>過去のバブル</Text>
          {pastBubbles.map((bubble) => (
            <View key={bubble.id} style={styles.pastBubbleCard}>
              <View style={styles.pastBubbleLeft}>
                <Text style={styles.pastBubbleComment}>{bubble.comment}</Text>
                <Text style={styles.pastBubbleTimestamp}>{formatTimestamp(bubble.created_at)}</Text>
              </View>
              <View style={[
                styles.countdownBadge,
                new Date(bubble.expires_at) > new Date() ? styles.countdownActive : styles.countdownDone,
              ]}>
                <Text style={[
                  styles.countdownText,
                  new Date(bubble.expires_at) > new Date() ? styles.countdownTextActive : styles.countdownTextDone,
                ]}>
                  {formatExpiry(bubble.expires_at)}
                </Text>
              </View>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  content: { paddingHorizontal: 20 },
  screenTitle: { fontSize: 26, fontWeight: '900', color: '#1A1A1A', marginBottom: 24 },
  avatarSection: { alignItems: 'center', marginBottom: 20 },
  bigAvatar: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: '#FF6B35',
    shadowColor: '#FF6B35', shadowOpacity: 0.25, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 6, marginBottom: 12,
  },
  bigAvatarEmoji: { fontSize: 50 },
  sectionLabel: { fontSize: 13, color: '#888', marginBottom: 10 },
  avatarPicker: { flexDirection: 'row', gap: 10 },
  avatarOption: {
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#DDD',
  },
  avatarOptionSelected: { borderColor: '#FF6B35', backgroundColor: '#FFF1EC' },
  avatarOptionEmoji: { fontSize: 26 },
  card: {
    backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  cardLabel: {
    fontSize: 12, fontWeight: '600', color: '#888', marginBottom: 10,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  nameInput: {
    fontSize: 16, fontWeight: '700', color: '#1A1A1A',
    borderBottomWidth: 1.5, borderBottomColor: '#FF6B35', paddingBottom: 6,
  },
  saveBtn: {
    backgroundColor: '#FF6B35', borderRadius: 14, paddingVertical: 14,
    alignItems: 'center', marginBottom: 20,
    shadowColor: '#FF6B35', shadowOpacity: 0.4, shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  saveBtnDisabled: { backgroundColor: '#CCC', shadowOpacity: 0, elevation: 0 },
  saveBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  bubblePreview: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bubblePreviewEmoji: { fontSize: 30 },
  bubblePreviewBubble: {
    backgroundColor: '#F8F9FA', borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1, borderColor: '#EEE',
  },
  bubblePreviewText: { fontSize: 14, color: '#333', fontWeight: '500' },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#1A1A1A', marginBottom: 12 },
  pastBubbleCard: {
    backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 }, elevation: 1,
  },
  pastBubbleLeft: { flex: 1 },
  pastBubbleComment: { fontSize: 14, fontWeight: '600', color: '#333' },
  pastBubbleTimestamp: { fontSize: 11, color: '#AAA', marginTop: 3 },
  countdownBadge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  countdownActive: { backgroundColor: '#FFF1EC' },
  countdownDone: { backgroundColor: '#F0F0F0' },
  countdownText: { fontSize: 11, fontWeight: '700' },
  countdownTextActive: { color: '#FF6B35' },
  countdownTextDone: { color: '#AAA' },
});
