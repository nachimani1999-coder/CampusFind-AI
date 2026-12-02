import React from 'react';
import {
  Search,
  PlusCircle,
  Sparkles,
  ShieldCheck,
  MapPin,
  Clock,
  ArrowRight,
  CheckCircle2,
  FileQuestion,
  HelpCircle,
  Building2,
  Lock,
} from 'lucide-react';
import { CampusStats, ItemReport } from '../types/index.ts';

interface LandingPageProps {
  stats: CampusStats | null;
  recentItems: ItemReport[];
  onNavigate: (tab: string, extra?: any) => void;
  onOpenReportModal: (type: 'lost' | 'found') => void;
  onSelectItem: (item: ItemReport) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  stats,
  recentItems,
  onNavigate,
  onOpenReportModal,
  onSelectItem,
}) => {
  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white rounded-3xl p-8 sm:p-12 lg:p-16 border border-slate-800 shadow-2xl">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/20 text-sky-300 text-xs font-semibold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-spin" />
            Official University Campus Lost & Found System
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Lost something? <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-sky-300 to-blue-400">
              Let&apos;s find it together.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            The intelligent campus portal connecting students, staff, and lost belongings.
            Report misplaced items, search campus inventory, and let our weighted AI matching engine
            instantly discover potential lost-found pairings.
          </p>

          {/* Core Action CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onOpenReportModal('lost')}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-rose-500 to-amber-600 hover:from-rose-600 hover:to-amber-700 text-white font-bold rounded-xl shadow-lg shadow-rose-500/25 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2.5 cursor-pointer text-base"
            >
              <FileQuestion className="w-5 h-5" />
              <span>I Lost an Item</span>
            </button>

            <button
              onClick={() => onOpenReportModal('found')}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg shadow-sky-500/25 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2.5 cursor-pointer text-base"
            >
              <PlusCircle className="w-5 h-5" />
              <span>I Found an Item</span>
            </button>

            <button
              onClick={() => onNavigate('browse')}
              className="w-full sm:w-auto px-6 py-4 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer text-base"
            >
              <Search className="w-5 h-5 text-sky-400" />
              <span>Browse Catalog</span>
            </button>
          </div>

          <div className="pt-2 text-xs text-slate-400 flex items-center justify-center gap-4">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Safe Verification Protocol
            </span>
            <span className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-sky-400" /> Campus Buildings Geotagged
            </span>
          </div>
        </div>
      </section>

      {/* Live Campus Summary Stats Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-2.5 py-1 rounded-md">
              Awaiting Recovery
            </span>
            <FileQuestion className="w-6 h-6 text-rose-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {stats?.totalLost ?? 0}
          </div>
          <p className="text-sm font-semibold text-slate-600 mt-1">Total Lost Reports</p>
          <p className="text-xs text-slate-400 mt-2">Active student reports currently registered on campus</p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-sky-50 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600 bg-sky-50 px-2.5 py-1 rounded-md">
              Campus Holding
            </span>
            <CheckCircle2 className="w-6 h-6 text-sky-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {stats?.totalFound ?? 0}
          </div>
          <p className="text-sm font-semibold text-slate-600 mt-1">Total Found Reports</p>
          <p className="text-xs text-slate-400 mt-2">Items turned into department desks, libraries, and student centers</p>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-2xl p-6 border border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/10 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300 bg-amber-400/20 px-2.5 py-1 rounded-md border border-amber-400/30">
              AI Match Engine
            </span>
            <Sparkles className="w-6 h-6 text-amber-400 animate-pulse" />
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight flex items-baseline gap-2">
            {stats?.potentialMatchesCount ?? 0}
            <span className="text-xs font-normal text-sky-300">pairs detected</span>
          </div>
          <p className="text-sm font-semibold text-slate-200 mt-1">Potential Matches</p>
          <button
            onClick={() => onNavigate('matches')}
            className="text-xs text-sky-300 hover:text-white font-medium flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-all"
          >
            Explore matches in AI engine <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* How the Portal Works (Short 3-step explanation) */}
      <section className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm">
        <div className="max-w-2xl mx-auto text-center space-y-3 mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            How CampusFind AI Works
          </h2>
          <p className="text-sm sm:text-base text-slate-500">
            A three-step intelligent lifecycle designed for college campuses to eliminate lost item friction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Step 1 */}
          <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-slate-50 border border-slate-100 relative">
            <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-lg mb-4 shadow-sm">
              1
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-2">Report in 60 Seconds</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Submit your lost or found item with campus location tags, category, color, date, and optional photo.
            </p>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-sky-50/50 border border-sky-100 relative">
            <div className="w-12 h-12 rounded-xl bg-sky-500 text-white flex items-center justify-center font-bold text-lg mb-4 shadow-sm shadow-sky-500/30">
              2
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-2">Automated Match Engine</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our 5-signal weighted algorithm compares descriptions (30%), color (20%), category (20%), location (20%), and date (10%) with Gemini AI semantic boost.
            </p>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-emerald-50/50 border border-emerald-100 relative">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg mb-4 shadow-sm">
              3
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-2">Safe Ownership Verification</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Claimants answer ownership questions (secret markings, lock screens, serial digits) without exposing private phone numbers upfront.
            </p>
          </div>
        </div>
      </section>

      {/* Recently Reported Items Preview */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Recent Campus Reports</h2>
            <p className="text-sm text-slate-500">Live feed of items reported across campus buildings and departments</p>
          </div>
          <button
            onClick={() => onNavigate('browse')}
            className="text-sm font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>View All Reports</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {recentItems.slice(0, 4).map((item) => {
            const isLost = item.type === 'lost';
            return (
              <div
                key={item.id}
                onClick={() => onSelectItem(item)}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-sky-300 transition-all cursor-pointer flex flex-col group"
              >
                {/* Thumbnail */}
                <div className="h-40 bg-slate-100 relative overflow-hidden flex items-center justify-center">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="text-slate-400 flex flex-col items-center">
                      <HelpCircle className="w-8 h-8 opacity-40" />
                      <span className="text-[11px] mt-1">No Photo Provided</span>
                    </div>
                  )}

                  {/* Badge */}
                  <div className="absolute top-3 left-3">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider shadow-sm ${
                        isLost ? 'bg-rose-500 text-white' : 'bg-sky-600 text-white'
                      }`}
                    >
                      {isLost ? 'Lost Item' : 'Found Item'}
                    </span>
                  </div>

                  {item.isSample && (
                    <div className="absolute top-3 right-3 bg-slate-900/80 text-slate-200 text-[10px] font-medium px-2 py-0.5 rounded backdrop-blur-sm border border-slate-700">
                      Sample Data
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="text-xs font-semibold text-sky-600 uppercase tracking-wide">
                      {item.category} &bull; {item.color}
                    </div>
                    <h3 className="font-bold text-slate-900 text-base line-clamp-1 group-hover:text-sky-600 transition-colors mt-0.5">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                    <div className="flex items-center gap-1.5 truncate text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{item.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.date}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Safety & Campus Privacy Callout */}
      <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 text-sky-400 text-xs font-bold uppercase tracking-wider">
            <Lock className="w-3.5 h-3.5" /> Campus Privacy Commitment
          </div>
          <h3 className="text-xl font-bold text-white">Student Contact Details Are Protected</h3>
          <p className="text-sm text-slate-300">
            CampusFind AI never publishes your private phone number or student email publicly.
            All communications and matches proceed through secure claim verification.
          </p>
        </div>
        <button
          onClick={() => onNavigate('dashboard')}
          className="px-6 py-3 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-xl text-sm transition-all shrink-0 cursor-pointer"
        >
          Open Student Dashboard
        </button>
      </section>
    </div>
  );
};
