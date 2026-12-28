import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import type { CampusEvent } from "@/lib/api/contracts";
import { imageFor } from "@/lib/data/images";
import { useToggleAttending } from "@/lib/queries";
import { useThemeColors } from "@/lib/theme";
import { compact, eventTime } from "@/lib/time";

import { Highlight } from "./Highlight";
import { PillButton } from "./PillButton";

/** An event as a poster card, for the sideways shelves on Home and Explore. */
export function EventCard({ event }: { event: CampusEvent }) {
  const attend = useToggleAttending();
  const c = useThemeColors();
  const picture = event.image ? imageFor(event.image) : null;
  return (
    <View style={{ width: 248, boxShadow: c.shadow }} className="overflow-hidden rounded-card bg-card">
      <Pressable accessibilityRole="link" accessibilityLabel={`${event.title}, ${event.place}`} onPress={() => router.push(`/event/${event.id}`)} className="active:opacity-80">
        {picture ? <Image source={picture.source} contentFit="cover" transition={200} style={{ width: 248, height: 140 }} /> : null}
        {event.live ? (
          <View className="absolute left-item top-item">
            <Highlight tone="live">Live now</Highlight>
          </View>
        ) : null}
      </Pressable>
      <View className="flex-row items-center gap-stack p-item">
        <View className="flex-1">
          <Text className="text-[16px] font-bold" numberOfLines={1}>
            {event.title}
          </Text>
          <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
            {`${event.live ? event.place : eventTime(event.startsAt)}, ${compact(event.going)} going`}
          </Text>
        </View>
        <PillButton on={event.attending} onLabel="Going" offLabel="Go" label={event.attending ? `Going to ${event.title}` : `Go to ${event.title}`} onPress={() => attend.mutate(event)} className="min-w-[64px]" />
      </View>
    </View>
  );
}
