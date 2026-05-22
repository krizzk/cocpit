'use client';

import { useMemo, useState } from 'react';

export type BaseSelectOption<T> = {
  item: T;
  id: string;
};

export type BaseSelectProps<T> = {
  value?: string;
  options: T[];
  onChange: (value: string) => void;
  getId: (item: T) => string;
  getLabel: (item: T) => string;
  getSubtext?: (item: T) => string | undefined;
  placeholder?: string;
  searchPlaceholder?: string;
  onCreate?: () => void;
  emptyState?: string;
  renderOption?: (item: T, isSelected: boolean) => React.ReactNode;
};

export function BaseSelect<T>({
  value,
  options,
  onChange,
  getId,
  getLabel,
  getSubtext,
  placeholder = 'Select...',
  searchPlaceholder = 'Search...',
  onCreate,
  emptyState = 'No options available',
  renderOption,
}: BaseSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');

  const displayValue = useMemo(() => {
    const matched = options.find((option) => getId(option) === value);
    return matched ? getLabel(matched) : query;
  }, [options, query, value, getId, getLabel]);

  const filtered = useMemo(() => {
    if (!query) {
      return options;
    }
    return options.filter((option) =>
      getLabel(option).toLowerCase().includes(query.toLowerCase())
    );
  }, [options, query, getLabel]);

  const handleSelect = (selected: T) => {
    onChange(getId(selected));
    setIsOpen(false);
    setQuery('');
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={displayValue}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="w-full px-3 py-2 border border-omni-gray-300 rounded-xl bg-white/95 focus:outline-none focus:ring-2 focus:ring-omni-orange"
        />
      </div>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full rounded-3xl border border-omni-gray-200 bg-white/95 shadow-[0_18px_48px_-18px_rgba(15,23,42,0.22)]">
          <div className="px-3 py-2 border-b border-omni-gray-100">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              className="w-full px-3 py-2 border border-omni-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-omni-orange"
            />
          </div>
          <div className="max-h-56 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="px-3 py-2 text-sm text-omni-gray-500">{emptyState}</div>
            ) : (
              filtered.map((option) => {
                const id = getId(option);
                const isSelected = value === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelect(option)}
                    className={`w-full text-left px-3 py-2 text-sm ${
                      isSelected ? 'bg-omni-orange/10 text-omni-orange' : 'hover:bg-omni-gray-100'
                    }`}
                  >
                    {renderOption ? (
                      renderOption(option, isSelected)
                    ) : (
                      <div>
                        <div className="font-medium">{getLabel(option)}</div>
                        {getSubtext && (
                          <div className="text-xs text-omni-gray-500">{getSubtext(option)}</div>
                        )}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
          {typeof onCreate === 'function' && (
            <div className="border-t border-omni-gray-200 bg-omni-gray-100 p-2 rounded-b-3xl">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onCreate();
                }}
                className="w-full text-left text-sm text-omni-orange font-semibold hover:underline"
              >
                + Create New Vendor
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
