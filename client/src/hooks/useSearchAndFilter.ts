/**
 * PROPRIETARY AND CONFIDENTIAL
 * This file is part of MusicStream (Streama)
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { useState, useMemo, useCallback } from 'react';

interface FilterOptions {
  searchTerm?: string;
  sortBy?: string;
  filterBy?: Record<string, any>;
}

export function useSearchAndFilter<T extends Record<string, any>>(
  items: T[],
  searchFields: (keyof T)[],
  options: FilterOptions = {}
) {
  const [searchTerm, setSearchTerm] = useState(options.searchTerm || '');
  const [sortBy, setSortBy] = useState(options.sortBy || '');
  const [filterBy, setFilterBy] = useState(options.filterBy || {});

  const filtered = useMemo(() => {
    let result = [...items];

    // Apply search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter((item) =>
        searchFields.some((field) => {
          const value = item[field];
          return value && String(value).toLowerCase().includes(term);
        })
      );
    }

    // Apply additional filters
    Object.entries(filterBy).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        result = result.filter((item) => item[key] === value);
      }
    });

    // Apply sorting
    if (sortBy) {
      const [field, direction] = sortBy.split(':');
      result.sort((a, b) => {
        const aVal = a[field];
        const bVal = b[field];

        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return direction === 'desc' ? bVal - aVal : aVal - bVal;
        }

        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return direction === 'desc'
            ? bVal.localeCompare(aVal)
            : aVal.localeCompare(bVal);
        }

        return 0;
      });
    }

    return result;
  }, [items, searchTerm, sortBy, filterBy, searchFields]);

  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term);
  }, []);

  const handleSort = useCallback((field: string, direction: 'asc' | 'desc') => {
    setSortBy(`${field}:${direction}`);
  }, []);

  const handleFilter = useCallback((key: string, value: any) => {
    setFilterBy((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setSortBy('');
    setFilterBy({});
  }, []);

  return {
    filtered,
    searchTerm,
    sortBy,
    filterBy,
    handleSearch,
    handleSort,
    handleFilter,
    clearFilters,
    resultCount: filtered.length,
  };
}
