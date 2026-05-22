'use client';

import React, { useState, useMemo } from 'react';
import { Search, Filter } from 'lucide-react';

interface Column<T> {
  key: keyof T | string;
  label: string;
  render?: (value: any, item: T) => React.ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  filterOptions?: { label: string; value: string }[];
  onFilterChange?: (filter: string) => void;
  onCreate?: () => void;
  createLabel?: string;
  className?: string;
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  searchPlaceholder = 'Search...',
  filterOptions,
  onFilterChange,
  onCreate,
  createLabel = 'Create',
  className = '',
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('');

  const filteredData = useMemo(() => {
    let filtered = data;

    if (searchTerm) {
      filtered = filtered.filter((item) =>
        Object.values(item).some((value) =>
          String(value).toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    if (selectedFilter && onFilterChange) {
      // Assume filter is applied via onFilterChange callback
      // For now, simple client-side filter if no callback
      filtered = filtered.filter((item) => String(item.status) === selectedFilter);
    }

    return filtered;
  }, [data, searchTerm, selectedFilter, onFilterChange]);

  const handleFilterChange = (value: string) => {
    setSelectedFilter(value);
    onFilterChange?.(value);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header with Search, Filter, Create */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-omni-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-omni-gray-200 bg-white/90 rounded-md focus:ring-2 focus:ring-omni-orange focus:border-transparent w-full sm:w-64"
            />
          </div>

          {/* Filter */}
          {filterOptions && (
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-omni-gray-400 h-4 w-4" />
              <select
                value={selectedFilter}
                onChange={(e) => handleFilterChange(e.target.value)}
                className="pl-10 pr-4 py-2 border border-omni-gray-200 bg-white/90 rounded-md focus:ring-2 focus:ring-omni-orange focus:border-transparent"
              >
                <option value="">All Status</option>
                {filterOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Create Button */}
        {onCreate && (
          <button
            onClick={onCreate}
            className="px-4 py-2 bg-omni-orange hover:bg-omni-orange-dark text-white rounded-md font-medium transition-colors"
          >
            {createLabel}
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white/95 rounded-3xl shadow-[0_30px_70px_-30px_rgba(15,23,42,0.18)] border border-omni-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-omni-gray-200">
            <thead className="bg-omni-gray-100">
              <tr>
                {columns.map((column) => (
                  <th
                    key={String(column.key)}
                    className="px-6 py-3 text-left text-xs font-medium text-omni-gray-500 uppercase tracking-wider"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-omni-gray-200">
              {filteredData.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-6 py-4 text-center text-omni-gray-500"
                  >
                    No data found
                  </td>
                </tr>
              ) : (
                filteredData.map((item, index) => (
                  <tr key={index} className="hover:bg-omni-gray-100">
                    {columns.map((column) => (
                      <td key={String(column.key)} className="px-6 py-4 whitespace-nowrap text-sm text-omni-gray-900">
                        {column.render ? column.render(item[column.key as keyof T], item) : String(item[column.key as keyof T])}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-omni-gray-500">
        Showing {filteredData.length} of {data.length} items
      </div>
    </div>
  );
}