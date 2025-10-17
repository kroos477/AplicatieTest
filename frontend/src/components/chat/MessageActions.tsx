import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { theme } from '@/src/theme';

interface Props {
  message: string;
  messageId: string;
  isAiMessage: boolean;
  onRegenerate?: () => void;
  onReaction?: (reaction: string) => void;
}

const reactions = ['👍', '❤️', '💡', '🎯'];

export default function MessageActions({ 
  message,
  messageId,
  isAiMessage,
  onRegenerate,
  onReaction
}: Props) {
  const [showReactions, setShowReactions] = useState(false);
  const [scaleAnim] = useState(new Animated.Value(0));

  const toggleReactions = () => {
    if (!showReactions) {
      setShowReactions(true);
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.spring(scaleAnim, {
        toValue: 0,
        useNativeDriver: true,
      }).start(() => setShowReactions(false));
    }
  };

  const handleReaction = (reaction: string) => {
    onReaction?.(reaction);
    toggleReactions();
  };

  if (!isAiMessage && !onRegenerate) return null;

  return (
    <View style={styles.container}>
      {showReactions && (
        <Animated.View 
          style={[
            styles.reactionsContainer,
            {
              transform: [{ scale: scaleAnim }],
              opacity: scaleAnim
            }
          ]}
        >
          {reactions.map((reaction, index) => (
            <TouchableOpacity
              key={index}
              style={styles.reactionButton}
              onPress={() => handleReaction(reaction)}
            >
              <Text style={styles.reactionText}>{reaction}</Text>
            </TouchableOpacity>
          ))}
        </Animated.View>
      )}

      <View style={styles.actionsRow}>
        {isAiMessage && (
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={toggleReactions}
          >
            <MaterialIcons 
              name="add-reaction" 
              size={20} 
              color={theme.colors.text.secondary} 
            />
          </TouchableOpacity>
        )}

        {onRegenerate && (
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={onRegenerate}
          >
            <MaterialIcons 
              name="refresh" 
              size={20} 
              color={theme.colors.text.secondary} 
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'flex-end',
    marginTop: theme.spacing.xs,
  },
  reactionsContainer: {
    position: 'absolute',
    bottom: 36,
    flexDirection: 'row',
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    ...theme.shadows.md,
  },
  reactionButton: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  reactionText: {
    fontSize: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.sm,
  },
});
