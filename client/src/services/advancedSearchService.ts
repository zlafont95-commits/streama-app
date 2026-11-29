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

/**
 * Streama - Advanced Search Service
 * 
 * Implements multiple advanced search capabilities:
 * 1. Semantic Search - AI-powered understanding of search intent
 * 2. Full-Text Search - Fast keyword matching across all content
 * 3. Faceted Search - Filter results by categories, genres, dates
 * 4. Fuzzy Search - Handle typos and misspellings
 * 5. Collaborative Filtering - Personalized recommendations based on user behavior
 * 6. Trending Search - Real-time trending topics and content
 * 7. Advanced Filters - Complex queries with multiple conditions
 * 
 * @module services/advancedSearchService
 */

export type SearchType = 
  | 'semantic' 
  | 'fulltext' 
  | 'faceted' 
  | 'fuzzy' 
  | 'collaborative' 
  | 'trending' 
  | 'advanced';

export type ContentType = 
  | 'music' 
  | 'video' 
  | 'podcast' 
  | 'artist' 
  | 'playlist' 
  | 'user' 
  | 'group';

export interface SearchResult {
  id: string;
  type: ContentType;
  title: string;
  description?: string;
  image?: string;
  relevanceScore: number;
  matchedFields: string[];
  metadata?: Record<string, any>;
}

export interface FacetOption {
  name: string;
  count: number;
  selected?: boolean;
}

export interface SearchFacets {
  genres?: FacetOption[];
  artists?: FacetOption[];
  years?: FacetOption[];
  contentTypes?: FacetOption[];
  durations?: FacetOption[];
  languages?: FacetOption[];
  moods?: FacetOption[];
}

export interface AdvancedSearchQuery {
  query: string;
  searchType: SearchType;
  contentTypes?: ContentType[];
  filters?: {
    genre?: string[];
    artist?: string[];
    year?: { min: number; max: number };
    duration?: { min: number; max: number };
    language?: string[];
    mood?: string[];
    dateRange?: { start: Date; end: Date };
    minRating?: number;
    maxPrice?: number;
  };
  limit?: number;
  offset?: number;
  sortBy?: 'relevance' | 'popularity' | 'date' | 'rating';
  sortOrder?: 'asc' | 'desc';
}

export interface SearchAnalytics {
  query: string;
  searchType: SearchType;
  resultsCount: number;
  clickedResult?: string;
  timeSpent: number;
  timestamp: Date;
}

export interface SearchSuggestion {
  text: string;
  type: 'query' | 'content' | 'trending';
  popularity: number;
  icon?: string;
}

class AdvancedSearchService {
  private apiUrl = '/api/trpc';

