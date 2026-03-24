"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Search, 
  MapPin, 
  Clock, 
  X, 
  Loader2,
  AlertCircle
} from 'lucide-react';
import { 
  searchLocations, 
  saveRecentSearch, 
  getRecentSearches,
  clearRecentSearches,
  SearchResult,
  RecentSearch
} from '@/lib/map-utils';

interface LocationSearchProps {
  onLocationSelect: (result: SearchResult) => void;
  placeholder?: string;
  className?: string;
}

export function LocationSearch({ 
  onLocationSelect, 
  placeholder = "Search for a location...",
  className = ""
}: LocationSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  // Load recent searches on mount
  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  // Handle outside clicks to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
        setSelectedIndex(-1);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    if (query.trim().length === 0) {
      setResults([]);
      setError(null);
      setShowDropdown(recentSearches.length > 0);
      return;
    }

    if (query.trim().length < 2) {
      setResults([]);
      setError(null);
      setShowDropdown(false);
      return;
    }

    debounceTimeout.current = setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const searchResults = await searchLocations(query);
        
        // Additional validation
        if (!Array.isArray(searchResults)) {
          throw new Error('Invalid search results received');
        }
        
        setResults(searchResults);
        setShowDropdown(true);
        setSelectedIndex(-1);
        setError(null);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Search failed';
        setError(errorMessage);
        setResults([]);
        setShowDropdown(true);
        setSelectedIndex(-1);
        
        // Log error for debugging
        console.error('Location search error:', err);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [query, recentSearches.length]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const handleLocationSelect = (result: SearchResult) => {
    saveRecentSearch(result);
    setRecentSearches(getRecentSearches());
    onLocationSelect(result);
    setQuery('');
    setResults([]);
    setShowDropdown(false);
    setSelectedIndex(-1);
  };

  const handleRecentSelect = (recent: RecentSearch) => {
    // Convert RecentSearch to SearchResult format for consistency
    const fakeResult: SearchResult = {
      place_id: parseInt(recent.id.split('-')[0]),
      licence: '',
      osm_type: 'recent',
      osm_id: 0,
      boundingbox: ['', '', '', ''],
      lat: recent.coordinates.lat.toString(),
      lon: recent.coordinates.lng.toString(),
      display_name: recent.displayName,
      class: 'recent',
      type: 'recent',
      importance: 0
    };
    
    onLocationSelect(fakeResult);
    setQuery('');
    setShowDropdown(false);
    setSelectedIndex(-1);
  };

  const handleClearRecent = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown) return;

    const totalItems = recentSearches.length + results.length;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev < totalItems - 1 ? prev + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : totalItems - 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          if (selectedIndex < recentSearches.length) {
            handleRecentSelect(recentSearches[selectedIndex]);
          } else {
            handleLocationSelect(results[selectedIndex - recentSearches.length]);
          }
        }
        break;
      case 'Escape':
        setShowDropdown(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  const getItemAtIndex = (index: number) => {
    if (index < recentSearches.length) {
      return recentSearches[index];
    }
    return results[index - recentSearches.length];
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.trim().length === 0 && recentSearches.length > 0) {
              setShowDropdown(true);
            }
          }}
          className="pl-10 pr-10"
        />
        {isLoading && (
          <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
        )}
        {query && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
            onClick={() => {
              setQuery('');
              setResults([]);
              setError(null);
              inputRef.current?.focus();
            }}
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      {showDropdown && (
        <div 
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-md shadow-lg z-[2000] max-h-80 overflow-hidden"
        >
          <ScrollArea className="h-full">
            <div className="py-1">
              {/* Recent Searches */}
              {recentSearches.length > 0 && query.trim().length === 0 && (
                <>
                  <div className="px-3 py-2 flex items-center justify-between">
                    <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Recent Searches
                    </h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs"
                      onClick={handleClearRecent}
                    >
                      Clear
                    </Button>
                  </div>
                  {recentSearches.map((recent, index) => (
                    <button
                      key={recent.id}
                      className={`w-full text-left px-3 py-2 hover:bg-accent flex items-center gap-2 ${
                        selectedIndex === index ? 'bg-accent' : ''
                      }`}
                      onClick={() => handleRecentSelect(recent)}
                      onMouseEnter={() => setSelectedIndex(index)}
                    >
                      <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm truncate">{recent.displayName}</div>
                        <div className="text-xs text-muted-foreground">
                          {recent.coordinates.lat.toFixed(4)}, {recent.coordinates.lng.toFixed(4)}
                        </div>
                      </div>
                    </button>
                  ))}
                  <Separator className="my-1" />
                </>
              )}

              {/* Search Results */}
              {isLoading ? (
                <div className="px-3 py-4 text-center text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin mx-auto mb-2" />
                  <p className="text-sm">Searching locations...</p>
                </div>
              ) : error ? (
                <div className="px-3 py-4 text-center">
                  <AlertCircle className="h-5 w-5 text-destructive mx-auto mb-2" />
                  <p className="text-sm text-destructive font-medium">{error}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Try a different search term or check your internet connection
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => {
                      setQuery('');
                      setError(null);
                      setResults([]);
                      setShowDropdown(false);
                    }}
                  >
                    Clear Search
                  </Button>
                </div>
              ) : results.length > 0 ? (
                results.map((result, index) => {
                  const actualIndex = recentSearches.length + index;
                  return (
                    <button
                      key={`${result.place_id}-${index}`}
                      className={`w-full text-left px-3 py-2 hover:bg-accent flex items-start gap-2 ${
                        selectedIndex === actualIndex ? 'bg-accent' : ''
                      }`}
                      onClick={() => handleLocationSelect(result)}
                      onMouseEnter={() => setSelectedIndex(actualIndex)}
                    >
                      <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{result.display_name}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {parseFloat(result.lat).toFixed(4)}, {parseFloat(result.lon).toFixed(4)}
                        </div>
                      </div>
                    </button>
                  );
                })
              ) : query.trim().length > 1 ? (
                <div className="px-3 py-4 text-center text-muted-foreground">
                  <MapPin className="h-5 w-5 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No locations found</p>
                  <p className="text-xs mt-1">Try a different search term</p>
                </div>
              ) : null}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}