import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";

import { Avatar } from "@/components/app/Avatar";
import { Display } from "@/components/app/Display";
import { Icon } from "@/components/app/Icon";
import { IconButton } from "@/components/app/IconButton";
import { PostCard, PostSeparator } from "@/components/app/PostCard";
import { LoadError, PostSkeletons } from "@/components/app/States";
import { EmptyState, SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { imageFor } from "@/lib/data/images";
import { readable } from "@/lib/layout";
import { useBookmarks, useMe, usePostsBy } from "@/lib/queries";
import { useTabInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";
import { compact } from "@/lib/time";

function Stat({ value, label, onPress }: { value: string; label: string; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole={onPress ? "link" : "text"} accessibilityLabel={`${value} ${label}`} disabled={!onPress} onPress={onPress} className="min-h-[44px] flex-1 items-center justify-center active:opacity-60">
      <Text className="text-[20px] font-extrabold">{value}</Text>
      <Text className="text-[13px] text-muted-foreground">{label}</Text>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const [view, setView] = useState<"posts" | "media" | "saved">("posts");
  const c = useThemeColors();
  const me = useMe();
  const mine = usePostsBy(me.data?.id);
  const saved = useBookmarks();
  const list = view === "saved" ? saved : mine;
  const pad = useTabInsets();
  const user = me.data;
  const media = (mine.data ?? []).filter((p) => p.image);

  return (
    <FlatList
      className="flex-1 bg-background"
      data={view === "media" ? [] : (list.data ?? [])}
      keyExtractor={(post) => post.id}
      renderItem={({ item }) => <PostCard post={item} />}
      ItemSeparatorComponent={PostSeparator}
      contentContainerStyle={[readable, pad]}
      ListHeaderComponent={
        <View className="gap-inset px-inset pb-inset pt-stack">
          <View style={{ boxShadow: c.shadow }} className="rounded-card bg-card">
            <LinearGradient colors={[c.primary, c.coral]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ height: 104, borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
              <View className="absolute right-inline top-inline">
                <IconButton icon="settings" label="Settings" color="white" onPress={() => router.push("/settings")} />
              </View>
            </LinearGradient>
            <View className="gap-item px-inset pb-inset">
              <View className="flex-row items-end justify-between" style={{ marginTop: -40 }}>
                <View style={{ borderRadius: 48, borderWidth: 4, borderColor: c.card }}>
                  <Avatar id="me" name={user?.name ?? " "} size={88} />
                </View>
                <Button variant="tinted" className="rounded-full" onPress={() => router.push("/edit-profile")}>
                  Edit profile
                </Button>
              </View>
              <View>
                <View className="flex-row items-center gap-inline">
                  <Display size={24}>{user?.name ?? " "}</Display>
                  {user?.verified ? (
                    <View accessibilityLabel="Verified" accessibilityRole="image">
                      <Icon name="verified" size={20} color={c.primary} />
                    </View>
                  ) : null}
                </View>
                <Text className="text-[14px] text-muted-foreground">{user ? `@${user.handle}, Technical University of Mombasa` : " "}</Text>
              </View>
              {user ? (
                <View className="gap-inline">
                  {user.bio ? <Text className="text-[16px] leading-[23px]">{user.bio}</Text> : null}
                  {user.course ? <Text className="text-[14px] text-muted-foreground">{user.course}</Text> : null}
                </View>
              ) : null}
              <View className="flex-row pt-stack">
                <Stat value={String(mine.data?.length ?? 0)} label="Posts" />
                <Stat value={compact(user?.followers ?? 0)} label="Followers" onPress={user ? () => router.push({ pathname: "/user/people", params: { id: user.id, kind: "followers" } }) : undefined} />
                <Stat value={compact(user?.following ?? 0)} label="Following" onPress={user ? () => router.push({ pathname: "/user/people", params: { id: user.id, kind: "following" } }) : undefined} />
              </View>
            </View>
          </View>
          <SegmentedControl
            options={[
              { label: "Posts", value: "posts" },
              { label: "Media", value: "media" },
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
          <LoadError what={view === "saved" ? "your saved posts" : "your posts"} onRetry={() => list.refetch()} />
        ) : view === "media" && media.length ? (
          <View className="flex-row flex-wrap gap-stack px-inset">
            {media.map((post) => (
              <Pressable key={post.id} accessibilityRole="link" accessibilityLabel="Open your photo post" onPress={() => router.push(`/post/${post.id}`)} style={{ width: "48%" }} className="grow active:opacity-80">
                <Image source={imageFor(post.image ?? "").source} contentFit="cover" style={{ width: "100%", aspectRatio: 1, borderRadius: 16 }} />
              </Pressable>
            ))}
          </View>
        ) : view === "saved" ? (
          <EmptyState title="Nothing saved yet" description="Posts you save from the feed are kept here." action={{ label: "Open the feed", onPress: () => router.push("/") }} />
        ) : (
          <EmptyState title={view === "media" ? "No photos yet" : "No posts yet"} description="What you share with campus shows up here." action={{ label: "Write a post", onPress: () => router.push("/create") }} />
        )
      }
    />
  );
}
