/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Third-party OAuth connections are unavailable until each provider has an approved
 * server-side OAuth callback, encrypted credential storage, token rotation, and a
 * deployed scheduled sync mechanism. No provider credential is stored in the browser.
 */

export type OAuthProvider =
  | "spotify"
  | "google"
  | "apple"
  | "discord"
  | "twitch"
  | "twitter"
  | "facebook"
  | "github"
  | "soundcloud"
  | "deezer";

export interface OAuthConfig {
  provider: OAuthProvider;
  name: string;
  icon: string;
  color: string;
  authorizationUrl: string;
  tokenUrl: string;
  scopes: string[];
  clientIdEnvKey: string;
  responseType: "code" | "token";
  pkceRequired: boolean;
  documentationUrl: string;
}

export interface OAuthToken {
  accessToken: <REDACTED_FOR_USB_HANDOFF>
  refreshToken?: string;
  expiresAt: number;
  tokenType: string;
  scope?: string;
}

export interface ConnectedAccount {
  provider: OAuthProvider;
  userId: string;
  username: string;
  email?: string;
  avatarUrl?: string;
  connectedAt: Date;
  token: OAuthToken;
}

const provider = (
  providerId: OAuthProvider,
  name: string,
  icon: string,
  color: string,
  documentationUrl: string,
): OAuthConfig => ({
  provider: providerId,
  name,
  icon,
  color,
  authorizationUrl: "",
  tokenUrl: "",
  scopes: [],
  clientIdEnvKey: "SERVER_SIDE_OAUTH_REQUIRED",
  responseType: "code",
  pkceRequired: true,
  documentationUrl,
});

export const OAUTH_PROVIDERS: Record<OAuthProvider, OAuthConfig> = {
  spotify: provider("spotify", "Spotify", "🎧", "#1DB954", "https://developer.spotify.com/documentation/web-api"),
  google: provider("google", "Google / YouTube", "▶️", "#FF0000", "https://developers.google.com/identity/protocols/oauth2"),
  apple: provider("apple", "Apple Music", "🍎", "#FA243C", "https://developer.apple.com/documentation/sign_in_with_apple"),
  discord: provider("discord", "Discord", "💬", "#5865F2", "https://discord.com/developers/docs/topics/oauth2"),
  twitch: provider("twitch", "Twitch", "📺", "#9146FF", "https://dev.twitch.tv/docs/authentication"),
  twitter: provider("twitter", "Twitter / X", "🐦", "#1DA1F2", "https://developer.x.com/en/docs/authentication/oauth-2-0"),
  facebook: provider("facebook", "Facebook", "📘", "#1877F2", "https://developers.facebook.com/docs/facebook-login"),
  github: provider("github", "GitHub", "🐙", "#333333", "https://docs.github.com/en/apps/oauth-apps"),
  soundcloud: provider("soundcloud", "SoundCloud", "☁️", "#FF5500", "https://developers.soundcloud.com/docs/api"),
  deezer: provider("deezer", "Deezer", "🎵", "#FEAA2D", "https://developers.deezer.com/api"),
};

const unavailableMessage = "Third-party account connections are unavailable until Streama configures approved server-side OAuth and encrypted credential storage.";

export function getRedirectUri(): string {
  return "";
}

export async function buildAuthorizationUrl(_provider: OAuthProvider): Promise<string> {
  throw new Error(unavailableMessage);
}

export function getClientId(_provider: OAuthProvider): string | null {
  return null;
}

export function isProviderConfigured(_provider: OAuthProvider): boolean {
  return false;
}

export async function initiateOAuth(_provider: OAuthProvider): Promise<void> {
  throw new Error(unavailableMessage);
}

export interface OAuthCallbackResult {
  success: boolean;
  provider?: OAuthProvider;
  code?: string;
  error?: string;
  errorDescription?: string;
}

export function parseOAuthCallback(_url: string): OAuthCallbackResult {
  return { success: false, error: unavailableMessage };
}

export async function exchangeCodeForTokens(_provider: OAuthProvider, _code: string): Promise<OAuthToken> {
  throw new Error(unavailableMessage);
}

export async function fetchUserProfile(_provider: OAuthProvider, _token: OAuthToken): Promise<never> {
  throw new Error(unavailableMessage);
}

export async function connectAccount(_provider: OAuthProvider, _code: string): Promise<ConnectedAccount> {
  throw new Error(unavailableMessage);
}

export function getConnectedAccounts(): ConnectedAccount[] {
  return [];
}

export function getConnectedAccount(_provider: OAuthProvider): ConnectedAccount | null {
  return null;
}

export function isConnected(_provider: OAuthProvider): boolean {
  return false;
}

export function saveConnectedAccount(_account: ConnectedAccount): void {}

export function disconnectAccount(_provider: OAuthProvider): void {}

export function isTokenExpired(_token: OAuthToken): boolean {
  return true;
}

export async function refreshToken(_provider: OAuthProvider): Promise<OAuthToken | null> {
  return null;
}

export async function getValidAccessToken(_provider: OAuthProvider): Promise<string | null> {
  return null;
}

export function getConnectionStats(): { total: number; connected: number; providers: OAuthProvider[] } {
  return { total: Object.keys(OAUTH_PROVIDERS).length, connected: 0, providers: [] };
}

export function listenForOAuthCallback(
  _onSuccess: (result: { provider: OAuthProvider; account: ConnectedAccount }) => void,
  _onError: (error: string) => void,
): () => void {
  return () => {};
}
