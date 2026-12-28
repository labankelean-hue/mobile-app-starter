import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/app/Avatar";
import { IconButton } from "@/components/app/IconButton";
import { Text } from "@/components/ui/Text";
import { imageFor } from "@/lib/data/images";
import { useStories } from "@/lib/queries";

export default function StoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const stories = (useStories().data ?? []).filter((s) => !s.own);
  const index = stories.findIndex((s) => s.id === id);
  const story = stories[index];
  const next = stories[index + 1];
  const advance = () => (next ? router.replace(`/story/${next.id}`) : router.back());

  // Each story stays for five seconds, then the next one follows.
  useEffect(() => {
    if (!story) return;
    const timer = setTimeout(advance, 5000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story?.id]);

  return (
    <View className="flex-1 bg-black">
      <StatusBar style="light" />
      {story?.image ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Next story" onPress={advance} className="flex-1">
          <Image source={imageFor(story.image).source} contentFit="cover" style={{ flex: 1 }} />
        </Pressable>
      ) : null}
      <View style={{ position: "absolute", top: insets.top + 8, left: 16, right: 8 }} className="flex-row items-center gap-item">
        <Avatar id={story?.avatarId ?? "x"} name={story?.name ?? " "} size={36} group={story?.isClub} />
        <Text style={{ color: "white" }} className="flex-1 text-[15px] font-bold">
          {story?.name ?? ""}
        </Text>
        <IconButton icon="close" label="Close story" color="white" onPress={() => router.back()} />
      </View>
    </View>
  );
}
