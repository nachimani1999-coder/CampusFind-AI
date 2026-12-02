import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Calendar,
  Tag,
  ShieldCheck,
  Sparkles,
  HelpCircle,
  FileQuestion,
  CheckCircle2,
  Clock,
  User,
  ArrowRight,
  Edit,
  Share2,
  ExternalLink,
} from 'lucide-react';
import { ItemReport, MatchResult, User as UserType } from '../types/index.ts';
import { fetchItem } from '../services/api.ts';

interface ItemDetailModalProps {
  item: ItemReport;
  user: UserType | null;
  onClose: () => void;
  onOpenClaimModal: (targetItem: ItemReport) => void;
  onOpenEditModal: (item: ItemReport) => void;
  onSelectRelatedItem: (relatedItem: ItemReport) => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  user,
  onClose,
  onOpenClaimModal,
  onOpenEditModal,
  onSelectRelatedItem,
}) => {
  const [potentialMatches, setPotentialMatches] = useState<MatchResult[]>([]);
  const [isLoadingMatches, setIsLoadingMatches] = useState(true);

  const isOwner = user && user.id === item.userId;
  const isLost = item.type === 'lost';

  useEffect(() => {
    let isMounted = true;
    async function loadMatches() {
      try {
        const data = await fetchItem(item.id);
        if (isMounted) {
          setPotentialMatches(data.matches || []);
        }
      } catch (err) {
        console.error('Error fetching matches for item:', err);
      } finally {
        if (isMounted) setIsLoadingMatches(false);
      }
    }
    loadMatches();
    return () => {
      isMounted = false;
    };
  }, [item.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full my-8 shadow-2xl border border-slate-200 overflow-hidden relative space-y-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Photo Banner or Visual Header */}
        <div className="h-64 sm:h-72 bg-slate-900 relative flex items-center justify-center overflow-hidden">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.title} className="w-full h-full object-contain" />
          ) : (
            <div className="text-slate-400 flex flex-col items-center">
              <HelpCircle className="w-16 h-16 opacity-30 text-white" />
              <span className="text-xs text-slate-400 mt-2">No Photograph Uploaded</span>
            </div>
          )}

          {/* Type Tag */}
          <div className="absolute top-4 left-4">
            <span
              className={`text-xs font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider shadow-md ${
                isLost ? 'bg-rose-500 text-white' : 'bg-sky-600 text-white'
              }`}
            >
              {isLost ? 'Lost Item Report' : 'Found Item Report'}
            </span>
          </div>

          {/* Status badge */}
          <div className="absolute bottom-4 left-4">
            <span className="bg-slate-950/80 text-white text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-md border border-slate-700">
              Status: {item.status.replace('_', ' ').toUpperCase()}
            </span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 pt-0 space-y-6">
          {/* Header Specs */}
          <div>
            <div className="text-xs font-bold text-sky-600 uppercase tracking-wider mb-1">
              {item.category} &bull; {item.color}
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">{item.title}</h2>
          </div>

          {/* Key Attributes Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs">
            <div>
              <span className="text-slate-400 font-medium block">Campus Location</span>
              <strong className="text-slate-800 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span className="truncate">{item.location}</span>
              </strong>
            </div>

            <div>
              <span className="text-slate-400 font-medium block">Date {isLost ? 'Lost' : 'Found'}</span>
              <strong className="text-slate-800 flex items-center gap-1 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span>{item.date}</span>
              </strong>
            </div>

            <div>
              <span className="text-slate-400 font-medium block">Contact Protocol</span>
              <strong className="text-slate-800 flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  {item.contactPreference === 'in_app'
                    ? 'In-App Safe Relay'
                    : item.contactPreference === 'email'
                    ? 'Campus Email'
                    : 'Phone / SMS'}
                </span>
              </strong>
            </div>
          </div>

          {/* Full Description */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Detailed Description</h4>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm text-slate-700 leading-relaxed">
              {item.description}
            </div>
          </div>

          {/* Submitter & Privacy Note */}
          <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              <span>Reported by: {item.userName || 'Campus Student'}</span>
            </div>
            {item.isSample && (
              <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px]">
                Sample Demo Item
              </span>
            )}
          </div>

          {/* Potential Matches for this Item */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Potential Campus Pairings ({potentialMatches.length})
              </h4>
              <span className="text-[11px] text-slate-400">Automated Weighted Similarity</span>
            </div>

            {isLoadingMatches ? (
              <div className="text-xs text-slate-400 p-3 bg-slate-50 rounded-xl animate-pulse">
                Analyzing campus database for matches...
              </div>
            ) : potentialMatches.length === 0 ? (
              <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-500 text-center">
                No potential matches currently detected for this item.
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {potentialMatches.slice(0, 3).map((match) => {
                  const counterpart = isLost ? match.foundItem : match.lostItem;
                  const score = match.totalScore;

                  return (
                    <div
                      key={match.id}
                      onClick={() => onSelectRelatedItem(counterpart)}
                      className="p-3 bg-slate-50 hover:bg-sky-50/50 border border-slate-200 rounded-xl flex items-center justify-between cursor-pointer transition-colors group"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              score >= 75
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {score}% Match
                          </span>
                          <span className="text-xs font-bold text-slate-900 group-hover:text-sky-600 transition-colors">
                            {counterpart.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate">{counterpart.location}</p>
                      </div>

                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action CTAs */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            {isOwner ? (
              <button
                onClick={() => onOpenEditModal(item)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit My Report</span>
              </button>
            ) : (
              <div className="text-xs text-slate-400">
                Are these your belongings?
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>

              <button
                onClick={() => onOpenClaimModal(item)}
                className="px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs shadow-md shadow-sky-600/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>This Is My Item! (Verify Claim)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
