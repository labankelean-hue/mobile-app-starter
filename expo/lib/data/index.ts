import { apiSource } from "./api";
import { mockSource } from "./mock";
import { hasServer } from "./mode";
import type { DataSource } from "./source";

// The Django API is the live data layer once EXPO_PUBLIC_API_URL names the server; without it the app shows sample content.
export const usingSampleData = !hasServer(process.env.EXPO_PUBLIC_API_URL);
export const data: DataSource = usingSampleData ? mockSource : apiSource;
