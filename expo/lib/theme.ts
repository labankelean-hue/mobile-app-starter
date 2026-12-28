import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f7f8fc",
    foreground: "#171b2d",
    card: "#ffffff",
    cardForeground: "#171b2d",
    primary: "#426bff",
    primaryForeground: "#ffffff",
    secondary: "#eceff7",
    secondaryForeground: "#171b2d",
    muted: "#eceff7",
    mutedForeground: "#666e82",
    destructive: "#d62839",
    destructiveForeground: "#ffffff",
    border: "#e4e7f0",
    input: "#eceff7",
    primaryTint: "#dfe6ff",
    navy: "#101b36",
    coral: "#ff6b6b",
    like: "#e5484d",
    online: "#1f9d55",
    shadow: "0px 1px 2px rgba(16,27,54,0.04), 0px 10px 24px rgba(16,27,54,0.06)",
  },
  dark: {
    background: "#0b1020",
    foreground: "#f2f4fb",
    card: "#151c33",
    cardForeground: "#f2f4fb",
    primary: "#7a97ff",
    primaryForeground: "#0b1020",
    secondary: "#1d2542",
    secondaryForeground: "#f2f4fb",
    muted: "#1d2542",
    mutedForeground: "#a0a8bd",
    destructive: "#ff6b6b",
    destructiveForeground: "#0b1020",
    border: "#262f4d",
    input: "#1d2542",
    primaryTint: "#232f5c",
    navy: "#f2f4fb",
    coral: "#ff6b6b",
    like: "#ff6b6b",
    online: "#4ccf83",
    shadow: "0px 0px 0px rgba(0,0,0,0)",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

// The idea: the digital home of the TUM community — navy for the brand, electric blue for what you can do, coral for what is alive.
// Beyond the semantic tokens, each scheme carries: `navy` (brand ink), `coral` (live, unread), `like` (coral dark enough for an
// icon on white), `online`, `primaryTint` and `shadow` (the one depth style for cards; none in the dark).
/** Avatar grounds: one lightness and chroma, the hue picked from the person's id. */
export const avatarHues = ["#4f7fd9", "#b0649f", "#3f9a8a", "#c2743f", "#7a72d6", "#5f9a4c"] as const;
/** Manrope, loaded in app/_layout.tsx. A custom face needs one family name per weight. */
export const fonts = { medium: "Manrope_500Medium", semibold: "Manrope_600SemiBold", bold: "Manrope_700Bold", heavy: "Manrope_800ExtraBold" } as const;
