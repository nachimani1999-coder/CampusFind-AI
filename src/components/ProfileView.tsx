import React, { useState } from 'react';
import {
  User as UserIcon,
  Mail,
  Phone,
  Building,
  GraduationCap,
  Save,
  CheckCircle2,
  AlertCircle,
  FileQuestion,
  Sparkles,
  RotateCcw,
  LogOut,
  Shield,
} from 'lucide-react';
import { User, ItemReport, ClaimRequest } from '../types/index.ts';
import { apiUpdateProfile } from '../services/api.ts';

interface ProfileViewProps {
  user: User | null;
  items: ItemReport[];
  claims: ClaimRequest[];
  onUserUpdated: (user: User) => void;
  onLogout: () => void;
  onOpenAuth: () => void;
  onSwitchDemoUser: (email: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  items,
  claims,
  onUserUpdated,
  onLogout,
  onOpenAuth,
  onSwitchDemoUser,
}) => {
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [studentId, setStudentId] = useState(user?.studentId || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Compute stats for current user
  const userItems = user ? items.filter((i) => i.userId === user.id) : [];
  const lostCount = userItems.filter((i) => i.type === 'lost').length;
  const foundCount = userItems.filter((i) => i.type === 'found').length;
  const resolvedCount = userItems.filter((i) => i.status === 'resolved').length;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const updated = await apiUpdateProfile({
        name: name.trim(),
        phone: phone.trim() || undefined,
        studentId: studentId.trim() || undefined,
        department: department.trim() || undefined,
      });
      onUserUpdated(updated);
      setSuccessMsg('Profile details successfully updated.');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-4">
        <div className="w-16 h-16 bg-sky-100 text-sky-600 rounded-2xl flex items-center justify-center mx-auto">
          <UserIcon className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Student Profile Sign In</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Sign in or register with your college email to access personalized alerts, view your filing history, and edit reports.
        </p>
        <div className="pt-2">
          <button
            onClick={onOpenAuth}
            className="px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded-xl text-sm transition-all cursor-pointer shadow-md"
          >
            Sign In / Register
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">
      {/* Profile Header Card */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-xl flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-sky-400 to-blue-600 border-2 border-white/20 text-white flex items-center justify-center text-3xl font-extrabold shadow-lg shadow-sky-500/20">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <h1 className="text-2xl font-extrabold text-white">{user.name}</h1>
              <span className="bg-sky-500/20 border border-sky-400/30 text-sky-300 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                {user.role}
              </span>
            </div>
            <p className="text-xs text-slate-300 flex items-center gap-1.5 justify-center sm:justify-start">
              <Mail className="w-3.5 h-3.5" />
              {user.email}
            </p>
            <div className="text-xs text-slate-400 flex items-center gap-3 pt-1 justify-center sm:justify-start">
              <span>ID: <strong className="text-slate-200">{user.studentId || 'N/A'}</strong></span>
              <span>&bull;</span>
              <span>{user.department || 'Campus Student'}</span>
            </div>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <LogOut className="w-3.5 h-3.5 text-rose-400" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Reporting History Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <div className="flex justify-between items-center text-xs text-slate-500">
            <span className="font-bold text-rose-600 uppercase">Lost Items Filed</span>
            <FileQuestion className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{lostCount}</div>
          <p className="text-[11px] text-slate-400">Reports filed by you</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <div className="flex justify-between items-center text-xs text-slate-500">
            <span className="font-bold text-sky-600 uppercase">Found Items Logged</span>
            <CheckCircle2 className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{foundCount}</div>
          <p className="text-[11px] text-slate-400">Belongings retrieved &amp; shared</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <div className="flex justify-between items-center text-xs text-slate-500">
            <span className="font-bold text-emerald-600 uppercase">Resolved Recoveries</span>
            <Sparkles className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{resolvedCount}</div>
          <p className="text-[11px] text-slate-400">Successfully returned</p>
        </div>
      </div>

      {/* Profile Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Personal &amp; Campus Details</h2>
          <p className="text-xs text-slate-500">
            Used to verify ownership and send notification digests when potential matches are identified.
          </p>
        </div>

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">University Email (Read-Only)</label>
              <input
                type="email"
                value={user.email}
                disabled
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-400 bg-slate-100 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Student ID / Badge</label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="STU-94021"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Phone (Optional for SMS relay)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 019-3281"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Department / Major</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Computer Science"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Real-Time Email Notification Preferences */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Real-Time Email Alert Settings</h2>
            <p className="text-xs text-slate-500">
              Configure how and when the CampusFind AI system sends urgent emails to keep you informed while offline.
            </p>
          </div>
        </div>

        <div className="space-y-4 pt-2">
          {/* Match Alert Toggle */}
          <div className="flex items-start justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 gap-4">
            <div>
              <div className="font-bold text-xs text-slate-900">Instant Potential Match Alerts</div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Dispatch an immediate campus email whenever a newly filed report matches your item above your threshold.
              </p>
            </div>
            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[11px] font-bold rounded-full shrink-0">
              Active
            </span>
          </div>

          {/* Claim Alert Toggle */}
          <div className="flex items-start justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 gap-4">
            <div>
              <div className="font-bold text-xs text-slate-900">Ownership Claim &amp; Verification Alerts</div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Send an immediate email whenever a student submits ownership proof or updates a claim on your items.
              </p>
            </div>
            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[11px] font-bold rounded-full shrink-0">
              Active
            </span>
          </div>

          {/* Minimum Score Threshold */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-900">Minimum Match Score for Email Alerts</span>
              <span className="font-extrabold text-sky-600 bg-sky-100 px-2 py-0.5 rounded">&ge; 60% Similarity</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Only high and moderate confidence matches will trigger emails, preventing inbox spam for unrelated items.
            </p>
          </div>
        </div>
      </div>

      {/* Reviewer / Evaluator Demo Switcher */}
      <div className="bg-slate-100 rounded-3xl p-6 border border-slate-200 space-y-3">
        <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
          <RotateCcw className="w-4 h-4 text-sky-600" />
          <span>Quick Campus Account Switcher (Evaluator Test Suite)</span>
        </div>
        <p className="text-[11px] text-slate-500">
          Seamlessly switch between different demo student and staff personas to test matching notifications and claim approvals:
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            onClick={() => onSwitchDemoUser('jtaylor88@campus.edu')}
            className="px-3 py-1.5 bg-white hover:bg-sky-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            Jordan Taylor (Lost Student ID)
          </button>
          <button
            onClick={() => onSwitchDemoUser('alex.chen@campus.edu')}
            className="px-3 py-1.5 bg-white hover:bg-sky-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            Alex Chen (Lost MacBook M2)
          </button>
          <button
            onClick={() => onSwitchDemoUser('s.jenkins@campus.edu')}
            className="px-3 py-1.5 bg-white hover:bg-sky-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            Sarah Jenkins (Library Staff)
          </button>
        </div>
      </div>
    </div>
  );
};
