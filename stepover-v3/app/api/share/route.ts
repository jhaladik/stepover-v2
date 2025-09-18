import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

// TTL for shared links: 48 hours
const SHARE_TTL_SECONDS = 48 * 60 * 60; // 172800 seconds

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    // Generate unique share ID
    const shareId = uuidv4().slice(0, 8); // Short ID for easier sharing
    const shareKey = `share:${shareId}`;

    // Prepare data for storage
    const shareData = {
      ...data,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + SHARE_TTL_SECONDS * 1000).toISOString()
    };

    // In production, this would use Cloudflare KV
    // For now, we'll return the share URL
    // In Pages Functions, we'd use: await env.STEPOVER_SESSIONS.put(shareKey, JSON.stringify(shareData), { expirationTtl: SHARE_TTL_SECONDS })

    const shareUrl = `${request.nextUrl.origin}/share/${shareId}`;

    return NextResponse.json({
      success: true,
      shareId,
      shareUrl,
      expiresAt: shareData.expiresAt,
      message: 'Share link created (expires in 48 hours)'
    });

  } catch (error) {
    console.error('Share creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create share link' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const shareId = url.searchParams.get('id');

  if (!shareId) {
    return NextResponse.json(
      { error: 'Share ID required' },
      { status: 400 }
    );
  }

  try {
    const shareKey = `share:${shareId}`;

    // In production, this would retrieve from Cloudflare KV
    // const data = await env.STEPOVER_SESSIONS.get(shareKey);

    // For now, return a mock response
    return NextResponse.json({
      error: 'Share functionality requires Cloudflare KV setup'
    }, { status: 501 });

  } catch (error) {
    console.error('Share retrieval error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve shared decision' },
      { status: 500 }
    );
  }
}