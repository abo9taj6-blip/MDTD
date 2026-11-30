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
  placeholder = 'ابحث عن دورة، مهارة، أو منصة...',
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
      try {
        const results = await courseService.getSuggestions(trimmed, 7);
        if (!cancelled) {
          setSuggestions(results);
          setActiveIndex(-1);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
        }
      }
    }, 120);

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
        return <FolderTree className="h-4 w-4 text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />;
      case 'platform':
        return <Globe className="h-4 w-4 text-[var(--color-accent)]" strokeWidth={1.75} aria-hidden="true" />;
      case 'skill':
        return <Sparkles className="h-4 w-4 text-[var(--color-ink-muted)]" strokeWidth={1.75} aria-hidden="true" />;
      case 'course':
      default:
        return <BookOpen className="h-4 w-4 text-[var(--color-brand)]" strokeWidth={1.75} aria-hidden="true" />;
    }
  };

  const isHero = size === 'hero';

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={handleFormSubmit}
        role="search"
        aria-label="البحث في دليل الدورات التدريبية"
        className={`flex w-full items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] transition-[border-color,box-shadow] duration-150 hover:border-[var(--color-brand)]/45 focus-within:border-[var(--color-brand)] focus-within:ring-2 focus-within:ring-[var(--color-brand)]/15 ${
          isHero ? 'p-1.5 shadow-sm' : 'p-1'
        }`}
      >
        <label htmlFor={inputId} className="sr-only">
          عبارة البحث عن دورة أو تخصص أو منصة
        </label>
        <div className="flex flex-1 items-center gap-2.5 pr-3 pl-2">
          <Search
            className={`shrink-0 text-[var(--color-ink-muted)] ${isHero ? 'h-5 w-5' : 'h-[18px] w-[18px]'}`}
            strokeWidth={1.75}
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
            className={`w-full bg-transparent text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/75 focus:outline-none ${
              isHero ? 'h-11 text-sm sm:text-base' : 'h-10 text-sm'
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
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-[var(--color-ink-muted)] transition-colors duration-150 hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className={`shrink-0 rounded-[10px] bg-[var(--color-brand)] font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[var(--color-brand-hover)] active:scale-[0.99] ${
            isHero ? 'h-11 px-6 text-sm sm:text-base' : 'h-10 px-5 text-sm'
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
          className="absolute inset-x-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-1.5 shadow-md"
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
                  className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-right text-sm transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[var(--color-brand-soft)] text-[var(--color-brand)]'
                      : 'text-[var(--color-ink)] hover:bg-[var(--color-canvas)]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {SuggestionIcon(item.type)}
                    <span className="truncate font-medium">{item.label}</span>
                  </span>
                  {item.secondary && (
                    <span className="shrink-0 text-xs text-[var(--color-ink-muted)]">
                      {item.secondary}
                    </span>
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
