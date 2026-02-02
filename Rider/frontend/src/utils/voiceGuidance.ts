import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';

const VOICE_ENABLED_KEY = '@voice_guidance_enabled';
const VOICE_RATE_KEY = '@voice_guidance_rate';

class VoiceGuidance {
  private enabled: boolean = true;
  private rate: number = 1.0; // Speech rate (0.5 - 2.0)
  private isSpeaking: boolean = false;

  /**
   * Initialize voice guidance settings
   */
  async initialize(): Promise<void> {
    try {
      const enabled = await AsyncStorage.getItem(VOICE_ENABLED_KEY);
      const rate = await AsyncStorage.getItem(VOICE_RATE_KEY);

      this.enabled = enabled !== 'false'; // Default to true
      this.rate = rate ? parseFloat(rate) : 1.0;
    } catch (error) {
      console.error('Failed to load voice guidance settings:', error);
    }
  }

  /**
   * Speak navigation instruction
   */
  async speak(instruction: string, options?: { urgent?: boolean }): Promise<void> {
    if (!this.enabled) return;

    // Stop current speech if any
    if (this.isSpeaking) {
      await Speech.stop();
    }

    try {
      this.isSpeaking = true;

      await Speech.speak(instruction, {
        language: 'en-IN', // Indian English
        pitch: 1.0,
        rate: options?.urgent ? this.rate * 1.2 : this.rate,
        voice: undefined, // Use default voice
        onDone: () => {
          this.isSpeaking = false;
        },
        onStopped: () => {
          this.isSpeaking = false;
        },
        onError: () => {
          this.isSpeaking = false;
        },
      });
    } catch (error) {
      console.error('Failed to speak:', error);
      this.isSpeaking = false;
    }
  }

  /**
   * Speak turn instruction with distance
   */
  async speakTurnInstruction(distance: string, instruction: string): Promise<void> {
    const message = `In ${distance}, ${instruction}`;
    await this.speak(message);
  }

  /**
   * Speak arrival notification
   */
  async speakArrival(): Promise<void> {
    await this.speak('You have arrived at your destination', { urgent: true });
  }

  /**
   * Speak rerouting notification
   */
  async speakRerouting(): Promise<void> {
    await this.speak('Calculating new route', { urgent: true });
  }

  /**
   * Speak traffic alert
   */
  async speakTrafficAlert(delayMinutes: number): Promise<void> {
    await this.speak(`Traffic ahead. Estimated delay: ${delayMinutes} minutes`);
  }

  /**
   * Stop current speech
   */
  async stop(): Promise<void> {
    if (this.isSpeaking) {
      await Speech.stop();
      this.isSpeaking = false;
    }
  }

  /**
   * Enable/disable voice guidance
   */
  async setEnabled(enabled: boolean): Promise<void> {
    this.enabled = enabled;
    await AsyncStorage.setItem(VOICE_ENABLED_KEY, enabled.toString());

    if (!enabled && this.isSpeaking) {
      await this.stop();
    }
  }

  /**
   * Set speech rate
   */
  async setRate(rate: number): Promise<void> {
    // Clamp rate between 0.5 and 2.0
    this.rate = Math.max(0.5, Math.min(2.0, rate));
    await AsyncStorage.setItem(VOICE_RATE_KEY, this.rate.toString());
  }

  /**
   * Get current settings
   */
  getSettings(): { enabled: boolean; rate: number } {
    return {
      enabled: this.enabled,
      rate: this.rate,
    };
  }

  /**
   * Check if currently speaking
   */
  isBusy(): boolean {
    return this.isSpeaking;
  }

  /**
   * Get available voices
   */
  async getAvailableVoices(): Promise<Speech.Voice[]> {
    try {
      return await Speech.getAvailableVoicesAsync();
    } catch (error) {
      console.error('Failed to get available voices:', error);
      return [];
    }
  }

  /**
   * Speak action feedback
   */
  async speakAction(action: string, success: boolean = true): Promise<void> {
    const message = success
      ? `${action} completed successfully`
      : `Failed to ${action.toLowerCase()}`;
    await this.speak(message, { urgent: !success });
  }

  /**
   * Speak order status update
   */
  async speakOrderStatus(status: string): Promise<void> {
    const messages: Record<string, string> = {
      accepted: 'Order accepted. Please proceed to pickup location.',
      picked: 'Order picked up. Proceed to delivery location.',
      delivered: 'Order delivered successfully.',
      cancelled: 'Order cancelled.',
    };
    await this.speak(messages[status] || `Order status: ${status}`);
  }

  /**
   * Speak contextual navigation cue
   */
  async speakContextualCue(
    context: 'pickup' | 'delivery' | 'navigation' | 'arrival',
    data?: any
  ): Promise<void> {
    const cues: Record<string, string> = {
      pickup: 'You are approaching the pickup location.',
      delivery: 'You are approaching the delivery location.',
      navigation: 'Continue straight ahead.',
      arrival: 'You have arrived at your destination.',
    };
    await this.speak(cues[context] || '', { urgent: context === 'arrival' });
  }
}

export const voiceGuidance = new VoiceGuidance();

