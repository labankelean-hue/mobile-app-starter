import { Text as RNText, type TextProps as RNTextProps } from "react-native";

import { fonts } from "@/lib/theme";
import { cn } from "@/lib/utils";

interface TextProps extends RNTextProps {
  variant?: "default" | "title" | "subtitle" | "caption";
}

const variantStyles = {
  default: "text-base text-foreground",
  title: "text-2xl font-bold text-foreground",
  subtitle: "text-lg font-semibold text-foreground",
  caption: "text-sm text-muted-foreground",
};

// Manrope ships one file per weight, so the weight class picks the family and the numeric weight is reset:
// asking a single-weight file for "bold" makes Android fake it.
function family(classes: string): string {
  if (/\bfont-(extrabold|black)\b/.test(classes)) return fonts.heavy;
  if (/\bfont-bold\b/.test(classes)) return fonts.bold;
  if (/\bfont-semibold\b/.test(classes)) return fonts.semibold;
  return fonts.medium;
}

export function Text({ variant = "default", className, style, ...props }: TextProps) {
  const classes = cn(variantStyles[variant], className);
  return <RNText className={classes} style={[{ fontFamily: family(classes), fontWeight: "normal" }, style]} {...props} />;
}
