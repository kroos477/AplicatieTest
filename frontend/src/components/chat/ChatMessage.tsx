import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform, Image, TouchableOpacity } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { Audio } from 'expo-av';
import { MaterialIcons } from '@expo/vector-icons';
import { theme } from '@/src/theme';
import MessageActions from './MessageActions';

interface Props {
  message: {
    id: string;
    text: string;
    isUser: boolean;
    timestamp: Date;
    inputType?: 'text' | 'voice' | 'photo' | 'document';
    metadata?: {
      voiceDuration?: number;
      imageAnalysis?: {
        type: string;
        confidence: number;
        dimensions?: {
          width?: number;
          height?: number;
          area?: number;
        };
      };
      ocrResult?: {
        extractedText?: string;
        documentType?: string;
        confidence?: number;
      };
    };
    attachments?: { type: 'image' | 'voice', uri: string }[];
  };
  onRegenerate?: () => void;
  onReaction?: (reaction: string) => void;
  showActions?: boolean;
}

export default function ChatMessage({
  message,
  onRegenerate,
  onReaction,
  showActions = true
}: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  const playVoiceMessage = async (uri: string) => {
    try {
      if (isPlaying) {
        await sound?.stopAsync();
        setIsPlaying(false);
        setSound(null);
        return;
      }

      const { sound: newSound } = await Audio.Sound.createAsync({ uri });
      setSound(newSound);
      
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
          setSound(null);
        }
      });
      
      await newSound.playAsync();
      setIsPlaying(true);
    } catch (error) {
      console.error('Error playing voice message:', error);
    }
  };

  const getInputTypeIcon = () => {
    switch (message.inputType) {
      case 'voice':
        return '🎤';
      case 'photo':
        return '📷';
      case 'document':
        return '📄';
      default:
        return null;
    }
  };

  const getInputTypeLabel = () => {
    switch (message.inputType) {
      case 'voice':
        return 'Voice Input';
      case 'photo':
        return 'Photo Input';
      case 'document':
        return 'Document';
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, message.isUser ? styles.userContainer : styles.aiContainer]}>
      <View style={[styles.bubble, message.isUser ? styles.userBubble : styles.aiBubble]}>
        {/* Input Type Indicator */}
        {message.inputType && message.inputType !== 'text' && (
          <View style={styles.inputTypeIndicator}>
            <Text style={styles.inputTypeIcon}>{getInputTypeIcon()}</Text>
            <Text style={styles.inputTypeLabel}>{getInputTypeLabel()}</Text>
          </View>
        )}

        {message.text ? (
          message.isUser ? (
            <Text style={styles.userText}>{message.text}</Text>
          ) : (
            <Markdown style={markdownStyles}>{message.text}</Markdown>
          )
        ) : null}
        
        {message.attachments?.map((attachment, index) => (
          <View key={index} style={styles.attachmentContainer}>
            {attachment.type === 'image' ? (
              <Image 
                source={{ uri: attachment.uri }} 
                style={styles.attachmentImage}
                resizeMode="cover"
              />
            ) : (
              <TouchableOpacity 
                style={styles.voiceContainer}
                onPress={() => playVoiceMessage(attachment.uri)}
              >
                <MaterialIcons 
                  name={isPlaying ? "stop" : "play-arrow"} 
                  size={24} 
                  color={message.isUser ? theme.colors.text.inverse : theme.colors.primary[500]} 
                />
                <View style={[
                  styles.voiceWaveform,
                  message.isUser ? styles.userVoiceWaveform : styles.aiVoiceWaveform
                ]} />
              </TouchableOpacity>
            )}
          </View>
        ))}

        {/* Metadata Display pentru AI messages */}
        {!message.isUser && message.metadata && (
          <View style={styles.metadataContainer}>
            {message.metadata.imageAnalysis && (
              <View style={styles.metadataItem}>
                <Text style={styles.metadataIcon}>🔍</Text>
                <Text style={styles.metadataText}>
                  Analiză: {message.metadata.imageAnalysis.type} ({Math.round(message.metadata.imageAnalysis.confidence * 100)}%)
                </Text>
              </View>
            )}

            {message.metadata.ocrResult && (
              <View style={styles.metadataItem}>
                <Text style={styles.metadataIcon}>📄</Text>
                <Text style={styles.metadataText}>
                  Document: {message.metadata.ocrResult.documentType?.toUpperCase()} ({Math.round(message.metadata.ocrResult.confidence * 100)}%)
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      <View style={styles.messageFooter}>
        <Text style={styles.timestamp}>
          {message.timestamp.toLocaleTimeString('ro-RO', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>

        {/* Input Type Badge pentru user messages */}
        {message.isUser && message.inputType && message.inputType !== 'text' && (
          <View style={styles.inputTypeBadge}>
            <Text style={styles.inputTypeBadgeText}>{getInputTypeIcon()}</Text>
          </View>
        )}
      </View>

      {/* Message Actions */}
      {showActions && (
        <MessageActions
          message={message.text}
          messageId={message.id}
          isAiMessage={!message.isUser}
          onRegenerate={!message.isUser ? onRegenerate : undefined}
          onReaction={!message.isUser ? onReaction : undefined}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xl,
  },
  userContainer: {
    alignItems: 'flex-end',
  },
  aiContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.xl,
    ...theme.shadows.sm,
  },
  userBubble: {
    backgroundColor: theme.colors.primary[500],
    borderBottomRightRadius: theme.borderRadius.sm,
  },
  aiBubble: {
    backgroundColor: theme.colors.background.primary,
    borderBottomLeftRadius: theme.borderRadius.sm,
  },
  userText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.inverse,
    lineHeight: theme.typography.lineHeights.normal * theme.typography.sizes.base,
  },
  timestamp: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.tertiary,
    marginTop: theme.spacing.sm,
    marginHorizontal: theme.spacing.sm,
    fontWeight: '500',
  },

  // Multimodal Styles
  inputTypeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
  },
  inputTypeIcon: {
    fontSize: 14,
    marginRight: theme.spacing.xs,
  },
  inputTypeLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    fontWeight: '600',
  },

  metadataContainer: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  metadataIcon: {
    fontSize: 12,
    marginRight: theme.spacing.xs,
    width: 16,
  },
  metadataText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },

  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
  },

  inputTypeBadge: {
    backgroundColor: theme.colors.primary[100],
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  inputTypeBadgeText: {
    fontSize: 12,
    color: theme.colors.primary[700],
    fontWeight: '600',
  },

  attachmentContainer: {
    marginTop: theme.spacing.sm,
  },
  attachmentImage: {
    width: 200,
    height: 200,
    borderRadius: theme.borderRadius.lg,
  },
  voiceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  voiceWaveform: {
    height: 24,
    width: 120,
    borderRadius: theme.borderRadius.full,
  },
  userVoiceWaveform: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  aiVoiceWaveform: {
    backgroundColor: theme.colors.primary[100],
  },
});

const markdownStyles = {
  body: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.primary,
    lineHeight: theme.typography.lineHeights.normal * theme.typography.sizes.base,
  },
  paragraph: {
    marginTop: 0,
    marginBottom: theme.spacing.sm,
  },
  strong: {
    fontWeight: '700' as const,
    color: theme.colors.text.primary,
  },
  em: {
    fontStyle: 'italic' as const,
  },
  bullet_list: {
    marginBottom: theme.spacing.sm,
  },
  list_item: {
    marginBottom: theme.spacing.sm,
  },
  code_inline: {
    backgroundColor: theme.colors.gray[100],
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: theme.typography.sizes.sm,
  },
};
