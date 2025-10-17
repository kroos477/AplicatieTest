import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';

import { theme } from '@/src/theme';
import { websocketService, ChatMessage } from '@/src/services/websocketService';
import { haptics } from '@/src/utils/haptics';

interface RealTimeChatProps {
  projectId: string;
  currentUserId: string;
  currentUserName: string;
  participants?: Array<{
    id: string;
    name: string;
    role: 'client' | 'contractor' | 'architect' | 'inspector';
    avatar?: string;
    isOnline: boolean;
  }>;
  onSendMessage?: (message: ChatMessage) => void;
  onTypingStart?: () => void;
  onTypingStop?: () => void;
}

interface TypingUser {
  userId: string;
  userName: string;
  timestamp: Date;
}

export default function RealTimeChat({
  projectId,
  currentUserId,
  currentUserName,
  participants = [],
  onSendMessage,
  onTypingStart,
  onTypingStop,
}: RealTimeChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);

  const flatListRef = useRef<FlatList>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const lastTypingNotificationRef = useRef<Date>();

  // WebSocket connection management
  useEffect(() => {
    const handleConnectionStatus = (status: any) => {
      setIsConnected(status.status === 'connected');
    };

    const handleNewMessage = (message: ChatMessage) => {
      setMessages(prev => [...prev, message]);
      // Auto-scroll to bottom when new message arrives
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    };

    const handleTyping = (data: { userId: string; userName: string; isTyping: boolean }) => {
      if (data.userId !== currentUserId) {
        setTypingUsers(prev => {
          if (data.isTyping) {
            const existingIndex = prev.findIndex(user => user.userId === data.userId);
            if (existingIndex >= 0) {
              // Update existing typing user
              const updated = [...prev];
              updated[existingIndex] = { ...updated[existingIndex], timestamp: new Date() };
              return updated;
            } else {
              // Add new typing user
              return [...prev, {
                userId: data.userId,
                userName: data.userName,
                timestamp: new Date()
              }];
            }
          } else {
            // Remove typing user
            return prev.filter(user => user.userId !== data.userId);
          }
        });
      }
    };

    // Subscribe to WebSocket events
    websocketService.on('realtime_status', handleConnectionStatus);
    websocketService.on('new_message', handleNewMessage);
    websocketService.on('typing', handleTyping);

    // Join chat room
    websocketService.joinChat(projectId, currentUserId);

    // Load existing messages (simulate for now)
    loadExistingMessages();

    return () => {
      websocketService.off('realtime_status');
      websocketService.off('new_message');
      websocketService.off('typing');
      websocketService.leaveChat(projectId);
    };
  }, [projectId, currentUserId]);

  // Clean up old typing indicators
  useEffect(() => {
    const cleanupInterval = setInterval(() => {
      const now = new Date();
      setTypingUsers(prev =>
        prev.filter(user => now.getTime() - user.timestamp.getTime() < 3000)
      );
    }, 1000);

    return () => clearInterval(cleanupInterval);
  }, []);

  const loadExistingMessages = async () => {
    try {
      // Simulate loading existing messages
      // In real implementation, this would fetch from API
      const mockMessages: ChatMessage[] = [
        {
          id: '1',
          projectId,
          senderId: 'contractor-1',
          senderName: 'Ion Popescu',
          message: 'Bună ziua! Am văzut proiectul dumneavoastră și sunt interesat să vă ajut.',
          timestamp: new Date(Date.now() - 3600000),
          type: 'text',
        },
        {
          id: '2',
          projectId,
          senderId: currentUserId,
          senderName: currentUserName,
          message: 'Mulțumesc! Când ați putea să vizitați terenul?',
          timestamp: new Date(Date.now() - 1800000),
          type: 'text',
        },
      ];

      setMessages(mockMessages);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || sendingMessage) return;

    setSendingMessage(true);
    try {
      const message: Omit<ChatMessage, 'id' | 'timestamp'> = {
        projectId,
        senderId: currentUserId,
        senderName: currentUserName,
        message: newMessage.trim(),
        type: 'text',
      };

      // Send via WebSocket
      websocketService.sendMessage(message);

      // Optimistically add to local state
      const optimisticMessage: ChatMessage = {
        ...message,
        id: `temp-${Date.now()}`,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, optimisticMessage]);
      setNewMessage('');

      // Notify parent component
      onSendMessage?.(optimisticMessage);

      // Haptic feedback
      await haptics.light();

      // Scroll to bottom
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);

    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Eroare', 'Nu am putut trimite mesajul');
    } finally {
      setSendingMessage(false);
    }
  };

  const handleTyping = (text: string) => {
    setNewMessage(text);

    // Send typing indicator
    if (text && !isTyping) {
      setIsTyping(true);
      websocketService.sendTypingIndicator(projectId, currentUserId, true);
      onTypingStart?.();
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      websocketService.sendTypingIndicator(projectId, currentUserId, false);
      onTypingStop?.();
    }, 1000);
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;

        // Convert to base64
        const base64 = await FileSystem.readAsStringAsync(imageUri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        const message: Omit<ChatMessage, 'id' | 'timestamp'> = {
          projectId,
          senderId: currentUserId,
          senderName: currentUserName,
          message: `data:image/jpeg;base64,${base64}`,
          type: 'image',
          metadata: {
            originalName: result.assets[0].fileName || 'image.jpg',
            size: result.assets[0].fileSize,
          },
        };

        websocketService.sendMessage(message);

        const optimisticMessage: ChatMessage = {
          ...message,
          id: `temp-${Date.now()}`,
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, optimisticMessage]);
        onSendMessage?.(optimisticMessage);

        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Eroare', 'Nu am putut încărca imaginea');
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', '*/*'],
      });

      if (result.type === 'success') {
        const message: Omit<ChatMessage, 'id' | 'timestamp'> = {
          projectId,
          senderId: currentUserId,
          senderName: currentUserName,
          message: result.uri,
          type: 'document',
          metadata: {
            originalName: result.name,
            size: result.size,
            mimeType: result.mimeType,
          },
        };

        websocketService.sendMessage(message);

        const optimisticMessage: ChatMessage = {
          ...message,
          id: `temp-${Date.now()}`,
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, optimisticMessage]);
        onSendMessage?.(optimisticMessage);

        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Eroare', 'Nu am putut încărca documentul');
    }
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isOwnMessage = item.senderId === currentUserId;
    const participant = participants.find(p => p.id === item.senderId);

    return (
      <View style={[
        styles.messageContainer,
        isOwnMessage ? styles.ownMessageContainer : styles.otherMessageContainer
      ]}>
        {!isOwnMessage && (
          <View style={styles.messageHeader}>
            <Text style={styles.senderName}>{item.senderName}</Text>
            <Text style={styles.timestamp}>
              {item.timestamp.toLocaleTimeString('ro-RO', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </Text>
          </View>
        )}

        <View style={[
          styles.messageBubble,
          isOwnMessage ? styles.ownMessageBubble : styles.otherMessageBubble
        ]}>
          {item.type === 'text' && (
            <Text style={[
              styles.messageText,
              isOwnMessage ? styles.ownMessageText : styles.otherMessageText
            ]}>
              {item.message}
            </Text>
          )}

          {item.type === 'image' && (
            <TouchableOpacity style={styles.imageContainer} onPress={() => {
              // Open image viewer
            }}>
              <Image source={{ uri: item.message }} style={styles.messageImage} />
            </TouchableOpacity>
          )}

          {item.type === 'document' && (
            <TouchableOpacity style={styles.documentContainer}>
              <Text style={styles.documentIcon}>📄</Text>
              <View style={styles.documentInfo}>
                <Text style={styles.documentName}>
                  {item.metadata?.originalName || 'Document'}
                </Text>
                <Text style={styles.documentSize}>
                  {(item.metadata?.size / 1024 / 1024).toFixed(1)} MB
                </Text>
              </View>
            </TouchableOpacity>
          )}

          {item.type === 'system' && (
            <Text style={styles.systemMessageText}>{item.message}</Text>
          )}
        </View>

        {isOwnMessage && (
          <Text style={[styles.timestamp, styles.ownTimestamp]}>
            {item.timestamp.toLocaleTimeString('ro-RO', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Text>
        )}
      </View>
    );
  };

  const renderTypingIndicator = () => {
    if (typingUsers.length === 0) return null;

    const typingText = typingUsers.length === 1
      ? `${typingUsers[0].userName} tastează...`
      : `${typingUsers.length} persoane tastează...`;

    return (
      <View style={styles.typingContainer}>
        <Text style={styles.typingText}>{typingText}</Text>
        <View style={styles.typingDots}>
          <View style={styles.typingDot} />
          <View style={[styles.typingDot, styles.typingDot2]} />
          <View style={[styles.typingDot, styles.typingDot3]} />
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Connection Status */}
      <View style={[
        styles.connectionStatus,
        isConnected ? styles.connected : styles.disconnected
      ]}>
        <View style={[
          styles.connectionDot,
          isConnected ? styles.connectedDot : styles.disconnectedDot
        ]} />
        <Text style={styles.connectionText}>
          {isConnected ? 'Conectat' : 'Deconectat'}
        </Text>
      </View>

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContainer}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      {/* Typing Indicator */}
      {renderTypingIndicator()}

      {/* Participants Bar */}
      {participants.length > 0 && (
        <View style={styles.participantsBar}>
          <Text style={styles.participantsTitle}>Participanți:</Text>
          <View style={styles.participantsList}>
            {participants.map((participant) => (
              <View key={participant.id} style={styles.participantItem}>
                <View style={[
                  styles.participantAvatar,
                  participant.isOnline ? styles.onlineAvatar : styles.offlineAvatar
                ]}>
                  <Text style={styles.participantInitial}>
                    {participant.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.participantInfo}>
                  <Text style={styles.participantName}>{participant.name}</Text>
                  <Text style={styles.participantRole}>{participant.role}</Text>
                </View>
                <View style={[
                  styles.presenceIndicator,
                  participant.isOnline ? styles.onlineIndicator : styles.offlineIndicator
                ]} />
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Message Input */}
      <View style={styles.inputContainer}>
        <TouchableOpacity
          style={styles.attachButton}
          onPress={pickImage}
        >
          <Text style={styles.attachIcon}>📷</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.textInput}
          placeholder="Scrie un mesaj..."
          value={newMessage}
          onChangeText={handleTyping}
          multiline
          maxLength={1000}
        />

        <TouchableOpacity
          style={styles.documentButton}
          onPress={pickDocument}
        >
          <Text style={styles.documentIcon}>📎</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.sendButton,
            (!newMessage.trim() || sendingMessage) && styles.sendButtonDisabled
          ]}
          onPress={handleSendMessage}
          disabled={!newMessage.trim() || sendingMessage}
        >
          {sendingMessage ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.sendButtonText}>Trimite</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  connected: {
    backgroundColor: '#ECFDF5',
  },
  disconnected: {
    backgroundColor: '#FEF2F2',
  },
  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  connectedDot: {
    backgroundColor: '#10B981',
  },
  disconnectedDot: {
    backgroundColor: '#EF4444',
  },
  connectionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  messagesList: {
    flex: 1,
  },
  messagesContainer: {
    padding: 16,
    paddingBottom: 20,
  },
  messageContainer: {
    marginBottom: 16,
    maxWidth: '80%',
  },
  ownMessageContainer: {
    alignSelf: 'flex-end',
  },
  otherMessageContainer: {
    alignSelf: 'flex-start',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    paddingHorizontal: 12,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginRight: 8,
  },
  timestamp: {
    fontSize: 10,
    color: '#9CA3AF',
  },
  ownTimestamp: {
    textAlign: 'right',
  },
  messageBubble: {
    padding: 12,
    borderRadius: 16,
  },
  ownMessageBubble: {
    backgroundColor: '#2ECC71',
    borderBottomRightRadius: 4,
  },
  otherMessageBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  ownMessageText: {
    color: '#FFFFFF',
  },
  otherMessageText: {
    color: '#374151',
  },
  imageContainer: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  messageImage: {
    width: 200,
    height: 150,
    borderRadius: 12,
  },
  documentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
  },
  documentIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 2,
  },
  documentSize: {
    fontSize: 12,
    color: '#6B7280',
  },
  systemMessageText: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  typingText: {
    fontSize: 12,
    color: '#6B7280',
    marginRight: 8,
  },
  typingDots: {
    flexDirection: 'row',
  },
  typingDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#9CA3AF',
    marginHorizontal: 1,
    opacity: 0.4,
  },
  typingDot2: {
    animationDelay: '0.2s',
  },
  typingDot3: {
    animationDelay: '0.4s',
  },
  participantsBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    padding: 16,
  },
  participantsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  participantsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  participantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  participantAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  onlineAvatar: {
    backgroundColor: '#10B981',
  },
  offlineAvatar: {
    backgroundColor: '#9CA3AF',
  },
  participantInitial: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  participantInfo: {
    marginRight: 6,
  },
  participantName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  participantRole: {
    fontSize: 10,
    color: '#6B7280',
  },
  presenceIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  onlineIndicator: {
    backgroundColor: '#10B981',
  },
  offlineIndicator: {
    backgroundColor: '#9CA3AF',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  attachButton: {
    padding: 8,
    marginRight: 8,
  },
  attachIcon: {
    fontSize: 20,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
  },
  documentButton: {
    padding: 8,
    marginRight: 8,
  },
  sendButton: {
    backgroundColor: '#2ECC71',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    minWidth: 60,
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
