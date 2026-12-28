# TUM Connect

- The phone app lives in `expo/` (Expo Router, NativeWind). Why: one native codebase for iPhone and Android.
- Screens read and write only through hooks in `expo/lib/queries.ts` (TanStack Query). Why: no data logic duplicated in screens.
- `expo/lib/data/source.ts` is the `DataSource` interface; `mock.ts` is sample data and the Django layer goes in `api.ts`, chosen in `lib/data/index.ts`. Why: sample and production data stay separate.
- HTTP goes through `expo/lib/api/client.ts` (base URL from `EXPO_PUBLIC_API_URL`, auth header, single-flight token refresh, timeout, normalized `ApiError`). No endpoint path is written without the backend's OpenAPI contract.
- Shared shapes and validation are Zod schemas in `expo/lib/api/contracts.ts`. Why: one typed contract for both data layers and a later web app.
- Session tokens are stored with `expo-secure-store` via `expo/lib/api/tokens.ts`, never AsyncStorage.
- Every surface showing other people's content carries Report and Block (see `PostCard`). Why: App Store rule 1.2.
