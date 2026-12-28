import { Stack, useLocalSearchParams } from "expo-router";
import { FlatList, View } from "react-native";

import { Avatar } from "@/components/app/Avatar";
import { Display } from "@/components/app/Display";
import { PillButton } from "@/components/app/PillButton";
import { PostCard, PostSeparator } from "@/components/app/PostCard";
import { LoadError, PostSkeletons } from "@/components/app/States";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { useCommunities, useCommunityPosts, useToggleJoin } from "@/lib/queries";
import { compact } from "@/lib/time";

export default function ClubScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const club = useCommunities().data?.find((x) => x.id === id);
  const posts = useCommunityPosts(club?.name);
  const join = useToggleJoin();
  return (
    <FlatList
      className="flex-1 bg-background"
      data={posts.data ?? []}
      keyExtractor={(p) => p.id}
      renderItem={({ item }) => <PostCard post={item} />}
      ItemSeparatorComponent={PostSeparator}
      contentContainerStyle={[readable, { paddingBottom: 32 }]}
      ListHeaderComponent={
        <View className="gap-item p-inset">
          <Stack.Screen options={{ title: club?.name ?? "" }} />
          <View className="flex-row items-center gap-item">
            <Avatar id={id} name={club?.name ?? " "} size={72} group />
            <View className="flex-1">
              <Display size={24}>{club?.name ?? " "}</Display>
              <Text className="text-[14px] text-muted-foreground">{club ? `${compact(club.members)} members` : " "}</Text>
            </View>
          </View>
          {club ? <Text className="text-[16px] leading-[23px]">{club.about}</Text> : null}
          {club ? <PillButton on={club.joined} onLabel="Joined" offLabel="Join club" label={club.joined ? `Leave ${club.name}` : `Join ${club.name}`} onPress={() => join.mutate(club)} /> : null}
          <Text accessibilityRole="header" className="pt-stack text-[20px] font-bold">
            Announcements
          </Text>
        </View>
      }
      ListEmptyComponent={
        posts.isError ? <LoadError what="this club's posts" onRetry={() => posts.refetch()} /> : posts.isPending ? <PostSkeletons count={2} /> : <Text className="px-inset text-[16px] text-muted-foreground">No announcements from this club yet.</Text>
      }
    />
  );
}
