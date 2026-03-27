import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AVATAR_OPTIONS = ['😊', '🌸', '🎮', '🏃', '🎨'];

interface PastBubble {
  id: string;
  comment: string;
  timestamp: string;
  countdown: string;
}

const PAST_BUBBLES: PastBubble[] = [
  { id: '1', comment: 'お茶できる人？', timestamp: '今日 14:30', countdown: '残り 45分' },
  { id: '2', comment: 'ランチ一緒にどう？', timestamp: '今日 12:10', countdown: '終了済み' },
  { id: '3', comment: 'イベント待機中！', timestamp: '昨日 18:00', countdown: '終了済み' },
  { id: '4', comment: 'カフェでまったり', timestamp: '昨日 15:20', countdown: '終了済み' },
  { id: '5', comment: 'ゲーム仲間募集', timestamp: '3日前', countdown: '終了済み' },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [selectedAvatar, setSelectedAvatar] = useState('😊');
  const [name, setName] = useState('あなた');
  const [activeBubble] = useState('お茶できる人？');

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 30 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <Text style={styles.screenTitle}>プロフィール</Text>

      {/* Avatar section */}
      <View style={styles.avatarSection}>
        <View style={styles.bigAvatar}>
          <Text style={styles.bigAvatarEmoji}>{selectedAvatar}</Text>
        </View>
        <Text style={styles.sectionLabel}>アバターを選ぶ</Text>
        <View style={styles.avatarPicker}>
          {AVATAR_OPTIONS.map((emoji) => (
            <TouchableOpacity
              key={emoji}
              style={[
                styles.avatarOption,
                selectedAvatar === emoji && styles.avatarOptionSelected,
              ]}
              onPress={() => setSelectedAvatar(emoji)}
            >
              <Text style={styles.avatarOptionEmoji}>{emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Name input */}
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

      {/* Active bubble preview */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>現在のバブル</Text>
        <View style={styles.bubblePreview}>
          <Text style={styles.bubblePreviewEmoji}>{selectedAvatar}</Text>
          <View style={styles.bubblePreviewBubble}>
            <Text style={styles.bubblePreviewText}>{activeBubble}</Text>
          </View>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: '#FFF1EC' }]}>
          <Text style={styles.statValue}>3</Text>
          <Text style={styles.statLabel}>今日の出会い数</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#FFFBE6' }]}>
          <Text style={styles.statValue}>12</Text>
          <Text style={styles.statLabel}>送ったスタンプ</Text>
        </View>
      </View>

      {/* Past bubbles */}
      <Text style={styles.sectionTitle}>過去のバブル</Text>
      {PAST_BUBBLES.map((bubble) => (
        <View key={bubble.id} style={styles.pastBubbleCard}>
          <View style={styles.pastBubbleLeft}>
            <Text style={styles.pastBubbleComment}>{bubble.comment}</Text>
            <Text style={styles.pastBubbleTimestamp}>{bubble.timestamp}</Text>
          </View>
          <View style={[
            styles.countdownBadge,
            bubble.countdown === '終了済み' ? styles.countdownDone : styles.countdownActive,
          ]}>
            <Text style={[
              styles.countdownText,
              bubble.countdown === '終了済み' ? styles.countdownTextDone : styles.countdownTextActive,
            ]}>
              {bubble.countdown}
            </Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    paddingHorizontal: 20,
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#1A1A1A',
    marginBottom: 24,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  bigAvatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FF6B35',
    shadowColor: '#FF6B35',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    marginBottom: 12,
  },
  bigAvatarEmoji: {
    fontSize: 50,
  },
  sectionLabel: {
    fontSize: 13,
    color: '#888',
    marginBottom: 10,
  },
  avatarPicker: {
    flexDirection: 'row',
    gap: 10,
  },
  avatarOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#DDD',
  },
  avatarOptionSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF1EC',
  },
  avatarOptionEmoji: {
    fontSize: 26,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  nameInput: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    borderBottomWidth: 1.5,
    borderBottomColor: '#FF6B35',
    paddingBottom: 6,
  },
  bubblePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bubblePreviewEmoji: {
    fontSize: 30,
  },
  bubblePreviewBubble: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  bubblePreviewText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FF6B35',
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  pastBubbleCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  pastBubbleLeft: {
    flex: 1,
  },
  pastBubbleComment: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  pastBubbleTimestamp: {
    fontSize: 11,
    color: '#AAA',
    marginTop: 3,
  },
  countdownBadge: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countdownActive: {
    backgroundColor: '#FFF1EC',
  },
  countdownDone: {
    backgroundColor: '#F0F0F0',
  },
  countdownText: {
    fontSize: 11,
    fontWeight: '700',
  },
  countdownTextActive: {
    color: '#FF6B35',
  },
  countdownTextDone: {
    color: '#AAA',
  },
});
