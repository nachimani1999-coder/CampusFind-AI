import React from 'react';
import {
  X,
  Mail,
  Calendar,
  Sparkles,
  ShieldCheck,
  ExternalLink,
  CheckCircle,
  Clock,
  Send,
  User,
} from 'lucide-react';
import { EmailNotification } from '../types/index.ts';

interface EmailViewerModalProps {
  notification: EmailNotification;
  onClose: () => void;
  onActionClick?: (notification: EmailNotification) => void;
}

export const EmailViewerModal: React.FC<EmailViewerModalProps> = ({
  notification,
  onClose,
  onActionClick,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Email Client Header Bar */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500 text-white flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-sky-300 font-semibold uppercase tracking-wider">
                Official Campus Notification &bull; Delivered
              </div>
              <h3 className="font-bold text-base text-white truncate max-w-md">
                {notification.subject}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Email Metadata Envelope Header */}
        <div className="bg-slate-50 p-4 border-b border-slate-200 text-xs space-y-1.5 text-slate-600">
          <div className="flex justify-between items-center">
            <div>
              <strong className="text-slate-800">From:</strong> CampusFind AI Alerts &lt;alerts@campus.edu&gt;
            </div>
            <div className="text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{new Date(notification.createdAt).toLocaleString()}</span>
            </div>
          </div>
          <div>
            <strong className="text-slate-800">To:</strong> {notification.recipientName} &lt;{notification.recipientEmail}&gt;
          </div>
          <div className="flex items-center gap-2 pt-1">
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                notification.type === 'potential_match'
                  ? 'bg-amber-100 text-amber-800'
                  : notification.type === 'claim_initiated'
                  ? 'bg-purple-100 text-purple-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {notification.type.replace('_', ' ')}
            </span>
            {notification.matchScore && (
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                {notification.matchScore}% Similarity
              </span>
            )}
            <span className="text-[10px] text-slate-400 bg-slate-200 px-2 py-0.5 rounded-full">
              Status: Delivered
            </span>
          </div>
        </div>

        {/* Formatted HTML Body Rendering */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-100/60">
          <div
            className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 sm:p-8"
            dangerouslySetInnerHTML={{ __html: notification.htmlContent }}
          />
        </div>

        {/* Modal Footer Actions */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Real-time notification logged by CampusFind AI Mailer
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Close Email
            </button>
            {onActionClick && (
              <button
                onClick={() => {
                  onActionClick(notification);
                  onClose();
                }}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>Open in App</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
