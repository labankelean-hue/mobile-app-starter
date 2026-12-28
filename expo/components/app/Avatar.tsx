import { SymbolView } from "expo-symbols";
import { Text, View } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { avatarHues, displayFont } from "@/lib/theme";

export function Avatar({ id, name, size = 40, group }: { id: string; name: string; size?: number; group?: boolean }) {
  const hue = avatarHues[[...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % avatarHues.length];
  const initials = name.split(" ").slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return (
    <View
      accessible={false}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: hue, alignItems: "center", justifyContent: "center" }}
    >
      {group ? (
        <SymbolView {...symbolProps("person.2.fill")} size={size * 0.5} tintColor="white" />
      ) : (
        <Text style={{ color: "white", fontFamily: displayFont.bold, fontSize: Math.max(12, size * 0.38) }}>{initials}</Text>
      )}
    </View>
  );
}
