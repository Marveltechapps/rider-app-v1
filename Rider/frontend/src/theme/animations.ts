/**
 * Animation timing and easing functions
 */

export const durations = {
  micro: 120,
  instant: 0,
  fast: 200,
  normal: 320,
  slow: 550,
  verySlow: 1000,
  hero: 1400,
};

export const easings = {
  linear: 'linear',
  easeIn: 'ease-in',
  easeOut: 'ease-out',
  easeInOut: 'ease-in-out',
  spring: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
  // Additional easing curves
  easeInQuad: 'cubic-bezier(0.55, 0.085, 0.68, 0.53)',
  easeOutQuad: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  easeInOutQuad: 'cubic-bezier(0.455, 0.03, 0.515, 0.955)',
  easeInCubic: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
  easeOutCubic: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
  easeInOutCubic: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
  easeInExpo: 'cubic-bezier(0.95, 0.05, 0.795, 0.035)',
  easeOutExpo: 'cubic-bezier(0.19, 1, 0.22, 1)',
  easeInOutExpo: 'cubic-bezier(1, 0, 0, 1)',
  // Elastic easing
  easeInElastic: 'cubic-bezier(0.68, -0.6, 0.32, 1.6)',
  easeOutElastic: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  easeInOutElastic: 'cubic-bezier(0.68, -0.6, 0.32, 1.6)',
  // Back easing
  easeInBack: 'cubic-bezier(0.6, -0.28, 0.735, 0.045)',
  easeOutBack: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  easeInOutBack: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
};

export const animations = {
  fadeIn: {
    duration: durations.normal,
    easing: easings.easeOut,
  },
  fadeOut: {
    duration: durations.fast,
    easing: easings.easeIn,
  },
  slideIn: {
    duration: durations.normal,
    easing: easings.easeOut,
  },
  slideOut: {
    duration: durations.fast,
    easing: easings.easeIn,
  },
  scale: {
    duration: durations.fast,
    easing: easings.spring,
  },
  bounce: {
    duration: durations.slow,
    easing: easings.spring,
  },
  pulse: {
    duration: durations.slow,
    easing: easings.smooth,
  },
  tabSwitch: {
    duration: durations.fast,
    easing: easings.easeInOut,
  },
  shimmer: {
    duration: durations.hero,
    easing: easings.linear,
  },
  // Additional animation presets
  spring: {
    duration: durations.normal,
    easing: easings.spring,
  },
  bounce: {
    duration: durations.slow,
    easing: easings.easeOutBack,
  },
  elastic: {
    duration: durations.slow,
    easing: easings.easeOutElastic,
  },
  // Gesture-based animations
  swipe: {
    duration: durations.fast,
    easing: easings.easeOut,
  },
  drag: {
    duration: durations.micro,
    easing: easings.linear,
  },
  // State transitions
  stateChange: {
    duration: durations.normal,
    easing: easings.smooth,
  },
  // Micro-interactions
  tap: {
    duration: durations.micro,
    easing: easings.easeOut,
  },
  hover: {
    duration: durations.fast,
    easing: easings.smooth,
  },
};

/**
 * Spring animation configurations for react-native-reanimated
 */
export const springConfigs = {
  gentle: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  },
  wobbly: {
    damping: 10,
    stiffness: 180,
    mass: 1,
  },
  stiff: {
    damping: 20,
    stiffness: 300,
    mass: 1,
  },
  default: {
    damping: 15,
    stiffness: 200,
    mass: 1,
  },
  bouncy: {
    damping: 8,
    stiffness: 250,
    mass: 1,
  },
};

export type Durations = typeof durations;
export type Easings = typeof easings;
export type Animations = typeof animations;
export type SpringConfigs = typeof springConfigs;

