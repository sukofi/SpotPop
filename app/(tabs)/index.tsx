import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import MapView, { Circle, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import UserBubble from '../../components/UserBubble';
import ActiveModeToggle from '../../components/ActiveModeToggle';
import GhostModeToggle from '../../components/GhostModeToggle';
import BubbleCommentModal from '../../components/BubbleCommentModal';

import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { Bubble, fetchNearbyBubbles, postBubble, deleteMyBubble } from '../../lib/db';

const TOKYO = { latitude: 35.6762, longitude: 139.6503 };

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const { userId, profile } = useAuth();

  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [isGhost, setIsGhost] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const [nearbyBubbles, setNearbyBubbles] = useState<Bubble[]>([]);
  const [myBubble, setMyBubble] = useState<Bubble | null>(null);

  const center = location || TOKYO;

  // 位置情報の取得
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      } else {
        setLocation(TOKYO);
      }
    })();
  }, []);

  // 初回バブル取得
  useEffect(() => {
    if (!location) return;
    loadBubbles();
  }, [location]);

  // Realtime 購読
  useEffect(() => {
    if (!location) return;

    const channel = supabase
      .channel('bubbles_realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'bubbles' },
        () => loadBubbles()
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'bubbles' },
        (payload) => {
          setNearbyBubbles((prev) => prev.filter((b) => b.id !== payload.old.id));
          if (myBubble?.id === payload.old.id) setMyBubble(null);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [location, myBubble]);

  const loadBubbles = async () => {
    if (!location) return;
    const bubbles = await fetchNearbyBubbles(location.latitude, location.longitude);
    // 自分以外のバブルをマップに表示
    const others = bubbles.filter((b) => b.user_id !== userId);
    setNearbyBubbles(others);
    // 自分のバブルを更新
    const mine = bubbles.find((b) => b.user_id === userId) ?? null;
    setMyBubble(mine);
  };

  const handleSubmitBubble = async (comment: string, duration: string) => {
    if (!userId || !location) return;

    // 既存バブルを削除してから新規投稿
    if (myBubble) {
      await deleteMyBubble(myBubble.id);
    }

    const bubble = await postBubble(userId, comment, location.latitude, location.longitude, duration);
    if (bubble) {
      setMyBubble(bubble);
    }
  };

  const handleDeleteMyBubble = async () => {
    if (!myBubble) return;
    await deleteMyBubble(myBubble.id);
    setMyBubble(null);
  };

  return (
    <View style={styles.container}>
      <MapView
        style={StyleSheet.absoluteFillObject}
        provider={PROVIDER_DEFAULT}
        initialRegion={{ ...TOKYO, latitudeDelta: 0.04, longitudeDelta: 0.04 }}
        showsUserLocation={!isGhost}
        showsMyLocationButton={false}
      >
        {nearbyBubbles.map((bubble) => (
          <UserBubble key={bubble.id} bubble={bubble} />
        ))}

        {isGhost && location && (
          <>
            <Circle
              center={location}
              radius={400}
              fillColor="rgba(100, 100, 255, 0.08)"
              strokeColor="rgba(100, 100, 255, 0.25)"
              strokeWidth={1.5}
            />
            <Circle
              center={location}
              radius={150}
              fillColor="rgba(100, 100, 255, 0.15)"
              strokeColor="rgba(100, 100, 255, 0.4)"
              strokeWidth={1}
            />
          </>
        )}
      </MapView>

      {/* トップバー */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <LinearGradient
          colors={['#FF6B35', '#FF9A5C']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.titleGradient}
        >
          <Text style={styles.titleText}>SpotPop</Text>
          {myBubble && (
            <TouchableOpacity onPress={handleDeleteMyBubble} activeOpacity={0.7}>
              <Text style={styles.myBubblePreview} numberOfLines={1}>
                💬 {myBubble.comment}　✕
              </Text>
            </TouchableOpacity>
          )}
        </LinearGradient>
        <View style={styles.ghostToggleWrapper}>
          <GhostModeToggle isGhost={isGhost} onToggle={() => setIsGhost((v) => !v)} />
        </View>
      </View>

      {/* ボトムコントロール */}
      <View style={[styles.bottomControls, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.activeModeWrapper}>
          <ActiveModeToggle isActive={isActive} onToggle={() => setIsActive((v) => !v)} />
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
        >
          <Text style={styles.addButtonText}>＋</Text>
        </TouchableOpacity>
      </View>

      <BubbleCommentModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSubmitBubble}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 10,
    zIndex: 10,
  },
  titleGradient: {
    flex: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 10,
    shadowColor: '#FF6B35',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  titleText: { color: '#FFF', fontSize: 20, fontWeight: '900', letterSpacing: 0.5 },
  myBubblePreview: { color: 'rgba(255,255,255,0.85)', fontSize: 11, marginTop: 2 },
  ghostToggleWrapper: {
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    gap: 16,
    zIndex: 10,
  },
  activeModeWrapper: {},
  addButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FF6B35',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF6B35',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '300',
    lineHeight: 32,
    marginTop: Platform.OS === 'android' ? -2 : 0,
  },
});
