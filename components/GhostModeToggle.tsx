import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';

interface GhostModeToggleProps {
  isGhost: boolean;
  onToggle: () => void;
}

export default function GhostModeToggle({ isGhost, onToggle }: GhostModeToggleProps) {
  return (
    <TouchableOpacity
      style={[styles.button, isGhost ? styles.ghostOn : styles.ghostOff]}
      onPress={onToggle}
      activeOpacity={0.8}
    >
      <Text style={styles.icon}>👻</Text>
      {isGhost && <Text style={styles.label}>ゴースト中</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  ghostOff: {
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  ghostOn: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1.5,
    borderColor: '#FF3B30',
  },
  icon: {
    fontSize: 18,
  },
  label: {
    marginLeft: 4,
    fontSize: 11,
    fontWeight: '700',
    color: '#FF3B30',
  },
});
