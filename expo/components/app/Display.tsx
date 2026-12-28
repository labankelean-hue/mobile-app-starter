import { Text, type TextProps } from "react-native";

import { fonts } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Screen titles and names, in the heaviest Manrope. */
export function Display({ size = 28, className, style, ...props }: TextProps & { size?: number }) {
  return (
    <Text
      accessibilityRole="header"
      className={cn("text-foreground", className)}
      style={[{ fontFamily: fonts.heavy, fontSize: size, lineHeight: Math.round(size * 1.2), letterSpacing: size >= 28 ? -0.8 : -0.4 }, style]}
      {...props}
    />
  );
}
