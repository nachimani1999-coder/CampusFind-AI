import React, { useState } from 'react';
import {
  FileText,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertCircle,
  PlusCircle,
  Sparkles,
  ShieldCheck,
  Edit,
  Trash2,
  Eye,
  MessageSquare,
  Check,
  X,
  User,
} from 'lucide-react';
import { ItemReport, ClaimRequest, User as UserType, MatchResult } from '../types/index.ts';

interface MyReportsProps {
  user: UserType | null;
  items: ItemReport[];
  claims: ClaimRequest[];
  matches: MatchResult[];
  onOpenReportModal: (type: 'lost' | 'found') => void;
  onEditItem: (item: ItemReport) => void;
  onCloseItem: (itemId: string) => Promise<void>;
  onUpdateClaimStatus: (claimId: string, status: 'accepted' | 'rejected' | 'resolved', note?: string) => Promise<void>;
  onSelectItem: (item: ItemReport) => void;
  onNavigateToMatches: (itemId: string) => void;
  onOpenAuth: () => void;
}

export const MyReports: React.FC<MyReportsProps> = ({
  user,
  items,
  claims,
  matches,
  onOpenReportModal,
  onEditItem,
  onCloseItem,
  onUpdateClaimStatus,
  onSelectItem,
  onNavigateToMatches,
  onOpenAuth,
}) => {
  const [activeTab, setActiveTab] = useState<'submissions' | 'received_claims' | 'sent_claims'>('submissions');
  const [closingId, setClosingId] = useState<string | null>(null);
  const [updatingClaimId, setUpdatingClaimId] = useState<string | null>(null);
  const [ownerNoteInput, setOwnerNoteInput] = useState<Record<string, string>>({});

  // Filter items owned by the user
  const userItems = user
    ? items.filter((i) => i.userId === user.id)
    : items.filter((i) => i.userId === 'user-demo-student' || i.userId === 'guest-user');

  // Filter claims received on items owned by the user
  const receivedClaims = user
    ? claims.filter((c) => c.itemOwnerId === user.id)
    : claims.filter((c) => c.itemOwnerId === 'user-demo-student');

  // Filter claims submitted by the user
  const sentClaims = user
    ? claims.filter((c) => c.claimantId === user.id)
    : claims.filter((c) => c.claimantId === 'user-demo-student');

  const handleClose = async (itemId: string) => {
    if (confirm('Are you sure you want to close this report? It will no longer appear in active campus matching.')) {
      setClosingId(itemId);
      try {
        await onCloseItem(itemId);
      } finally {
        setClosingId(null);
      }
    }
  };

  const handleClaimAction = async (
    claimId: string,
    status: 'accepted' | 'rejected' | 'resolved'
  ) => {
    setUpdatingClaimId(claimId);
    try {
      const note = ownerNoteInput[claimId];
      await onUpdateClaimStatus(claimId, status, note);
    } finally {
      setUpdatingClaimId(null);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Title & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Campus Reports &amp; Claims</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your personal lost and found filings, review ownership claims, and track recovery.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onOpenReportModal('lost')}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            + Report Lost
          </button>
          <button
            onClick={() => onOpenReportModal('found')}
            className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            + Report Found
          </button>
        </div>
      </div>

      {!user && (
        <div className="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 text-sky-900">
            <User className="w-4 h-4 text-sky-600 shrink-0" />
            <span>
              You are currently viewing demonstration student reports. Sign in with your university account to link your own submissions.
            </span>
          </div>
          <button
            onClick={onOpenAuth}
            className="px-3 py-1.5 bg-sky-600 text-white font-semibold rounded-lg shrink-0 cursor-pointer hover:bg-sky-500"
          >
            Sign In
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-2xl max-w-xl text-xs font-bold">
        <button
          onClick={() => setActiveTab('submissions')}
          className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer text-center ${
            activeTab === 'submissions'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          My Submissions ({userItems.length})
        </button>

        <button
          onClick={() => setActiveTab('received_claims')}
          className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer text-center relative ${
            activeTab === 'received_claims'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Claims On My Items ({receivedClaims.length})
          {receivedClaims.filter((c) => c.status === 'pending').length > 0 && (
            <span className="ml-1 px-1.5 py-0.2 bg-amber-500 text-slate-950 rounded-full text-[10px]">
              {receivedClaims.filter((c) => c.status === 'pending').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('sent_claims')}
          className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer text-center ${
            activeTab === 'sent_claims'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Claims I Filed ({sentClaims.length})
        </button>
      </div>

      {/* TAB 1: Submissions */}
      {activeTab === 'submissions' && (
        <div className="space-y-4">
          {userItems.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300 p-8 space-y-3">
              <FileText className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">No Reports Filed Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Have you lost an item or discovered belongings on campus? File a quick report to start automated matching.
              </p>
              <div className="pt-2 flex justify-center gap-3">
                <button
                  onClick={() => onOpenReportModal('lost')}
                  className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Report Lost Item
                </button>
                <button
                  onClick={() => onOpenReportModal('found')}
                  className="px-4 py-2 bg-sky-600 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Report Found Item
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {userItems.map((item) => {
                const isLost = item.type === 'lost';
                const isClosed = item.status === 'closed';
                // Find matching items for this specific report
                const reportMatches = matches.filter(
                  (m) => m.lostItem.id === item.id || m.foundItem.id === item.id
                );

                return (
                  <div
                    key={item.id}
                    className={`bg-white rounded-2xl border p-5 flex flex-col justify-between space-y-4 transition-all ${
                      isClosed ? 'border-slate-200 opacity-60 bg-slate-50/50' : 'border-slate-200 shadow-xs hover:border-sky-300'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                              isLost ? 'bg-rose-100 text-rose-700' : 'bg-sky-100 text-sky-700'
                            }`}
                          >
                            {isLost ? 'Lost Item' : 'Found Item'}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              item.status === 'resolved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : item.status === 'claim_pending'
                                ? 'bg-purple-100 text-purple-800'
                                : item.status === 'potential_match'
                                ? 'bg-amber-100 text-amber-800'
                                : item.status === 'closed'
                                ? 'bg-slate-200 text-slate-600'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            Status: {item.status.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <span className="text-xs text-slate-400">{item.date}</span>
                      </div>

                      <div className="flex gap-3 items-start">
                        {item.imageUrl && (
                          <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                            <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div>
                          <h3 className="font-bold text-slate-900 text-base">{item.title}</h3>
                          <div className="text-xs text-slate-500 font-medium">
                            {item.category} &bull; {item.color}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>

                      <div className="text-xs text-slate-500 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{item.location}</span>
                      </div>

                      {/* Potential Match Alert */}
                      {reportMatches.length > 0 && !isClosed && (
                        <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs flex items-center justify-between text-amber-900">
                          <span className="flex items-center gap-1.5 font-semibold">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                            {reportMatches.length} Potential Match{reportMatches.length > 1 ? 'es' : ''} Found
                          </span>
                          <button
                            onClick={() => onNavigateToMatches(item.id)}
                            className="text-amber-800 font-bold hover:underline"
                          >
                            Review &rarr;
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <button
                        onClick={() => onSelectItem(item)}
                        className="text-sky-600 hover:text-sky-700 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>

                      {!isClosed && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onEditItem(item)}
                            className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="Edit report"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleClose(item.id)}
                            disabled={closingId === item.id}
                            className="px-2.5 py-1 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer font-medium"
                            title="Close report"
                          >
                            Close Case
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Received Claims */}
      {activeTab === 'received_claims' && (
        <div className="space-y-4">
          {receivedClaims.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300 p-8 space-y-2">
              <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">No Pending Ownership Claims</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                When another student spots their lost item in your report and submits verification proof, you will review it here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {receivedClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          Claim for: <span className="text-sky-600">{claim.itemTitle}</span>
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            claim.status === 'accepted'
                              ? 'bg-emerald-100 text-emerald-800'
                              : claim.status === 'rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : claim.status === 'resolved'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {claim.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Submitted by: <strong className="text-slate-700">{claim.claimantName}</strong> ({claim.claimantEmail})
                      </p>
                    </div>

                    <span className="text-xs text-slate-400">{claim.createdAt.split('T')[0]}</span>
                  </div>

                  {/* Verification Evidence */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      Claimant Ownership Proof / Specific Markings:
                    </span>
                    <p className="text-xs text-slate-800 leading-relaxed font-mono">
                      &ldquo;{claim.verificationDetails}&rdquo;
                    </p>
                  </div>

                  {/* Accept / Reject Form */}
                  {claim.status === 'pending' && (
                    <div className="pt-2 space-y-3">
                      <input
                        type="text"
                        placeholder="Optional message to claimant (e.g. Please meet at Library Front Desk at 3 PM)"
                        value={ownerNoteInput[claim.id] || ''}
                        onChange={(e) =>
                          setOwnerNoteInput({ ...ownerNoteInput, [claim.id]: e.target.value })
                        }
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                      />

                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => handleClaimAction(claim.id, 'rejected')}
                          disabled={updatingClaimId === claim.id}
                          className="px-4 py-2 border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-xl cursor-pointer"
                        >
                          Reject Claim
                        </button>
                        <button
                          onClick={() => handleClaimAction(claim.id, 'accepted')}
                          disabled={updatingClaimId === claim.id}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl cursor-pointer shadow-sm"
                        >
                          Accept &amp; Connect Owner
                        </button>
                      </div>
                    </div>
                  )}

                  {claim.status === 'accepted' && (
                    <div className="flex items-center justify-between text-xs text-emerald-800 bg-emerald-50 p-3 rounded-xl">
                      <span>Claim accepted. Both parties may coordinate handoff.</span>
                      <button
                        onClick={() => handleClaimAction(claim.id, 'resolved')}
                        className="px-3 py-1 bg-emerald-700 text-white font-bold rounded-lg hover:bg-emerald-800 cursor-pointer"
                      >
                        Mark Item Returned &amp; Resolved
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Sent Claims */}
      {activeTab === 'sent_claims' && (
        <div className="space-y-4">
          {sentClaims.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300 p-8 space-y-2">
              <MessageSquare className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">You Haven&apos;t Filed Any Claims Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                If you find your missing belongings in the Found catalog or AI matches, click &ldquo;Claim / Verify&rdquo; to submit ownership proof.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sentClaims.map((claim) => (
                <div key={claim.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2 shadow-xs">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-sm text-slate-900">{claim.itemTitle}</h4>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        claim.status === 'accepted'
                          ? 'bg-emerald-100 text-emerald-800'
                          : claim.status === 'rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : claim.status === 'resolved'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {claim.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    Your Verification: &ldquo;{claim.verificationDetails}&rdquo;
                  </p>

                  {claim.ownerNote && (
                    <div className="p-3 bg-sky-50 text-sky-900 text-xs rounded-xl border border-sky-100">
                      <strong>Note from reporter:</strong> {claim.ownerNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
