import { router } from "expo-router";
import { FlatList, Pressable, RefreshControl, View } from "react-native";

import { Avatar } from "@/components/app/Avatar";
import { Display } from "@/components/app/Display";
import { LoadError, RowSkeletons } from "@/components/app/States";
import { EmptyState } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { useConversations, useMarkRead } from "@/lib/queries";
import { useTabInsets } from "@/lib/tab-insets";
import { timeAgo } from "@/lib/time";

export default function MessagesScreen() {
  const conversations = useConversations();
  const markRead = useMarkRead();
  const pad = useTabInsets();
  return (
    <FlatList
      className="flex-1 bg-background"
      data={conversations.data ?? []}
      keyExtractor={(c) => c.id}
      contentContainerStyle={[readable, pad]}
      refreshControl={<RefreshControl refreshing={conversations.isRefetching} onRefresh={() => void conversations.refetch()} />}
      ListHeaderComponent={
        <View className="px-margin pb-item pt-stack">
          <Display>Messages</Display>
        </View>
      }
      ListEmptyComponent={
        conversations.isPending ? (
          <RowSkeletons />
        ) : conversations.isError ? (
          <LoadError what="your messages" onRetry={() => conversations.refetch()} />
        ) : (
          <EmptyState title="No conversations yet" description="Messages with classmates and clubs show up here." action={{ label: "Find people", onPress: () => router.push("/explore") }} />
        )
      }
      ItemSeparatorComponent={() => <View className="ml-[80px] h-hairline bg-border" />}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${item.title}. ${item.lastMessage}${item.unread ? `. ${item.unread} unread` : ""}`}
          onPress={() => {
            if (item.unread) markRead.mutate(item.id);
            router.push(`/chat/${item.id}`);
          }}
          className="min-h-[72px] flex-row items-center gap-item px-margin py-item active:bg-secondary"
        >
          <Avatar id={item.id} name={item.title} size={48} group={item.isGroup} />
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
  );
}
