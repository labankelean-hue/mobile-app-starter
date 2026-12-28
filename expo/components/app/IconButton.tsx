import { Pressable } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";

import { Text } from "@/components/ui/Text";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Icon, type IconName } from "./Icon";

type Props = {
  icon: IconName;
  label: string;
  onPress?: () => void;
  /** A count beside the icon, such as likes. */
  count?: string;
  active?: boolean;
  /** Fill the glyph while active, as a liked heart or a saved bookmark. */
  filled?: boolean;
  /** The colour it takes while active. */
  tone?: "primary" | "like";
  /** A fixed colour, for icons over a photo. */
  color?: string;
  /** A small bounce when pressed, for a like. */
  pop?: boolean;
  disabled?: boolean;
  className?: string;
};

export function IconButton({ icon, label, onPress, count, active, filled, tone = "primary", color, pop, disabled, className }: Props) {
  const c = useThemeColors();
  const tint = color ?? (active ? (tone === "like" ? c.like : c.primary) : c.mutedForeground);
  const scale = useSharedValue(1);
  const bounce = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active, disabled }}
      disabled={disabled}
      onPress={() => {
        if (pop) scale.value = withSequence(withTiming(1.3, { duration: 110 }), withSpring(1, { dampingRatio: 0.5, duration: 320 }));
        onPress?.();
      }}
      className={cn("min-h-[44px] min-w-[44px] flex-row items-center justify-center gap-inline active:opacity-50", disabled && "opacity-40", className)}
    >
      <Animated.View style={bounce}>
        <Icon name={icon} color={tint} filled={active && filled} />
      </Animated.View>
      {count ? (
        <Text style={{ color: color ?? (active ? c.foreground : c.mutedForeground), fontVariant: ["tabular-nums"] }} className={cn("text-[15px]", active && "font-semibold")}>
          {count}
        </Text>
      ) : null}
    </Pressable>
  );
}
