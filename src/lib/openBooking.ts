/**
 * Sends the client to a GlossGenius booking URL in the same tab, on every device.
 * No new tab or popup, so nothing for a browser or in-app browser to block,
 * and Back returns to the site.
 */
export function openBooking(url: string): void {
  window.location.href = url;
}
