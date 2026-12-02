export type ItemType = 'lost' | 'found';

export type ItemCategory =
  | 'Electronics'
  | 'ID Cards'
  | 'Bags'
  | 'Clothing'
  | 'Books'
  | 'Accessories'
  | 'Keys'
  | 'Water Bottles'
  | 'Other';

export type ItemStatus =
  | 'active'
  | 'potential_match'
  | 'claim_pending'
  | 'resolved'
  | 'closed';

export type ContactPreference = 'email' | 'in_app' | 'phone';

export interface ItemReport {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  type: ItemType;
  title: string;
  category: ItemCategory;
  color: string;
  description: string;
  location: string;
  date: string; // YYYY-MM-DD
  imageUrl?: string;
  contactPreference: ContactPreference;
  contactPhone?: string;
  status: ItemStatus;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MatchAttributeBreakdown {
  nameAndDescription: { score: number; weight: number; contribution: number; details: string };
  color: { score: number; weight: number; contribution: number; details: string };
  category: { score: number; weight: number; contribution: number; details: string };
  location: { score: number; weight: number; contribution: number; details: string };
  date: { score: number; weight: number; contribution: number; details: string };
}

export interface MatchResult {
  id: string;
  lostItem: ItemReport;
  foundItem: ItemReport;
  totalScore: number; // 0 - 100
  attributeScore: number; // 0 - 100
  aiSimilarityScore?: number; // 0 - 100
  aiExplanation?: string;
  aiKeySharedAttributes?: string[];
  aiDiscrepancies?: string[];
  breakdown: MatchAttributeBreakdown;
  matchedAttributesSummary: string[];
  explanation: string;
  isHighConfidence: boolean;
}

export interface ClaimRequest {
  id: string;
  itemId: string; // Item being claimed
  itemTitle: string;
  itemType: ItemType;
  itemOwnerId: string;
  claimantId: string;
  claimantName: string;
  claimantEmail: string;
  claimantPhone?: string;
  verificationDetails: string; // Description of proof / unique markings / secret details
  status: 'pending' | 'accepted' | 'rejected' | 'resolved';
  ownerNote?: string;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType = 'potential_match' | 'claim_initiated' | 'claim_status' | 'system_alert';

export interface EmailNotification {
  id: string;
  recipientEmail: string;
  recipientName: string;
  userId?: string;
  type: NotificationType;
  subject: string;
  previewText: string;
  htmlContent: string;
  relatedItemId?: string;
  relatedItemTitle?: string;
  matchScore?: number;
  status: 'sent' | 'delivered' | 'failed';
  read: boolean;
  createdAt: string;
}

export interface NotificationPreferences {
  emailMatchAlerts: boolean;
  emailClaimAlerts: boolean;
  minMatchScoreThreshold: number; // e.g. 60
  immediateNotification: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  studentId?: string;
  phone?: string;
  department?: string;
  role: 'student' | 'staff' | 'admin';
  createdAt: string;
  notificationPreferences?: NotificationPreferences;
}

export interface CampusStats {
  totalLost: number;
  totalFound: number;
  activeReports: number;
  potentialMatchesCount: number;
  resolvedCount: number;
}
