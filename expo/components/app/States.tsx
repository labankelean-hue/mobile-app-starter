import { View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";

/** The shape of posts that are on their way. */
export function PostSkeletons({ count = 3 }: { count?: number }) {
  return (
    <View accessibilityLabel="Loading posts">
      {Array.from({ length: count }, (_, i) => (
        <View key={i} className="gap-item px-margin py-inset">
          <View className="flex-row items-center gap-item">
            <View className="h-10 w-10 rounded-full bg-muted" />
            <View className="gap-stack">
              <View className="h-3 w-32 rounded-full bg-muted" />
              <View className="h-3 w-20 rounded-full bg-muted" />
            </View>
          </View>
          <View className="h-3 w-full rounded-full bg-muted" />
          <View className="h-3 w-2/3 rounded-full bg-muted" />
          {i === 0 ? <View className="h-48 w-full rounded-card bg-muted" /> : null}
        </View>
      ))}
    </View>
  );
}

export function RowSkeletons({ count = 5 }: { count?: number }) {
  return (
    <View accessibilityLabel="Loading">
      {Array.from({ length: count }, (_, i) => (
        <View key={i} className="flex-row items-center gap-item px-margin py-item">
          <View className="h-12 w-12 rounded-full bg-muted" />
          <View className="flex-1 gap-stack">
            <View className="h-3 w-1/2 rounded-full bg-muted" />
            <View className="h-3 w-3/4 rounded-full bg-muted" />
          </View>
        </View>
      ))}
    </View>
  );
}

export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <View className="items-center gap-item px-margin py-pause">
      <Text className="text-center text-[17px]">{`Couldn't load ${what}. Check your connection and try again.`}</Text>
      <Button variant="tinted" onPress={onRetry}>
        Retry
      </Button>
    </View>
  );
}
