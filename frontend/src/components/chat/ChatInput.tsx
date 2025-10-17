import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  Platform,
  ActivityIndicator,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Audio } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import { theme } from '@/src/theme';
import { MaterialIcons } from '@expo/vector-icons';

interface Props {
  onSend: (text: string, attachments?: { type: 'image' | 'voice', uri: string }[]) => void;
  disabled?: boolean;
  placeholder?: string;
}

export default function ChatInput({ onSend, disabled, placeholder }: Props) {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [attachments, setAttachments] = useState<{ type: 'image' | 'voice', uri: string }[]>([]);
  
  const inputRef = useRef<TextInput>(null);
  const recordingRef = useRef<Audio.Recording | null>(null);

  const startRecording = async () => {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await recording.startAsync();
      
      recordingRef.current = recording;
      setIsRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  };

  const stopRecording = async () => {
    if (!recordingRef.current) return;

    try {
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      if (uri) {
        setAttachments(prev => [...prev, { type: 'voice', uri }]);
      }
    } catch (err) {
      console.error('Failed to stop recording', err);
    }

    recordingRef.current = null;
    setIsRecording(false);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAttachments(prev => [...prev, { type: 'image', uri: result.assets[0].uri }]);
    }
  };

  const handleSend = async () => {
    if ((!text.trim() && attachments.length === 0) || disabled || isSending) return;

    const messageText = text.trim();
    setText('');
    setAttachments([]);
    Keyboard.dismiss();
    setIsSending(true);

    try {
      await onSend(messageText, attachments);
    } finally {
      setIsSending(false);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <View style={styles.container}>
      {attachments.length > 0 && (
        <View style={styles.attachmentsContainer}>
          {attachments.map((att, index) => (
            <View key={index} style={styles.attachmentPreview}>
              {att.type === 'image' ? (
                <Image source={{ uri: att.uri }} style={styles.imagePreview} />
              ) : (
                <MaterialIcons name="mic" size={24} color={theme.colors.primary[500]} />
              )}
              <TouchableOpacity 
                style={styles.removeAttachment}
                onPress={() => removeAttachment(index)}
              >
                <MaterialIcons name="close" size={16} color={theme.colors.text.inverse} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
      
      <View style={styles.inputContainer}>
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={pickImage}
          disabled={disabled || isSending}
        >
          <MaterialIcons 
            name="photo-library" 
            size={24} 
            color={disabled ? theme.colors.gray[400] : theme.colors.primary[500]} 
          />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPressIn={startRecording}
          onPressOut={stopRecording}
          disabled={disabled || isSending}
        >
          <MaterialIcons 
            name="mic" 
            size={24} 
            color={isRecording ? theme.colors.error[500] : disabled ? theme.colors.gray[400] : theme.colors.primary[500]} 
          />
        </TouchableOpacity>

        <TextInput
          ref={inputRef}
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder={placeholder || 'Scrie mesajul tău...'}
          placeholderTextColor={theme.colors.text.tertiary}
          multiline
          maxLength={2000}
          editable={!disabled && !isSending}
          returnKeyType="default"
          blurOnSubmit={false}
        />

        <TouchableOpacity
          style={[
            styles.sendButton,
            (!text.trim() && attachments.length === 0 || disabled || isSending) && styles.sendButtonDisabled,
          ]}
          onPress={handleSend}
          disabled={!text.trim() && attachments.length === 0 || disabled || isSending}
          activeOpacity={0.8}
        >
          {(text.trim() || attachments.length > 0) && !disabled && !isSending ? (
            <LinearGradient
              colors={[theme.colors.primary[500], theme.colors.primary[600]]}
              style={styles.sendGradient}
            >
              {isSending ? (
                <ActivityIndicator size="small" color={theme.colors.text.inverse} />
              ) : (
                <Text style={styles.sendIcon}>↑</Text>
              )}
            </LinearGradient>
          ) : (
            <View style={styles.sendGradientDisabled}>
              <Text style={styles.sendIconDisabled}>↑</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.md,
    paddingBottom: Platform.OS === 'ios' ? theme.spacing['2xl'] : theme.spacing.md,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: theme.spacing.sm,
  },
  actionButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.background.tertiary,
  },
  input: {
    flex: 1,
    backgroundColor: theme.colors.background.tertiary,
    borderRadius: theme.borderRadius.xl,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.primary,
    maxHeight: 120,
    minHeight: 44,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  sendButtonDisabled: {
    opacity: 1,
    ...theme.shadows.none,
  },
  sendGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendGradientDisabled: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendIcon: {
    fontSize: 22,
    color: theme.colors.text.inverse,
    fontWeight: 'bold',
  },
  sendIconDisabled: {
    fontSize: 22,
    color: theme.colors.gray[400],
    fontWeight: 'bold',
  },
  attachmentsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.sm,
  },
  attachmentPreview: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: theme.borderRadius.md,
  },
  removeAttachment: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.colors.error[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
});
