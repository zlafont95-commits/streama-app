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

import React, { useState, useEffect } from 'react';
import { 
  Link as LinkIcon, Unlink, CheckCircle, Loader2, 
  ExternalLink, RefreshCw, AlertTriangle
} from 'lucide-react';
import {
  OAuthProvider,
  OAUTH_PROVIDERS,
  initiateOAuth,
  isConnected,
  getConnectedAccount,
  disconnectAccount,
  isProviderConfigured,
  listenForOAuthCallback,
  ConnectedAccount
} from '../services/oauthService';

interface OAuthConnectButtonProps {
  provider: OAuthProvider;
  onConnect?: (account: ConnectedAccount) => void;
  onDisconnect?: () => void;
  variant?: 'default' | 'compact' | 'card';
  showStatus?: boolean;
}

export const OAuthConnectButton: React.FC<OAuthConnectButtonProps> = ({
  provider,
  onConnect,
  onDisconnect,
  variant = 'default',
  showStatus = true
}) => {
  const [connected, setConnected] = useState(false);
  const [account, setAccount] = useState<ConnectedAccount | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [configured, setConfigured] = useState(false);

  const config = OAUTH_PROVIDERS[provider];

  useEffect(() => {
    // Check initial connection status
    setConnected(isConnected(provider));
    setAccount(getConnectedAccount(provider));
    setConfigured(isProviderConfigured(provider));

    // Listen for OAuth callback messages
    const cleanup = listenForOAuthCallback(
      (result) => {
        if (result.provider === provider) {
          setConnected(true);
          setAccount(result.account);
          setLoading(false);
          setError(null);
          onConnect?.(result.account);
        }
      },
      (err) => {
        setLoading(false);
        setError(err);
      }
    );

    return cleanup;
  }, [provider, onConnect]);

  const handleConnect = async () => {
    if (!configured) {
      setError('Third-party account connections are unavailable until Streama configures approved server-side OAuth and encrypted credential storage.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await initiateOAuth(provider);
      // The actual connection will be handled by the callback listener
    } catch (err) {
      setLoading(false);
      setError(err instanceof Error ? err.message : 'Failed to initiate OAuth');
    }
  };

  const handleDisconnect = () => {
    disconnectAccount(provider);
    setConnected(false);
    setAccount(null);
    onDisconnect?.();
  };

  // Compact variant - just a button
  if (variant === 'compact') {
    return (
      <button
        onClick={connected ? handleDisconnect : handleConnect}
        disabled={loading || !configured}
        className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all ${
          connected
            ? 'bg-green-500/20 text-green-400 hover:bg-red-500/20 hover:text-red-400'
            : 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30'
        } ${loading ? 'opacity-50 cursor-wait' : ''}`}
        style={{ borderColor: config.color + '40' }}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : connected ? (
          <CheckCircle className="w-4 h-4" />
        ) : (
          <LinkIcon className="w-4 h-4" />
        )}
        <span className="text-sm font-medium">
          {loading ? 'Connecting...' : connected ? 'Connected' : configured ? 'Connect' : 'Unavailable'}
        </span>
      </button>
    );
  }

  // Card variant - full card with details
  if (variant === 'card') {
    return (
      <div className={`bg-black/40 border rounded-xl p-4 transition-all ${
        connected ? 'border-green-500/50' : 'border-yellow-500/30 hover:border-yellow-400/50'
      }`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
              style={{ backgroundColor: config.color + '20' }}
            >
              {config.icon}
            </div>
            <div>
              <h3 className="text-yellow-400 font-bold">{config.name}</h3>
              {connected && account ? (
                <p className="text-green-400 text-xs">Connected as {account.username}</p>
              ) : (
                <p className="text-yellow-500/70 text-xs">
                  {configured ? 'Click to connect' : 'Server-side OAuth unavailable'}
                </p>
              )}
            </div>
          </div>
          {connected ? (
            <CheckCircle className="w-6 h-6 text-green-400" />
          ) : configured ? (
            <LinkIcon className="w-6 h-6 text-yellow-500/50" />
          ) : (
            <AlertTriangle className="w-6 h-6 text-yellow-500/50" />
          )}
        </div>

        {error && (
          <div className="mb-3 p-2 bg-red-500/20 border border-red-500/30 rounded-lg">
            <p className="text-red-400 text-xs">{error}</p>
          </div>
        )}

        {connected && account && showStatus && (
          <div className="mb-3 p-2 bg-black/40 border border-yellow-500/20 rounded-lg">
            <div className="flex items-center space-x-2">
              {account.avatarUrl && (
                <img 
                  src={account.avatarUrl} 
                  alt="" 
                  className="w-8 h-8 rounded-full"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-yellow-400 text-sm font-medium truncate">{account.username}</p>
                {account.email && (
                  <p className="text-yellow-500/70 text-xs truncate">{account.email}</p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center space-x-2">
          {connected ? (
            <>
              <button
                onClick={handleConnect}
                disabled={loading}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 rounded-lg transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Reconnect</span>
              </button>
              <button
                onClick={handleDisconnect}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
              >
                <Unlink className="w-4 h-4" />
                <span>Disconnect</span>
              </button>
            </>
          ) : (
            <button
              onClick={handleConnect}
              disabled={loading || !configured}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-gradient-to-r from-yellow-400 to-yellow-600 text-black font-bold rounded-lg hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:hover:scale-100"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LinkIcon className="w-4 h-4" />
              )}
              <span>{loading ? 'Connecting...' : configured ? 'Connect with OAuth' : 'OAuth unavailable'}</span>
            </button>
          )}
        </div>

        {!configured && <p className="mt-3 text-center text-xs leading-5 text-yellow-500/70">Provider credentials and callbacks are managed server-side and are not yet configured for this connection.</p>}
      </div>
    );
  }

  // Default variant - inline button with status
  return (
    <div className="flex items-center space-x-3">
      <div 
        className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
        style={{ backgroundColor: config.color + '20' }}
      >
        {config.icon}
      </div>
      <div className="flex-1">
        <div className="text-yellow-400 font-medium">{config.name}</div>
        {connected && account ? (
          <div className="text-green-400 text-xs">Connected as {account.username}</div>
        ) : (
          <div className="text-yellow-500/70 text-xs">
            {configured ? 'Not connected' : 'Server-side OAuth unavailable'}
          </div>
        )}
      </div>
      {error && (
        <div className="text-red-400 text-xs max-w-32 truncate" title={error}>
          {error}
        </div>
      )}
      <button
        onClick={connected ? handleDisconnect : handleConnect}
        disabled={loading || (!configured && !connected)}
        className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
          connected
            ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
            : 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-black font-bold hover:scale-105'
        } ${loading ? 'opacity-50 cursor-wait' : ''} disabled:opacity-50 disabled:hover:scale-100`}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : connected ? (
          <Unlink className="w-4 h-4" />
        ) : (
          <LinkIcon className="w-4 h-4" />
        )}
        <span className="text-sm">
          {loading ? 'Connecting...' : connected ? 'Disconnect' : 'Connect'}
        </span>
      </button>
    </div>
  );
};

export default OAuthConnectButton;
