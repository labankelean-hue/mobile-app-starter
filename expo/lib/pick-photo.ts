import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

/** False on a phone whose installed app predates photo support; the button then says so. */
export const canPickPhoto = Platform.OS === "web" || !!requireOptionalNativeModule("ExponentImagePicker");
/** Taking a new photo needs a phone camera; Quick view has none. */
export const canTakePhoto = Platform.OS !== "web" && canPickPhoto;

const picker = () => require("expo-image-picker") as typeof import("expo-image-picker");

export async function pickPhoto(): Promise<string | null> {
  if (!canPickPhoto) return null;
  const result = await picker().launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
  return result.canceled ? null : (result.assets[0]?.uri ?? null);
}

/** Opens the camera. Throws "camera-denied" when the person has refused camera access. */
export async function takePhoto(): Promise<string | null> {
  if (!canTakePhoto) return null;
  const permission = await picker().requestCameraPermissionsAsync();
  if (!permission.granted) throw new Error("camera-denied");
  const result = await picker().launchCameraAsync({ mediaTypes: ["images"], quality: 0.8 });
  return result.canceled ? null : (result.assets[0]?.uri ?? null);
}
