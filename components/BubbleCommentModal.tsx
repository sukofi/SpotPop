import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
} from 'react-native';

interface BubbleCommentModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (comment: string, duration: string) => void;
}

const DURATIONS = ['30分', '1時間', '2時間'];
const MAX_CHARS = 50;

export default function BubbleCommentModal({ visible, onClose, onSubmit }: BubbleCommentModalProps) {
  const [comment, setComment] = useState('');
  const [selectedDuration, setSelectedDuration] = useState('1時間');

  const handleSubmit = () => {
    if (comment.trim().length === 0) return;
    onSubmit(comment.trim(), selectedDuration);
    setComment('');
    setSelectedDuration('1時間');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.kavContainer}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>バブルを投稿する</Text>
          <Text style={styles.subtitle}>今の気分は？</Text>

          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="例: お茶できる人？"
              placeholderTextColor="#AAA"
              value={comment}
              onChangeText={(t) => setComment(t.slice(0, MAX_CHARS))}
              maxLength={MAX_CHARS}
              multiline={false}
              returnKeyType="done"
            />
            <Text style={[styles.charCount, comment.length >= MAX_CHARS && styles.charCountLimit]}>
              {comment.length}/{MAX_CHARS}
            </Text>
          </View>

          <Text style={styles.durationLabel}>表示時間</Text>
          <View style={styles.durationRow}>
            {DURATIONS.map((d) => (
              <TouchableOpacity
                key={d}
                style={[
                  styles.durationBtn,
                  selectedDuration === d && styles.durationBtnSelected,
                ]}
                onPress={() => setSelectedDuration(d)}
              >
                <Text
                  style={[
                    styles.durationText,
                    selectedDuration === d && styles.durationTextSelected,
                  ]}
                >
                  {d}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, comment.trim().length === 0 && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            activeOpacity={0.85}
          >
            <Text style={styles.submitText}>ポップする！🎉</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  kavContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 40,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#DDD',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 16,
  },
  inputWrapper: {
    borderWidth: 1.5,
    borderColor: '#FF6B35',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 20,
    backgroundColor: '#FFF9F7',
  },
  input: {
    fontSize: 15,
    color: '#333',
  },
  charCount: {
    textAlign: 'right',
    fontSize: 11,
    color: '#AAA',
    marginTop: 4,
  },
  charCountLimit: {
    color: '#FF3B30',
  },
  durationLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
    marginBottom: 10,
  },
  durationRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  durationBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#DDD',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  durationBtnSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF1EC',
  },
  durationText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
  },
  durationTextSelected: {
    color: '#FF6B35',
  },
  submitBtn: {
    backgroundColor: '#FF6B35',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#FF6B35',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  submitBtnDisabled: {
    backgroundColor: '#CCCCCC',
    shadowOpacity: 0,
    elevation: 0,
  },
  submitText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
