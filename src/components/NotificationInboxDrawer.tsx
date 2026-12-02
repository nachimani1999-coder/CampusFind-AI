import React, { useState } from 'react';
import {
  Bell,
  Mail,
  Check,
  CheckCheck,
  Sparkles,
  ShieldCheck,
  Clock,
  ArrowRight,
  Send,
  X,
  ExternalLink,
} from 'lucide-react';
import { EmailNotification } from '../types/index.ts';

interface NotificationInboxDrawerProps {
  notifications: EmailNotification[];
  isOpen: boolean;
  onClose: () => void;
  onSelectNotification: (notification: EmailNotification) => void;
  onMarkAllRead: () => void;
  onTriggerTestEmail: () => void;
}

export const NotificationInboxDrawer: React.FC<NotificationInboxDrawerProps> = ({
  notifications,
  isOpen,
  onClose,
  onSelectNotification,
  onMarkAllRead,
  onTriggerTestEmail,
}) => {
  const [isSendingTest, setIsSendingTest] = useState(false);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleTestEmail = async () => {
    setIsSendingTest(true);
    try {
      await onTriggerTestEmail();
    } finally {
      setIsSendingTest(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-400/30 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-white">Campus Email Alerts</h3>
                {unreadCount > 0 && (
                  <span className="bg-sky-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 leading-none">Real-time match &amp; claim mailings</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Toolbar */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
          <button
            onClick={handleTestEmail}
            disabled={isSendingTest}
            className="text-sky-600 hover:text-sky-700 font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSendingTest ? 'Sending...' : 'Send Test Match Alert'}</span>
          </button>

          {unreadCount > 0 && (
            <button
              onClick={onMarkAllRead}
              className="text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer font-medium"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <Mail className="w-12 h-12 text-slate-300 mx-auto" />
              <h4 className="font-bold text-slate-800 text-sm">No Email Notifications Yet</h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                When an item matches your report or another student submits an ownership claim, you&apos;ll receive an instant email alert here.
              </p>
              <button
                onClick={handleTestEmail}
                className="px-4 py-2 bg-sky-50 text-sky-700 hover:bg-sky-100 font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Trigger Test Match Email
              </button>
            </div>
          ) : (
            notifications.map((n) => {
              const isMatch = n.type === 'potential_match';
              const isClaim = n.type === 'claim_initiated';

              return (
                <div
                  key={n.id}
                  onClick={() => onSelectNotification(n)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-2 group ${
                    !n.read
                      ? 'bg-sky-50/50 border-sky-300 shadow-2xs hover:border-sky-400'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          !n.read ? 'bg-sky-500 animate-pulse' : 'bg-transparent'
                        }`}
                      />
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          isMatch
                            ? 'bg-amber-100 text-amber-800'
                            : isClaim
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isMatch ? 'Potential Match' : isClaim ? 'Ownership Claim' : 'Status Update'}
                      </span>
                      {n.matchScore && (
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                          {n.matchScore}%
                        </span>
                      )}
                    </div>

                    <span className="text-[11px] text-slate-400 flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" />
                      {new Date(n.createdAt).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  <div>
                    <h4
                      className={`text-xs line-clamp-1 group-hover:text-sky-600 transition-colors ${
                        !n.read ? 'font-extrabold text-slate-900' : 'font-semibold text-slate-700'
                      }`}
                    >
                      {n.subject}
                    </h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">
                      {n.previewText}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100/80 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="truncate">To: {n.recipientEmail}</span>
                    <span className="text-sky-600 font-semibold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                      View Email &rarr;
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-center">
          <p className="text-[11px] text-slate-400">
            Automated alerts dispatched to university accounts to keep students informed while offline.
          </p>
        </div>
      </div>
    </div>
  );
};
