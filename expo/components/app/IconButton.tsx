import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import { Pressable, Text } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Props = {
  icon: SFSymbol;
  android?: AndroidSymbol;
  label: string;
  onPress?: () => void;
  /** A count beside the icon, such as likes. */
  count?: string;
  active?: boolean;
  disabled?: boolean;
  className?: string;
};

export function IconButton({ icon, android, label, onPress, count, active, disabled, className }: Props) {
  const c = useThemeColors();
  const color = active ? c.primary : c.mutedForeground;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active, disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn("min-h-[44px] min-w-[44px] flex-row items-center justify-center gap-inline active:opacity-50", disabled && "opacity-40", className)}
    >
      <SymbolView {...symbolProps(icon, android ? { android } : {})} size={22} tintColor={color} />
      {count ? <Text style={{ color, fontSize: 15, fontVariant: ["tabular-nums"], fontWeight: active ? "600" : "400" }}>{count}</Text> : null}
    </Pressable>
  );
}
