/*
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
 * Last Updated: April 20, 2026
 */

import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Loader, Mic, TrendingUp, Clock } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export const OPEN_STREAMA_SEARCH_EVENT = 'streama:open-search';
type OpenSearchEventDetail = { query?: string };

interface SearchResult {
  id: string;
  type: string;
  title: string;
  subtitle?: string;
  thumbnail?: string;
  source: string;
  url?: string;
  relevanceScore: number;
}

type SpeechRecognitionResultEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type BrowserSpeechRecognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  start: () => void;
  abort: () => void;
};
type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionConstructor(): BrowserSpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const browserWindow = window as typeof window & { SpeechRecognition?: BrowserSpeechRecognitionConstructor; webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor };
  return browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition ?? null;
}

export function RealtimeSearchBar() {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const speechRecognitionAvailable = getSpeechRecognitionConstructor() !== null;

  // Fetch search results
  const { data: searchData, isLoading: isSearching } = trpc.realtimeSearch.search.useQuery(
    { query, limit: 20 },
    { enabled: query.length > 0 }
  );

  // Fetch suggestions
  const { data: suggestionsData } = trpc.realtimeSearch.suggestions.useQuery(
    { query, limit: 10 },
    { enabled: query.length > 0 }
  );

  // Fetch trending
  const { data: trendingData } = trpc.realtimeSearch.trending.useQuery(
    { limit: 5 },
    { enabled: !query }
  );

  // Fetch history
  const { data: historyData } = trpc.realtimeSearch.history.useQuery(
    { limit: 5 },
    { enabled: !query }
  );

  const results: SearchResult[] = (searchData?.results ?? []) as SearchResult[];
  const suggestions: string[] = (suggestionsData?.suggestions ?? []) as string[];
  const trending: string[] = (trendingData?.trending ?? []) as string[];
  const history: string[] = (historyData?.history ?? []) as string[];
  const unavailableMessage = searchData && !searchData.available ? searchData.message : null;

  // Handle click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const openSearch = (event: Event) => {
      const query = (event as CustomEvent<OpenSearchEventDetail>).detail?.query;
      setIsOpen(true);
      setSelectedIndex(-1);
      if (typeof query === 'string') setQuery(query);
      window.requestAnimationFrame(() => inputRef.current?.focus());
    };

    window.addEventListener(OPEN_STREAMA_SEARCH_EVENT, openSearch);
    return () => window.removeEventListener(OPEN_STREAMA_SEARCH_EVENT, openSearch);
  }, []);

  useEffect(() => () => recognitionRef.current?.abort(), []);

  const handleVoiceSearch = () => {
    const SpeechRecognition = getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
      setVoiceError('Voice search is not supported by this browser.');
      return;
    }
    if (isListening) {
      recognitionRef.current?.abort();
      return;
    }

    setVoiceError(null);
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = navigator.language || 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = event => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (!transcript) return;
      setQuery(transcript);
      setIsOpen(true);
      setSelectedIndex(-1);
    };
    recognition.onerror = () => setVoiceError('Voice search could not capture speech. Please try again.');
    recognition.onend = () => {
      recognitionRef.current = null;
      setIsListening(false);
    };
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setVoiceError('Voice search is already active in this browser.');
      setIsListening(false);
    }
  };

  // Handle keyboard navigation
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!isOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((prev) => (prev + 1) % (results.length + suggestions.length));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) => (prev - 1 + results.length + suggestions.length) % (results.length + suggestions.length));
          break;
        case 'Enter':
          e.preventDefault();
          if (selectedIndex >= 0 && selectedIndex < results.length) {
            handleSelectResult(results[selectedIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          setIsOpen(false);
          break;
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, results, suggestions]);

  const handleSelectResult = (result: SearchResult) => {
    if (result.url) {
      window.open(result.url, '_blank');
    }
    setQuery('');
    setIsOpen(false);
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setQuery(suggestion);
    setIsOpen(true);
  };

  const handleSelectTrending = (trend: string) => {
    setQuery(trend);
    setIsOpen(true);
  };

  const handleSelectHistory = (item: string) => {
    setQuery(item);
    setIsOpen(true);
  };

  const handleClear = () => {
    setQuery('');
    setSelectedIndex(-1);
  };

  return (
    <div ref={searchRef} className="relative w-full max-w-2xl">
      {/* Search Input */}
      <div className="relative flex items-center">
        <Search className="absolute left-3 w-5 h-5 text-muted-foreground pointer-events-none" />
        <Input
          ref={inputRef}
          type="text"
          placeholder="Search music, videos, artists, playlists..."
          aria-keyshortcuts="Control+K Meta+K"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setSelectedIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          className="pl-10 pr-20 py-2 rounded-lg border border-input bg-background"
        />
        <Button type="button" variant="ghost" size="sm" onClick={handleVoiceSearch} disabled={!speechRecognitionAvailable} className={`absolute right-9 ${isListening ? 'text-rose-500' : ''}`} aria-label={isListening ? 'Stop voice search' : 'Start voice search'} title={speechRecognitionAvailable ? 'Search with your voice' : 'Voice search is not supported by this browser'}>
          <Mic className={`w-4 h-4 ${isListening ? 'animate-pulse' : ''}`} />
        </Button>
        {query && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="absolute right-2"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {voiceError && <p className="mt-2 text-xs text-rose-400" role="status">{voiceError}</p>}

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-background border border-input rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
          {/* Loading State */}
          {isSearching && query && (
            <div className="p-4 flex items-center justify-center">
              <Loader className="w-5 h-5 animate-spin text-muted-foreground" />
              <span className="ml-2 text-sm text-muted-foreground">Searching...</span>
            </div>
          )}

          {query && unavailableMessage && !isSearching && (
            <div className="p-4 text-center text-sm text-muted-foreground">
              {unavailableMessage}
            </div>
          )}

          {/* Search Results */}
          {query && results.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase">Results</div>
              {results.map((result, index) => (
                <button
                  key={result.id}
                  onClick={() => handleSelectResult(result)}
                  className={`w-full px-4 py-3 text-left hover:bg-accent transition-colors ${
                    selectedIndex === index ? 'bg-accent' : ''
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    {result.thumbnail && (
                      <img
                        src={result.thumbnail}
                        alt={result.title}
                        className="w-10 h-10 rounded object-cover"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{result.title}</div>
                      {result.subtitle && (
                        <div className="text-sm text-muted-foreground truncate">{result.subtitle}</div>
                      )}
                      <div className="text-xs text-muted-foreground mt-1">
                        {result.source.charAt(0).toUpperCase() + result.source.slice(1)}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Suggestions */}
          {query && suggestions.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase">Suggestions</div>
              {suggestions.map((suggestion, index) => (
                <button
                  key={suggestion}
                  onClick={() => handleSelectSuggestion(suggestion)}
                  className={`w-full px-4 py-2 text-left hover:bg-accent transition-colors flex items-center space-x-2 ${
                    selectedIndex === results.length + index ? 'bg-accent' : ''
                  }`}
                >
                  <Search className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{suggestion}</span>
                </button>
              ))}
            </div>
          )}

          {/* No Results */}
          {query && !unavailableMessage && results.length === 0 && suggestions.length === 0 && !isSearching && (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No results found for "{query}"
            </div>
          )}

          {/* Trending (when no query) */}
          {!query && trending.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase flex items-center space-x-1">
                <TrendingUp className="w-4 h-4" />
                <span>Trending</span>
              </div>
              {trending.map((trend) => (
                <button
                  key={trend}
                  onClick={() => handleSelectTrending(trend)}
                  className="w-full px-4 py-2 text-left hover:bg-accent transition-colors flex items-center space-x-2"
                >
                  <TrendingUp className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{trend}</span>
                </button>
              ))}
            </div>
          )}

          {/* History (when no query) */}
          {!query && history.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>Recent</span>
              </div>
              {history.map((item) => (
                <button
                  key={item}
                  onClick={() => handleSelectHistory(item)}
                  className="w-full px-4 py-2 text-left hover:bg-accent transition-colors flex items-center space-x-2"
                >
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{item}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
