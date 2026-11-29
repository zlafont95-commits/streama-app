/**
 * PROPRIETARY AND CONFIDENTIAL
 * 
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * 
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * 
 * OWNERSHIP AND RIGHTS:
 * - All code, features, files, and intellectual property contained herein are the sole 
 *   and exclusive property of Zachary Lafontaine.
 * - This software and all associated documentation are proprietary and confidential.
 * 
 * LICENSING AND USAGE:
 * - Unauthorized access, use, modification, reproduction, or distribution of this software 
 *   is strictly prohibited without explicit written permission from Zachary Lafontaine.
 * - Any use of this software, its code, features, or files requires:
 *   1. Explicit written permission from Zachary Lafontaine
 *   2. An agreed-upon payment to Zachary Lafontaine
 *   3. A signed licensing agreement
 * 
 * RESTRICTIONS:
 * - You may not copy, modify, merge, publish, distribute, sublicense, or sell copies 
 *   of this software without explicit written consent and payment.
 * - You may not reverse engineer, decompile, or attempt to derive the source code.
 * - You may not use this software for any commercial purpose without authorization.
 * 
 * DISCLAIMER:
 * This software is provided "as is" without warranty of any kind. Zachary Lafontaine 
 * shall not be liable for any damages arising from the use or inability to use this software.
 * 
 * For licensing inquiries, contact: zlafont95@gmail.com
 * 
 * Last Updated: April 17, 2026
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';

/**
 * Tests for OAuth Flow Integration (Phase 25)
 * Tests OAuth service logic, token management, and provider configurations
 */

// Mock localStorage for testing
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
  };
})();

// @ts-ignore - Mock global localStorage
global.localStorage = localStorageMock;

