import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";

import { Avatar } from "@/components/app/Avatar";
import { Display } from "@/components/app/Display";
import { EventCard } from "@/components/app/EventCard";
import { Icon } from "@/components/app/Icon";
import { PillButton } from "@/components/app/PillButton";
import { PostCard } from "@/components/app/PostCard";
import { LoadError, RowSkeletons } from "@/components/app/States";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import type { Community, Post, User } from "@/lib/api/contracts";
import { imageFor } from "@/lib/data/images";
import { readable } from "@/lib/layout";
import { useCommunities, useEvents, useFeed, useSearch, useSuggested, useToggleFollow, useToggleJoin, useTrending } from "@/lib/queries";
import { useTabInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";
import { compact } from "@/lib/time";

type Row =
  | { key: string; kind: "heading"; title: string }
  | { key: string; kind: "trending" }
  | { key: string; kind: "people" }
  | { key: string; kind: "events" }
  | { key: string; kind: "videos" }
  | { key: string; kind: "photos" }
  | { key: string; kind: "community"; community: Community }
  | { key: string; kind: "createGroup" }
  | { key: string; kind: "person"; user: User }
  | { key: string; kind: "post"; post: Post }
  | { key: string; kind: "note"; text: string };

const browse: Row[] = [
  { key: "h-trending", kind: "heading", title: "Trending on campus" },
  { key: "trending", kind: "trending" },
  { key: "h-people", kind: "heading", title: "Students to follow" },
  { key: "people", kind: "people" },
  { key: "h-videos", kind: "heading", title: "Campus clips" },
  { key: "videos", kind: "videos" },
  { key: "h-events", kind: "heading", title: "Upcoming events" },
  { key: "events", kind: "events" },
  { key: "h-clubs", kind: "heading", title: "Clubs for you" },
  { key: "create-group", kind: "createGroup" },
];

export default function ExploreScreen() {
  const [query, setQuery] = useState("");
  const c = useThemeColors();
  const searching = query.trim().length > 1;
  const communities = useCommunities();
  const events = useEvents();
  const trending = useTrending();
  const suggested = useSuggested();
  const photos = useFeed("for-you").data?.pages.flatMap((p) => p.items).filter((p) => p.image) ?? [];
  const search = useSearch(query);
  const join = useToggleJoin();
  const follow = useToggleFollow();
  const pad = useTabInsets();

  let rows: Row[] = [];
  if (searching) {
    const r = search.data;
    if (r) {
      if (r.people.length) rows.push({ key: "h-people", kind: "heading", title: "People" }, ...r.people.map((user): Row => ({ key: user.id, kind: "person", user })));
      if (r.communities.length) rows.push({ key: "h-comm", kind: "heading", title: "Clubs" }, ...r.communities.map((community): Row => ({ key: community.id, kind: "community", community })));
      if (r.posts.length) rows.push({ key: "h-posts", kind: "heading", title: "Posts" }, ...r.posts.map((post): Row => ({ key: post.id, kind: "post", post })));
      if (!rows.length) rows = [{ key: "none", kind: "note", text: `Nothing on campus matches "${query.trim()}". Try a name, a club or a course.` }];
    }
  } else if (communities.data) {
    rows = [
      ...browse,
      ...communities.data.map((community): Row => ({ key: community.id, kind: "community", community })),
      { key: "h-photos", kind: "heading", title: "Photos" },
      { key: "photos", kind: "photos" },
    ];
  }
  const loading = searching ? search.isPending : communities.isPending;
  const failed = searching ? search.isError : communities.isError;
  const columns = [photos.filter((_, i) => i % 2 === 0), photos.filter((_, i) => i % 2 === 1)];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <FlatList
        data={rows}
        keyExtractor={(row) => row.key}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[readable, pad]}
        ListHeaderComponent={
          <View className="gap-item px-inset pb-stack pt-stack">
            <Display>Explore</Display>
            <View style={{ boxShadow: c.shadow }} className="flex-row items-center rounded-full bg-card pl-inset">
              <Icon name="search" size={20} color={c.mutedForeground} />
              <Input
                value={query}
                onChangeText={setQuery}
                placeholder="Search people, clubs and posts"
                accessibilityLabel="Search"
                returnKeyType="search"
                autoCapitalize="none"
                autoCorrect={false}
                clearButtonMode="while-editing"
                className="min-h-[52px] flex-1 bg-transparent px-item"
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? <RowSkeletons /> : failed ? <LoadError what={searching ? "search results" : "Explore"} onRetry={() => (searching ? search.refetch() : communities.refetch())} /> : undefined
        }
        renderItem={({ item }) => {
          switch (item.kind) {
            case "heading":
              return (
                <Text accessibilityRole="header" className="px-inset pb-item pt-group text-[20px] font-bold">
                  {item.title}
                </Text>
              );
            case "note":
              return <Text className="px-inset pt-group text-[17px] text-muted-foreground">{item.text}</Text>;
            case "trending":
              return (
                <View className="flex-row flex-wrap gap-stack px-inset">
                  {(trending.data ?? []).map((tag) => (
                    <Pressable key={tag} accessibilityRole="button" accessibilityLabel={`Search ${tag}`} onPress={() => setQuery(tag)} className="min-h-[44px] justify-center rounded-full bg-card px-inset active:opacity-70">
                      <Text className="text-[15px] font-semibold text-primary">{tag}</Text>
                    </Pressable>
                  ))}
                </View>
              );
            case "people":
              return (
                <FlatList
                  horizontal
                  data={suggested.data ?? []}
                  keyExtractor={(u) => u.id}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 12 }}
                  renderItem={({ item: user }) => (
                    <View style={{ width: 156, boxShadow: c.shadow }} className="items-center gap-stack rounded-card bg-card p-inset">
                      <Pressable accessibilityRole="link" accessibilityLabel={`Open ${user.name}'s profile`} onPress={() => router.push(`/user/${user.id}`)} className="items-center gap-stack self-stretch active:opacity-70">
                      <Avatar id={user.id} name={user.name} size={64} />
                      <View className="items-center">
                        <Text className="text-[15px] font-bold" numberOfLines={1}>
                          {user.name}
                        </Text>
                        <Text className="text-center text-[13px] text-muted-foreground" numberOfLines={1}>
                          {`${compact(user.followers)} followers`}
                        </Text>
                      </View>
                      </Pressable>
                      <PillButton on={user.isFollowing} onLabel="Following" offLabel="Follow" label={user.isFollowing ? `Unfollow ${user.name}` : `Follow ${user.name}`} onPress={() => follow.mutate(user)} className="self-stretch" />
                    </View>
                  )}
                />
              );
            case "events":
              return (
                <FlatList
                  horizontal
                  data={events.data ?? []}
                  keyExtractor={(e) => e.id}
                  renderItem={({ item: event }) => <EventCard event={event} />}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 12 }}
                />
              );
            case "videos":
              return (
                <FlatList
                  horizontal
                  data={photos.slice(0, 5)}
                  keyExtractor={(p) => p.id}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
                  renderItem={({ item: post, index }) => (
                    <Pressable accessibilityRole="link" accessibilityLabel={`Video by ${post.author.name}`} onPress={() => router.push({ pathname: "/videos", params: { start: String(index) } })} className="overflow-hidden rounded-card active:opacity-80">
                      <Image source={imageFor(post.image ?? "").source} contentFit="cover" style={{ width: 132, height: 220 }} />
                      <View className="absolute bottom-stack left-stack flex-row items-center gap-inline">
                        <Icon name="play" size={16} color="white" filled />
                        <Text style={{ color: "white" }} className="text-[13px] font-semibold">
                          {compact(post.likes * 7)}
                        </Text>
                      </View>
                    </Pressable>
                  )}
                />
              );
            case "photos":
              return (
                <View className="flex-row gap-stack px-inset">
                  {columns.map((column, i) => (
                    <View key={i} className="flex-1 gap-stack">
                      {column.map((post) => {
                        const picture = imageFor(post.image ?? "");
                        return (
                          <Pressable key={post.id} accessibilityRole="link" accessibilityLabel={`Photo by ${post.author.name}`} onPress={() => router.push(`/post/${post.id}`)} className="active:opacity-80">
                            <Image source={picture.source} contentFit="cover" transition={200} style={{ width: "100%", aspectRatio: picture.ratio, borderRadius: 16 }} />
                          </Pressable>
                        );
                      })}
                    </View>
                  ))}
                </View>
              );
            case "post":
              return (
                <View className="pb-item">
                  <PostCard post={item.post} />
                </View>
              );
            case "person":
              return (
                <View className="min-h-[64px] flex-row items-center gap-item px-inset py-stack">
                  <Pressable accessibilityRole="link" accessibilityLabel={`Open ${item.user.name}'s profile`} onPress={() => router.push(`/user/${item.user.id}`)} className="flex-1 flex-row items-center gap-item active:opacity-70">
                    <Avatar id={item.user.id} name={item.user.name} size={48} />
                    <View className="flex-1">
                      <Text className="text-[16px] font-bold" numberOfLines={1}>
                        {item.user.name}
                      </Text>
                      <Text className="text-[14px] text-muted-foreground" numberOfLines={1}>
                        {item.user.course}
                      </Text>
                    </View>
                  </Pressable>
                  <PillButton on={item.user.isFollowing} onLabel="Following" offLabel="Follow" label={item.user.isFollowing ? `Unfollow ${item.user.name}` : `Follow ${item.user.name}`} onPress={() => follow.mutate(item.user)} />
                </View>
              );
            case "createGroup":
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Create a group"
                  onPress={() => router.push("/create-group")}
                  className="mx-inset mb-item flex-row items-center gap-item rounded-card border border-dashed border-primary/50 bg-card/60 p-inset active:opacity-70"
                >
                  <View className="h-[44px] w-[44px] items-center justify-center rounded-full bg-primary/15">
                    <Icon name="plus" size={22} color={c.primary} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[16px] font-bold">Create a group</Text>
                    <Text className="text-[13px] text-muted-foreground">Start a new club or society</Text>
                  </View>
                </Pressable>
              );
            case "community":
              return (
                <View className="min-h-[64px] flex-row items-center gap-item px-inset py-stack">
                  <Pressable accessibilityRole="link" accessibilityLabel={`${item.community.name}, ${item.community.members} members`} onPress={() => router.push(`/club/${item.community.id}`)} className="flex-1 flex-row items-center gap-item active:opacity-70">
                    <Avatar id={item.community.id} name={item.community.name} size={48} group />
                    <View className="flex-1">
                      <Text className="text-[16px] font-bold" numberOfLines={1}>
                        {item.community.name}
                      </Text>
                      <Text className="text-[14px] text-muted-foreground" numberOfLines={1}>
                        {`${compact(item.community.members)} members`}
                      </Text>
                    </View>
                  </Pressable>
                  <PillButton on={item.community.joined} onLabel="Joined" offLabel="Join" label={item.community.joined ? `Leave ${item.community.name}` : `Join ${item.community.name}`} onPress={() => join.mutate(item.community)} />
                </View>
              );
          }
        }}
      />
    </KeyboardAvoidingView>
  );
}
