import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

/** False on a phone whose installed app predates photo support; the button then says so. */
export const canPickPhoto = Platform.OS === "web" || !!requireOptionalNativeModule("ExponentImagePicker");

export async function pickPhoto(): Promise<string | null> {
  if (!canPickPhoto) return null;
  const picker = require("expo-image-picker") as typeof import("expo-image-picker");
  const result = await picker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
  return result.canceled ? null : (result.assets[0]?.uri ?? null);
}
