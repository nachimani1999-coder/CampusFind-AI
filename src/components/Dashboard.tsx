import React from 'react';
import {
  FileQuestion,
  CheckCircle2,
  Clock,
  Sparkles,
  Search,
  PlusCircle,
  MapPin,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle,
  Building,
  User,
} from 'lucide-react';
import { CampusStats, ItemReport, MatchResult, User as UserType } from '../types/index.ts';

interface DashboardProps {
  stats: CampusStats | null;
  items: ItemReport[];
  matches: MatchResult[];
  user: UserType | null;
  onNavigate: (tab: string, extra?: any) => void;
  onOpenReportModal: (type: 'lost' | 'found') => void;
  onSelectItem: (item: ItemReport) => void;
  onOpenMatchDetails: (match: MatchResult) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  stats,
  items,
  matches,
  user,
  onNavigate,
  onOpenReportModal,
  onSelectItem,
  onOpenMatchDetails,
}) => {
  // Find suggested matches relevant to the user
  // If user is logged in, prioritize matches for their own reported items
  // Otherwise, show the top campus matches
  const userMatches = user
    ? matches.filter(m => m.lostItem.userId === user.id || m.foundItem.userId === user.id)
    : [];

  const topMatchesToShow = userMatches.length > 0 ? userMatches.slice(0, 3) : matches.slice(0, 3);

  // Campus location hotspot counts
  const locationCounts: Record<string, number> = {};
  items.forEach(i => {
    // Extract base building
    const baseLoc = i.location.split('-')[0].trim();
    locationCounts[baseLoc] = (locationCounts[baseLoc] || 0) + 1;
  });

  const sortedLocations = Object.entries(locationCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4);

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-sky-500/20 text-sky-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            University Portal &bull; Live Campus Sync
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user ? user.name : 'Campus Visitor'}!
          </h1>
          <p className="text-sm text-slate-300 max-w-xl">
            {user
              ? `You are logged in as ${user.email}. Check your active reports or explore real-time matching suggestions below.`
              : 'Sign in to link your student ID, track your submitted reports, and receive direct match notifications.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => onOpenReportModal('lost')}
            className="flex-1 md:flex-initial px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm rounded-xl shadow-md shadow-rose-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report Lost</span>
          </button>
          <button
            onClick={() => onOpenReportModal('found')}
            className="flex-1 md:flex-initial px-4 py-2.5 bg-sky-500 hover:bg-sky-400 text-white font-semibold text-sm rounded-xl shadow-md shadow-sky-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report Found</span>
          </button>
        </div>
      </div>

      {/* 4 Key Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total Lost */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600">Total Lost</span>
            <div className="p-2 bg-rose-50 rounded-xl text-rose-500">
              <FileQuestion className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-900">{stats?.totalLost ?? 0}</div>
            <p className="text-xs text-slate-500 mt-1">Belongings actively missing</p>
          </div>
        </div>

        {/* Total Found */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600">Total Found</span>
            <div className="p-2 bg-sky-50 rounded-xl text-sky-500">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-900">{stats?.totalFound ?? 0}</div>
            <p className="text-xs text-slate-500 mt-1">Handed in or logged</p>
          </div>
        </div>

        {/* Active Reports */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Active Cases</span>
            <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-900">{stats?.activeReports ?? 0}</div>
            <p className="text-xs text-slate-500 mt-1">Open reports on campus</p>
          </div>
        </div>

        {/* Potential Matches */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">AI Matches</span>
            <div className="p-2 bg-amber-50 rounded-xl text-amber-500">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-900">{stats?.potentialMatchesCount ?? 0}</div>
            <p className="text-xs text-slate-500 mt-1">Pairs with &ge; 60% similarity</p>
          </div>
        </div>
      </div>

      {/* Suggested Matches Section (High Priority for Student) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">
                {userMatches.length > 0 ? 'Suggested Matches For Your Reports' : 'Top Suggested Campus Matches'}
              </h2>
              <span className="bg-sky-100 text-sky-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                Live AI Engine
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Automated comparisons evaluated across Title & Description (30%), Color (20%), Category (20%), Location (20%), and Date (10%).
            </p>
          </div>
          <button
            onClick={() => onNavigate('matches')}
            className="text-sm font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>View All ({matches.length})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {topMatchesToShow.length === 0 ? (
          <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6">
            <Sparkles className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h4 className="font-semibold text-slate-700">No Potential Matches Yet</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              As more lost and found items are logged with matching colors, campus zones, and dates, the AI engine will immediately flag them here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {topMatchesToShow.map((m) => {
              const score = m.totalScore;
              const isHigh = score >= 75;

              return (
                <div
                  key={m.id}
                  onClick={() => onOpenMatchDetails(m)}
                  className="bg-slate-50/70 hover:bg-white rounded-2xl p-5 border border-slate-200 hover:border-sky-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    {/* Header Score Badge */}
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                          isHigh
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : score >= 60
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {score}% Potential Match
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {m.lostItem.category}
                      </span>
                    </div>

                    {/* Lost Side */}
                    <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-2xs space-y-1">
                      <div className="text-[10px] uppercase font-bold text-rose-600 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Lost Item
                      </div>
                      <div className="font-semibold text-xs text-slate-900 line-clamp-1">{m.lostItem.title}</div>
                      <div className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" /> {m.lostItem.location}
                      </div>
                    </div>

                    {/* Found Side */}
                    <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-2xs space-y-1">
                      <div className="text-[10px] uppercase font-bold text-sky-600 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span> Found Item
                      </div>
                      <div className="font-semibold text-xs text-slate-900 line-clamp-1">{m.foundItem.title}</div>
                      <div className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" /> {m.foundItem.location}
                      </div>
                    </div>

                    {/* Matched tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {m.matchedAttributesSummary.slice(0, 3).map((tag, idx) => (
                        <span
                          key={idx}
                          className="bg-sky-50 text-sky-700 text-[10px] font-medium px-2 py-0.5 rounded-md border border-sky-100"
                        >
                          &bull; {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-sky-600 font-semibold group-hover:text-sky-700">
                    <span>Inspect Match Analysis</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Grid: Recently Reported Items & Campus Hotspots */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recently Reported Items (2 columns) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Recently Reported Items</h2>
              <p className="text-xs text-slate-500">Chronological feed of campus community submissions</p>
            </div>
            <button
              onClick={() => onNavigate('browse')}
              className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1 cursor-pointer"
            >
              Browse All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {items.slice(0, 5).map((item) => {
              const isLost = item.type === 'lost';
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 hover:border-sky-300 hover:bg-sky-50/20 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5">
                    {/* Small thumbnail */}
                    <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                      ) : (
                        <FileQuestion className="w-5 h-5 text-slate-400" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${
                            isLost ? 'bg-rose-100 text-rose-700' : 'bg-sky-100 text-sky-700'
                          }`}
                        >
                          {isLost ? 'Lost' : 'Found'}
                        </span>
                        <span className="text-xs text-slate-500">&bull; {item.category}</span>
                        {item.isSample && (
                          <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 rounded">Sample</span>
                        )}
                      </div>
                      <h4 className="font-semibold text-sm text-slate-900 group-hover:text-sky-600 transition-colors line-clamp-1 mt-0.5">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-500 truncate flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{item.location}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right text-xs text-slate-400 shrink-0">
                    <div className="font-medium text-slate-600">{item.date}</div>
                    <div className="text-[11px] text-sky-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5 justify-end mt-1">
                      Details <ArrowRight className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Campus Hotspots & Safety Panel (1 column) */}
        <div className="space-y-6">
          {/* Hotspots Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-slate-900">
              <Building className="w-5 h-5 text-sky-600" />
              <h3 className="font-bold text-base">Campus Location Hotspots</h3>
            </div>
            <p className="text-xs text-slate-500">
              Areas with highest report volume on campus this month.
            </p>

            <div className="space-y-3 pt-2">
              {sortedLocations.map(([loc, count], idx) => {
                const percentage = Math.min(100, Math.round((count / Math.max(1, items.length)) * 100));
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span className="truncate">{loc}</span>
                      <span className="text-slate-500">{count} items</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-sky-500 to-blue-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(15, percentage * 2)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Guidance Box */}
          <div className="bg-sky-50 rounded-3xl p-6 border border-sky-100 space-y-3">
            <div className="flex items-center gap-2 text-sky-900 font-bold text-sm">
              <ShieldCheck className="w-5 h-5 text-sky-600" />
              <span>Campus Security Tip</span>
            </div>
            <p className="text-xs text-sky-950 leading-relaxed">
              When claiming laptops, ID cards, or jewelry, please be prepared to describe private attributes like wallpaper photos, stickers, or serial suffixes.
            </p>
            <div className="pt-2">
              <button
                onClick={() => onNavigate('report')}
                className="w-full py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                File a Lost or Found Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
