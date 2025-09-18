/**
 * Dynamic route handler for /api/share/[id]
 * Redirects to main share handler
 */

export async function onRequestGet(context) {
  // Import the main share handler
  const shareHandler = await import('../share.js');
  return shareHandler.onRequestGet(context);
}