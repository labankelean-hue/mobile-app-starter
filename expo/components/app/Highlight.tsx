import { View } from "react-native";

import { Text } from "@/components/ui/Text";
import { useThemeColors } from "@/lib/theme";

/** A small label on a post or a card: a club name in a soft blue, or what is live in coral. */
export function Highlight({ children, tone = "soft" }: { children: string; tone?: "soft" | "live" }) {
  const c = useThemeColors();
  const live = tone === "live";
  return (
    <View style={{ backgroundColor: live ? c.coral : c.primaryTint, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: "flex-start" }}>
      <Text style={{ color: live ? c.navy === c.foreground ? c.background : c.navy : c.primary }} className="text-[13px] font-semibold" numberOfLines={1}>
        {children}
      </Text>
    </View>
  );
}
