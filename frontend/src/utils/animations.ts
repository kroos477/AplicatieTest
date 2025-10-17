import { Animated, Easing } from 'react-native';
import * as Haptics from 'expo-haptics';

/**
 * Utility class pentru animații smooth și haptic feedback
 */
export class AnimationUtils {
  /**
   * Fade In Animation
   */
  static fadeIn(animatedValue: Animated.Value, duration: number = 300) {
    return Animated.timing(animatedValue, {
      toValue: 1,
      duration,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    });
  }

  /**
   * Fade Out Animation
   */
  static fadeOut(animatedValue: Animated.Value, duration: number = 300) {
    return Animated.timing(animatedValue, {
      toValue: 0,
      duration,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    });
  }

  /**
   * Slide Up Animation
   */
  static slideUp(animatedValue: Animated.Value, duration: number = 400) {
    return Animated.spring(animatedValue, {
      toValue: 0,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    });
  }

  /**
   * Slide Down Animation
   */
  static slideDown(animatedValue: Animated.Value, duration: number = 400) {
    return Animated.spring(animatedValue, {
      toValue: 100,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    });
  }

  /**
   * Scale Animation (bounce effect)
   */
  static scale(animatedValue: Animated.Value, toValue: number = 1, duration: number = 300) {
    return Animated.spring(animatedValue, {
      toValue,
      tension: 100,
      friction: 7,
      useNativeDriver: true,
    });
  }

  /**
   * Pulse Animation (for attention)
   */
  static pulse(animatedValue: Animated.Value) {
    return Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: 1.1,
        duration: 150,
        easing: Easing.ease,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 150,
        easing: Easing.ease,
        useNativeDriver: true,
      }),
    ]);
  }

  /**
   * Shake Animation (for errors)
   */
  static shake(animatedValue: Animated.Value) {
    return Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: -10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 0,
        duration: 50,
        useNativeDriver: true,
      }),
    ]);
  }

  /**
   * Rotation Animation
   */
  static rotate(animatedValue: Animated.Value, duration: number = 1000) {
    return Animated.loop(
      Animated.timing(animatedValue, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
  }

  /**
   * Stagger Animation - animează multiple elemente cu delay
   */
  static stagger(
    animations: Animated.CompositeAnimation[],
    delay: number = 100
  ) {
    return Animated.stagger(delay, animations);
  }

  /**
   * Parallel Animation - animează multiple elemente simultan
   */
  static parallel(animations: Animated.CompositeAnimation[]) {
    return Animated.parallel(animations);
  }
}

/**
 * Haptic Feedback Utils
 */
export class HapticUtils {
  /**
   * Light Haptic - pentru tap-uri simple
   */
  static async light() {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      console.log('Haptic not supported');
    }
  }

  /**
   * Medium Haptic - pentru acțiuni moderate
   */
  static async medium() {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      console.log('Haptic not supported');
    }
  }

  /**
   * Heavy Haptic - pentru acțiuni importante
   */
  static async heavy() {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch (error) {
      console.log('Haptic not supported');
    }
  }

  /**
   * Success Haptic
   */
  static async success() {
    try {
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success
      );
    } catch (error) {
      console.log('Haptic not supported');
    }
  }

  /**
   * Warning Haptic
   */
  static async warning() {
    try {
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Warning
      );
    } catch (error) {
      console.log('Haptic not supported');
    }
  }

  /**
   * Error Haptic
   */
  static async error() {
    try {
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Error
      );
    } catch (error) {
      console.log('Haptic not supported');
    }
  }

  /**
   * Selection Haptic - pentru schimbări de selecție
   */
  static async selection() {
    try {
      await Haptics.selectionAsync();
    } catch (error) {
      console.log('Haptic not supported');
    }
  }
}

/**
 * Combined Animation + Haptic pentru interacțiuni comune
 */
export class InteractionUtils {
  /**
   * Button Press - animație + haptic pentru buton
   */
  static async buttonPress(scaleAnim: Animated.Value) {
    await HapticUtils.medium();
    AnimationUtils.scale(scaleAnim, 0.95).start(() => {
      AnimationUtils.scale(scaleAnim, 1).start();
    });
  }

  /**
   * Success Action - animație + haptic pentru succes
   */
  static async success(scaleAnim: Animated.Value) {
    await HapticUtils.success();
    AnimationUtils.pulse(scaleAnim).start();
  }

  /**
   * Error Action - animație + haptic pentru eroare
   */
  static async error(shakeAnim: Animated.Value) {
    await HapticUtils.error();
    AnimationUtils.shake(shakeAnim).start();
  }

  /**
   * Selection Change - haptic pentru schimbare selecție
   */
  static async selection() {
    await HapticUtils.selection();
  }

  /**
   * Tab Switch - animație + haptic pentru schimbare tab
   */
  static async tabSwitch(fadeAnim: Animated.Value) {
    await HapticUtils.light();
    AnimationUtils.fadeOut(fadeAnim, 150).start(() => {
      AnimationUtils.fadeIn(fadeAnim, 150).start();
    });
  }
}