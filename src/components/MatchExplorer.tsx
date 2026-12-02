import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  MapPin,
  Calendar,
  CheckCircle2,
  FileQuestion,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  Brain,
  Eye,
  Info,
  Check,
} from 'lucide-react';
import { MatchResult, ItemReport } from '../types/index.ts';
import { analyzeMatchWithAI, AiAnalyzeResponse } from '../services/api.ts';

interface MatchExplorerProps {
  matches: MatchResult[];
  onOpenClaimModal: (targetItem: ItemReport, relatedItem?: ItemReport) => void;
  onSelectItem: (item: ItemReport) => void;
}

export const MatchExplorer: React.FC<MatchExplorerProps> = ({
  matches,
  onOpenClaimModal,
  onSelectItem,
}) => {
  const [minScoreFilter, setMinScoreFilter] = useState<number>(50);
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);
  const [aiAnalysisMap, setAiAnalysisMap] = useState<Record<string, MatchResult>>({});
  const [loadingAiId, setLoadingAiId] = useState<string | null>(null);
  const [aiNotice, setAiNotice] = useState<string | null>(null);

  const filteredMatches = matches.filter((m) => {
    const activeScore = aiAnalysisMap[m.id]?.totalScore ?? m.totalScore;
    return activeScore >= minScoreFilter;
  });

  const handleRunAiAnalysis = async (match: MatchResult) => {
    setLoadingAiId(match.id);
    setAiNotice(null);
    try {
      const response: AiAnalyzeResponse = await analyzeMatchWithAI(match.lostItem.id, match.foundItem.id);
      if (response.match) {
        setAiAnalysisMap((prev) => ({
          ...prev,
          [match.id]: response.match,
        }));
        setExpandedMatchId(match.id);
      }
      if (!response.aiAvailable && response.message) {
        setAiNotice(response.message);
      }
    } catch (err: any) {
      setAiNotice(err.message || 'AI analysis unavailable. Using weighted campus attribute engine.');
    } finally {
      setLoadingAiId(null);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Title & Methodology Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-semibold">
              <Brain className="w-4 h-4 text-sky-400" />
              Automated Campus Matching Engine
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Intelligent Lost &amp; Found Pairings
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Cross-analyzing active Lost reports against Found reports across campus zones.
              Results are strictly designated as <strong>Potential Matches</strong> for student verification.
            </p>
          </div>

          <div className="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700/80 text-xs space-y-1.5 shrink-0 max-w-xs">
            <div className="font-bold text-sky-300 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" />
              Documented Weight Formula
            </div>
            <div className="text-slate-300 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
              <div>&bull; Name &amp; Desc: <strong>30%</strong></div>
              <div>&bull; Color Match: <strong>20%</strong></div>
              <div>&bull; Category: <strong>20%</strong></div>
              <div>&bull; Campus Zone: <strong>20%</strong></div>
              <div className="col-span-2">&bull; Date Proximity: <strong>10%</strong></div>
            </div>
          </div>
        </div>

        {/* Confidence Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setMinScoreFilter(0)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                minScoreFilter === 0 ? 'bg-sky-500 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              All Potential Matches ({matches.length})
            </button>
            <button
              onClick={() => setMinScoreFilter(50)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                minScoreFilter === 50 ? 'bg-sky-500 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Moderate &amp; High (&ge; 50%)
            </button>
            <button
              onClick={() => setMinScoreFilter(75)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                minScoreFilter === 75 ? 'bg-sky-500 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              High Confidence Only (&ge; 75%)
            </button>
          </div>

          <span className="text-xs text-sky-300">
            Showing {filteredMatches.length} candidate pairs
          </span>
        </div>
      </div>

      {aiNotice && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{aiNotice}</span>
        </div>
      )}

      {/* Match Cards List */}
      {filteredMatches.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300 p-8 space-y-4">
          <Sparkles className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">No Candidate Matches In This Range</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Try lowering the score threshold to &ldquo;All Potential Matches&rdquo; to view lower similarity pairs.
          </p>
          <button
            onClick={() => setMinScoreFilter(0)}
            className="px-4 py-2 bg-sky-500 text-white rounded-xl text-xs font-semibold hover:bg-sky-400 cursor-pointer"
          >
            Show All Pairs
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredMatches.map((m) => {
            const activeMatch = aiAnalysisMap[m.id] || m;
            const isExpanded = expandedMatchId === m.id;
            const score = activeMatch.totalScore;
            const isHigh = score >= 75;
            const isAiEnhanced = !!activeMatch.aiSimilarityScore;
            const isAnalyzing = loadingAiId === m.id;

            return (
              <div
                key={m.id}
                className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all"
              >
                {/* Match Header Bar */}
                <div className="p-5 sm:p-6 bg-slate-50/80 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Score Tag */}
                    <div
                      className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow-sm ${
                        isHigh
                          ? 'bg-emerald-600 text-white'
                          : score >= 60
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-slate-700 text-white'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{score}% Potential Match</span>
                    </div>

                    {isAiEnhanced && (
                      <span className="bg-sky-100 text-sky-800 border border-sky-300 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                        <Brain className="w-3.5 h-3.5 text-sky-600" />
                        Gemini AI Verified
                      </span>
                    )}

                    <span className="text-xs text-slate-500">
                      Category: <strong className="text-slate-800">{m.lostItem.category}</strong>
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                    {!isAiEnhanced && (
                      <button
                        onClick={() => handleRunAiAnalysis(m)}
                        disabled={isAnalyzing}
                        className="px-3 py-1.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-50"
                      >
                        {isAnalyzing ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Calling Gemini...</span>
                          </>
                        ) : (
                          <>
                            <Brain className="w-3.5 h-3.5" />
                            <span>Run AI Semantic Check</span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      onClick={() => onOpenClaimModal(m.foundItem, m.lostItem)}
                      className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                      <span>Claim / Verify</span>
                    </button>

                    <button
                      onClick={() => setExpandedMatchId(isExpanded ? null : m.id)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors"
                      title={isExpanded ? 'Collapse breakdown' : 'Expand breakdown'}
                    >
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Side-by-Side Comparison Grid */}
                <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 relative">
                  {/* Subtle VS connector in center for large screens */}
                  <div className="hidden md:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-900 text-white text-[11px] font-black items-center justify-center border-2 border-white shadow-md z-10 pointer-events-none">
                    VS
                  </div>

                  {/* 1. LOST ITEM SIDE */}
                  <div className="bg-rose-50/40 rounded-2xl p-5 border border-rose-100 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-rose-700 bg-rose-100 px-2.5 py-1 rounded-md flex items-center gap-1.5">
                          <FileQuestion className="w-3.5 h-3.5" />
                          Lost Item Report
                        </span>
                        <span className="text-xs text-slate-500 font-medium">{m.lostItem.date}</span>
                      </div>

                      <div className="flex gap-4 items-start">
                        <div className="w-20 h-20 bg-white rounded-xl border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                          {m.lostItem.imageUrl ? (
                            <img
                              src={m.lostItem.imageUrl}
                              alt={m.lostItem.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <HelpCircle className="w-6 h-6 text-slate-300" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-base leading-snug">
                            {m.lostItem.title}
                          </h4>
                          <div className="text-xs text-slate-600 font-medium mt-1">
                            Color: <span className="text-slate-900 font-semibold">{m.lostItem.color}</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 bg-white p-3 rounded-xl border border-rose-100/60 leading-relaxed">
                        {m.lostItem.description}
                      </p>

                      <div className="text-xs text-slate-600 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span className="font-medium">{m.lostItem.location}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onSelectItem(m.lostItem)}
                      className="text-xs font-semibold text-rose-700 hover:text-rose-800 flex items-center gap-1 cursor-pointer pt-2"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Full Lost Report</span>
                    </button>
                  </div>

                  {/* 2. FOUND ITEM SIDE */}
                  <div className="bg-sky-50/40 rounded-2xl p-5 border border-sky-100 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-800 bg-sky-100 px-2.5 py-1 rounded-md flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Found Item Report
                        </span>
                        <span className="text-xs text-slate-500 font-medium">{m.foundItem.date}</span>
                      </div>

                      <div className="flex gap-4 items-start">
                        <div className="w-20 h-20 bg-white rounded-xl border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                          {m.foundItem.imageUrl ? (
                            <img
                              src={m.foundItem.imageUrl}
                              alt={m.foundItem.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <HelpCircle className="w-6 h-6 text-slate-300" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-base leading-snug">
                            {m.foundItem.title}
                          </h4>
                          <div className="text-xs text-slate-600 font-medium mt-1">
                            Color: <span className="text-slate-900 font-semibold">{m.foundItem.color}</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 bg-white p-3 rounded-xl border border-sky-100/60 leading-relaxed">
                        {m.foundItem.description}
                      </p>

                      <div className="text-xs text-slate-600 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                        <span className="font-medium">{m.foundItem.location}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onSelectItem(m.foundItem)}
                      className="text-xs font-semibold text-sky-700 hover:text-sky-800 flex items-center gap-1 cursor-pointer pt-2"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Full Found Report</span>
                    </button>
                  </div>
                </div>

                {/* Brief Summary Explanation */}
                <div className="px-5 sm:px-6 pb-4">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-900">Summary: </strong>
                      {activeMatch.aiExplanation || activeMatch.explanation}
                    </div>
                  </div>
                </div>

                {/* Detailed Breakdown Drawer (collapsible) */}
                {isExpanded && (
                  <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 bg-slate-50/50 space-y-6">
                    {/* If AI analysis is present */}
                    {isAiEnhanced && (
                      <div className="bg-sky-50 rounded-2xl p-4 border border-sky-200/80 space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-sky-900">
                          <span className="flex items-center gap-1.5">
                            <Brain className="w-4 h-4 text-sky-600" />
                            Gemini AI Semantic Analysis Details
                          </span>
                          <span>AI Text Score: {activeMatch.aiSimilarityScore}/100</span>
                        </div>

                        {activeMatch.aiKeySharedAttributes && activeMatch.aiKeySharedAttributes.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                              Shared Identifying Attributes:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {activeMatch.aiKeySharedAttributes.map((attr, idx) => (
                                <span
                                  key={idx}
                                  className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md flex items-center gap-1"
                                >
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  {attr}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {activeMatch.aiDiscrepancies && activeMatch.aiDiscrepancies.length > 0 && (
                          <div className="space-y-1 pt-1">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                              Noted Discrepancies / Variations:
                            </span>
                            <div className="text-xs text-slate-600 space-y-0.5">
                              {activeMatch.aiDiscrepancies.map((disc, idx) => (
                                <div key={idx}>&bull; {disc}</div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 5-Signal Mathematical Breakdown */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Signal Score Breakdown
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                        {/* 1. Name & Description */}
                        <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold text-slate-700">Description (30%)</span>
                            <span className="font-bold text-slate-900">
                              {m.breakdown.nameAndDescription.score}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-sky-500 h-full rounded-full"
                              style={{ width: `${m.breakdown.nameAndDescription.score}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-slate-500 line-clamp-2">
                            {m.breakdown.nameAndDescription.details}
                          </p>
                        </div>

                        {/* 2. Color */}
                        <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold text-slate-700">Color (20%)</span>
                            <span className="font-bold text-slate-900">{m.breakdown.color.score}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-sky-500 h-full rounded-full"
                              style={{ width: `${m.breakdown.color.score}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-slate-500 line-clamp-2">{m.breakdown.color.details}</p>
                        </div>

                        {/* 3. Category */}
                        <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold text-slate-700">Category (20%)</span>
                            <span className="font-bold text-slate-900">{m.breakdown.category.score}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-sky-500 h-full rounded-full"
                              style={{ width: `${m.breakdown.category.score}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-slate-500 line-clamp-2">
                            {m.breakdown.category.details}
                          </p>
                        </div>

                        {/* 4. Location */}
                        <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold text-slate-700">Location (20%)</span>
                            <span className="font-bold text-slate-900">{m.breakdown.location.score}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-sky-500 h-full rounded-full"
                              style={{ width: `${m.breakdown.location.score}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-slate-500 line-clamp-2">
                            {m.breakdown.location.details}
                          </p>
                        </div>

                        {/* 5. Date */}
                        <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold text-slate-700">Date (10%)</span>
                            <span className="font-bold text-slate-900">{m.breakdown.date.score}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-sky-500 h-full rounded-full"
                              style={{ width: `${m.breakdown.date.score}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-slate-500 line-clamp-2">{m.breakdown.date.details}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
