import { Platform } from 'react-native';

export const Colors = {
  primary: '#005bbf',
  primaryContainer: '#1a73e8',
  onPrimary: '#ffffff',
  primaryFixed: '#d8e2ff',
  primaryFixedDim: '#adc7ff',
  secondary: '#575f6b',
  secondaryContainer: '#dbe3f1',
  onSecondary: '#ffffff',
  onSecondaryContainer: '#5d6571',
  tertiary: '#9e4300',
  tertiaryContainer: '#c55500',
  onTertiary: '#ffffff',
  tertiaryFixed: '#ffdbcb',
  background: '#faf9fd',
  surface: '#faf9fd',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f4f3f7',
  surfaceContainer: '#efedf1',
  surfaceContainerHigh: '#e9e7eb',
  surfaceContainerHighest: '#e3e2e6',
  onSurface: '#1a1b1e',
  onSurfaceVariant: '#414754',
  outline: '#727785',
  outlineVariant: '#c1c6d6',
  error: '#ba1a1a',
  errorContainer: '#ffdad6',
  onError: '#ffffff',
  inverseSurface: '#2f3033',
  inverseOnSurface: '#f1f0f4',
};

export const fontFamily = 'Inter';

const makeFont = (weight, size, lineHeight, extra = {}) => ({
  fontFamily,
  fontWeight: weight,
  fontSize: size,
  lineHeight,
  ...extra,
});

export const Typography = {
  displayWord: makeFont('700', 40, 48, { letterSpacing: -0.8 }),
  displayWordMobile: makeFont('700', 32, 40, { letterSpacing: -0.64 }),
  headlineMd: makeFont('600', 20, 28),
  bodyLg: makeFont('400', 18, 28),
  bodyMd: makeFont('400', 16, 24),
  labelSm: makeFont('500', 13, 18, { letterSpacing: 0.13 }),
  pronunciation: makeFont('400', 18, 24),
};

export const Spacing = {
  base: 8,
  containerMargin: 20,
  gutter: 16,
  stackSm: 4,
  stackMd: 12,
  stackLg: 24,
};

export const BorderRadius = {
  sm: 4,
  DEFAULT: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

/** Removes the native browser input chrome on web (nested border/outline on focus). */
export const InputStyles = {
  flat: Platform.select({
    web: {
      outlineStyle: 'none',
      outlineWidth: 0,
      borderWidth: 0,
      borderStyle: 'solid',
      borderColor: 'transparent',
      backgroundColor: 'transparent',
      boxShadow: 'none',
      appearance: 'none',
      WebkitAppearance: 'none',
    },
    default: {},
  }),
};
