import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, View } from "react-native";

import { Display } from "@/components/app/Display";
import { Highlight } from "@/components/app/Highlight";
import { IconButton } from "@/components/app/IconButton";
import { PostCard, PostSeparator } from "@/components/app/PostCard";
import { LoadError, PostSkeletons } from "@/components/app/States";
import { EmptyState, SegmentedControl } from "@/components/native";
import { TabActionFab } from "@/components/tab-action";
import { Text } from "@/components/ui/Text";
import type { CampusEvent, FeedType } from "@/lib/api/contracts";
import { imageFor } from "@/lib/data/images";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useEvents, useFeed, useNotifications, useToggleAttending } from "@/lib/queries";
import { useTabInsets } from "@/lib/tab-insets";
import { tabAction } from "@/lib/tabs";
import { highlight } from "@/lib/theme";
import { compact, eventTime } from "@/lib/time";

function EventCard({ event }: { event: CampusEvent }) {
  const attend = useToggleAttending();
  const picture = event.image ? imageFor(event.image) : null;
  return (
    <View style={{ width: 232 }} className="gap-stack">
      <View>
        {picture ? (
          <Image source={picture.source} contentFit="cover" transition={200} style={{ width: 232, height: 148, borderRadius: 22 }} className="border-hairline border-foreground/10" />
        ) : null}
        {event.live ? (
          <View className="absolute left-item top-item">
            <Highlight>Live now</Highlight>
          </View>
        ) : null}
      </View>
      <View className="flex-row items-center gap-stack">
        <View className="flex-1">
          <Text className="text-[17px] font-semibold" numberOfLines={1}>
            {event.title}
          </Text>
          <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
            {`${event.live ? event.place : eventTime(event.startsAt)}, ${compact(event.going)} going`}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: event.attending }}
          accessibilityLabel={event.attending ? `Going to ${event.title}` : `Go to ${event.title}`}
          onPress={() => {
            tick();
            attend.mutate(event);
          }}
          className={`min-h-[44px] min-w-[64px] items-center justify-center rounded-control px-item active:opacity-70 ${event.attending ? "bg-primary" : "bg-secondary"}`}
        >
          <Text className={`text-[15px] font-semibold ${event.attending ? "text-primary-foreground" : "text-foreground"}`}>
            {event.attending ? "Going" : "Go"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function FeedScreen() {
  const [type, setType] = useState<FeedType>("for-you");
  const feed = useFeed(type);
  const events = useEvents();
  const notifications = useNotifications();
  const pad = useTabInsets();
  const posts = feed.data?.pages.flatMap((page) => page.items) ?? [];
  const unread = notifications.data?.filter((n) => !n.read).length ?? 0;

  const header = (
    <View className="gap-inset pb-stack">
      <View className="flex-row items-center justify-between px-margin pt-stack">
        <Display>On campus</Display>
        <View>
          <IconButton icon={unread ? "bell.fill" : "bell"} label={unread ? `Notifications, ${unread} new` : "Notifications"} onPress={() => router.push("/notifications")} />
          {unread ? (
            <View pointerEvents="none" style={{ position: "absolute", right: 4, top: 4, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: highlight.fill, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: highlight.ink }} className="text-[11px] font-bold">
                {String(unread)}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
      <FlatList
        horizontal
        data={events.data ?? []}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => <EventCard event={item} />}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
        ListEmptyComponent={events.isPending ? <View style={{ width: 232, height: 200, borderRadius: 22 }} className="bg-muted" /> : undefined}
      />
      <View className="px-margin pt-stack">
        <SegmentedControl
          options={[
            { label: "For you", value: "for-you" },
            { label: "Following", value: "following" },
          ]}
          value={type}
          onChange={setType}
        />
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={posts}
        keyExtractor={(post) => post.id}
        renderItem={({ item }) => <PostCard post={item} />}
        ItemSeparatorComponent={PostSeparator}
        ListHeaderComponent={header}
        ListEmptyComponent={
          feed.isPending ? (
            <PostSkeletons />
          ) : feed.isError ? (
            <LoadError what="the feed" onRetry={() => feed.refetch()} />
          ) : (
            <EmptyState
              title="Nothing here yet"
              description="Posts from people you follow show up here."
              action={{ label: "Find people", onPress: () => router.push("/explore") }}
            />
          )
        }
        ListFooterComponent={feed.isFetchingNextPage ? <ActivityIndicator style={{ padding: 20 }} /> : undefined}
        onEndReached={() => {
          if (feed.hasNextPage && !feed.isFetchingNextPage) feed.fetchNextPage();
        }}
        onEndReachedThreshold={0.6}
        refreshControl={<RefreshControl refreshing={feed.isRefetching && !feed.isFetchingNextPage} onRefresh={() => void feed.refetch()} />}
        contentContainerStyle={[readable, pad]}
      />
      <TabActionFab action={tabAction} />
    </View>
  );
}
