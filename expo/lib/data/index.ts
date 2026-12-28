import { mockSource } from "./mock";
import type { DataSource } from "./source";

// Sample content until the Django API contract is in: then `api.ts` implements DataSource and is returned here.
export const usingSampleData = true;
export const data: DataSource = mockSource;
