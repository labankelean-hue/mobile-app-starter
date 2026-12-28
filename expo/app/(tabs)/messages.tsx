import { router } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, RefreshControl, View } from "react-native";

import { Avatar } from "@/components/app/Avatar";
import { Display } from "@/components/app/Display";
import { LoadError, RowSkeletons } from "@/components/app/States";
import { EmptyState } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { useConversations, useMarkRead } from "@/lib/queries";
import { useTabInsets } from "@/lib/tab-insets";
import { timeAgo } from "@/lib/time";

export default function MessagesScreen() {
  const conversations = useConversations();
  const markRead = useMarkRead();
  const pad = useTabInsets();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const list = (conversations.data ?? []).filter((x) => !q || x.title.toLowerCase().includes(q));
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
    <FlatList
      keyboardShouldPersistTaps="handled"
      data={list}
      keyExtractor={(c) => c.id}
      contentContainerStyle={[readable, pad]}
      refreshControl={<RefreshControl refreshing={conversations.isRefetching} onRefresh={() => void conversations.refetch()} />}
      ListHeaderComponent={
        <View className="gap-item px-inset pb-item pt-stack">
          <Display>Messages</Display>
          <Input value={query} onChangeText={setQuery} placeholder="Search conversations" accessibilityLabel="Search conversations" autoCorrect={false} clearButtonMode="while-editing" className="rounded-full bg-card" />
        </View>
      }
      ListEmptyComponent={
        conversations.isPending ? (
          <RowSkeletons />
        ) : conversations.isError ? (
          <LoadError what="your messages" onRetry={() => conversations.refetch()} />
        ) : q ? (
          <Text className="px-inset pt-group text-[17px] text-muted-foreground">{`No conversation matches "${query.trim()}".`}</Text>
        ) : (
          <EmptyState title="No conversations yet" description="Messages with classmates and clubs show up here." action={{ label: "Find people", onPress: () => router.push("/explore") }} />
        )
      }
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${item.title}. ${item.lastMessage}${item.unread ? `. ${item.unread} unread` : ""}${item.online ? ". Online" : ""}`}
          onPress={() => {
            if (item.unread) markRead.mutate(item.id);
            router.push(`/chat/${item.id}`);
          }}
          className="min-h-[72px] flex-row items-center gap-item px-inset py-item active:bg-secondary"
        >
          <Avatar id={item.id} name={item.title} size={52} group={item.isGroup} online={item.online} />
          <View className="flex-1 gap-inline">
            <View className="flex-row items-baseline gap-stack">
              <Text className={`flex-1 text-[17px] ${item.unread ? "font-bold" : "font-semibold"}`} numberOfLines={1}>
                {item.title}
              </Text>
              <Text className="text-[13px] text-muted-foreground">{timeAgo(item.lastAt)}</Text>
            </View>
            <View className="flex-row items-center gap-stack">
              <Text className={`flex-1 text-[15px] ${item.unread ? "text-foreground" : "text-muted-foreground"}`} numberOfLines={1}>
                {item.lastMessage}
              </Text>
              {item.unread ? (
                <View className="min-w-[22px] items-center rounded-full bg-primary px-[6px] py-[2px]">
                  <Text className="text-[13px] font-bold text-primary-foreground">{String(item.unread)}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </Pressable>
      )}
    />
    </KeyboardAvoidingView>
  );
}
