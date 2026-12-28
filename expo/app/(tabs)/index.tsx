import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, View } from "react-native";

import { Avatar } from "@/components/app/Avatar";
import { Display } from "@/components/app/Display";
import { EventCard } from "@/components/app/EventCard";
import { Icon } from "@/components/app/Icon";
import { IconButton } from "@/components/app/IconButton";
import { PostCard, PostSeparator } from "@/components/app/PostCard";
import { LoadError, PostSkeletons } from "@/components/app/States";
import { EmptyState, SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import type { FeedType, Story } from "@/lib/api/contracts";
import { readable } from "@/lib/layout";
import { useEvents, useFeed, useMe, useNotifications, useStories } from "@/lib/queries";
import { useTabInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";

function StoryBubble({ story }: { story: Story }) {
  const c = useThemeColors();
  const avatar = <Avatar id={story.avatarId} name={story.name} size={56} group={story.isClub} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={story.own ? "Add to your story" : `${story.name}'s story`}
      onPress={() => router.push(story.own ? "/create" : `/story/${story.id}`)}
      style={{ width: 72 }}
      className="items-center gap-inline active:opacity-70"
    >
      {story.own ? (
        <View style={{ width: 68, height: 68, borderRadius: 34, borderWidth: 2, borderColor: c.border }} className="items-center justify-center">
          {avatar}
          <View style={{ position: "absolute", right: 0, bottom: 0, width: 22, height: 22, borderRadius: 11, backgroundColor: c.primary, borderWidth: 2, borderColor: c.background }} className="items-center justify-center">
            <Icon name="plus" size={12} color={c.primaryForeground} />
          </View>
        </View>
      ) : (
        <LinearGradient colors={[c.primary, c.coral]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 68, height: 68, borderRadius: 34, padding: 3 }}>
          <View style={{ flex: 1, borderRadius: 31, backgroundColor: c.background }} className="items-center justify-center">
            {avatar}
          </View>
        </LinearGradient>
      )}
      <Text className="text-[12px] text-muted-foreground" numberOfLines={1}>
        {story.name}
      </Text>
    </Pressable>
  );
}

export default function HomeScreen() {
  const [type, setType] = useState<FeedType>("for-you");
  const c = useThemeColors();
  const feed = useFeed(type);
  const events = useEvents();
  const stories = useStories();
  const me = useMe();
  const notifications = useNotifications();
  const pad = useTabInsets();
  const posts = feed.data?.pages.flatMap((page) => page.items) ?? [];
  const unread = notifications.data?.filter((n) => !n.read).length ?? 0;

  const header = (
    <View className="gap-inset pb-inline">
      <View className="flex-row items-center px-inset pt-stack">
        <View className="flex-1 flex-row items-baseline">
          <Display size={24} style={{ color: c.navy }}>TUM </Display>
          <Display size={24} style={{ color: c.primary }}>Connect</Display>
        </View>
        <IconButton icon="search" label="Search" onPress={() => router.push("/explore")} />
        <View>
          <IconButton icon="bell" label={unread ? `Notifications, ${unread} new` : "Notifications"} onPress={() => router.push("/notifications")} />
          {unread ? <View pointerEvents="none" style={{ position: "absolute", right: 9, top: 9, width: 10, height: 10, borderRadius: 5, backgroundColor: c.coral, borderWidth: 2, borderColor: c.background }} /> : null}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Your profile" onPress={() => router.push("/profile")} className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-70">
          <Avatar id="me" name={me.data?.name ?? " "} size={32} />
        </Pressable>
      </View>
      <FlatList
        horizontal
        data={stories.data ?? []}
        keyExtractor={(s) => s.id}
        renderItem={({ item }) => <StoryBubble story={item} />}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        ListEmptyComponent={stories.isPending ? <View style={{ width: 68, height: 68, borderRadius: 34 }} className="bg-muted" /> : undefined}
      />
      <View className="px-inset">
        <SegmentedControl
          options={[
            { label: "For You", value: "for-you" },
            { label: "Following", value: "following" },
            { label: "Campus", value: "campus" },
          ]}
          value={type}
          onChange={setType}
        />
      </View>
      {type === "campus" ? (
        <View className="gap-item">
          <Text accessibilityRole="header" className="px-inset text-[17px] font-bold">
            Upcoming events
          </Text>
          <FlatList
            horizontal
            data={events.data ?? []}
            keyExtractor={(e) => e.id}
            renderItem={({ item }) => <EventCard event={item} />}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 12 }}
          />
          <Text accessibilityRole="header" className="px-inset text-[17px] font-bold">
            Club announcements
          </Text>
        </View>
      ) : null}
    </View>
  );

  return (
    <FlatList
      className="flex-1 bg-background"
      data={posts}
      keyExtractor={(post) => post.id}
      renderItem={({ item }) => <PostCard post={item} />}
      ItemSeparatorComponent={PostSeparator}
      ListHeaderComponent={header}
      ListHeaderComponentStyle={{ marginBottom: 12 }}
      ListEmptyComponent={
        feed.isPending ? (
          <PostSkeletons />
        ) : feed.isError ? (
          <LoadError what="the feed" onRetry={() => feed.refetch()} />
        ) : (
          <EmptyState title="Nothing here yet" description="Posts from people you follow show up here." action={{ label: "Find people", onPress: () => router.push("/explore") }} />
        )
      }
      ListFooterComponent={feed.isFetchingNextPage ? <ActivityIndicator style={{ padding: 20 }} /> : undefined}
      onEndReached={() => {
        if (feed.hasNextPage && !feed.isFetchingNextPage) feed.fetchNextPage();
      }}
      onEndReachedThreshold={0.6}
      refreshControl={<RefreshControl refreshing={feed.isRefetching && !feed.isFetchingNextPage} onRefresh={() => void feed.refetch()} tintColor={c.primary} />}
      contentContainerStyle={[readable, pad]}
    />
  );
}
