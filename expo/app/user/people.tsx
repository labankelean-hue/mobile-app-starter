import { router, Stack, useLocalSearchParams } from "expo-router";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/app/Avatar";
import { PillButton } from "@/components/app/PillButton";
import { LoadError, RowSkeletons } from "@/components/app/States";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { useMe, usePeople, useToggleFollow } from "@/lib/queries";

/** The followers or following list of one person. */
export default function PeopleScreen() {
  const { id, kind, name } = useLocalSearchParams<{ id: string; kind: "followers" | "following"; name?: string }>();
  const insets = useSafeAreaInsets();
  const list = kind === "following" ? "following" : "followers";
  const people = usePeople(id, list);
  const me = useMe().data;
  const follow = useToggleFollow();
  const mine = me?.id === id;

  return (
    <FlatList
      className="flex-1 bg-background"
      data={people.data ?? []}
      keyExtractor={(u) => u.id}
      contentContainerStyle={[readable, { paddingTop: 8, paddingBottom: insets.bottom + 32 }]}
      ListHeaderComponent={<Stack.Screen options={{ title: list === "followers" ? "Followers" : "Following" }} />}
      ListEmptyComponent={
        people.isPending ? (
          <RowSkeletons />
        ) : people.isError ? (
          <LoadError what="this list" onRetry={() => people.refetch()} />
        ) : (
          <Text className="px-inset pt-group text-[17px] text-muted-foreground">
            {list === "followers"
              ? mine ? "Nobody follows you yet. People who follow you show up here." : `Nobody follows ${name ?? "them"} yet.`
              : mine ? "You aren't following anyone yet. Find people in Explore." : `${name ?? "They"} isn't following anyone yet.`}
          </Text>
        )
      }
      renderItem={({ item }) => (
        <View className="min-h-[64px] flex-row items-center gap-item px-inset py-stack">
          <Pressable accessibilityRole="link" accessibilityLabel={`Open ${item.name}'s profile`} onPress={() => router.push(item.id === me?.id ? "/profile" : `/user/${item.id}`)} className="flex-1 flex-row items-center gap-item active:opacity-70">
            <Avatar id={item.id} name={item.name} size={48} />
            <View className="flex-1">
              <Text className="text-[16px] font-bold" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className="text-[14px] text-muted-foreground" numberOfLines={1}>
                {item.course || `@${item.handle}`}
              </Text>
            </View>
          </Pressable>
          {item.id === me?.id ? null : (
            <PillButton on={item.isFollowing} onLabel="Following" offLabel="Follow" label={item.isFollowing ? `Unfollow ${item.name}` : `Follow ${item.name}`} onPress={() => follow.mutate(item)} />
          )}
        </View>
      )}
    />
  );
}