  /**
   * Semantic Search
   * 
   * Uses AI to understand search intent and find conceptually similar content.
   * Example: "sad love songs" understands emotion and genre
   */
  async semanticSearch(
    query: string,
    contentTypes?: ContentType[],
    limit: number = 20
  ): Promise<SearchResult[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/advancedSearch.semanticSearch`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, contentTypes, limit }),
        }
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Semantic search error:', error);
      return [];
    }
  }

  /**
   * Full-Text Search
   * 
   * Fast keyword matching across indexed content.
   * Searches titles, descriptions, tags, and metadata.
   */
  async fullTextSearch(
    query: string,
    contentTypes?: ContentType[],
    limit: number = 20
  ): Promise<SearchResult[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/advancedSearch.fullTextSearch`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, contentTypes, limit }),
        }
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Full-text search error:', error);
      return [];
    }
  }

  /**
   * Faceted Search
   * 
   * Filters results by categories, genres, dates, and other attributes.
   * Returns facet options for UI filtering.
   */
  async facetedSearch(
    query: AdvancedSearchQuery
  ): Promise<{ results: SearchResult[]; facets: SearchFacets }> {
    try {
      const response = await fetch(
        `${this.apiUrl}/advancedSearch.facetedSearch`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(query),
        }
      );
      const data = await response.json();
      return data.result.data || { results: [], facets: {} };
    } catch (error) {
      console.error('Faceted search error:', error);
      return { results: [], facets: {} };
    }
  }

  /**
   * Fuzzy Search
   * 
   * Handles typos and misspellings.
   * Example: "beatles" matches "Beatles", "beutles" matches "Beatles"
   */
  async fuzzySearch(
    query: string,
    contentTypes?: ContentType[],
    limit: number = 20
  ): Promise<SearchResult[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/advancedSearch.fuzzySearch`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, contentTypes, limit }),
        }
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Fuzzy search error:', error);
      return [];
    }
  }

  /**
   * Collaborative Filtering Search
   * 
   * Personalized recommendations based on user behavior.
   * Finds content similar to what users with similar taste enjoy.
   */
  async collaborativeSearch(
    limit: number = 20
  ): Promise<SearchResult[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/advancedSearch.collaborativeSearch`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ limit }),
        }
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Collaborative search error:', error);
      return [];
    }
  }

  /**
   * Trending Search
   * 
   * Real-time trending topics, songs, artists, and content.
   * Updated hourly based on user activity.
   */
  async trendingSearch(
    contentTypes?: ContentType[],
    timeRange: 'hour' | 'day' | 'week' | 'month' = 'day',
    limit: number = 20
  ): Promise<SearchResult[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/advancedSearch.trendingSearch`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contentTypes, timeRange, limit }),
        }
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Trending search error:', error);
      return [];
    }
  }

  /**
   * Advanced Search
   * 
   * Complex queries with multiple filters and conditions.
   * Example: Songs from 1980-2000, rock genre, English language, rating > 4.5
   */
  async advancedSearch(
    query: AdvancedSearchQuery
  ): Promise<SearchResult[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/advancedSearch.advancedSearch`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(query),
        }
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Advanced search error:', error);
      return [];
    }
  }

  /**
   * Get Search Suggestions
   * 
   * Autocomplete suggestions based on:
   * - Popular queries
   * - Trending content
   * - User history
   * - Trending topics
   */
  async getSearchSuggestions(
    query: string,
    limit: number = 10
  ): Promise<SearchSuggestion[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/advancedSearch.getSearchSuggestions?input=${encodeURIComponent(
          JSON.stringify({ query, limit })
        )}`
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get search suggestions error:', error);
      return [];
    }
  }

  /**
   * Record Search Analytics
   * 
   * Tracks search queries and user interactions for analytics.
   */
  async recordSearchAnalytics(
    analytics: SearchAnalytics
  ): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.apiUrl}/advancedSearch.recordSearchAnalytics`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(analytics),
        }
      );
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Record search analytics error:', error);
      return false;
    }
  }

  /**
   * Get Search History
   * 
   * Retrieve user's recent search queries.
   */
  async getSearchHistory(limit: number = 20): Promise<string[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/advancedSearch.getSearchHistory?input=${encodeURIComponent(
          JSON.stringify({ limit })
        )}`
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Get search history error:', error);
      return [];
    }
  }

  /**
   * Clear Search History
   * 
   * Remove all search history for privacy.
   */
  async clearSearchHistory(): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.apiUrl}/advancedSearch.clearSearchHistory`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        }
      );
      const data = await response.json();
      return data.result.data?.success || false;
    } catch (error) {
      console.error('Clear search history error:', error);
      return false;
    }
  }

  /**
   * Get Search Analytics
   * 
   * Admin endpoint to view search analytics and trends.
   */
  async getSearchAnalytics(
    timeRange: 'day' | 'week' | 'month' = 'week'
  ): Promise<any> {
    try {
      const response = await fetch(
        `${this.apiUrl}/advancedSearch.getSearchAnalytics?input=${encodeURIComponent(
          JSON.stringify({ timeRange })
        )}`
      );
      const data = await response.json();
      return data.result.data || {};
    } catch (error) {
      console.error('Get search analytics error:', error);
      return {};
    }
  }
}

// Export singleton instance
export const advancedSearchService = new AdvancedSearchService();
