/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { Dashboard } from './components/Dashboard.tsx';
import { BrowseItems } from './components/BrowseItems.tsx';
import { ReportItemForm } from './components/ReportItemForm.tsx';
import { MatchExplorer } from './components/MatchExplorer.tsx';
import { MyReports } from './components/MyReports.tsx';
import { ProfileView } from './components/ProfileView.tsx';
import { ItemDetailModal } from './components/ItemDetailModal.tsx';
import { ClaimModal } from './components/ClaimModal.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { EmailViewerModal } from './components/EmailViewerModal.tsx';
import { NotificationInboxDrawer } from './components/NotificationInboxDrawer.tsx';
import {
  fetchItems,
  fetchMatches,
  fetchClaims,
  fetchStats,
  createItemReport,
  updateItemReport,
  deleteItemReport,
  updateClaimStatus,
  apiGetMe,
  resetCampusDemo,
  setAuthToken,
  apiLogin,
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  triggerTestEmail,
} from './services/api.ts';
import {
  ItemReport,
  MatchResult,
  ClaimRequest,
  CampusStats,
  User,
  ItemType,
  EmailNotification,
} from './types/index.ts';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [items, setItems] = useState<ItemReport[]>([]);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [claims, setClaims] = useState<ClaimRequest[]>([]);
  const [stats, setStats] = useState<CampusStats | null>(null);
  const [notifications, setNotifications] = useState<EmailNotification[]>([]);
  const [unreadNotifsCount, setUnreadNotifsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [selectedItem, setSelectedItem] = useState<ItemReport | null>(null);
  const [claimTargetItem, setClaimTargetItem] = useState<ItemReport | null>(null);
  const [claimRelatedItem, setClaimRelatedItem] = useState<ItemReport | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isNotifDrawerOpen, setIsNotifDrawerOpen] = useState(false);
  const [viewingEmail, setViewingEmail] = useState<EmailNotification | null>(null);
  const [reportInitialType, setReportInitialType] = useState<ItemType>('lost');
  const [editingItem, setEditingItem] = useState<ItemReport | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Initial data loading
  const loadData = async () => {
    setIsLoading(true);
    try {
      const [fetchedItems, fetchedMatches, fetchedClaims, fetchedStats, notifData, currentUser] = await Promise.all([
        fetchItems(),
        fetchMatches(),
        fetchClaims(),
        fetchStats(),
        fetchNotifications().catch(() => ({ notifications: [], unreadCount: 0 })),
        apiGetMe().catch(() => null),
      ]);

      setItems(fetchedItems);
      setMatches(fetchedMatches);
      setClaims(fetchedClaims);
      setStats(fetchedStats);
      setNotifications(notifData.notifications || []);
      setUnreadNotifsCount(notifData.unreadCount || 0);
      if (currentUser) setUser(currentUser);
    } catch (err) {
      console.error('Error loading initial campus data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Subtle 15-second polling for real-time notifications
    const interval = setInterval(async () => {
      try {
        const notifData = await fetchNotifications();
        setNotifications(notifData.notifications || []);
        setUnreadNotifsCount(notifData.unreadCount || 0);
      } catch {
        // quiet error
      }
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const handleOpenReport = (type: ItemType) => {
    setEditingItem(null);
    setReportInitialType(type);
    setIsReportModalOpen(true);
  };

  const handleEditReport = (item: ItemReport) => {
    setEditingItem(item);
    setReportInitialType(item.type);
    setIsReportModalOpen(true);
  };

  const handleReportSubmit = async (reportData: Partial<ItemReport>): Promise<ItemReport> => {
    if (editingItem) {
      const updated = await updateItemReport(editingItem.id, reportData);
      showToast('Report successfully updated!');
      await loadData();
      setIsReportModalOpen(false);
      return updated;
    } else {
      const created = await createItemReport(reportData);
      showToast(`Your ${created.type} item report has been submitted! Email match alerts active.`);
      await loadData();
      setIsReportModalOpen(false);
      return created;
    }
  };

  const handleCloseReport = async (itemId: string) => {
    await deleteItemReport(itemId);
    showToast('Report has been closed.');
    await loadData();
    if (selectedItem?.id === itemId) {
      setSelectedItem(null);
    }
  };

  const handleClaimStatusChange = async (
    claimId: string,
    status: 'accepted' | 'rejected' | 'resolved',
    note?: string
  ) => {
    await updateClaimStatus(claimId, status, note);
    showToast(`Claim status updated to ${status}. Email update sent to claimant.`);
    await loadData();
  };

  const handleResetDemoData = async () => {
    try {
      await resetCampusDemo();
      await loadData();
      showToast('Campus demo data refreshed with 10 sample reports!');
    } catch (err: any) {
      showToast('Could not reset demo: ' + err.message);
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    showToast('Signed out of student session.');
  };

  const handleSwitchDemoUser = async (email: string) => {
    try {
      const res = await apiLogin(email, 'campus123');
      setUser(res.user);
      showToast(`Switched account to ${res.user.name}`);
      await loadData();
    } catch (err: any) {
      showToast('Failed to switch demo user: ' + err.message);
    }
  };

  const handleSelectNotification = async (notif: EmailNotification) => {
    setViewingEmail(notif);
    if (!notif.read) {
      try {
        await markNotificationRead(notif.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
        );
        setUnreadNotifsCount((prev) => Math.max(0, prev - 1));
      } catch (err) {
        console.error('Error marking notification read:', err);
      }
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadNotifsCount(0);
      showToast('All notifications marked as read.');
    } catch (err: any) {
      showToast('Failed to mark all as read: ' + err.message);
    }
  };

  const handleTriggerTestEmail = async () => {
    try {
      const newNotif = await triggerTestEmail();
      setNotifications((prev) => [newNotif, ...prev]);
      setUnreadNotifsCount((prev) => prev + 1);
      showToast('New test match alert email delivered to inbox!');
    } catch (err: any) {
      showToast('Failed to send test email: ' + err.message);
    }
  };

  const handleEmailActionClick = (notif: EmailNotification) => {
    if (notif.type === 'potential_match') {
      setCurrentTab('matches');
    } else if (notif.type === 'claim_initiated' || notif.type === 'claim_status') {
      setCurrentTab('my-reports');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-sky-500 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 text-sm font-semibold flex items-center gap-2 animate-bounce">
          <span className="w-2 h-2 rounded-full bg-sky-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Top Navigation */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        stats={stats}
        onResetDemo={handleResetDemoData}
        unreadNotificationsCount={unreadNotifsCount}
        onOpenNotifications={() => setIsNotifDrawerOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 container mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {currentTab === 'landing' && (
          <LandingPage
            stats={stats}
            recentItems={items}
            onNavigate={(tab) => setCurrentTab(tab)}
            onOpenReportModal={handleOpenReport}
            onSelectItem={(item) => setSelectedItem(item)}
          />
        )}

        {currentTab === 'dashboard' && (
          <Dashboard
            stats={stats}
            items={items}
            matches={matches}
            user={user}
            onNavigate={(tab) => setCurrentTab(tab)}
            onOpenReportModal={handleOpenReport}
            onSelectItem={(item) => setSelectedItem(item)}
            onOpenMatchDetails={(match) => {
              setCurrentTab('matches');
            }}
          />
        )}

        {currentTab === 'report' && (
          <div className="pb-16">
            <ReportItemForm
              initialType={reportInitialType}
              user={user}
              onSubmit={handleReportSubmit}
              onSuccess={(newItem) => {
                setCurrentTab('dashboard');
                setSelectedItem(newItem);
              }}
              editingItem={editingItem}
            />
          </div>
        )}

        {currentTab === 'browse' && (
          <BrowseItems
            items={items}
            isLoading={isLoading}
            onSelectItem={(item) => setSelectedItem(item)}
            onOpenReportModal={handleOpenReport}
          />
        )}

        {currentTab === 'matches' && (
          <MatchExplorer
            matches={matches}
            onOpenClaimModal={(target, related) => {
              setClaimTargetItem(target);
              setClaimRelatedItem(related || null);
            }}
            onSelectItem={(item) => setSelectedItem(item)}
          />
        )}

        {currentTab === 'my-reports' && (
          <MyReports
            user={user}
            items={items}
            claims={claims}
            matches={matches}
            onOpenReportModal={handleOpenReport}
            onEditItem={handleEditReport}
            onCloseItem={handleCloseReport}
            onUpdateClaimStatus={handleClaimStatusChange}
            onSelectItem={(item) => setSelectedItem(item)}
            onNavigateToMatches={(itemId) => setCurrentTab('matches')}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {currentTab === 'profile' && (
          <ProfileView
            user={user}
            items={items}
            claims={claims}
            onUserUpdated={(updated) => setUser(updated)}
            onLogout={handleLogout}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onSwitchDemoUser={handleSwitchDemoUser}
          />
        )}
      </main>

      {/* Item Detail Modal */}
      {selectedItem && (
        <ItemDetailModal
          item={selectedItem}
          user={user}
          onClose={() => setSelectedItem(null)}
          onOpenClaimModal={(item) => {
            setClaimTargetItem(item);
            setSelectedItem(null);
          }}
          onOpenEditModal={(item) => {
            setSelectedItem(null);
            handleEditReport(item);
          }}
          onSelectRelatedItem={(item) => {
            setSelectedItem(item);
          }}
        />
      )}

      {/* Claim / Ownership Verification Modal */}
      {claimTargetItem && (
        <ClaimModal
          targetItem={claimTargetItem}
          relatedLostItem={claimRelatedItem || undefined}
          user={user}
          onClose={() => {
            setClaimTargetItem(null);
            setClaimRelatedItem(null);
          }}
          onSuccess={() => {
            setClaimTargetItem(null);
            setClaimRelatedItem(null);
            showToast('Verification claim submitted! The report owner has been alerted via email.');
            loadData();
          }}
        />
      )}

      {/* Report Modal (when launched via Quick Action) */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="my-8 w-full max-w-3xl">
            <ReportItemForm
              initialType={reportInitialType}
              user={user}
              onSubmit={handleReportSubmit}
              onSuccess={(newItem) => {
                setIsReportModalOpen(false);
                setSelectedItem(newItem);
              }}
              onCancel={() => setIsReportModalOpen(false)}
              editingItem={editingItem}
            />
          </div>
        </div>
      )}

      {/* Student Authentication Modal */}
      {isAuthModalOpen && (
        <AuthModal
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            showToast(`Welcome, ${loggedInUser.name}!`);
            loadData();
          }}
        />
      )}

      {/* Real-Time Email Notifications Drawer */}
      <NotificationInboxDrawer
        notifications={notifications}
        isOpen={isNotifDrawerOpen}
        onClose={() => setIsNotifDrawerOpen(false)}
        onSelectNotification={handleSelectNotification}
        onMarkAllRead={handleMarkAllRead}
        onTriggerTestEmail={handleTriggerTestEmail}
      />

      {/* Delivered Email Viewer Modal */}
      {viewingEmail && (
        <EmailViewerModal
          notification={viewingEmail}
          onClose={() => setViewingEmail(null)}
          onActionClick={handleEmailActionClick}
        />
      )}

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-xs py-8 mt-12">
        <div className="container mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-sky-500 text-white flex items-center justify-center font-bold text-xs">
              CF
            </div>
            <span className="font-semibold text-slate-200">
              CampusFind AI &bull; Smart Lost &amp; Found Matcher
            </span>
          </div>

          <div className="flex items-center gap-6 text-slate-400">
            <span>Real-Time Campus Email Alerts Active</span>
            <span>&bull;</span>
            <span>Powered by Gemini AI Semantic Similarity</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

