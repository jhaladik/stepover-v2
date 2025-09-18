/**
 * Session Manager for StepOver v3.5
 * Manages session data across API calls using Cloudflare KV
 */

import { NextRequest } from 'next/server';
import crypto from 'crypto';

export interface SessionData {
  sessionId: string;
  query: string;
  dimensions: {
    [key: string]: {
      choice: string;
      value: number;
      probe: string;
      validationScore?: number;
      adjusted?: boolean;
    };
  };
  vector?: number[];
  adjustedVector?: number[];
  validationScores?: number[];
  debiasData?: {
    cleanFacts?: any;
    frames?: any;
    narratives?: any;
  };
  verdict?: string;
  pattern?: string;
  timestamp: number;
  lastUpdated: number;
}

export class SessionManager {
  private static readonly SESSION_TTL = 3600; // 1 hour in seconds
  private static readonly COOKIE_NAME = 'stepover_session';

  /**
   * Get or create session ID from request
   */
  static getSessionId(request: NextRequest): string {
    // Try to get from cookie
    const cookie = request.cookies.get(this.COOKIE_NAME);
    if (cookie?.value) {
      return cookie.value;
    }

    // Try to get from header (for API testing)
    const headerSessionId = request.headers.get('x-session-id');
    if (headerSessionId) {
      return headerSessionId;
    }

    // Generate new session ID
    return crypto.randomBytes(16).toString('hex');
  }

  /**
   * Get session data from KV (for Cloudflare Workers)
   */
  static async getSession(sessionId: string, kv: any): Promise<SessionData | null> {
    try {
      const data = await kv.get(`session:${sessionId}`, { type: 'json' });
      if (data) {
        return data as SessionData;
      }
    } catch (error) {
      console.error('Error getting session:', error);
    }
    return null;
  }

  /**
   * Save session data to KV
   */
  static async saveSession(sessionData: SessionData, kv: any): Promise<void> {
    try {
      sessionData.lastUpdated = Date.now();
      await kv.put(
        `session:${sessionData.sessionId}`,
        JSON.stringify(sessionData),
        { expirationTtl: this.SESSION_TTL }
      );
    } catch (error) {
      console.error('Error saving session:', error);
      throw error;
    }
  }

  /**
   * Get session data from local storage (for development)
   */
  static getLocalSession(sessionId: string): SessionData | null {
    if (typeof window === 'undefined') {
      // Server-side: use in-memory cache
      const cache = (global as any).__sessionCache || {};
      return cache[sessionId] || null;
    } else {
      // Client-side: use localStorage
      const data = localStorage.getItem(`session:${sessionId}`);
      if (data) {
        try {
          return JSON.parse(data) as SessionData;
        } catch (error) {
          console.error('Error parsing session data:', error);
        }
      }
    }
    return null;
  }

  /**
   * Save session data to local storage (for development)
   */
  static saveLocalSession(sessionData: SessionData): void {
    sessionData.lastUpdated = Date.now();

    if (typeof window === 'undefined') {
      // Server-side: use in-memory cache
      if (!(global as any).__sessionCache) {
        (global as any).__sessionCache = {};
      }
      (global as any).__sessionCache[sessionData.sessionId] = sessionData;
    } else {
      // Client-side: use localStorage
      localStorage.setItem(
        `session:${sessionData.sessionId}`,
        JSON.stringify(sessionData)
      );
    }
  }

  /**
   * Create initial session data
   */
  static createSession(sessionId: string, query?: string): SessionData {
    return {
      sessionId,
      query: query || '',
      dimensions: {},
      timestamp: Date.now(),
      lastUpdated: Date.now()
    };
  }

  /**
   * Update dimension in session
   */
  static updateDimension(
    session: SessionData,
    dimensionId: string,
    data: {
      choice: string;
      value: number;
      probe: string;
      validationScore?: number;
      adjusted?: boolean;
    }
  ): SessionData {
    session.dimensions[dimensionId] = data;
    session.lastUpdated = Date.now();

    // Recalculate vectors if all dimensions are complete
    const dimensionKeys = ['lossFrame', 'uncertainty', 'timeHorizon', 'optionValue', 'identityFit', 'socialDimension', 'cognitiveLoad'];
    const allComplete = dimensionKeys.every(key => session.dimensions[key]);

    if (allComplete) {
      // Calculate base vector
      session.vector = dimensionKeys.map(key => session.dimensions[key].value);

      // Calculate validation scores array
      session.validationScores = dimensionKeys.map(key =>
        session.dimensions[key].validationScore ?? 0.5
      );

      // Calculate adjusted vector
      session.adjustedVector = session.vector.map((value, i) => {
        const score = session.validationScores![i];
        if (score < 0.3) return value * 0.5;
        if (score > 0.7) return Math.min(value * 1.1, 1.0);
        return value * score;
      });
    }

    return session;
  }

  /**
   * Clean up old sessions (for maintenance)
   */
  static async cleanupSessions(kv: any): Promise<number> {
    try {
      const list = await kv.list({ prefix: 'session:' });
      const now = Date.now();
      let cleaned = 0;

      for (const key of list.keys) {
        const session = await kv.get(key.name, { type: 'json' }) as SessionData;
        if (session && (now - session.lastUpdated) > this.SESSION_TTL * 1000) {
          await kv.delete(key.name);
          cleaned++;
        }
      }

      return cleaned;
    } catch (error) {
      console.error('Error cleaning up sessions:', error);
      return 0;
    }
  }
}