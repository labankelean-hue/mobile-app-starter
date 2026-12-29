import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import { FlatList, KeyboardAvoidingView, Platform, View } from "react-native";

import { ComposerBar } from "@/components/app/ComposerBar";
import { LoadError, RowSkeletons } from "@/components/app/States";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { canPickPhoto, pickPhoto } from "@/lib/pick-photo";
import { useConversations, useMe, useMessages, useSendMessage } from "@/lib/queries";

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const conversation = useConversations().data?.find((c) => c.id === id);
  const messages = useMessages(id);
  const send = useSendMessage(id);
  const toast = useToast();
  const meId = useMe().data?.id;
  // Newest first: the list is inverted, so the latest message sits above the typing bar.
  const items = [...(messages.data ?? [])].reverse();
  const lastMine = items.find((m) => m.authorId === meId);
  const nameOf = (authorId: string) => conversation?.members.find((u) => u.id === authorId)?.name.split(" ")[0] ?? "";

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 96 : 0} className="bg-background">
      <Stack.Screen options={{ title: conversation?.title ?? "" }} />
      {messages.isPending ? (
        <View className="flex-1">
          <RowSkeletons count={4} />
        </View>
      ) : messages.isError ? (
        <View className="flex-1">
          <LoadError what="this conversation" onRetry={() => messages.refetch()} />
        </View>
      ) : (
        <FlatList
          inverted
          data={items}
          keyExtractor={(m) => m.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[readable, { paddingHorizontal: 16, paddingVertical: 12, gap: 8 }]}
          renderItem={({ item }) => {
            const mine = item.authorId === meId;
            return (
              <View className={mine ? "items-end" : "items-start"}>
                {!mine && conversation?.isGroup ? <Text className="pb-inline pl-item text-[13px] text-muted-foreground">{nameOf(item.authorId)}</Text> : null}
                <View style={{ maxWidth: "80%" }} className={`overflow-hidden rounded-card ${mine ? "bg-primary" : "bg-card"}`}>
                  {item.image ? <Image source={{ uri: item.image }} contentFit="cover" style={{ width: 220, height: 220 }} accessibilityLabel="Photo" /> : null}
                  {item.body ? <Text className={`px-inset py-stack text-[17px] leading-[22px] ${mine ? "text-primary-foreground" : "text-foreground"}`}>{item.body}</Text> : null}
                </View>
                {item.id === lastMine?.id ? <Text className="pr-inline pt-inline text-[13px] text-muted-foreground">{item.seen ? "Seen" : "Sent"}</Text> : null}
              </View>
            );
          }}
        />
      )}
      <ComposerBar
        placeholder="Message"
        onSend={(body) => send.mutate({ body, image: null })}
        photoDisabled={!canPickPhoto}
        onPhoto={async () => {
          try {
            const uri = await pickPhoto();
            if (uri) send.mutate({ body: "", image: uri });
          } catch {
            toast.show({ message: "Couldn't open your photos. Allow photo access in Settings and try again." });
          }
        }}
      />
    </KeyboardAvoidingView>
  );
}
