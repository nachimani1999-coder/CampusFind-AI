import {
  ItemReport,
  MatchResult,
  ClaimRequest,
  User,
  CampusStats,
  ItemType,
  ItemCategory,
  ItemStatus,
  EmailNotification,
  NotificationPreferences,
} from '../types/index.ts';

const TOKEN_KEY = 'campusfind_auth_token';

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export interface GetItemsFilter {
  type?: ItemType | 'all';
  category?: ItemCategory | 'all';
  status?: ItemStatus | 'all';
  search?: string;
  mine?: boolean;
}

export async function fetchItems(filter?: GetItemsFilter): Promise<ItemReport[]> {
  const params = new URLSearchParams();
  if (filter?.type && filter.type !== 'all') params.append('type', filter.type);
  if (filter?.category && filter.category !== 'all') params.append('category', filter.category);
  if (filter?.status && filter.status !== 'all') params.append('status', filter.status);
  if (filter?.search) params.append('search', filter.search);
  if (filter?.mine) params.append('mine', 'true');

  const res = await fetch(`/api/items?${params.toString()}`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch items');
  const data = await res.json();
  return data.items || [];
}

export async function fetchItem(id: string): Promise<{ item: ItemReport; matches: MatchResult[] }> {
  const res = await fetch(`/api/items/${id}`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error('Item not found');
  return res.json();
}

export async function createItemReport(data: Partial<ItemReport>): Promise<ItemReport> {
  const res = await fetch('/api/items', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to submit report');
  }
  const result = await res.json();
  return result.item;
}

export async function updateItemReport(id: string, data: Partial<ItemReport>): Promise<ItemReport> {
  const res = await fetch(`/api/items/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update report');
  }
  const result = await res.json();
  return result.item;
}

export async function deleteItemReport(id: string): Promise<void> {
  const res = await fetch(`/api/items/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to delete report');
}

export async function fetchMatches(): Promise<MatchResult[]> {
  const res = await fetch('/api/matches', {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load matches');
  const data = await res.json();
  return data.matches || [];
}

export interface AiAnalyzeResponse {
  aiAvailable: boolean;
  match: MatchResult;
  message?: string;
  error?: string;
}

export async function analyzeMatchWithAI(lostItemId: string, foundItemId: string): Promise<AiAnalyzeResponse> {
  const res = await fetch('/api/matches/ai-analyze', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ lostItemId, foundItemId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to analyze match');
  }
  return res.json();
}

export async function fetchClaims(): Promise<ClaimRequest[]> {
  const res = await fetch('/api/claims', {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load claims');
  const data = await res.json();
  return data.claims || [];
}

export async function submitClaim(data: {
  itemId: string;
  verificationDetails: string;
  claimantName?: string;
  claimantEmail?: string;
  claimantPhone?: string;
}): Promise<ClaimRequest> {
  const res = await fetch('/api/claims', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to submit claim');
  }
  const result = await res.json();
  return result.claim;
}

export async function updateClaimStatus(
  id: string,
  status: 'accepted' | 'rejected' | 'resolved',
  ownerNote?: string
): Promise<ClaimRequest> {
  const res = await fetch(`/api/claims/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify({ status, ownerNote }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update claim');
  }
  const result = await res.json();
  return result.claim;
}

export async function fetchStats(): Promise<CampusStats> {
  const res = await fetch('/api/stats');
  if (!res.ok) throw new Error('Failed to load stats');
  return res.json();
}

export async function resetCampusDemo(): Promise<ItemReport[]> {
  const res = await fetch('/api/reset-demo', {
    method: 'POST',
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to reset demo');
  const data = await res.json();
  return data.items || [];
}

export async function apiLogin(email: string, password: string): Promise<{ token: string; user: User }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Login failed');
  }
  const data = await res.json();
  setAuthToken(data.token);
  return data;
}

export async function apiRegister(formData: {
  name: string;
  email: string;
  password: string;
  studentId?: string;
  department?: string;
  phone?: string;
}): Promise<{ token: string; user: User }> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Registration failed');
  }
  const data = await res.json();
  setAuthToken(data.token);
  return data;
}

export async function apiGetMe(): Promise<User | null> {
  const token = getAuthToken();
  if (!token) return null;
  const res = await fetch('/api/auth/me', {
    headers: getHeaders(),
  });
  if (!res.ok) {
    setAuthToken(null);
    return null;
  }
  const data = await res.json();
  return data.user;
}

export async function apiUpdateProfile(data: Partial<User>): Promise<User> {
  const res = await fetch('/api/auth/profile', {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update profile');
  }
  const resData = await res.json();
  return resData.user;
}

export async function fetchNotifications(): Promise<{ notifications: EmailNotification[]; unreadCount: number }> {
  const res = await fetch('/api/notifications', {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load notifications');
  return res.json();
}

export async function markNotificationRead(id: string): Promise<void> {
  const res = await fetch(`/api/notifications/${id}/read`, {
    method: 'PUT',
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to mark notification as read');
}

export async function markAllNotificationsRead(): Promise<void> {
  const res = await fetch('/api/notifications/read-all', {
    method: 'POST',
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to mark all notifications as read');
}

export async function triggerTestEmail(): Promise<EmailNotification> {
  const res = await fetch('/api/notifications/test-email', {
    method: 'POST',
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to send test email');
  const data = await res.json();
  return data.notification;
}

export async function updateNotificationPreferences(
  preferences: NotificationPreferences
): Promise<NotificationPreferences> {
  const res = await fetch('/api/auth/notification-preferences', {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify({ preferences }),
  });
  if (!res.ok) throw new Error('Failed to update notification preferences');
  const data = await res.json();
  return data.preferences;
}

