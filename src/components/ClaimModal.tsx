import React, { useState } from 'react';
import {
  ShieldCheck,
  X,
  AlertCircle,
  CheckCircle2,
  Lock,
  Sparkles,
  HelpCircle,
  Send,
} from 'lucide-react';
import { ItemReport, User as UserType } from '../types/index.ts';
import { submitClaim } from '../services/api.ts';

interface ClaimModalProps {
  targetItem: ItemReport;
  relatedLostItem?: ItemReport;
  user: UserType | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const ClaimModal: React.FC<ClaimModalProps> = ({
  targetItem,
  relatedLostItem,
  user,
  onClose,
  onSuccess,
}) => {
  const [claimantName, setClaimantName] = useState(user ? user.name : '');
  const [claimantEmail, setClaimantEmail] = useState(user ? user.email : '');
  const [claimantPhone, setClaimantPhone] = useState(user?.phone || '');
  const [verificationDetails, setVerificationDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationDetails.trim()) {
      setError('Please provide specific details or proof of ownership.');
      return;
    }

    if (!claimantName.trim() || !claimantEmail.trim()) {
      setError('Name and campus email are required.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await submitClaim({
        itemId: targetItem.id,
        claimantName: claimantName.trim(),
        claimantEmail: claimantEmail.trim(),
        claimantPhone: claimantPhone.trim() || undefined,
        verificationDetails: verificationDetails.trim(),
      });
      setIsDone(true);
      setTimeout(() => {
        onSuccess();
      }, 1600);
    } catch (err: any) {
      setError(err.message || 'Failed to submit claim request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative overflow-hidden space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">Safe Item Verification</h3>
              <p className="text-xs text-slate-500">Ownership Claim Request</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isDone ? (
          <div className="text-center py-8 space-y-3">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">Claim Request Dispatched!</h4>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              The reporter has been notified with your verification description. Your contact details remain private until they approve.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Target Item Pill */}
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Claiming Found Item:
              </div>
              <div className="font-bold text-sm text-slate-900">{targetItem.title}</div>
              <div className="text-xs text-slate-500">
                Location: {targetItem.location} &bull; Date: {targetItem.date}
              </div>
            </div>

            {/* Privacy Shield Notice */}
            <div className="p-3 bg-sky-50 rounded-xl border border-sky-100 text-sky-900 text-xs flex items-start gap-2">
              <Lock className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <span>
                <strong>Campus Privacy:</strong> To prevent fraud, please describe private details that only the true owner would know.
              </span>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Verification Proof Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Proof of Ownership / Identifying Markings <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                value={verificationDetails}
                onChange={(e) => setVerificationDetails(e.target.value)}
                placeholder="Examples: Stickers on back cover, lock screen wallpaper photo, scratches, serial numbers, case brand, or secret contents inside..."
                className="w-full p-3.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            {/* Contact Details */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Your Full Name</label>
                <input
                  type="text"
                  value={claimantName}
                  onChange={(e) => setClaimantName(e.target.value)}
                  placeholder="Jordan Taylor"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Campus Email</label>
                <input
                  type="email"
                  value={claimantEmail}
                  onChange={(e) => setClaimantEmail(e.target.value)}
                  placeholder="student@campus.edu"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Phone (Optional for SMS relay)</label>
              <input
                type="tel"
                value={claimantPhone}
                onChange={(e) => setClaimantPhone(e.target.value)}
                placeholder="(555) 019-3281"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white"
              />
            </div>

            {/* Actions */}
            <div className="pt-3 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Sending Claim...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Verification Claim</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
