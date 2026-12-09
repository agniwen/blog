export function hasSessionCredentials(headers: Headers): boolean {
  return headers.has('cookie') || headers.has('authorization');
}
