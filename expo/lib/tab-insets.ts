import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

/** Padding for a tab screen's scroll content. The iPhone tab bar insets it natively; Android and Quick view do not. */
export function useTabInsets() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    paddingTop: Platform.OS === "ios" ? 0 : insets.top,
    paddingBottom: Platform.OS === "web" ? clearance : 88,
  };
}
