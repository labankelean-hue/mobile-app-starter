import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/app/Avatar";
import { Display } from "@/components/app/Display";
import { Icon } from "@/components/app/Icon";
import { IconButton } from "@/components/app/IconButton";
import { PillButton } from "@/components/app/PillButton";
import { PostCard, PostSeparator } from "@/components/app/PostCard";
import { LoadError, PostSkeletons } from "@/components/app/States";
import { AnchoredMenu } from "@/components/native/AnchoredMenu";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { useBlockUser, useMe, usePostsBy, useToggleFollow, useUser } from "@/lib/queries";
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

/** Someone else's profile: who they are, Follow, their followers and their posts. */
export default function UserScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const toast = useToast();
  const me = useMe().data;
  const profile = useUser(id);
  const posts = usePostsBy(id);
  const follow = useToggleFollow();
  const block = useBlockUser();
  const [menu, setMenu] = useState(false);
  const user = profile.data;
  const self = !!me && me.id === id;

  return (
    <FlatList
      className="flex-1 bg-background"
      data={user ? (posts.data ?? []) : []}
      keyExtractor={(p) => p.id}
      renderItem={({ item }) => <PostCard post={item} />}
      ItemSeparatorComponent={PostSeparator}
      contentContainerStyle={[readable, { paddingBottom: insets.bottom + 32 }]}
      ListHeaderComponent={
        <View className="p-inset">
          <Stack.Screen options={{ title: user ? `@${user.handle}` : "" }} />
          {user ? (
            <View style={{ boxShadow: c.shadow }} className="gap-item rounded-card bg-card p-inset">
              <View className="flex-row items-center gap-item">
                <Avatar id={user.id} name={user.name} size={76} />
                <View className="flex-1">
                  <View className="flex-row items-center gap-inline">
                    <Display size={22} className="shrink">
                      {user.name}
                    </Display>
                    {user.verified ? (
                      <View accessibilityLabel="Verified" accessibilityRole="image">
                        <Icon name="verified" size={18} color={c.primary} />
                      </View>
                    ) : null}
                  </View>
                  <Text className="text-[14px] text-muted-foreground">{`@${user.handle}`}</Text>
                </View>
                {self ? null : (
                  <View>
                    <IconButton icon="more" label="More" onPress={() => setMenu(true)} />
                    <AnchoredMenu
                      open={menu}
                      onClose={() => setMenu(false)}
                      items={[
                        {
                          label: `Block ${user.name.split(" ")[0]}`,
                          icon: "xmark.circle",
                          destructive: true,
                          onPress: () => {
                            block.mutate(user.id);
                            toast.show({ message: `Blocked ${user.name}. Their posts are hidden.` });
                            router.back();
                          },
                        },
                      ]}
                    />
                  </View>
                )}
              </View>
              {user.bio ? <Text className="text-[16px] leading-[23px]">{user.bio}</Text> : null}
              {user.course ? <Text className="text-[14px] text-muted-foreground">{user.course}</Text> : null}
              <View className="flex-row">
                <Stat value={String(posts.data?.length ?? 0)} label="Posts" />
                <Stat value={compact(user.followers)} label="Followers" onPress={() => router.push({ pathname: "/user/people", params: { id: user.id, kind: "followers", name: user.name } })} />
                <Stat value={compact(user.following)} label="Following" onPress={() => router.push({ pathname: "/user/people", params: { id: user.id, kind: "following", name: user.name } })} />
              </View>
              {self ? null : (
                <PillButton on={user.isFollowing} onLabel="Following" offLabel="Follow" label={user.isFollowing ? `Unfollow ${user.name}` : `Follow ${user.name}`} onPress={() => follow.mutate(user)} />
              )}
            </View>
          ) : profile.isError ? (
            <LoadError what="this profile" onRetry={() => profile.refetch()} />
          ) : (
            <View accessibilityLabel="Loading profile" className="gap-item rounded-card bg-card p-inset">
              <View className="flex-row items-center gap-item">
                <View className="h-[76px] w-[76px] rounded-full bg-muted" />
                <View className="flex-1 gap-stack">
                  <View className="h-4 w-1/2 rounded-full bg-muted" />
                  <View className="h-3 w-1/3 rounded-full bg-muted" />
                </View>
              </View>
              <View className="h-3 w-full rounded-full bg-muted" />
              <View className="h-[44px] w-full rounded-full bg-muted" />
            </View>
          )}
        </View>
      }
      ListEmptyComponent={
        !user ? undefined : posts.isError ? (
          <LoadError what="their posts" onRetry={() => posts.refetch()} />
        ) : posts.isPending ? (
          <PostSkeletons count={2} />
        ) : (
          <Text className="px-inset text-[16px] text-muted-foreground">{`${user.name.split(" ")[0]} hasn't posted yet.`}</Text>
        )
      }
    />
  );
}
