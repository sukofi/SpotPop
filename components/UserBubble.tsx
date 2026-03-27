import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Marker, Callout } from 'react-native-maps';
import { MockUser } from '../data/mockUsers';

interface UserBubbleProps {
  user: MockUser;
}

const REACTIONS = ['❤️', '👋', '💬'];

export default function UserBubble({ user }: UserBubbleProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const [showReactions, setShowReactions] = useState(false);
  const [sentReaction, setSentReaction] = useState<string | null>(null);

  useEffect(() => {
    if (user.isActive) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.25,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [user.isActive]);

  const handleReaction = (reaction: string) => {
    setSentReaction(reaction);
    setShowReactions(false);
    setTimeout(() => setSentReaction(null), 2000);
  };

  return (
    <Marker
      coordinate={{ latitude: user.lat, longitude: user.lng }}
      tracksViewChanges={false}
    >
      <View style={styles.container}>
        {/* Speech bubble */}
        <View style={styles.speechBubble}>
          <Text style={styles.commentText}>{user.comment}</Text>
          <View style={styles.bubbleTail} />
        </View>

        {/* Avatar with optional glow */}
        {user.isActive && (
          <Animated.View
            style={[
              styles.glowRing,
              { transform: [{ scale: pulseAnim }] },
            ]}
          />
        )}
        <TouchableOpacity
          style={[
            styles.avatar,
            user.isActive && styles.avatarActive,
          ]}
          onPress={() => setShowReactions((v) => !v)}
          activeOpacity={0.8}
        >
          <Text style={styles.avatarEmoji}>{user.avatar}</Text>
        </TouchableOpacity>

        {/* Reaction pop-up */}
        {showReactions && (
          <View style={styles.reactionBar}>
            {REACTIONS.map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => handleReaction(r)}
                style={styles.reactionBtn}
              >
                <Text style={styles.reactionEmoji}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {sentReaction && (
          <View style={styles.sentReaction}>
            <Text style={styles.sentReactionText}>{sentReaction}</Text>
          </View>
        )}

        <Text style={styles.nameText}>{user.name}</Text>
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  speechBubble: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    maxWidth: 130,
    marginBottom: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
    position: 'relative',
  },
  commentText: {
    fontSize: 11,
    color: '#333',
    fontWeight: '500',
    textAlign: 'center',
  },
  bubbleTail: {
    position: 'absolute',
    bottom: -6,
    left: '50%',
    marginLeft: -6,
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FFFFFF',
  },
  glowRing: {
    position: 'absolute',
    bottom: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 217, 61, 0.35)',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#DDD',
  },
  avatarActive: {
    borderColor: '#FFD93D',
    borderWidth: 2.5,
  },
  avatarEmoji: {
    fontSize: 22,
  },
  nameText: {
    fontSize: 10,
    color: '#555',
    marginTop: 2,
    fontWeight: '600',
  },
  reactionBar: {
    position: 'absolute',
    bottom: 50,
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 6,
  },
  reactionBtn: {
    padding: 4,
  },
  reactionEmoji: {
    fontSize: 20,
  },
  sentReaction: {
    position: 'absolute',
    top: -20,
  },
  sentReactionText: {
    fontSize: 24,
  },
});
