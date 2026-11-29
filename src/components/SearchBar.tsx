import React, { useEffect, useId, useRef, useState } from 'react';
import { BookOpen, FolderTree, Globe, Search, Sparkles, X } from 'lucide-react';
import { courseService, SearchSuggestion } from '../services/courseService';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (query: string) => void;
  onSelectSuggestion?: (suggestion: SearchSuggestion) => void;
  placeholder?: string;
  size?: 'hero' | 'compact';
  autoFocus?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onSubmit,
  onSelectSuggestion,
  placeholder = 'ابحث باسم الدورة، التخصص، المهارة، أو المنصة (مثال: بايثون، إدراك، إدارة المشاريع)...',
  size = 'hero',
  autoFocus = false,
}) => {
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const listboxId = useId();

  useEffect(() => {
    let cancelled = false;
    const trimmed = value.trim();
    if (!trimmed) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    const timer = window.setTimeout(async () => {
      const results = await courseService.getSuggestions(trimmed, 7);
      if (!cancelled) {
        setSuggestions(results);
        setActiveIndex(-1);
      }
    }, 100);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [value]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsOpen(false);
    onSubmit(value);
  };

  const handleSuggestionPick = (item: SearchSuggestion) => {
    setIsOpen(false);
    if (onSelectSuggestion) {
      onSelectSuggestion(item);
    } else {
      onChange(item.value);
      onSubmit(item.value);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) {
      if (e.key === 'ArrowDown' && suggestions.length > 0) {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      handleSuggestionPick(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  const SuggestionIcon = (type: SearchSuggestion['type']) => {
    switch (type) {
      case 'category':
        return <FolderTree className="h-4 w-4 text-[#0F5132]" aria-hidden="true" />;
      case 'platform':
        return <Globe className="h-4 w-4 text-[#B5892E]" aria-hidden="true" />;
      case 'skill':
        return <Sparkles className="h-4 w-4 text-[#5A615D]" aria-hidden="true" />;
      case 'course':
      default:
        return <BookOpen className="h-4 w-4 text-[#0F5132]" aria-hidden="true" />;
    }
  };

  const isHero = size === 'hero';

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={handleFormSubmit}
        role="search"
        aria-label="البحث في دليل الدورات التدريبية"
        className={`flex w-full items-center rounded-xl border border-[#D4CFC2] bg-white transition-shadow duration-150 focus-within:border-[#0F5132] focus-within:ring-2 focus-within:ring-[#0F5132]/15 ${
          isHero ? 'p-1.5 shadow-sm' : 'p-1'
        }`}
      >
        <label htmlFor={inputId} className="sr-only">
          عبارة البحث عن دورة أو تخصص أو منصة
        </label>
        <div className="flex flex-1 items-center gap-2.5 pr-3 pl-2">
          <Search
            className={`shrink-0 text-[#5A615D] ${isHero ? 'h-5 w-5' : 'h-4 w-4'}`}
            aria-hidden="true"
          />
          <input
            id={inputId}
            type="text"
            value={value}
            autoFocus={autoFocus}
            onChange={(e) => {
              onChange(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => {
              if (suggestions.length > 0) setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isOpen && suggestions.length > 0}
            aria-controls={listboxId}
            aria-activedescendant={
              activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
            }
            className={`w-full bg-transparent text-[#1C1F1D] placeholder:text-[#787F7A] focus:outline-none ${
              isHero ? 'h-11 text-base' : 'h-10 text-sm'
            }`}
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                setSuggestions([]);
                setIsOpen(false);
              }}
              aria-label="مسح عبارة البحث"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#5A615D] hover:bg-[#F3F1EB] hover:text-[#1C1F1D]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className={`shrink-0 rounded-lg bg-[#0F5132] font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#0B3D26] ${
            isHero ? 'h-11 px-6 text-sm sm:text-base' : 'h-10 px-4 text-sm'
          }`}
        >
          ابحث
        </button>
      </form>

      {isOpen && suggestions.length > 0 && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="اقتراحات البحث"
          className="absolute inset-x-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-xl border border-[#DCD8CD] bg-white py-1.5 shadow-lg"
        >
          {suggestions.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <li
                key={`${item.type}-${item.label}-${idx}`}
                id={`${listboxId}-opt-${idx}`}
                role="option"
                aria-selected={isSelected}
              >
                <button
                  type="button"
                  onClick={() => handleSuggestionPick(item)}
                  className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-right text-sm transition-colors ${
                    isSelected ? 'bg-[#0F5132]/8 text-[#0F5132]' : 'text-[#1C1F1D] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {SuggestionIcon(item.type)}
                    <span className="truncate font-medium">{item.label}</span>
                  </span>
                  {item.secondary && (
                    <span className="shrink-0 text-xs text-[#5A615D]">{item.secondary}</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
