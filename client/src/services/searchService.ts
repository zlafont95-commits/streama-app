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
 * Streama - Web Search Service
 * 
 * Provides real-time web search functionality for discovering music,
 * artists, news, and trending content.
 * 
 * @module services/searchService
 */

export interface SearchResult {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
  imageUrl?: string;
  timestamp: Date;
  relevanceScore: number;
}

export interface TrendingContent {
  id: string;
  title: string;
  category: 'music' | 'artist' | 'playlist' | 'news';
  trendingScore: number;
  description: string;
  imageUrl?: string;
  url: string;
}

export interface AppUsageStats {
  totalActiveUsers: number;
  totalSessions: number;
  averageSessionDuration: number;
  topFeatures: Array<{ name: string; usage: number }>;
  deviceBreakdown: Array<{ device: string; percentage: number }>;
  topCountries: Array<{ country: string; users: number }>;
}

export interface EngagementMetrics {
  retentionRate: number;
  churnRate: number;
  contentConsumption: { songs: number; videos: number; podcasts: number };
  userActions: {
    likes: number;
    shares: number;
    downloads: number;
    comments: number;
  };
  engagementScore: number;
}

export interface RevenueMetrics {
  totalRevenue: number;
  subscriptionRevenue: number;
  pointsRevenue: number;
  averageRevenuePerUser: number;
  conversionRate: number;
  paymentMethodDistribution: Array<{
    method: string;
    revenue: number;
    percentage: number;
  }>;
}

export interface CustomerFeedback {
  id: string;
  author: string;
  rating: number;
  comment: string;
  source: 'app_store' | 'google_play' | 'website';
  timestamp: Date;
}

class SearchService {
  private apiUrl = '/api/trpc';

  /**
   * Search for content (music, artists, playlists, etc.)
   */
  async searchContent(
    query: string,
    type: 'music' | 'artist' | 'playlist' | 'general' = 'general',
    limit: number = 10
  ): Promise<SearchResult[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/webSearch.searchContent?input=${encodeURIComponent(
          JSON.stringify({ query, type, limit })
        )}`
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Search error:', error);
      return [];
    }
  }

  /**
   * Get trending content
   */
  async getTrendingContent(
    category: 'music' | 'videos' | 'podcasts' | 'all' = 'all',
    limit: number = 20
  ): Promise<TrendingContent[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/webSearch.searchTrending?input=${encodeURIComponent(
          JSON.stringify({ category, limit })
        )}`
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Trending search error:', error);
      return [];
    }
  }

  /**
   * Get app usage statistics
   */
  async getAppUsageStats(): Promise<AppUsageStats> {
    try {
      const response = await fetch(
        `${this.apiUrl}/webSearch.getAppUsageStats`
      );
      const data = await response.json();
      return data.result.data || {
        totalActiveUsers: 0,
        totalSessions: 0,
        averageSessionDuration: 0,
        topFeatures: [],
        deviceBreakdown: [],
        topCountries: [],
      };
    } catch (error) {
      console.error('Usage stats error:', error);
      return {
        totalActiveUsers: 0,
        totalSessions: 0,
        averageSessionDuration: 0,
        topFeatures: [],
        deviceBreakdown: [],
        topCountries: [],
      };
    }
  }

  /**
   * Get engagement metrics
   */
  async getEngagementMetrics(): Promise<EngagementMetrics> {
    try {
      const response = await fetch(
        `${this.apiUrl}/webSearch.getEngagementMetrics`
      );
      const data = await response.json();
      return data.result.data || {
        retentionRate: 0,
        churnRate: 0,
        contentConsumption: { songs: 0, videos: 0, podcasts: 0 },
        userActions: { likes: 0, shares: 0, downloads: 0, comments: 0 },
        engagementScore: 0,
      };
    } catch (error) {
      console.error('Engagement metrics error:', error);
      return {
        retentionRate: 0,
        churnRate: 0,
        contentConsumption: { songs: 0, videos: 0, podcasts: 0 },
        userActions: { likes: 0, shares: 0, downloads: 0, comments: 0 },
        engagementScore: 0,
      };
    }
  }

  /**
   * Get revenue metrics
   */
  async getRevenueMetrics(): Promise<RevenueMetrics> {
    try {
      const response = await fetch(
        `${this.apiUrl}/webSearch.getRevenueMetrics`
      );
      const data = await response.json();
      return data.result.data || {
        totalRevenue: 0,
        subscriptionRevenue: 0,
        pointsRevenue: 0,
        averageRevenuePerUser: 0,
        conversionRate: 0,
        paymentMethodDistribution: [],
      };
    } catch (error) {
      console.error('Revenue metrics error:', error);
      return {
        totalRevenue: 0,
        subscriptionRevenue: 0,
        pointsRevenue: 0,
        averageRevenuePerUser: 0,
        conversionRate: 0,
        paymentMethodDistribution: [],
      };
    }
  }

  /**
   * Get customer feedback
   */
  async getCustomerFeedback(limit: number = 50): Promise<CustomerFeedback[]> {
    try {
      const response = await fetch(
        `${this.apiUrl}/webSearch.searchCustomerFeedback?input=${encodeURIComponent(
          JSON.stringify({ limit })
        )}`
      );
      const data = await response.json();
      return data.result.data || [];
    } catch (error) {
      console.error('Customer feedback error:', error);
      return [];
    }
  }

  /**
   * Calculate average rating from feedback
   */
  calculateAverageRating(feedback: CustomerFeedback[]): number {
    if (feedback.length === 0) return 0;
    const sum = feedback.reduce((acc, item) => acc + item.rating, 0);
    return sum / feedback.length;
  }

  /**
   * Get top rated feedback
   */
  getTopRatedFeedback(feedback: CustomerFeedback[], limit: number = 5): CustomerFeedback[] {
    return feedback.sort((a, b) => b.rating - a.rating).slice(0, limit);
  }

  /**
   * Get feedback by source
   */
  getFeedbackBySource(
    feedback: CustomerFeedback[],
    source: 'app_store' | 'google_play' | 'website'
  ): CustomerFeedback[] {
    return feedback.filter((item) => item.source === source);
  }
}

// Export singleton instance
export const searchService = new SearchService();

