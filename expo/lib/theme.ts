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
    background: "#ffffff",
    foreground: "#11132a",
    card: "#f4f5f9",
    cardForeground: "#11132a",
    primary: "#2b3fd6",
    primaryForeground: "#ffffff",
    secondary: "#ecedf3",
    secondaryForeground: "#11132a",
    muted: "#ecedf3",
    mutedForeground: "#5b5e76",
    destructive: "#c8102e",
    destructiveForeground: "#ffffff",
    border: "#e4e5ec",
    input: "#ecedf3",
    primaryTint: "#dfe3fa",
  },
  dark: {
    background: "#0b0d1a",
    foreground: "#f2f3fa",
    card: "#171a2c",
    cardForeground: "#f2f3fa",
    primary: "#8c9bff",
    primaryForeground: "#0b0d1a",
    secondary: "#1f2338",
    secondaryForeground: "#f2f3fa",
    muted: "#1f2338",
    mutedForeground: "#a2a6c0",
    destructive: "#ff6b6b",
    destructiveForeground: "#0b0d1a",
    border: "#2a2e46",
    input: "#1f2338",
    primaryTint: "#252b55",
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

// The idea: a campus noticeboard — notes in ballpoint blue, what is new or live run over with a highlighter. Motion verb: pin.
/** Highlighter lime and the ink set on it; the same in light and dark, as a marker is. */
export const highlight = { fill: "#d9f24b", ink: "#14162b" } as const;
/** Avatar grounds: one lightness and chroma, the hue picked from the person's id. */
export const avatarHues = ["#4f7fd9", "#b0649f", "#3f9a8a", "#c2743f", "#7a72d6", "#5f9a4c"] as const;
/** Display face (Bricolage Grotesque), loaded in app/_layout.tsx. */
export const displayFont = { bold: "BricolageGrotesque_700Bold", heavy: "BricolageGrotesque_800ExtraBold" } as const;
