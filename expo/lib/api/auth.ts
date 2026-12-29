import { request, setTokenRefresher } from "./client";
import { clearTokens, readTokens, writeTokens } from "./tokens";

// Session endpoints from the backend contract (apps/accounts). Tokens are stored by lib/api/tokens.
export type AuthUser = {
  id: string;
  email: string;
  name: string;
  handle: string;
  is_active: boolean;
  date_joined: string;
};

type TokenPair = { access: string; refresh: string };
type AuthResponse = { data: TokenPair & { user?: AuthUser } };

setTokenRefresher(async (refresh) => {
  // The contract's TokenRefresh is a bare { access, refresh }; the other auth routes wrap theirs in { data }.
  const res = await request<Partial<TokenPair> & { data?: Partial<TokenPair> }>("/api/v1/auth/refresh/", {
    method: "POST",
    body: { refresh },
    auth: false,
  });
  const pair = res.data ?? res;
  return { access: pair.access ?? "", refresh: pair.refresh ?? refresh };
});

async function storeAndReturnUser(res: AuthResponse): Promise<AuthUser> {
  const { access, refresh, user } = res.data;
  await writeTokens({ access, refresh });
  if (!user) throw new Error("Sign-in succeeded but no user was returned.");
  return user;
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const res = await request<AuthResponse>("/api/v1/auth/login/", {
    method: "POST",
    body: { email: email.trim().toLowerCase(), password },
    auth: false,
  });
  return storeAndReturnUser(res);
}

export type SignUpInput = {
  email: string;
  password: string;
  passwordConfirm: string;
  displayName?: string;
  username?: string;
};

export async function signUp(input: SignUpInput): Promise<AuthUser> {
  const res = await request<AuthResponse>("/api/v1/auth/register/", {
    method: "POST",
    body: {
      email: input.email.trim().toLowerCase(),
      password: input.password,
      password_confirm: input.passwordConfirm,
      display_name: input.displayName,
      username: input.username,
    },
    auth: false,
  });
  return storeAndReturnUser(res);
}

export async function signOut(): Promise<void> {
  const tokens = await readTokens();
  try {
    if (tokens) {
      await request("/api/v1/auth/logout/", { method: "POST", body: { refresh: tokens.refresh } });
    }
  } finally {
    await clearTokens();
  }
}
