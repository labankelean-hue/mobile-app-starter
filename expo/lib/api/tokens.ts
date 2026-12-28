import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

// Session tokens live in the phone's secure storage. Quick view (web) keeps them in memory only.
type Store = { getItemAsync(k: string): Promise<string | null>; setItemAsync(k: string, v: string): Promise<void>; deleteItemAsync(k: string): Promise<void> };

const secure: Store | null =
  Platform.OS !== "web" && requireOptionalNativeModule("ExpoSecureStore")
    ? (require("expo-secure-store") as Store)
    : null;
const memory = new Map<string, string>();

const ACCESS = "tumconnect.access";
const REFRESH = "tumconnect.refresh";

export type Tokens = { access: string; refresh: string };

export async function readTokens(): Promise<Tokens | null> {
  const access = secure ? await secure.getItemAsync(ACCESS) : memory.get(ACCESS);
  const refresh = secure ? await secure.getItemAsync(REFRESH) : memory.get(REFRESH);
  return access && refresh ? { access, refresh } : null;
}

export async function writeTokens(tokens: Tokens): Promise<void> {
  if (secure) {
    await secure.setItemAsync(ACCESS, tokens.access);
    await secure.setItemAsync(REFRESH, tokens.refresh);
  } else {
    memory.set(ACCESS, tokens.access);
    memory.set(REFRESH, tokens.refresh);
  }
}

export async function clearTokens(): Promise<void> {
  if (secure) {
    await secure.deleteItemAsync(ACCESS);
    await secure.deleteItemAsync(REFRESH);
  } else memory.clear();
}
