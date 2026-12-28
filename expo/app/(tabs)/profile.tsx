import { router } from "expo-router";
import { useState } from "react";
import { FlatList, View } from "react-native";

import { Avatar } from "@/components/app/Avatar";
import { Display } from "@/components/app/Display";
import { IconButton } from "@/components/app/IconButton";
import { PostCard, PostSeparator } from "@/components/app/PostCard";
import { LoadError, PostSkeletons } from "@/components/app/States";
import { EmptyState, SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { useBookmarks, useMe, usePostsBy } from "@/lib/queries";
import { useTabInsets } from "@/lib/tab-insets";
import { compact } from "@/lib/time";

export default function ProfileScreen() {
  const [view, setView] = useState<"posts" | "saved">("posts");
  const me = useMe();
  const mine = usePostsBy("me");
  const saved = useBookmarks();
  const list = view === "posts" ? mine : saved;
  const pad = useTabInsets();
  const user = me.data;

  return (
    <FlatList
      className="flex-1 bg-background"
      data={list.data ?? []}
      keyExtractor={(post) => post.id}
      renderItem={({ item }) => <PostCard post={item} />}
      ItemSeparatorComponent={PostSeparator}
      contentContainerStyle={[readable, pad]}
      ListHeaderComponent={
        <View className="gap-inset px-margin pb-stack pt-stack">
          <View className="flex-row items-start justify-between">
            <Avatar id="me" name={user?.name ?? " "} size={80} />
            <IconButton icon="gearshape" label="Settings" onPress={() => router.push("/settings")} />
          </View>
          <View className="gap-inline">
            <Display size={28}>{user?.name ?? " "}</Display>
            <Text className="text-[15px] text-muted-foreground">{user ? `@${user.handle}` : " "}</Text>
          </View>
          {user ? (
            <View className="gap-stack">
              <Text className="text-[17px] leading-[24px]">{user.bio}</Text>
              <Text className="text-[15px] text-muted-foreground">{user.course}</Text>
              <View className="flex-row gap-inset">
                <Text className="text-[15px] text-muted-foreground">
                  <Text className="text-[15px] font-bold">{compact(user.followers)}</Text> followers
                </Text>
                <Text className="text-[15px] text-muted-foreground">
                  <Text className="text-[15px] font-bold">{compact(user.following)}</Text> following
                </Text>
              </View>
            </View>
          ) : null}
          <SegmentedControl
            options={[
              { label: "Posts", value: "posts" },
              { label: "Saved", value: "saved" },
            ]}
            value={view}
            onChange={setView}
          />
        </View>
      }
      ListEmptyComponent={
        list.isPending ? (
          <PostSkeletons count={2} />
        ) : list.isError ? (
          <LoadError what={view === "posts" ? "your posts" : "your saved posts"} onRetry={() => list.refetch()} />
        ) : view === "posts" ? (
          <EmptyState title="No posts yet" description="What you share with campus shows up here." action={{ label: "Write a post", onPress: () => router.push("/compose") }} />
        ) : (
          <EmptyState title="Nothing saved yet" description="Posts you save from the feed are kept here." action={{ label: "Open the feed", onPress: () => router.push("/") }} />
        )
      }
    />
  );
}
