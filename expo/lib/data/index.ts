import { apiSource } from "./api";
import type { DataSource } from "./source";

// The Django API is the live data layer. `mockSource` remains for offline/screenshot work only.
export const usingSampleData = false;
export const data: DataSource = apiSource;
