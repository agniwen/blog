function requirePublicEnv(name: string, value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new Error(`Missing required public environment variable: ${name}`);
  }
  return trimmed;
}

// Keep existing deployment variables; only these public values enter the browser.
export const clientEnv: {
  NEXT_PUBLIC_AVATAR_URL: string;
  NEXT_PUBLIC_BETTER_AUTH_URL: string;
} = {
  NEXT_PUBLIC_AVATAR_URL: requirePublicEnv(
    'NEXT_PUBLIC_AVATAR_URL',
    import.meta.env.NEXT_PUBLIC_AVATAR_URL,
  ),
  NEXT_PUBLIC_BETTER_AUTH_URL: requirePublicEnv(
    'NEXT_PUBLIC_BETTER_AUTH_URL',
    import.meta.env.NEXT_PUBLIC_BETTER_AUTH_URL,
  ),
};
