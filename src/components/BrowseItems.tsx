import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  FileQuestion,
  CheckCircle2,
  MapPin,
  Clock,
  Tag,
  ArrowUpDown,
  Sparkles,
  HelpCircle,
  Eye,
  X,
  Building,
  RotateCcw,
} from 'lucide-react';
import { ItemCategory, ItemReport, ItemStatus, ItemType } from '../types/index.ts';

interface BrowseItemsProps {
  items: ItemReport[];
  isLoading: boolean;
  onSelectItem: (item: ItemReport) => void;
  onOpenReportModal: (type: 'lost' | 'found') => void;
}

const CATEGORIES: Array<ItemCategory | 'all'> = [
  'all',
  'Electronics',
  'ID Cards',
  'Bags',
  'Clothing',
  'Books',
  'Accessories',
  'Keys',
  'Water Bottles',
  'Other',
];

export const BrowseItems: React.FC<BrowseItemsProps> = ({
  items,
  isLoading,
  onSelectItem,
  onOpenReportModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<ItemType | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ItemStatus | 'all'>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');

  // Extract unique campus locations for dropdown
  const uniqueLocations = useMemo(() => {
    const locSet = new Set<string>();
    items.forEach((item) => {
      const base = item.location.split('-')[0].trim();
      locSet.add(base);
    });
    return Array.from(locSet).sort();
  }, [items]);

  // Filtered and sorted items
  const filteredItems = useMemo(() => {
    let result = [...items];

    // Search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      result = result.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.location.toLowerCase().includes(q) ||
          i.color.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
      );
    }

    // Type filter
    if (typeFilter !== 'all') {
      result = result.filter((i) => i.type === typeFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      result = result.filter((i) => i.category === categoryFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter((i) => i.status === statusFilter);
    }

    // Location filter
    if (locationFilter !== 'all') {
      result = result.filter((i) => i.location.toLowerCase().includes(locationFilter.toLowerCase()));
    }

    // Sorting
    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } else if (sortBy === 'oldest') {
      result.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [items, searchTerm, typeFilter, categoryFilter, statusFilter, locationFilter, sortBy]);

  const resetFilters = () => {
    setSearchTerm('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setStatusFilter('all');
    setLocationFilter('all');
    setSortBy('newest');
  };

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    statusFilter !== 'all' ||
    locationFilter !== 'all';

  return (
    <div className="space-y-8 pb-16">
      {/* Title & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Browse Campus Inventory</h1>
          <p className="text-sm text-slate-500 mt-1">
            Search all active lost items and retrieved items logged by campus departments and students.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onOpenReportModal('lost')}
            className="px-4 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            + Report Lost
          </button>
          <button
            onClick={() => onOpenReportModal('found')}
            className="px-4 py-2 bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            + Report Found
          </button>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by keywords, model, color, building name, or description..."
            className="w-full pl-12 pr-10 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all placeholder:text-slate-400"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters Row */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {/* Report Type Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                typeFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Items ({items.length})
            </button>
            <button
              onClick={() => setTypeFilter('lost')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                typeFilter === 'lost' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Lost Only
            </button>
            <button
              onClick={() => setTypeFilter('found')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                typeFilter === 'found' ? 'bg-sky-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Found Only
            </button>
          </div>

          {/* Location Dropdown */}
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
          >
            <option value="all">All Campus Zones</option>
            {uniqueLocations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          {/* Status Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ItemStatus | 'all')}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="potential_match">Potential Match</option>
            <option value="claim_pending">Claim Pending</option>
            <option value="resolved">Resolved</option>
          </select>

          {/* Sorting Dropdown */}
          <div className="flex items-center gap-1.5 ml-auto">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-1 cursor-pointer font-medium"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        {/* Category Pill Badges */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count Header */}
      <div className="flex justify-between items-center text-xs text-slate-500 px-1">
        <span>
          Showing <strong className="text-slate-800">{filteredItems.length}</strong> of{' '}
          <strong className="text-slate-800">{items.length}</strong> campus items
        </span>
        {searchTerm && (
          <span>
            Search query: <span className="font-semibold text-slate-700">&ldquo;{searchTerm}&rdquo;</span>
          </span>
        )}
      </div>

      {/* Items Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 animate-pulse">
              <div className="h-44 bg-slate-200 rounded-xl" />
              <div className="h-4 bg-slate-200 rounded w-1/3" />
              <div className="h-5 bg-slate-200 rounded w-3/4" />
              <div className="h-3 bg-slate-200 rounded w-full" />
              <div className="h-3 bg-slate-200 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300 p-8 space-y-4">
          <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Matching Campus Items Found</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            We couldn&apos;t find any lost or found items matching your current filters. Try searching with different keywords or clear your active filters.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              onClick={resetFilters}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
            <button
              onClick={() => onOpenReportModal('lost')}
              className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold rounded-xl shadow-md transition-all cursor-pointer"
            >
              Submit New Report
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const isLost = item.type === 'lost';
            return (
              <div
                key={item.id}
                onClick={() => onSelectItem(item)}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg hover:border-sky-300 transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  {/* Photo Thumbnail */}
                  <div className="h-48 bg-slate-100 relative overflow-hidden flex items-center justify-center">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="text-slate-400 flex flex-col items-center">
                        <HelpCircle className="w-10 h-10 opacity-30" />
                        <span className="text-[11px] mt-1">No Photo Provided</span>
                      </div>
                    )}

                    {/* Report Type Badge */}
                    <div className="absolute top-3 left-3">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider shadow-sm ${
                          isLost ? 'bg-rose-500 text-white' : 'bg-sky-600 text-white'
                        }`}
                      >
                        {isLost ? 'Lost Item' : 'Found Item'}
                      </span>
                    </div>

                    {/* Status Badge */}
                    <div className="absolute top-3 right-3 flex items-center gap-1">
                      {item.status === 'potential_match' && (
                        <span className="bg-amber-400 text-slate-950 font-bold text-[10px] px-2 py-0.5 rounded shadow-sm flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Potential Match
                        </span>
                      )}
                      {item.status === 'claim_pending' && (
                        <span className="bg-purple-600 text-white font-bold text-[10px] px-2 py-0.5 rounded shadow-sm">
                          Claim Pending
                        </span>
                      )}
                      {item.status === 'resolved' && (
                        <span className="bg-emerald-600 text-white font-bold text-[10px] px-2 py-0.5 rounded shadow-sm">
                          Resolved
                        </span>
                      )}
                      {item.isSample && (
                        <span className="bg-slate-900/80 text-slate-300 text-[10px] font-medium px-2 py-0.5 rounded backdrop-blur-sm">
                          Sample
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-sky-600 font-bold uppercase tracking-wider">
                      <span>{item.category}</span>
                      <span>&bull;</span>
                      <span className="text-slate-500">{item.color}</span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-base group-hover:text-sky-600 transition-colors line-clamp-1">
                      {item.title}
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Footer Metadata */}
                <div className="p-5 pt-0">
                  <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5 truncate text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{item.location}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400 text-[11px]">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {item.date}
                      </span>
                      <span className="text-sky-600 font-semibold group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                        <Eye className="w-3 h-3" /> View Details
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
