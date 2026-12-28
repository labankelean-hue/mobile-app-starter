import { Text, type TextProps } from "react-native";

import { displayFont } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** The noticeboard face, for screen titles and names. */
export function Display({ size = 34, className, style, ...props }: TextProps & { size?: number }) {
  return (
    <Text
      accessibilityRole="header"
      className={cn("text-foreground", className)}
      style={[{ fontFamily: displayFont.heavy, fontSize: size, lineHeight: Math.round(size * 1.2), letterSpacing: size >= 28 ? -0.8 : -0.3 }, style]}
      {...props}
    />
  );
}
