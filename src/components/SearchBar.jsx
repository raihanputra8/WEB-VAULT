import React from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  categories = ['All', 'Camera', 'Gadget', 'Audio']
}) {
  return (
    <div className="space-y-2.5 sm:space-y-4 mb-4 sm:mb-8">
      {/* Floating Pill Search Box */}
      <div className="bg-white border border-slate-200/90 p-1.5 sm:p-2.5 rounded-[1.5rem] sm:rounded-[2.5rem] shadow-lg shadow-slate-950/5 flex flex-col md:flex-row items-center gap-1.5 sm:gap-2">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari aset studio (CAM-001, Sony...)"
            className="w-full pl-9 pr-8 py-2 sm:py-3 bg-slate-50 border border-slate-200/80 rounded-full text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition-all shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition"
              title="Bersihkan pencarian"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Categories Pills */}
        <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto px-0.5 py-0.5 no-scrollbar shrink-0 justify-start sm:justify-center">
          {categories.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-extrabold rounded-full transition-all duration-200 whitespace-nowrap active:scale-95 touch-manipulation ${
                  isSelected
                    ? 'bg-zinc-900 text-white shadow-md shadow-zinc-950/20'
                    : 'bg-slate-100 text-slate-600 border border-slate-200/70 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
