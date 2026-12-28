import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";

import { Avatar } from "@/components/app/Avatar";
import { Display } from "@/components/app/Display";
import { PostCard } from "@/components/app/PostCard";
import { LoadError, RowSkeletons } from "@/components/app/States";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import type { CampusEvent, Community, Post, User } from "@/lib/api/contracts";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useCommunities, useEvents, useSearch, useToggleAttending, useToggleJoin } from "@/lib/queries";
import { useTabInsets } from "@/lib/tab-insets";
import { compact, eventTime } from "@/lib/time";

type Row =
  | { key: string; kind: "heading"; title: string }
  | { key: string; kind: "community"; community: Community }
  | { key: string; kind: "event"; event: CampusEvent }
  | { key: string; kind: "person"; user: User }
  | { key: string; kind: "post"; post: Post }
  | { key: string; kind: "note"; text: string };

function PillButton({ on, onLabel, offLabel, label, onPress }: { on: boolean; onLabel: string; offLabel: string; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: on }}
      onPress={() => {
        tick();
        onPress();
      }}
      className={`min-h-[44px] min-w-[76px] items-center justify-center rounded-control px-item active:opacity-70 ${on ? "bg-secondary" : "bg-primary"}`}
    >
      <Text className={`text-[15px] font-semibold ${on ? "text-foreground" : "text-primary-foreground"}`}>{on ? onLabel : offLabel}</Text>
    </Pressable>
  );
}

export default function ExploreScreen() {
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 1;
  const communities = useCommunities();
  const events = useEvents();
  const search = useSearch(query);
  const join = useToggleJoin();
  const attend = useToggleAttending();
  const pad = useTabInsets();

  let rows: Row[] = [];
  if (searching) {
    const r = search.data;
    if (r) {
      if (r.people.length) rows.push({ key: "h-people", kind: "heading", title: "People" }, ...r.people.map((user): Row => ({ key: user.id, kind: "person", user })));
      if (r.communities.length) rows.push({ key: "h-comm", kind: "heading", title: "Communities" }, ...r.communities.map((community): Row => ({ key: community.id, kind: "community", community })));
      if (r.posts.length) rows.push({ key: "h-posts", kind: "heading", title: "Posts" }, ...r.posts.map((post): Row => ({ key: post.id, kind: "post", post })));
      if (!rows.length) rows = [{ key: "none", kind: "note", text: `Nothing on campus matches "${query.trim()}". Try a name, a club or a course.` }];
    }
  } else {
    if (communities.data) rows.push({ key: "h-comm", kind: "heading", title: "Communities" }, ...communities.data.map((community): Row => ({ key: community.id, kind: "community", community })));
    if (events.data) rows.push({ key: "h-events", kind: "heading", title: "Coming up" }, ...events.data.map((event): Row => ({ key: event.id, kind: "event", event })));
  }
  const loading = searching ? search.isPending : communities.isPending || events.isPending;
  const failed = searching ? search.isError : communities.isError || events.isError;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <FlatList
        data={rows}
        keyExtractor={(row) => row.key}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[readable, pad]}
        ListHeaderComponent={
          <View className="gap-item px-margin pb-stack pt-stack">
            <Display>Explore</Display>
            <Input
              value={query}
              onChangeText={setQuery}
              placeholder="Search people, clubs and posts"
              accessibilityLabel="Search"
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <RowSkeletons />
          ) : failed ? (
            <LoadError
              what={searching ? "search results" : "communities and events"}
              onRetry={() => {
                if (searching) search.refetch();
                else {
                  communities.refetch();
                  events.refetch();
                }
              }}
            />
          ) : undefined
        }
        renderItem={({ item }) => {
          switch (item.kind) {
            case "heading":
              return (
                <Text accessibilityRole="header" className="px-margin pb-stack pt-group text-[22px] font-bold">
                  {item.title}
                </Text>
              );
            case "note":
              return <Text className="px-margin pt-group text-[17px] text-muted-foreground">{item.text}</Text>;
            case "post":
              return <PostCard post={item.post} />;
            case "person":
              return (
                <View className="min-h-[64px] flex-row items-center gap-item px-margin py-stack">
                  <Avatar id={item.user.id} name={item.user.name} size={48} />
                  <View className="flex-1">
                    <Text className="text-[17px] font-semibold" numberOfLines={1}>
                      {item.user.name}
                    </Text>
                    <Text className="text-[15px] text-muted-foreground" numberOfLines={1}>
                      {item.user.course}
                    </Text>
                  </View>
                </View>
              );
            case "community":
              return (
                <View className="min-h-[64px] flex-row items-center gap-item px-margin py-stack">
                  <Avatar id={item.community.id} name={item.community.name} size={48} group />
                  <View className="flex-1">
                    <Text className="text-[17px] font-semibold" numberOfLines={1}>
                      {item.community.name}
                    </Text>
                    <Text className="text-[15px] text-muted-foreground" numberOfLines={1}>
                      {`${compact(item.community.members)} members`}
                    </Text>
                  </View>
                  <PillButton
                    on={item.community.joined}
                    onLabel="Joined"
                    offLabel="Join"
                    label={item.community.joined ? `Leave ${item.community.name}` : `Join ${item.community.name}`}
                    onPress={() => join.mutate(item.community)}
                  />
                </View>
              );
            case "event":
              return (
                <View className="min-h-[64px] flex-row items-center gap-item px-margin py-stack">
                  <View className="flex-1">
                    <Text className="text-[17px] font-semibold" numberOfLines={1}>
                      {item.event.title}
                    </Text>
                    <Text className="text-[15px] text-muted-foreground" numberOfLines={1}>
                      {`${item.event.live ? "Live now" : eventTime(item.event.startsAt)}, ${item.event.place}`}
                    </Text>
                  </View>
                  <PillButton
                    on={item.event.attending}
                    onLabel="Going"
                    offLabel="Go"
                    label={item.event.attending ? `Going to ${item.event.title}` : `Go to ${item.event.title}`}
                    onPress={() => attend.mutate(item.event)}
                  />
                </View>
              );
          }
        }}
      />
    </KeyboardAvoidingView>
  );
}
