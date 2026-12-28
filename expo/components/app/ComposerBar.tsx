import { useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Input } from "@/components/ui/Input";

import { IconButton } from "./IconButton";

/** The typing bar at the bottom of a conversation or a post's comments. */
export function ComposerBar({ placeholder, onSend, onPhoto, photoDisabled }: { placeholder: string; onSend: (text: string) => void; onPhoto?: () => void; photoDisabled?: boolean }) {
  const [text, setText] = useState("");
  const insets = useSafeAreaInsets();
  const ready = text.trim().length > 0;
  return (
    <View style={{ paddingBottom: Math.max(insets.bottom, 8) }} className="flex-row items-end gap-inline border-t-hairline border-border bg-background px-stack pt-stack">
      {onPhoto ? (
        <IconButton icon="photo" label={photoDisabled ? "Photos need the newest version of the app" : "Send a photo"} onPress={onPhoto} disabled={photoDisabled} />
      ) : null}
      <Input
        value={text}
        onChangeText={setText}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        multiline
        rows={1}
        className="max-h-[120px] flex-1 rounded-card"
      />
      <IconButton
        icon="paperplane.fill"
        label="Send"
        active={ready}
        disabled={!ready}
        onPress={() => {
          onSend(text.trim());
          setText("");
        }}
      />
    </View>
  );
}
