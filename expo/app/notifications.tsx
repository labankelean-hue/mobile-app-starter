import { router } from "expo-router";
import { useEffect } from "react";
import { FlatList, Pressable, View } from "react-native";

import { Avatar } from "@/components/app/Avatar";
import { LoadError, RowSkeletons } from "@/components/app/States";
import { EmptyState } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { useMarkNotificationsRead, useNotifications } from "@/lib/queries";
import { highlight } from "@/lib/theme";
import { timeAgo } from "@/lib/time";

export default function NotificationsScreen() {
  const notifications = useNotifications();
  const markRead = useMarkNotificationsRead();
  const loaded = notifications.isSuccess;

  // New ones stay marked while this screen is open, and count as read once it closes.
  useEffect(() => {
    if (!loaded) return;
    return () => markRead.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  return (
    <FlatList
      className="flex-1 bg-background"
      data={notifications.data ?? []}
      keyExtractor={(n) => n.id}
      contentContainerStyle={[readable, { paddingBottom: 32 }]}
      ItemSeparatorComponent={() => <View className="ml-[72px] h-hairline bg-border" />}
      ListEmptyComponent={
        notifications.isPending ? (
          <RowSkeletons />
        ) : notifications.isError ? (
          <LoadError what="your notifications" onRetry={() => notifications.refetch()} />
        ) : (
          <EmptyState title="All quiet" description="Likes, comments and follows show up here." action={{ label: "Open the feed", onPress: () => router.back() }} />
        )
      }
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole={item.postId ? "link" : "text"}
          accessibilityLabel={`${item.read ? "" : "New. "}${item.actor.name} ${item.text}`}
          disabled={!item.postId}
          onPress={() => router.push(`/post/${item.postId}`)}
          className="min-h-[64px] flex-row items-center gap-item px-margin py-item active:bg-secondary"
        >
          <Avatar id={item.actor.id} name={item.actor.name} />
          <Text className="flex-1 text-[15px] leading-[21px]">
            <Text className="text-[15px] font-semibold">{item.actor.name}</Text>
            {` ${item.text}`}
            <Text className="text-[13px] text-muted-foreground">{`  ${timeAgo(item.createdAt)}`}</Text>
          </Text>
          {item.read ? null : <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: highlight.fill, transform: [{ rotate: "-8deg" }] }} />}
        </Pressable>
      )}
    />
  );
}
