import { View } from "react-native";

import { Text } from "@/components/ui/Text";
import { avatarHues, useThemeColors } from "@/lib/theme";

import { Icon } from "./Icon";

export function Avatar({ id, name, size = 40, group, online }: { id: string; name: string; size?: number; group?: boolean; online?: boolean }) {
  const c = useThemeColors();
  const hue = avatarHues[[...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % avatarHues.length];
  const initials = name.trim().split(" ").slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
  const dot = Math.max(12, Math.round(size * 0.28));
  return (
    <View accessible={false} style={{ width: size, height: size }}>
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: hue, alignItems: "center", justifyContent: "center" }}>
        {group ? (
          <Icon name="users" size={size * 0.46} color="white" />
        ) : (
          <Text style={{ color: "white", fontSize: Math.max(12, size * 0.36) }} className="font-bold">
            {initials}
          </Text>
        )}
      </View>
      {online ? (
        <View style={{ position: "absolute", right: 0, bottom: 0, width: dot, height: dot, borderRadius: dot / 2, backgroundColor: c.online, borderWidth: 2, borderColor: c.background }} />
      ) : null}
    </View>
  );
}
