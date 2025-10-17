import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import ChatInput from '@/src/components/chat/ChatInput';
import ChatMessage from '@/src/components/chat/ChatMessage';
import ContextCard from '@/src/components/chat/ContextCard';
import { chatAPI } from '@/src/config/api';
import { storage } from '@/src/utils/storage';
import { useAuthStore } from '@/src/store/authStore';
import { theme } from '@/src/theme';

interface Message {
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
}

interface ExtractedData {
  hasEnoughData: boolean;
  confidence: 'high' | 'medium' | 'low';
  project?: any;
  nextQuestions?: string[];
  suggestions?: string[];
}

export default function ChatScreen() {
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [messageCount, setMessageCount] = useState(0);
  const [dismissedContextCard, setDismissedContextCard] = useState(false);
  
  const { user, isGuest } = useAuthStore();

  useEffect(() => {
    initializeChat();
    loadPersistedChat();
  }, []);
  
  // Persist chat on changes
  useEffect(() => {
    if (messages.length > 1 && conversationId) {
      persistChat();
    }
  }, [messages, conversationId, extractedData]);

  useEffect(() => {
    if (!isGuest && messages.length >= 6 && conversationId) {
      setShowCreateProject(true);
    }
  }, [messages.length, conversationId, isGuest]);

  const loadPersistedChat = async () => {
    try {
      const saved = await storage.getItem('currentChat');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Convert timestamp strings back to Date objects
        const messagesWithDates = (parsed.messages || []).map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        setMessages(messagesWithDates);
        setConversationId(parsed.conversationId || null);
        setExtractedData(parsed.extractedData || null);
        console.log('✅ Chat loaded from storage');
      }
    } catch (error) {
      console.error('Error loading chat:', error);
    }
  };

  const persistChat = async () => {
    try {
      await storage.setItem('currentChat', JSON.stringify({
        messages,
        conversationId,
        extractedData,
        timestamp: new Date().toISOString(),
      }));
    } catch (error) {
      console.error('Error persisting chat:', error);
    }
  };

  const initializeChat = async () => {
    try {
      let id: string;
      
      if (user) {
        id = user._id;
      } else {
        id = await storage.getUserId();
      }
      
      setUserId(id);

      // Check if we already have persisted messages
      const saved = await storage.getItem('currentChat');
      if (saved) {
        return; // Don't show welcome if we have saved chat
      }

      const welcomeMessage = isGuest 
        ? '👋 **Bună! Sunt BuildSmart AI.**\n\nSunt aici să te ajut cu proiectul tău de construcție!\n\n💡 **Pot să te ajut cu:**\n\n• Planificarea proiectului\n• Estimări de costuri\n• Recomandări de materiale\n• Obținerea autorizațiilor\n• Găsirea firmelor potrivite\n\n**Spune-mi, la ce lucrezi?**'
        : `👋 **Bună, ${user?.profile.firstName}!**\n\nCu ce te pot ajuta astăzi?\n\n💡 **Servicii disponibile:**\n\n• 🏗️ Creare proiecte noi\n• 📋 Consultanță construcții\n• 💰 Estimări bugetare\n• 🛒 Materiale recomandate\n• 👷 Conectare cu firme\n\n**Întreabă-mă orice!**`;

      setMessages([
        {
          id: '1',
          text: welcomeMessage,
          isUser: false,
          timestamp: new Date(),
        },
      ]);
    } catch (error) {
      console.error('Eroare inițializare:', error);
      Alert.alert('Eroare', 'Nu s-a putut inițializa chat-ul');
    }
  };

  const quickReplies = [
    { text: '🏠 Construiesc o casă', query: 'Vreau să construiesc o casă nouă. Cu ce să încep și ce buget ar trebui să am?' },
    { text: '💰 Estimare costuri', query: 'Cât ar costa să renovez o casă de 100mp?' },
    { text: '📋 Autorizații necesare', query: 'Ce autorizații am nevoie pentru a construi o casă în România?' },
    { text: '🌱 Construcții eco', query: 'Vreau o casă eco-friendly. Ce opțiuni și fonduri sunt disponibile?' },
  ];

  const handleQuickReply = (query: string) => {
    setShowQuickReplies(false);
    handleSend(query);
  };

  const handleSend = useCallback(async (text: string, attachments?: { type: 'image' | 'voice', uri: string }[]) => {
    if (!userId) {
      Alert.alert('Eroare', 'Nu s-a putut inițializa utilizatorul');
      return;
    }

    setShowQuickReplies(false);

    // Create message with attachments and input type
    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser: true,
      timestamp: new Date(),
      inputType: attachments?.length ? attachments[0].type === 'image' ? 'photo' : 'voice' : 'text',
      attachments,
    };

    setMessages(prev => [...prev, userMessage]);
    
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    setIsTyping(true);

    try {
      // Upload attachments first if any
      let processedAttachments = [];
      if (attachments?.length) {
        processedAttachments = await Promise.all(
          attachments.map(async (att) => {
            const formData = new FormData();
            formData.append('file', {
              uri: att.uri,
              type: att.type === 'image' ? 'image/jpeg' : 'audio/m4a',
              name: `${Date.now()}.${att.type === 'image' ? 'jpg' : 'm4a'}`,
            });
            
            const uploadResult = await chatAPI.uploadAttachment(formData);
            return {
              type: att.type,
              uri: uploadResult.url,
              analysis: uploadResult.analysis,
            };
          })
        );
      }

      // Send message with processed attachments
      const response = await chatAPI.sendMessage(userId, text, conversationId, processedAttachments);

      if (response.conversationId && !conversationId) {
        setConversationId(response.conversationId);
      }

      // Create AI message with metadata from analysis
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.response,
        isUser: false,
        timestamp: new Date(),
        metadata: {
          ...response.metadata,
          imageAnalysis: processedAttachments[0]?.analysis,
        },
      };

      setMessages(prev => [...prev, aiMessage]);
      
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);

    } catch (error: any) {
      console.error('❌ Eroare:', error);
      
      const errorMsg: Message = {
        id: (Date.now() + 2).toString(),
        text: '⚠️ Ne cerem scuze, a apărut o eroare. Te rog să încerci din nou.',
        isUser: false,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  }, [conversationId, userId]);

  const handleRegenerate = async (messageId: string) => {
    const messageIndex = messages.findIndex(m => m.id === messageId);
    if (messageIndex === -1) return;

    const previousMessage = messages[messageIndex - 1];
    if (!previousMessage?.isUser) return;

    setIsTyping(true);
    try {
      const response = await chatAPI.regenerateResponse(
        userId,
        previousMessage.text,
        conversationId,
        previousMessage.attachments
      );

      const newMessages = [...messages];
      newMessages[messageIndex] = {
        ...newMessages[messageIndex],
        text: response.response,
        metadata: response.metadata,
      };
      
      setMessages(newMessages);
    } catch (error) {
      Alert.alert('Eroare', 'Nu s-a putut regenera răspunsul');
    } finally {
      setIsTyping(false);
    }
  };

  const handleReaction = async (messageId: string, reaction: string) => {
    try {
      await chatAPI.addReaction(messageId, reaction);
      // Opțional: Update local state to show reaction
    } catch (error) {
      console.error('Error adding reaction:', error);
    }
  };

  const handleCreateProject = async () => {
    if (!conversationId || !extractedData) {
      Alert.alert('Eroare', 'Nu există suficiente date pentru proiect');
      return;
    }

    Alert.alert(
      '🏗️ Creează Proiect',
      'Vrei să creezi un proiect bazat pe conversația noastră?',
      [
        { text: 'Anulează', style: 'cancel' },
        {
          text: '✅ Creează',
          onPress: async () => {
            try {
              // Navigate to wizard with extracted data
              router.push({
                pathname: '/wizard/0',
                params: {
                  conversationId,
                  extractedData: JSON.stringify(extractedData)
                }
              });
            } catch (error) {
              Alert.alert('Eroare', 'Nu s-a putut crea proiectul');
            }
          },
        },
      ]
    );
  };

  const renderMessage = ({ item, index }: { item: Message; index: number }) => (
    <ChatMessage 
      message={item}
      onRegenerate={() => handleRegenerate(item.id)}
      onReaction={(reaction) => handleReaction(item.id, reaction)}
      showActions={index >= messages.length - 3} // Show actions only for last 3 messages
    />
  );

  const renderTypingIndicator = () => {
    if (!isTyping) return null;

    return (
      <View style={styles.typingContainer}>
        <View style={styles.typingBubble}>
          <View style={styles.typingDots}>
            <View style={[styles.dot, styles.dot1]} />
            <View style={[styles.dot, styles.dot2]} />
            <View style={[styles.dot, styles.dot3]} />
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Modern Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={[theme.colors.primary[400], theme.colors.primary[600]]}
              style={styles.avatarGradient}
            >
              <Text style={styles.avatar}>🤖</Text>
            </LinearGradient>
          </View>
          <View>
            <Text style={styles.headerTitle}>BuildSmart AI</Text>
            <View style={styles.statusContainer}>
              <View style={styles.statusDot} />
              <Text style={styles.headerSubtitle}>Online • Răspunde instant</Text>
            </View>
          </View>
        </View>
        
        {isGuest && (
          <TouchableOpacity 
            style={styles.upgradeButton}
            onPress={() => router.push('/(auth)/signup')}
          >
            <LinearGradient
              colors={[theme.colors.secondary[500], theme.colors.secondary[600]]}
              style={styles.upgradeGradient}
            >
              <Text style={styles.upgradeText}>⭐</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>

      {/* Context Card - Show extracted project data */}
      {extractedData && extractedData.hasEnoughData && conversationId && !dismissedContextCard && (
        <ContextCard
          extractedData={extractedData}
          conversationId={conversationId}
          onCreateProject={handleCreateProject}
          onDismiss={() => setDismissedContextCard(true)}
        />
      )}

      {/* Create Project Banner */}
      {showCreateProject && !isGuest && !extractedData && (
        <TouchableOpacity
          style={styles.createProjectBanner}
          onPress={handleCreateProject}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={[theme.colors.primary[500], theme.colors.primary[600]]}
            style={styles.createProjectGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={styles.createProjectIconContainer}>
              <Text style={styles.createProjectIcon}>🏗️</Text>
            </View>
            <View style={styles.createProjectText}>
              <Text style={styles.createProjectTitle}>Gata să începi?</Text>
              <Text style={styles.createProjectSubtitle}>
                Creează proiectul bazat pe conversație
              </Text>
            </View>
            <Text style={styles.createProjectArrow}>→</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* Quick Replies */}
      {showQuickReplies && messages.length === 1 && (
        <View style={styles.quickRepliesContainer}>
          <Text style={styles.quickRepliesTitle}>💡 Începe rapid:</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickRepliesScroll}
          >
            {quickReplies.map((reply, index) => (
              <TouchableOpacity
                key={index}
                style={styles.quickReplyButton}
                onPress={() => handleQuickReply(reply.query)}
                activeOpacity={0.8}
              >
                <Text style={styles.quickReplyText}>{reply.text}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Messages */}
      <KeyboardAvoidingView
        style={styles.messagesContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.messagesList}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            ListFooterComponent={renderTypingIndicator}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
          />
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      {/* Input */}
      <ChatInput
        onSend={handleSend}
        disabled={isTyping}
        onVoiceInput={handleSend}
        onPhotoInput={handleSend}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  
  // Header - Modern
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
    backgroundColor: theme.colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    marginRight: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.sm,
  },
  avatarGradient: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    fontSize: 24,
  },
  headerTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4CD964',
    marginRight: theme.spacing.xs,
  },
  headerSubtitle: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  upgradeButton: {
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.sm,
  },
  upgradeGradient: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  upgradeText: {
    fontSize: 18,
  },
  
  // Create Project Banner - Modern
  createProjectBanner: {
    marginHorizontal: theme.spacing.xl,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  createProjectGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  createProjectIconContainer: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  createProjectIcon: {
    fontSize: 24,
  },
  createProjectText: {
    flex: 1,
  },
  createProjectTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.text.inverse,
    marginBottom: 2,
  },
  createProjectSubtitle: {
    fontSize: theme.typography.sizes.xs,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  createProjectArrow: {
    fontSize: 24,
    color: theme.colors.text.inverse,
    fontWeight: 'bold',
  },
  
  // Quick Replies - Modern
  quickRepliesContainer: {
    backgroundColor: theme.colors.background.primary,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  quickRepliesTitle: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.sm,
  },
  quickRepliesScroll: {
    paddingHorizontal: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  quickReplyButton: {
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: theme.colors.primary[200],
    marginRight: theme.spacing.sm,
  },
  quickReplyText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary[700],
    fontWeight: '600',
  },
  
  // Messages
  messagesContainer: {
    flex: 1,
  },
  messagesList: {
    paddingVertical: theme.spacing.lg,
    flexGrow: 1,
  },
  
  // Typing Indicator - Modern
  typingContainer: {
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.sm,
  },
  typingBubble: {
    backgroundColor: theme.colors.background.primary,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.xl,
    borderBottomLeftRadius: theme.borderRadius.xs,
    alignSelf: 'flex-start',
    ...theme.shadows.sm,
  },
  typingDots: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.gray[400],
  },
  dot1: {},
  dot2: {},
  dot3: {},
});
