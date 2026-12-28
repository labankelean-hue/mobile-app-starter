import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Display } from "@/components/app/Display";
import { Highlight } from "@/components/app/Highlight";
import { Icon } from "@/components/app/Icon";
import { PillButton } from "@/components/app/PillButton";
import { Text } from "@/components/ui/Text";
import { imageFor } from "@/lib/data/images";
import { readable } from "@/lib/layout";
import { useEvents, useToggleAttending } from "@/lib/queries";
import { useThemeColors } from "@/lib/theme";
import { compact, eventTime } from "@/lib/time";

export default function EventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const event = useEvents().data?.find((x) => x.id === id);
  const attend = useToggleAttending();
  if (!event) return <View className="flex-1 bg-background" />;
  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={[readable, { padding: 16, paddingBottom: insets.bottom + 32, gap: 16 }]}>
      {event.image ? <Image source={imageFor(event.image).source} contentFit="cover" style={{ width: "100%", aspectRatio: 4 / 3, borderRadius: 20 }} accessibilityLabel={`Poster for ${event.title}`} /> : null}
      {event.live ? <Highlight tone="live">Live now</Highlight> : null}
      <Display>{event.title}</Display>
      <View className="gap-item">
        <View className="flex-row items-center gap-item">
          <Icon name="calendar" size={20} color={c.primary} />
          <Text className="flex-1 text-[16px]">{eventTime(event.startsAt)}</Text>
        </View>
        <View className="flex-row items-center gap-item">
          <Icon name="pin" size={20} color={c.primary} />
          <Text className="flex-1 text-[16px]">{event.place}</Text>
        </View>
        <View className="flex-row items-center gap-item">
          <Icon name="users" size={20} color={c.primary} />
          <Text className="flex-1 text-[16px]">{`${compact(event.going)} going, organised by ${event.organizer}`}</Text>
        </View>
      </View>
      <PillButton on={event.attending} onLabel="You're going" offLabel="I'm going" label={event.attending ? `Going to ${event.title}` : `Go to ${event.title}`} onPress={() => attend.mutate(event)} />
    </ScrollView>
  );
}
