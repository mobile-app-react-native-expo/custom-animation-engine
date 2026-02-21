export function blockJs(ms: number) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    // Busy loop to block the JS thread intentionally
  }
}
