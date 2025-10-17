import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

/**
 * Voice Service pentru BuildSmart
 * Suportă voice input în română și text-to-speech
 */

interface VoiceInputOptions {
  language?: 'ro-RO' | 'en-US';
  duration?: number; // seconds
  quality?: 'low' | 'high';
}

interface VoiceInputResult {
  text: string;
  confidence: number;
  duration: number;
  audioFile?: string;
}

class VoiceService {
  private recording: Audio.Recording | null = null;
  private isRecording = false;

  /**
   * Start voice recording în română
   */
  async startListening(options: VoiceInputOptions = {}): Promise<VoiceInputResult> {
    try {
      const { language = 'ro-RO', duration = 30, quality = 'high' } = options;

      // Request permissions
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        throw new Error('Microphone permission denied');
      }

      // Configure recording
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });

      // Start recording
      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync({
        android: {
          extension: '.m4a',
          outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_MPEG_4,
          audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_AAC,
          sampleRate: quality === 'high' ? 44100 : 22050,
          numberOfChannels: 1,
          bitRate: quality === 'high' ? 128000 : 64000,
        },
        ios: {
          extension: '.m4a',
          audioQuality: quality === 'high'
            ? Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_HIGH
            : Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_MEDIUM,
          sampleRate: quality === 'high' ? 44100 : 22050,
          numberOfChannels: 1,
          bitRate: quality === 'high' ? 128000 : 64000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {
          mimeType: 'audio/webm',
        },
      });

      this.recording = recording;
      this.isRecording = true;

      await recording.startAsync();
      console.log('🎤 Started voice recording');

      // Auto-stop after duration
      const startTime = Date.now();
      const stopRecording = async () => {
        if (this.isRecording && recording) {
          await recording.stopAndUnloadAsync();
          this.isRecording = false;
        }
      };

      // Set timeout for auto-stop
      setTimeout(stopRecording, duration * 1000);

      // Wait for recording to finish
      await new Promise((resolve) => {
        const checkRecording = setInterval(() => {
          if (!this.isRecording) {
            clearInterval(checkRecording);
            resolve(undefined);
          }
        }, 100);
      });

      if (!recording) {
        throw new Error('Recording failed');
      }

      const uri = recording.getURI();
      const recordingDuration = (Date.now() - startTime) / 1000;

      console.log('🎤 Recording completed:', uri);

      // Process recording cu AI pentru speech-to-text
      const result = await this.processRecording(uri, language);

      // Clean up
      if (uri) {
        await FileSystem.deleteAsync(uri, { idempotent: true });
      }

      return result;

    } catch (error) {
      console.error('❌ Voice recording error:', error);
      throw error;
    }
  }

  /**
   * Process recording cu AI pentru speech-to-text
   */
  private async processRecording(audioUri: string, language: string): Promise<VoiceInputResult> {
    try {
      // Încarcă audio file
      const audioFile = await FileSystem.readAsStringAsync(audioUri, {
        encoding: 'base64' as any,
      });

      // TODO: Înlocuiește cu AI service real pentru speech-to-text în română
      // Pentru acum, simulăm răspuns pentru demo
      const mockText = await this.getMockTranscription(audioFile, language);

      return {
        text: mockText,
        confidence: 0.85,
        duration: 5.2,
        audioFile: audioUri,
      };

    } catch (error) {
      console.error('❌ Speech processing error:', error);
      throw error;
    }
  }

  /**
   * Mock transcription pentru demo (înlocuiește cu AI real)
   */
  private async getMockTranscription(audioBase64: string, language: string): Promise<string> {
    // Simulare răspuns AI pentru speech-to-text în română
    const mockResponses = [
      'Casă 120 metri pătrați în Brașov cu buget 90.000 euro',
      'Gard din beton cu înălțime 2 metri pentru teren intravilan',
      'Renovare apartament 3 camere București sector 2',
      'Construcție vilă 200 metri pătrați cu piscină',
      'Amenajare mansardă în Cluj-Napoca',
    ];

    // Simple hash pentru a alege răspuns consistent
    const hash = audioBase64.length % mockResponses.length;
    return mockResponses[hash];
  }

  /**
   * Text-to-speech în română
   */
  async speak(text: string, language: string = 'ro-RO'): Promise<void> {
    try {
      const options: Speech.SpeechOptions = {
        language,
        pitch: 1.0,
        rate: 0.9,
        onStart: () => console.log('🗣️ Started speaking'),
        onDone: () => console.log('🗣️ Finished speaking'),
        onError: (error: any) => console.error('🗣️ Speech error:', error),
      };

      await Speech.speak(text, options);
    } catch (error) {
      console.error('❌ Text-to-speech error:', error);
      throw error;
    }
  }

  /**
   * Stop current recording
   */
  async stopRecording(): Promise<void> {
    if (this.recording && this.isRecording) {
      await this.recording.stopAndUnloadAsync();
      this.isRecording = false;
      console.log('🎤 Recording stopped manually');
    }
  }

  /**
   * Check if currently recording
   */
  isCurrentlyRecording(): boolean {
    return this.isRecording;
  }

  /**
   * Get available voices
   */
  async getAvailableVoices(): Promise<Speech.Voice[]> {
    try {
      return await Speech.getAvailableVoicesAsync();
    } catch (error) {
      console.error('❌ Error getting voices:', error);
      return [];
    }
  }

  /**
   * Speak project description în română
   */
  async speakProjectDescription(description: string): Promise<void> {
    const fullText = `Proiectul tău: ${description}. Pot să te ajut cu planificarea și documentele necesare.`;
    await this.speak(fullText, 'ro-RO');
  }

  /**
   * Speak next steps în română
   */
  async speakNextSteps(steps: string[]): Promise<void> {
    const stepsText = `Următorii pași: ${steps.join(', ')}.`;
    await this.speak(stepsText, 'ro-RO');
  }
}

export const voiceService = new VoiceService();

// Convenience functions
export const startVoiceInput = (options?: VoiceInputOptions) =>
  voiceService.startListening(options);

export const speakText = (text: string, language?: string) =>
  voiceService.speak(text, language);

export const speakProjectDescription = (description: string) =>
  voiceService.speakProjectDescription(description);

export const speakNextSteps = (steps: string[]) =>
  voiceService.speakNextSteps(steps);

export default voiceService;
