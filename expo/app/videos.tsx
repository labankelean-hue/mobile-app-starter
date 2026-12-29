import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { FlatList, Pressable, Share, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/app/Avatar";
import { IconButton } from "@/components/app/IconButton";
import { Text } from "@/components/ui/Text";
import { imageFor } from "@/lib/data/images";
import { tick } from "@/lib/haptics";
import { useFeed, useToggleLike } from "@/lib/queries";
import { compact } from "@/lib/time";

// The clips feed, one clip per screen. Until the server stores video, each clip is a still from a photo post.
export default function VideosScreen() {
  const { start } = useLocalSearchParams<{ start?: string }>();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const feed = useFeed("for-you");
  const like = useToggleLike();
  const clips = feed.data?.pages.flatMap((p) => p.items).filter((p) => p.image) ?? [];
  const first = Math.min(Math.max(Number(start) || 0, 0), Math.max(clips.length - 1, 0));

  return (
    <View className="flex-1 bg-black">
      <StatusBar style="light" />
      <FlatList
        data={clips}
        keyExtractor={(p) => p.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        initialScrollIndex={clips.length ? first : undefined}
        getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
        ListEmptyComponent={
          feed.isPending ? (
            <View style={{ height }} className="bg-black" />
          ) : (
            <View style={{ height }} className="items-center justify-center gap-item px-margin">
              <Text style={{ color: "white" }} className="text-center text-[17px]">
                {feed.isError ? "Couldn't load clips. Check your connection and try again." : "No clips yet. Clips from campus show up here."}
              </Text>
              {feed.isError ? (
                <Pressable accessibilityRole="button" onPress={() => void feed.refetch()} className="min-h-[44px] justify-center rounded-full bg-white px-group active:opacity-70">
                  <Text style={{ color: "black" }} className="text-[15px] font-bold">
                    Retry
                  </Text>
                </Pressable>
              ) : null}
            </View>
          )
        }
        renderItem={({ item: post }) => (
          <View style={{ height }}>
            <Image source={imageFor(post.image ?? "").source} contentFit="cover" style={{ flex: 1 }} accessibilityLabel={`Clip from ${post.author.name}`} />
            <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 260, experimental_backgroundImage: "linear-gradient(to top, rgba(0,0,0,0.75), rgba(0,0,0,0))" }} pointerEvents="none" />
            <View style={{ position: "absolute", right: 8, bottom: insets.bottom + 24 }} className="items-center gap-stack">
              <IconButton
                icon="heart"
                filled
                pop
                label={post.liked ? "Unlike" : "Like"}
                active={post.liked}
                color={post.liked ? "#ff6b6b" : "white"}
                onPress={() => {
                  tick();
                  like.mutate(post);
                }}
              />
              <Text style={{ color: "white" }} className="text-[13px] font-semibold">
                {compact(post.likes)}
              </Text>
              <IconButton icon="comment" label="Comments" color="white" onPress={() => router.push(`/post/${post.id}`)} />
              <Text style={{ color: "white" }} className="text-[13px] font-semibold">
                {compact(post.comments)}
              </Text>
              <IconButton icon="share" label="Share" color="white" onPress={() => void Share.share({ message: `${post.author.name} on TUM Connect: ${post.body}` }).catch(() => {})} />
            </View>
            <View style={{ position: "absolute", left: 16, right: 72, bottom: insets.bottom + 24 }} className="gap-stack">
              <Pressable accessibilityRole="link" accessibilityLabel={`Open ${post.author.name}'s profile`} onPress={() => router.push(`/user/${post.author.id}`)} className="min-h-[44px] flex-row items-center gap-item active:opacity-70">
                <Avatar id={post.author.id} name={post.author.name} size={40} />
                <Text style={{ color: "white" }} className="flex-1 text-[16px] font-bold" numberOfLines={1}>
                  {post.author.name}
                </Text>
              </Pressable>
              <Text style={{ color: "white" }} className="text-[15px] leading-[22px]" numberOfLines={3}>
                {post.body}
              </Text>
            </View>
          </View>
        )}
      />
      <View style={{ position: "absolute", top: insets.top + 8, left: 16, right: 8 }} className="flex-row items-center">
        <Text style={{ color: "white" }} className="flex-1 text-[20px] font-extrabold">
          Campus clips
        </Text>
        <IconButton icon="close" label="Close clips" color="white" onPress={() => router.back()} />
      </View>
    </View>
  );
}
