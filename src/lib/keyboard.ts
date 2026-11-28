export function isComposingKey(event: KeyboardEvent): boolean {
  // Safari can dispatch the confirming keydown after compositionend.
  return event.isComposing || event.keyCode === 229;
}
