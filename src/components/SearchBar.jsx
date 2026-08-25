import React from 'react';
import { Search, X, ArrowUpDown, Filter } from 'lucide-react';

export default function SearchBar({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  categories = ['All', 'Camera', 'Gadget', 'Audio'],
  statusFilter = 'All',
  setStatusFilter,
  sortOption = 'newest',
  setSortOption
}) {
  return (
    <div className="space-y-3 mb-6 sm:mb-8">
      {/* Floating Pill Search & Filter Controls Container */}
      <div className="bg-white border border-slate-200/90 p-2 sm:p-3 rounded-[1.5rem] sm:rounded-[2.5rem] shadow-lg shadow-slate-950/5 flex flex-col gap-2.5">
        
        {/* Row 1: Search Input & Sort Dropdown */}
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari aset studio (CAM-001, Sony, Tripod...)"
              className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200/80 rounded-full text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/10 transition-all shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition"
                title="Bersihkan pencarian"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          {setSortOption && (
            <div className="relative shrink-0 w-full sm:w-auto">
              <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-full text-xs font-bold text-slate-700">
                <ArrowUpDown size={13} className="text-slate-400" />
                <span className="text-[11px] text-slate-400 font-normal hidden sm:inline">Urutkan:</span>
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer pr-1"
                >
                  <option value="newest">Terbaru</option>
                  <option value="name-asc">Nama (A-Z)</option>
                  <option value="stock-desc">Stok Terbanyak</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Row 2: Categories & Status Filter Pills */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-1 border-t border-slate-100/80">
          
          {/* Category Horizontal Scroll Pills */}
          <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto px-0.5 py-0.5 no-scrollbar shrink-0">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mr-1 hidden sm:inline">
              Kategori:
            </span>
            {categories.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-xs font-extrabold rounded-full transition-all duration-200 whitespace-nowrap active:scale-95 touch-manipulation ${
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

          {/* Status Quick Filter (Semua | Tersedia | Dipinjam) */}
          {setStatusFilter && (
            <div className="flex items-center gap-1 bg-slate-100/90 border border-slate-200/80 p-0.5 rounded-full shrink-0 self-end sm:self-auto">
              <button
                onClick={() => setStatusFilter('All')}
                className={`px-2.5 py-1 text-[10px] sm:text-[11px] font-extrabold rounded-full transition ${
                  statusFilter === 'All'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Semua
              </button>
              <button
                onClick={() => setStatusFilter('available')}
                className={`px-2.5 py-1 text-[10px] sm:text-[11px] font-extrabold rounded-full transition ${
                  statusFilter === 'available'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Tersedia
              </button>
              <button
                onClick={() => setStatusFilter('borrowed')}
                className={`px-2.5 py-1 text-[10px] sm:text-[11px] font-extrabold rounded-full transition ${
                  statusFilter === 'borrowed'
                    ? 'bg-zinc-900 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Dipinjam
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
