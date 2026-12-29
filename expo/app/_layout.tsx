// Gesture handler must load before navigation modules (Expo Router requirement).
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import Constants from "expo-constants";
import { Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold, useFonts } from "@expo-google-fonts/manrope";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { router, Stack, ThemeProvider, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colorScheme } from "nativewind";
import { useEffect, useLayoutEffect } from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { LovablePreviewErrorReporter } from "../components/lovable-preview-error-reporter";
import { isEmbeddedWeb, LovablePreviewSafeArea } from "../components/lovable-preview-safe-area";
import { LovablePreviewTextSelection } from "../components/lovable-preview-text-selection";
import { LovableSimulatorGuard } from "../components/lovable-simulator-guard";
import { platformStackOptions } from "../components/native/stackOptions";
import { OSBridge } from "../components/os/OSBridge";
import { ExpandHost } from "../components/ui/ExpandCard";
import { ReduceMotionSync, useEntranceReady } from "../lib/motion";
import { shouldRetry } from "../lib/api/client";
import { usingSampleData } from "../lib/data";
import { refreshSession, useSession } from "../lib/session";
import { fonts, navigationThemes, useAppColorScheme, useThemeColors } from "../lib/theme";
import { ToastHost } from "../components/ui/Toast";

// Only Quick view has a document; the phone's type check has no DOM types.
declare const document: {
  documentElement: { classList: { toggle(token: string, force?: boolean): void } };
};

const userInterfaceStyle = Constants.expoConfig?.userInterfaceStyle ?? "light";

// A screen opened directly by a reload gets the home screen under it, so back works.
// Resolved from existing routes: an anchor naming a missing route throws on launch.
const homeRoutes =
  __DEV__ && isEmbeddedWeb
    ? require.context("./", true, /^\.\/(?:(?:\([^/]+\)\/)?index|\([^/]+\)\/_layout)\.[jt]sx?$/)
    : null;

/** Returns the route name of the app's home screen, or undefined when there is no single one. */
function findHomeRoute(routeFiles: string[]): string | undefined {
  const groups = routeFiles
    .filter((file) => /\/index\.[jt]sx?$/.test(file))
    .map((file) => /^\.\/(\([^/]+\))\//.exec(file)?.[1]);
  if (groups.includes(undefined)) return "index";
  if (groups.length !== 1) return undefined;
  // A group without its own _layout names its home route "(group)/index".
  const group = groups[0];
  // Expo Router splits an array group such as "(home,search)" into routes named per member.
  if (group?.includes(",")) return undefined;
  return routeFiles.some((file) => file.startsWith(`./${group}/_layout.`)) ? group : `${group}/index`;
}

// Cached answers stay on screen while a fresh copy loads, so a returning or offline person never sees a blank feed.
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, gcTime: 24 * 60 * 60_000, retry: shouldRetry }, mutations: { retry: false } },
});

export const unstable_settings = {
  get anchor() {
    return homeRoutes ? findHomeRoute(homeRoutes.keys()) : undefined;
  },
};

export default function RootLayout() {
  const scheme = useAppColorScheme();
  const entranceReady = useEntranceReady();
  const colors = useThemeColors();
  const [fontsReady] = useFonts({ Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold });
  const session = useSession();
  const segments = useSegments();

  useEffect(() => {
    void refreshSession();
  }, []);

  // Signed-out users only see the login screen; signed-in users never land on it.
  useEffect(() => {
    // With sample content there are no accounts, so nobody is sent to the login screen.
    if (usingSampleData) {
      if (segments[0] === "login") router.replace("/");
      return;
    }
    if (session === "unknown") return;
    const onAuthScreen = segments[0] === "login";
    if (session === "signed-out" && !onAuthScreen) router.replace("/login");
    else if (session === "signed-in" && onAuthScreen) router.replace("/");
  }, [session, segments]);

  useLayoutEffect(() => {
    // Native applies app.json's userInterfaceStyle itself; on web nothing reads it, so seed NativeWind's store.
    if (Platform.OS !== "web") return;
    colorScheme.set(userInterfaceStyle === "automatic" ? "system" : userInterfaceStyle);
  }, []);

  useLayoutEffect(() => {
    // NativeWind's web store follows the OS while unpinned but only toggles <html>'s `dark` class from set().
    if (Platform.OS !== "web") return;
    document.documentElement.classList.toggle("dark", scheme === "dark");
  }, [scheme]);

  // A few milliseconds on Android and web, while storage answers which screens have had their entrance.
  if (!entranceReady || !fontsReady) return null;

  return (
    // Native gesture components need this root, and Expo Router does not provide it.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
        <LovablePreviewErrorReporter>
          <LovablePreviewSafeArea>
            <LovableSimulatorGuard>
              <ThemeProvider value={navigationThemes[scheme]}>
                <LovablePreviewTextSelection />
                <ReduceMotionSync />
                <OSBridge />
                <StatusBar style="auto" />
                <ExpandHost>
                  <Stack
                    screenOptions={{
                      headerShown: false,
                      ...platformStackOptions,
                      headerShadowVisible: false,
                      headerBackButtonDisplayMode: "minimal",
                      headerTitleStyle: { fontFamily: fonts.bold },
                      headerStyle: Platform.OS === "web" ? { backgroundColor: colors.background } : undefined,
                      contentStyle: { backgroundColor: colors.background },
                    }}
                  >
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen name="login" options={{ headerShown: false }} />
                    <Stack.Screen name="post/[id]" options={{ headerShown: true, title: "Post" }} />
                    <Stack.Screen name="chat/[id]" options={{ headerShown: true, title: "" }} />
                    <Stack.Screen name="notifications" options={{ headerShown: true, title: "Notifications" }} />
                    <Stack.Screen name="settings" options={{ headerShown: true, title: "Settings" }} />
                    <Stack.Screen name="club/[id]" options={{ headerShown: true, title: "" }} />
                    <Stack.Screen name="event/[id]" options={{ headerShown: true, title: "Event" }} />
                    <Stack.Screen name="story/[id]" />
                    <Stack.Screen name="videos" />
                    <Stack.Screen name="user/[id]" options={{ headerShown: true, title: "" }} />
                    <Stack.Screen name="user/people" options={{ headerShown: true, title: "" }} />
                    <Stack.Screen name="edit-profile" options={{ headerShown: true, title: "Edit profile", presentation: "modal" }} />
                    <Stack.Screen name="create-group" options={{ headerShown: true, title: "Create group", presentation: "modal" }} />
                  </Stack>
                </ExpandHost>
                <ToastHost />
              </ThemeProvider>
            </LovableSimulatorGuard>
          </LovablePreviewSafeArea>
        </LovablePreviewErrorReporter>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
