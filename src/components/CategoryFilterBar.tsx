import React from 'react';
import type { CategoryInfo } from '../types/blog';

interface CategoryFilterBarProps {
  categories: CategoryInfo[];
  totalCount: number;
  selectedCategory: string;
  onSelectCategory: (categoryName: string) => void;
}

export function CategoryFilterBar({
  categories,
  totalCount,
  selectedCategory,
  onSelectCategory,
}: CategoryFilterBarProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter articles by category"
      className="flex flex-wrap items-center gap-2"
    >
      <button
        type="button"
        role="tab"
        aria-selected={selectedCategory === 'All'}
        onClick={() => onSelectCategory('All')}
        className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 ${
          selectedCategory === 'All'
            ? 'border-[#EF233C]/70 bg-[#EF233C]/15 text-white shadow-[0_0_20px_-6px_rgba(239,35,60,0.65)]'
            : 'border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:border-white/20 hover:bg-white/[0.06] hover:text-white'
        }`}
      >
        <span>All</span>
        <span
          className={`tabular-nums ${
            selectedCategory === 'All' ? 'text-[#FF8596]' : 'text-zinc-500'
          }`}
        >
          {totalCount}
        </span>
      </button>

      {categories.map((category) => {
        const isActive = selectedCategory.toLowerCase() === category.name.toLowerCase();
        return (
          <button
            key={category.slug}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(category.name)}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 ${
              isActive
                ? 'border-[#EF233C]/70 bg-[#EF233C]/15 text-white shadow-[0_0_20px_-6px_rgba(239,35,60,0.65)]'
                : 'border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:border-white/20 hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <span>{category.name}</span>
            <span
              className={`tabular-nums ${isActive ? 'text-[#FF8596]' : 'text-zinc-500'}`}
            >
              {category.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
