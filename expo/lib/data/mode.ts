/** The app talks to the Django server only when its address is configured; otherwise it shows sample content. */
export function hasServer(url: string | undefined): boolean {
  return !!url?.trim();
}
