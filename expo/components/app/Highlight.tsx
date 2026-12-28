import { Text, View } from "react-native";

import { highlight } from "@/lib/theme";

/** A word run over with the highlighter: community names, what is live, what is new. */
export function Highlight({ children }: { children: string }) {
  return (
    <View style={{ backgroundColor: highlight.fill, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 1, alignSelf: "flex-start", transform: [{ rotate: "-1deg" }] }}>
      <Text style={{ color: highlight.ink, fontSize: 13, lineHeight: 18, fontWeight: "600" }}>{children}</Text>
    </View>
  );
}