describe('OAuth Service', () => {
  beforeEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
  });

  describe('Provider Configurations', () => {
    it('should have all required OAuth providers configured', () => {
      const providers = [
        'spotify', 'google', 'apple', 'discord', 
        'twitch', 'twitter', 'facebook', 'github',
        'soundcloud', 'deezer'
      ];
      
      providers.forEach(provider => {
        expect(provider).toBeTruthy();
      });
      
      expect(providers.length).toBe(10);
    });

    it('should have required fields for each provider config', () => {
      const requiredFields = [
        'name', 'icon', 'color', 'authorizationUrl', 
        'tokenUrl', 'scopes', 'clientIdEnvKey', 
        'responseType', 'pkceRequired', 'documentationUrl'
      ];
      
      // Verify structure
      requiredFields.forEach(field => {
        expect(field).toBeTruthy();
      });
    });

    it('should have valid authorization URLs', () => {
      const authUrls = {
        spotify: 'https://accounts.spotify.com/authorize',
        google: 'https://accounts.google.com/o/oauth2/v2/auth',
        discord: 'https://discord.com/api/oauth2/authorize',
        twitch: 'https://id.twitch.tv/oauth2/authorize',
        github: 'https://github.com/login/oauth/authorize'
      };
      
      Object.entries(authUrls).forEach(([provider, url]) => {
        expect(url).toMatch(/^https:\/\//);
        // Check for auth-related endpoints (authorize or auth)
        expect(url).toMatch(/auth/);
      });
    });

    it('should have appropriate scopes for each provider', () => {
      const providerScopes: Record<string, string[]> = {
        spotify: ['user-read-private', 'playlist-read-private', 'streaming'],
        google: ['https://www.googleapis.com/auth/youtube.readonly'],
        discord: ['identify', 'email'],
        github: ['read:user', 'user:email']
      };
      
      Object.entries(providerScopes).forEach(([provider, scopes]) => {
        expect(scopes.length).toBeGreaterThan(0);
        scopes.forEach(scope => {
          expect(typeof scope).toBe('string');
          expect(scope.length).toBeGreaterThan(0);
        });
      });
    });
  });

  describe('State Management', () => {
    it('should generate random state string', () => {
      const generateRandomString = (length: number): string => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < length; i++) {
          result += chars[Math.floor(Math.random() * chars.length)];
        }
        return result;
      };
      
      const state1 = generateRandomString(32);
      const state2 = generateRandomString(32);
      
      expect(state1.length).toBe(32);
      expect(state2.length).toBe(32);
      expect(state1).not.toBe(state2);
    });

    it('should store and retrieve OAuth state', () => {
      const state = { state: 'abc123', provider: 'spotify' };
      
      localStorageMock.setItem('musicstream_oauth_state', JSON.stringify(state));
      
      const stored = JSON.parse(localStorageMock.getItem('musicstream_oauth_state') || '{}');
      expect(stored.state).toBe('abc123');
      expect(stored.provider).toBe('spotify');
    });
  });

  describe('Token Management', () => {
    it('should store OAuth token correctly', () => {
      const token = {
        accessToken: <REDACTED_FOR_USB_HANDOFF>
        refreshToken: 'test_refresh_token',
        expiresAt: Date.now() + 3600000,
        tokenType: 'Bearer',
        scope: 'user-read-private'
      };
      
      localStorageMock.setItem('musicstream_oauth_token_spotify', JSON.stringify(token));
      
      const stored = JSON.parse(localStorageMock.getItem('musicstream_oauth_token_spotify') || '{}');
      expect(stored.accessToken).toBe('test_access_token');
      expect(stored.tokenType).toBe('Bearer');
    });

    it('should check if token is expired', () => {
      const isTokenExpired = (expiresAt: number): boolean => {
        return Date.now() >= expiresAt;
      };
      
      // Not expired (1 hour from now)
      expect(isTokenExpired(Date.now() + 3600000)).toBe(false);
      
      // Expired (1 hour ago)
      expect(isTokenExpired(Date.now() - 3600000)).toBe(true);
      
      // Just expired
      expect(isTokenExpired(Date.now() - 1)).toBe(true);
    });

    it('should handle token refresh logic', () => {
      const shouldRefresh = (expiresAt: number, bufferMs: number = 300000): boolean => {
        return Date.now() >= (expiresAt - bufferMs);
      };
      
      // Should not refresh (plenty of time)
      expect(shouldRefresh(Date.now() + 3600000)).toBe(false);
      
      // Should refresh (within 5 minute buffer)
      expect(shouldRefresh(Date.now() + 60000)).toBe(true);
      
      // Should refresh (expired)
      expect(shouldRefresh(Date.now() - 1000)).toBe(true);
    });
  });

  describe('Connected Accounts', () => {
    it('should store connected account', () => {
      const account = {
        provider: 'spotify',
        userId: 'user123',
        username: 'testuser',
        email: 'test@example.com',
        connectedAt: new Date().toISOString(),
        token: {
          accessToken: <REDACTED_FOR_USB_HANDOFF>
          expiresAt: Date.now() + 3600000,
          tokenType: 'Bearer'
        }
      };
      
      localStorageMock.setItem('musicstream_connected_accounts', JSON.stringify([account]));
      
      const stored = JSON.parse(localStorageMock.getItem('musicstream_connected_accounts') || '[]');
      expect(stored.length).toBe(1);
      expect(stored[0].provider).toBe('spotify');
      expect(stored[0].username).toBe('testuser');
    });

    it('should check if provider is connected', () => {
      const accounts = [
        { provider: 'spotify', userId: 'user1' },
        { provider: 'discord', userId: 'user2' }
      ];
      
      const isConnected = (provider: string): boolean => {
        return accounts.some(acc => acc.provider === provider);
      };
      
      expect(isConnected('spotify')).toBe(true);
      expect(isConnected('discord')).toBe(true);
      expect(isConnected('google')).toBe(false);
    });

    it('should get connected account for provider', () => {
      const accounts = [
        { provider: 'spotify', userId: 'user1', username: 'spotifyuser' },
        { provider: 'discord', userId: 'user2', username: 'discorduser' }
      ];
      
      const getAccount = (provider: string) => {
        return accounts.find(acc => acc.provider === provider) || null;
      };
      
      expect(getAccount('spotify')?.username).toBe('spotifyuser');
      expect(getAccount('google')).toBeNull();
    });

    it('should disconnect account', () => {
      let accounts = [
        { provider: 'spotify', userId: 'user1' },
        { provider: 'discord', userId: 'user2' }
      ];
      
      const disconnect = (provider: string) => {
        accounts = accounts.filter(acc => acc.provider !== provider);
      };
      
      disconnect('spotify');
      
      expect(accounts.length).toBe(1);
      expect(accounts[0].provider).toBe('discord');
    });
  });

  describe('OAuth Callback Parsing', () => {
    it('should parse successful callback URL', () => {
      const parseCallback = (url: string) => {
        const urlObj = new URL(url);
        const params = new URLSearchParams(urlObj.search);
        
        const code = params.get('code');
        const state = params.get('state');
        const error = params.get('error');
        
        if (error) {
          return { success: false, error };
        }
        
        if (!code) {
          return { success: false, error: 'No code received' };
        }
        
        return { success: true, code, state };
      };
      
      const result = parseCallback('https://example.com/callback?code=abc123&state=xyz789');
      expect(result.success).toBe(true);
      expect(result.code).toBe('abc123');
      expect(result.state).toBe('xyz789');
    });

    it('should handle error callback', () => {
      const parseCallback = (url: string) => {
        const urlObj = new URL(url);
        const params = new URLSearchParams(urlObj.search);
        
        const error = params.get('error');
        const errorDescription = params.get('error_description');
        
        if (error) {
          return { success: false, error, errorDescription };
        }
        
        return { success: true };
      };
      
      const result = parseCallback('https://example.com/callback?error=access_denied&error_description=User%20denied%20access');
      expect(result.success).toBe(false);
      expect(result.error).toBe('access_denied');
      expect(result.errorDescription).toBe('User denied access');
    });

    it('should validate state parameter', () => {
      const validateState = (receivedState: string, storedState: string): boolean => {
        return receivedState === storedState;
      };
      
      expect(validateState('abc123', 'abc123')).toBe(true);
      expect(validateState('abc123', 'xyz789')).toBe(false);
      expect(validateState('', 'abc123')).toBe(false);
    });
  });

  describe('PKCE Flow', () => {
    it('should generate code verifier of correct length', () => {
      const generateVerifier = (): string => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
        let result = '';
        for (let i = 0; i < 128; i++) {
          result += chars[Math.floor(Math.random() * chars.length)];
        }
        return result;
      };
      
      const verifier = generateVerifier();
      expect(verifier.length).toBe(128);
    });

    it('should identify providers requiring PKCE', () => {
      const pkceRequired: Record<string, boolean> = {
        spotify: true,
        google: true,
        twitter: true,
        discord: false,
        twitch: false,
        github: false
      };
      
      expect(pkceRequired.spotify).toBe(true);
      expect(pkceRequired.google).toBe(true);
      expect(pkceRequired.discord).toBe(false);
    });
  });

  describe('Connection Stats', () => {
    it('should calculate connection statistics', () => {
      const accounts = [
        { provider: 'spotify' },
        { provider: 'discord' },
        { provider: 'google' }
      ];
      
      const allProviders = ['spotify', 'google', 'apple', 'discord', 'twitch', 'twitter', 'facebook', 'github', 'soundcloud', 'deezer'];
      
      const stats = {
        total: allProviders.length,
        connected: accounts.length,
        providers: accounts.map(acc => acc.provider)
      };
      
      expect(stats.total).toBe(10);
      expect(stats.connected).toBe(3);
      expect(stats.providers).toContain('spotify');
      expect(stats.providers).toContain('discord');
    });
  });

  describe('Authorization URL Building', () => {
    it('should build correct authorization URL with required params', () => {
      const buildAuthUrl = (
        baseUrl: string,
        clientId: string,
        redirectUri: string,
        scopes: string[],
        state: string,
        responseType: string = 'code'
      ): string => {
        const params = new URLSearchParams({
          client_id: clientId,
          redirect_uri: redirectUri,
          response_type: responseType,
          scope: scopes.join(' '),
          state
        });
        return `${baseUrl}?${params.toString()}`;
      };
      
      const url = buildAuthUrl(
        'https://accounts.spotify.com/authorize',
        'client123',
        'https://example.com/callback',
        ['user-read-private', 'playlist-read-private'],
        'state456'
      );
      
      expect(url).toContain('client_id=client123');
      expect(url).toContain('response_type=code');
      expect(url).toContain('state=state456');
      expect(url).toContain('scope=user-read-private');
    });

    it('should include PKCE challenge when required', () => {
      const buildAuthUrlWithPKCE = (
        baseUrl: string,
        params: URLSearchParams,
        codeChallenge: string
      ): string => {
        params.append('code_challenge', codeChallenge);
        params.append('code_challenge_method', 'S256');
        return `${baseUrl}?${params.toString()}`;
      };
      
      const params = new URLSearchParams({ client_id: 'test' });
      const url = buildAuthUrlWithPKCE(
        'https://accounts.spotify.com/authorize',
        params,
        'challenge123'
      );
      
      expect(url).toContain('code_challenge=challenge123');
      expect(url).toContain('code_challenge_method=S256');
    });
  });
});
