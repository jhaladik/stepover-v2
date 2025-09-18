/**
 * Cloudflare Workers function for sharing decisions via KV
 */

// TTL for shared links: 48 hours
const SHARE_TTL_SECONDS = 48 * 60 * 60;

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const data = await request.json();

    // Generate unique share ID (8 chars for easy sharing)
    const shareId = generateShareId();
    const shareKey = `share:${shareId}`;

    // Prepare data for storage
    const shareData = {
      ...data,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + SHARE_TTL_SECONDS * 1000).toISOString(),
      version: '3.5'
    };

    // Store in KV with TTL
    await env.STEPOVER_SESSIONS.put(
      shareKey,
      JSON.stringify(shareData),
      {
        expirationTtl: SHARE_TTL_SECONDS,
        metadata: {
          created: Date.now(),
          type: 'share'
        }
      }
    );

    const origin = new URL(request.url).origin;
    const shareUrl = `${origin}/share/${shareId}`;

    return Response.json({
      success: true,
      shareId,
      shareUrl,
      expiresAt: shareData.expiresAt,
      message: 'Share link created (expires in 48 hours)'
    });

  } catch (error) {
    console.error('Share creation error:', error);
    return Response.json(
      { error: 'Failed to create share link', details: error.message },
      { status: 500 }
    );
  }
}

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const url = new URL(request.url);

  // Handle both /api/share/[id] and /api/share?id=[id]
  let shareId = params?.id || url.searchParams.get('id');

  // Also try to extract from pathname
  if (!shareId) {
    const pathParts = url.pathname.split('/');
    const shareIndex = pathParts.indexOf('share');
    if (shareIndex !== -1 && pathParts[shareIndex + 1]) {
      shareId = pathParts[shareIndex + 1];
    }
  }

  if (!shareId) {
    return Response.json(
      { error: 'Share ID required' },
      { status: 400 }
    );
  }

  try {
    const shareKey = `share:${shareId}`;

    // Retrieve from KV
    const data = await env.STEPOVER_SESSIONS.get(shareKey);

    if (!data) {
      return Response.json(
        {
          error: 'Share link not found or expired',
          message: 'This share link may have expired (links last 48 hours) or the ID may be incorrect.'
        },
        { status: 404 }
      );
    }

    const shareData = JSON.parse(data);

    // Check if expired (backup check, KV should auto-delete)
    if (new Date(shareData.expiresAt) < new Date()) {
      // Clean up expired entry
      await env.STEPOVER_SESSIONS.delete(shareKey);

      return Response.json(
        {
          error: 'Share link expired',
          message: 'This share link has expired. Share links are valid for 48 hours.'
        },
        { status: 410 } // 410 Gone
      );
    }

    return Response.json({
      success: true,
      data: shareData,
      shareId,
      expiresAt: shareData.expiresAt,
      createdAt: shareData.createdAt
    });

  } catch (error) {
    console.error('Share retrieval error:', error);
    return Response.json(
      { error: 'Failed to retrieve shared decision', details: error.message },
      { status: 500 }
    );
  }
}

function generateShareId() {
  // Generate a short, URL-safe ID
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < 8; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}