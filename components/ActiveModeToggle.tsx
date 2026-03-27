import React, { useEffect, useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  View,
} from 'react-native';

interface ActiveModeToggleProps {
  isActive: boolean;
  onToggle: () => void;
}

export default function ActiveModeToggle({ isActive, onToggle }: ActiveModeToggleProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowOpacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (isActive) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(pulseAnim, { toValue: 1.08, duration: 600, useNativeDriver: true }),
            Animated.timing(glowOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
            Animated.timing(glowOpacity, { toValue: 0.5, duration: 600, useNativeDriver: true }),
          ]),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      pulseAnim.setValue(1);
      glowOpacity.setValue(0);
    }
  }, [isActive]);

  return (
    <View style={styles.wrapper}>
      {isActive && (
        <Animated.View
          style={[
            styles.glow,
            { opacity: glowOpacity, transform: [{ scale: pulseAnim }] },
          ]}
        />
      )}
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <TouchableOpacity
          style={[styles.button, isActive ? styles.buttonActive : styles.buttonInactive]}
          onPress={onToggle}
          activeOpacity={0.8}
        >
          <Text style={styles.emoji}>{isActive ? '⚡' : '💤'}</Text>
          <Text style={[styles.label, isActive ? styles.labelActive : styles.labelInactive]}>
            {isActive ? '会える！ON' : '会える？'}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 107, 53, 0.3)',
  },
  button: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  buttonActive: {
    backgroundColor: '#FF6B35',
  },
  buttonInactive: {
    backgroundColor: '#AAAAAA',
  },
  emoji: {
    fontSize: 22,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  labelActive: {
    color: '#FFFFFF',
  },
  labelInactive: {
    color: '#EEEEEE',
  },
});
