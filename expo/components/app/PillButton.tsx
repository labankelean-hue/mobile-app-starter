import { Pressable } from "react-native";

import { Text } from "@/components/ui/Text";
import { tick } from "@/lib/haptics";
import { cn } from "@/lib/utils";

/** A two-state action: Join / Joined, Follow / Following, Go / Going. Blue asks, grey confirms. */
export function PillButton({ on, onLabel, offLabel, label, onPress, className }: { on: boolean; onLabel: string; offLabel: string; label: string; onPress: () => void; className?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: on }}
      onPress={() => {
        tick();
        onPress();
      }}
      className={cn("min-h-[44px] min-w-[76px] items-center justify-center rounded-full px-inset active:opacity-70", on ? "bg-secondary" : "bg-primary", className)}
    >
      <Text className={cn("text-[15px] font-semibold", on ? "text-foreground" : "text-primary-foreground")}>{on ? onLabel : offLabel}</Text>
    </Pressable>
  );
}
