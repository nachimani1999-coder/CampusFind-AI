import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { SAMPLE_REPORTS } from './src/data/sampleReports.ts';
import type { ItemReport, ClaimRequest, User, EmailNotification, NotificationType } from './src/types/index.ts';
import { computeItemMatch, computeAllMatches } from './src/utils/matchingEngine.ts';
import {
  generateMatchEmailHtml,
  generateClaimEmailHtml,
  generateClaimStatusEmailHtml,
} from './src/utils/emailTemplates.ts';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const IS_PROD = process.env.NODE_ENV === 'production' || fs.existsSync(path.resolve(process.cwd(), 'dist'));

app.use(express.json({ limit: '25mb' }));

// Initialize Google Gemini AI client
const geminiApiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;
if (geminiApiKey) {
  aiClient = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Data directory & persistent database path
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'campusfind_db.json');

interface DatabaseSchema {
  users: Array<User & { passwordHash: string; salt: string }>;
  items: ItemReport[];
  claims: ClaimRequest[];
  notifications: EmailNotification[];
}

function ensureDataDirectory() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

function loadDatabase(): DatabaseSchema {
  ensureDataDirectory();
  if (!fs.existsSync(DB_FILE)) {
    // Initialize default database with demo users and reports
    const defaultSalt = crypto.randomBytes(16).toString('hex');
    const defaultPasswordHash = hashPassword('campus123', defaultSalt);

    const initialUsers: DatabaseSchema['users'] = [
      {
        id: 'user-demo-student',
        name: 'Jordan Taylor',
        email: 'jtaylor88@campus.edu',
        studentId: 'STU-94021',
        phone: '555-019-3281',
        department: 'Computer Science',
        role: 'student',
        createdAt: '2026-09-01T08:00:00Z',
        passwordHash: defaultPasswordHash,
        salt: defaultSalt,
      },
      {
        id: 'user-sample-alex',
        name: 'Alex Chen',
        email: 'alex.chen@campus.edu',
        studentId: 'STU-88210',
        phone: '555-014-9920',
        department: 'Data Science',
        role: 'student',
        createdAt: '2026-09-02T10:00:00Z',
        passwordHash: defaultPasswordHash,
        salt: defaultSalt,
      },
      {
        id: 'user-sample-librarian',
        name: 'Sarah Jenkins (Library Staff)',
        email: 's.jenkins@campus.edu',
        studentId: 'FAC-1004',
        department: 'Campus Library Services',
        role: 'staff',
        createdAt: '2026-08-15T09:00:00Z',
        passwordHash: defaultPasswordHash,
        salt: defaultSalt,
      },
    ];

    const initialDb: DatabaseSchema = {
      users: initialUsers,
      items: SAMPLE_REPORTS,
      claims: [
        {
          id: 'claim-demo-1',
          itemId: 'sample-found-02',
          itemTitle: 'Campus Student ID Card (Taylor) in blue lanyard',
          itemType: 'found',
          itemOwnerId: 'user-sample-dining',
          claimantId: 'user-demo-student',
          claimantName: 'Jordan Taylor',
          claimantEmail: 'jtaylor88@campus.edu',
          claimantPhone: '555-019-3281',
          verificationDetails:
            'My student card has my photo, full name Jordan Taylor, and student number ending in 4109. There is also a dorm laundry chip in the clear sleeve.',
          status: 'pending',
          createdAt: '2026-10-07T17:15:00Z',
          updatedAt: '2026-10-07T17:15:00Z',
        },
      ],
      notifications: [
        {
          id: 'email-init-1',
          recipientEmail: 'alex.chen@campus.edu',
          recipientName: 'Alex Chen',
          userId: 'user-sample-alex',
          type: 'potential_match',
          subject: '⚡ [CampusFind AI] High Potential Match (92%) Detected for "Apple MacBook Air 13-inch M2"',
          previewText: 'A new found report in Main Library 2nd Floor matches your laptop by 92%. Review details now.',
          htmlContent: generateMatchEmailHtml({
            recipientName: 'Alex Chen',
            myReport: SAMPLE_REPORTS[0],
            matchedReport: SAMPLE_REPORTS[1],
            matchScore: 92,
            explanation: 'Same category (Electronics), compatible dark/navy blue color, exact campus library 2nd floor zone, and identical date.',
          }),
          relatedItemId: 'sample-lost-01',
          relatedItemTitle: 'Apple MacBook Air 13-inch M2 (Midnight Dark Blue)',
          matchScore: 92,
          status: 'delivered',
          read: false,
          createdAt: '2026-10-06T20:20:00Z',
        },
        {
          id: 'email-init-2',
          recipientEmail: 'jtaylor88@campus.edu',
          recipientName: 'Jordan Taylor',
          userId: 'user-demo-student',
          type: 'potential_match',
          subject: '⚡ [CampusFind AI] Potential Match (88%) Detected for "Student ID Card & Dorm Keycard"',
          previewText: 'Dining services reported finding a campus ID card matching your lost report in Student Union.',
          htmlContent: generateMatchEmailHtml({
            recipientName: 'Jordan Taylor',
            myReport: SAMPLE_REPORTS[2],
            matchedReport: SAMPLE_REPORTS[3],
            matchScore: 88,
            explanation: 'Matching category (ID Cards), blue lanyard attribute overlap, Student Union location, and same date.',
          }),
          relatedItemId: 'sample-lost-02',
          relatedItemTitle: 'Student ID Card & Dorm Keycard (Jordan Taylor)',
          matchScore: 88,
          status: 'delivered',
          read: false,
          createdAt: '2026-10-07T16:05:00Z',
        },
      ],
    };

    saveDatabase(initialDb);
    return initialDb;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    let changed = false;
    if (!parsed.items || parsed.items.length === 0) {
      parsed.items = SAMPLE_REPORTS;
      changed = true;
    }
    if (!parsed.notifications) {
      parsed.notifications = [];
      changed = true;
    }
    if (changed) {
      saveDatabase(parsed);
    }
    return parsed;
  } catch (err) {
    console.error('Failed to parse database file, rebuilding:', err);
    const fallback: DatabaseSchema = {
      users: [],
      items: SAMPLE_REPORTS,
      claims: [],
      notifications: [],
    };
    saveDatabase(fallback);
    return fallback;
  }
}

function saveDatabase(db: DatabaseSchema) {
  ensureDataDirectory();
  const tempPath = `${DB_FILE}.tmp.${Date.now()}`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tempPath, DB_FILE);
}

// Real-Time Email Notification Dispatcher
function dispatchEmailNotification(params: {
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
}): EmailNotification {
  const db = loadDatabase();
  if (!db.notifications) {
    db.notifications = [];
  }

  const notification: EmailNotification = {
    id: `email-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    recipientEmail: params.recipientEmail,
    recipientName: params.recipientName,
    userId: params.userId,
    type: params.type,
    subject: params.subject,
    previewText: params.previewText,
    htmlContent: params.htmlContent,
    relatedItemId: params.relatedItemId,
    relatedItemTitle: params.relatedItemTitle,
    matchScore: params.matchScore,
    status: 'delivered',
    read: false,
    createdAt: new Date().toISOString(),
  };

  db.notifications.unshift(notification);
  saveDatabase(db);

  console.log(`[CampusFind Email Dispatcher] Delivered ${params.type} email to ${params.recipientEmail}: "${params.subject}"`);
  return notification;
}

// In-memory token session mapping for simplicity and security
const SESSIONS = new Map<string, string>(); // token -> userId

function getUserIdFromReq(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  return SESSIONS.get(token) || null;
}

/* ========================================================================== */
/*                             AUTH ENDPOINTS                                 */
/* ========================================================================== */

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, studentId, department, phone } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  const db = loadDatabase();
  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'An account with this email address already exists.' });
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);
  const newUser: User = {
    id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    studentId: studentId ? studentId.trim() : `STU-${Math.floor(10000 + Math.random() * 90000)}`,
    department: department ? department.trim() : 'Undergraduate',
    phone: phone ? phone.trim() : undefined,
    role: 'student',
    createdAt: new Date().toISOString(),
  };

  db.users.push({ ...newUser, passwordHash, salt });
  saveDatabase(db);

  const token = crypto.randomBytes(32).toString('hex');
  SESSIONS.set(token, newUser.id);

  return res.status(201).json({
    token,
    user: newUser,
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const db = loadDatabase();
  const userRecord = db.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
  if (!userRecord) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const computedHash = hashPassword(password, userRecord.salt);
  if (computedHash !== userRecord.passwordHash) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  SESSIONS.set(token, userRecord.id);

  const { passwordHash: _, salt: __, ...userProfile } = userRecord;
  return res.json({
    token,
    user: userProfile,
  });
});

app.get('/api/auth/me', (req, res) => {
  const userId = getUserIdFromReq(req);
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
  }

  const db = loadDatabase();
  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User profile not found.' });
  }

  const { passwordHash: _, salt: __, ...userProfile } = user;
  return res.json({ user: userProfile });
});

app.put('/api/auth/profile', (req, res) => {
  const userId = getUserIdFromReq(req);
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  const { name, phone, studentId, department } = req.body;
  const db = loadDatabase();
  const userIndex = db.users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }

  if (name) db.users[userIndex].name = name.trim();
  if (phone !== undefined) db.users[userIndex].phone = phone.trim();
  if (studentId !== undefined) db.users[userIndex].studentId = studentId.trim();
  if (department !== undefined) db.users[userIndex].department = department.trim();

  saveDatabase(db);
  const { passwordHash: _, salt: __, ...userProfile } = db.users[userIndex];
  return res.json({ user: userProfile });
});

/* ========================================================================== */
/*                             ITEMS ENDPOINTS                                */
/* ========================================================================== */

app.get('/api/items', (req, res) => {
  const db = loadDatabase();
  const { type, category, status, search, mine } = req.query;
  const userId = getUserIdFromReq(req);

  let filtered = [...db.items];

  if (mine === 'true' && userId) {
    filtered = filtered.filter(item => item.userId === userId);
  }

  if (type && type !== 'all') {
    filtered = filtered.filter(item => item.type === type);
  }

  if (category && category !== 'all') {
    filtered = filtered.filter(item => item.category === category);
  }

  if (status && status !== 'all') {
    filtered = filtered.filter(item => item.status === status);
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase().trim();
    filtered = filtered.filter(
      item =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.color.toLowerCase().includes(q)
    );
  }

  // Sort newest first
  filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return res.json({ items: filtered, total: filtered.length });
});

app.post('/api/items', (req, res) => {
  const userId = getUserIdFromReq(req);
  const {
    type,
    title,
    category,
    color,
    description,
    location,
    date,
    imageUrl,
    contactPreference,
    contactPhone,
    userName,
    userEmail,
  } = req.body;

  // Validation
  if (!type || !title || !category || !color || !description || !location || !date) {
    return res.status(400).json({ error: 'Please provide all required fields.' });
  }

  if (type !== 'lost' && type !== 'found') {
    return res.status(400).json({ error: 'Report type must be "lost" or "found".' });
  }

  const db = loadDatabase();
  const now = new Date().toISOString();

  // Find submitting user info
  let resolvedUserId = userId || 'guest-user';
  let resolvedUserName = userName || 'Campus Student';
  let resolvedUserEmail = userEmail || 'student@campus.edu';

  if (userId) {
    const u = db.users.find(usr => usr.id === userId);
    if (u) {
      resolvedUserName = u.name;
      resolvedUserEmail = u.email;
    }
  }

  const newItem: ItemReport = {
    id: `report-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    userId: resolvedUserId,
    userName: resolvedUserName,
    userEmail: resolvedUserEmail,
    type,
    title: title.trim(),
    category,
    color: color.trim(),
    description: description.trim(),
    location: location.trim(),
    date,
    imageUrl: imageUrl || undefined,
    contactPreference: contactPreference || 'in_app',
    contactPhone: contactPhone ? contactPhone.trim() : undefined,
    status: 'active',
    isSample: false,
    createdAt: now,
    updatedAt: now,
  };

  db.items.unshift(newItem);
  saveDatabase(db);

  // Automated Real-Time Match Alerts
  // Compare new item against existing active items of opposite type
  try {
    const opposingItems = db.items.filter(
      other => other.id !== newItem.id && other.type !== newItem.type && other.status !== 'closed'
    );

    for (const opp of opposingItems) {
      const match = computeItemMatch(newItem.type === 'lost' ? newItem : opp, newItem.type === 'found' ? newItem : opp);
      if (match && match.totalScore >= 60) {
        // 1. Alert existing report owner
        const alertSubjectExisting = `⚡ [CampusFind AI] Potential Match (${match.totalScore}%) Detected for "${opp.title}"`;
        const htmlExisting = generateMatchEmailHtml({
          recipientName: opp.userName,
          myReport: opp,
          matchedReport: newItem,
          matchScore: match.totalScore,
          explanation: match.explanation,
        });

        dispatchEmailNotification({
          recipientEmail: opp.userEmail,
          recipientName: opp.userName,
          userId: opp.userId,
          type: 'potential_match',
          subject: alertSubjectExisting,
          previewText: `A new ${newItem.type} report (${newItem.title}) matches your item by ${match.totalScore}%.`,
          htmlContent: htmlExisting,
          relatedItemId: opp.id,
          relatedItemTitle: opp.title,
          matchScore: match.totalScore,
        });

        // 2. Alert the submitter of the new report as well
        const alertSubjectNew = `⚡ [CampusFind AI] Immediate Match (${match.totalScore}%) Found for Your Report "${newItem.title}"`;
        const htmlNew = generateMatchEmailHtml({
          recipientName: newItem.userName,
          myReport: newItem,
          matchedReport: opp,
          matchScore: match.totalScore,
          explanation: match.explanation,
        });

        dispatchEmailNotification({
          recipientEmail: newItem.userEmail,
          recipientName: newItem.userName,
          userId: newItem.userId,
          type: 'potential_match',
          subject: alertSubjectNew,
          previewText: `We discovered an existing ${opp.type} report (${opp.title}) that matches your item by ${match.totalScore}%.`,
          htmlContent: htmlNew,
          relatedItemId: newItem.id,
          relatedItemTitle: newItem.title,
          matchScore: match.totalScore,
        });
      }
    }
  } catch (notifErr) {
    console.warn('Match email notification error:', notifErr);
  }

  return res.status(201).json({ item: newItem });
});

app.get('/api/items/:id', (req, res) => {
  const db = loadDatabase();
  const item = db.items.find(i => i.id === req.params.id);

  if (!item) {
    return res.status(404).json({ error: 'Item report not found.' });
  }

  // Precompute potential matches for this item
  const potentialMatches = db.items
    .filter(other => other.id !== item.id && other.type !== item.type && other.status !== 'closed')
    .map(other => computeItemMatch(item.type === 'lost' ? item : other, item.type === 'found' ? item : other))
    .filter(Boolean)
    .sort((a, b) => (b?.totalScore || 0) - (a?.totalScore || 0));

  return res.json({ item, matches: potentialMatches });
});

app.put('/api/items/:id', (req, res) => {
  const userId = getUserIdFromReq(req);
  const { title, category, color, description, location, date, imageUrl, status, contactPreference } = req.body;

  const db = loadDatabase();
  const itemIndex = db.items.findIndex(i => i.id === req.params.id);

  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Item report not found.' });
  }

  const existing = db.items[itemIndex];

  // Prevent unauthorized modification unless owner or guest created
  if (userId && existing.userId !== userId && !existing.isSample) {
    return res.status(403).json({ error: 'You are not authorized to edit this report.' });
  }

  if (title) existing.title = title.trim();
  if (category) existing.category = category;
  if (color) existing.color = color.trim();
  if (description) existing.description = description.trim();
  if (location) existing.location = location.trim();
  if (date) existing.date = date;
  if (imageUrl !== undefined) existing.imageUrl = imageUrl;
  if (status) existing.status = status;
  if (contactPreference) existing.contactPreference = contactPreference;
  existing.updatedAt = new Date().toISOString();

  saveDatabase(db);
  return res.json({ item: existing });
});

app.delete('/api/items/:id', (req, res) => {
  const userId = getUserIdFromReq(req);
  const db = loadDatabase();
  const itemIndex = db.items.findIndex(i => i.id === req.params.id);

  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Item report not found.' });
  }

  const existing = db.items[itemIndex];
  if (userId && existing.userId !== userId && !existing.isSample) {
    return res.status(403).json({ error: 'Unauthorized to delete this report.' });
  }

  // Soft close status or remove
  existing.status = 'closed';
  existing.updatedAt = new Date().toISOString();
  saveDatabase(db);

  return res.json({ success: true, message: 'Report successfully closed.' });
});

/* ========================================================================== */
/*                             MATCHING ENGINE                                */
/* ========================================================================== */

app.get('/api/matches', (req, res) => {
  const db = loadDatabase();
  const allMatches = computeAllMatches(db.items);
  return res.json({ matches: allMatches, count: allMatches.length });
});

/**
 * AI Text & Image Semantic Analysis using Gemini
 */
app.post('/api/matches/ai-analyze', async (req, res) => {
  const { lostItemId, foundItemId } = req.body;

  const db = loadDatabase();
  const lostItem = db.items.find(i => i.id === lostItemId && i.type === 'lost');
  const foundItem = db.items.find(i => i.id === foundItemId && i.type === 'found');

  if (!lostItem || !foundItem) {
    return res.status(404).json({ error: 'Valid lost and found item pair required.' });
  }

  const baseMatch = computeItemMatch(lostItem, foundItem);
  if (!baseMatch) {
    return res.status(400).json({ error: 'Cannot compute match between given items.' });
  }

  if (!aiClient) {
    return res.json({
      aiAvailable: false,
      message: 'Gemini API is not configured. Falling back to the deterministic weighted campus matching engine.',
      match: baseMatch,
    });
  }

  try {
    const prompt = `You are the Campus Lost & Found Intelligent Analysis Engine for a college campus.
Evaluate whether the following Lost Item Report and Found Item Report likely describe the same physical object.

LOST ITEM:
- Title: ${lostItem.title}
- Category: ${lostItem.category}
- Color: ${lostItem.color}
- Description: ${lostItem.description}
- Campus Location: ${lostItem.location}
- Date Lost: ${lostItem.date}

FOUND ITEM:
- Title: ${foundItem.title}
- Category: ${foundItem.category}
- Color: ${foundItem.color}
- Description: ${foundItem.description}
- Campus Location: ${foundItem.location}
- Date Found: ${foundItem.date}

TASK:
1. Compare semantic meaning, synonyms, brand context, nicknames, and specific identifying marks.
2. Determine a textSemanticScore from 0 to 100 based strictly on descriptive evidence. Do not invent missing details.
3. List keySharedAttributes (e.g. matching model, sticker details, color shade, proximity).
4. List discrepancies (e.g. conflicting dates, contradictory locations, distinct accessories).
5. Provide a clear, objective 2-sentence explanation of the likelihood of a match.
6. Determine confidenceLevel: "high" (score >= 75), "medium" (score 45-74), or "low" (score < 45).`;

    const contents: any[] = [{ role: 'user', parts: [{ text: prompt }] }];

    // Optional Image Similarity if both items have base64 or data URI images
    let hasBothImages = false;
    if (lostItem.imageUrl?.startsWith('data:image/') && foundItem.imageUrl?.startsWith('data:image/')) {
      try {
        const lostMime = lostItem.imageUrl.substring(5, lostItem.imageUrl.indexOf(';'));
        const lostB64 = lostItem.imageUrl.split(',')[1];
        const foundMime = foundItem.imageUrl.substring(5, foundItem.imageUrl.indexOf(';'));
        const foundB64 = foundItem.imageUrl.split(',')[1];

        if (lostB64 && foundB64) {
          contents[0].parts.push({
            inlineData: { mimeType: lostMime, data: lostB64 },
          });
          contents[0].parts.push({
            inlineData: { mimeType: foundMime, data: foundB64 },
          });
          contents[0].parts.push({
            text: 'Also compare the two uploaded item images for visual resemblance in shape, color tone, and physical appearance.',
          });
          hasBothImages = true;
        }
      } catch (err) {
        console.warn('Could not parse image parts for Gemini:', err);
      }
    }

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: {
        systemInstruction:
          'You are an expert college campus lost-and-found matcher. Provide objective, structured evaluations without fabricating facts.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            textSemanticScore: {
              type: Type.NUMBER,
              description: 'Score between 0 and 100 indicating semantic and descriptive correspondence',
            },
            visualSimilarityScore: {
              type: Type.NUMBER,
              description: 'Score between 0 and 100 indicating visual appearance resemblance (or null/0 if no images)',
            },
            keySharedAttributes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Key matching characteristics and shared identifiers',
            },
            discrepancies: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Key contradictions or missing alignment points',
            },
            confidenceLevel: {
              type: Type.STRING,
              description: 'high, medium, or low',
            },
            explanation: {
              type: Type.STRING,
              description: 'Brief 1-2 sentence rationale for the score',
            },
          },
          required: ['textSemanticScore', 'keySharedAttributes', 'discrepancies', 'confidenceLevel', 'explanation'],
        },
      },
    });

    const parsedAi = JSON.parse(response.text || '{}');
    const aiTextScore = Math.max(0, Math.min(100, Math.round(parsedAi.textSemanticScore ?? baseMatch.attributeScore)));

    // Documented Combination Formula:
    // Total Combined Score = 55% Deterministic Attribute Score (Category, Color, Zone, Date, Keywords)
    //                      + 45% AI Semantic Nuance Score
    const combinedTotal = Math.round(0.55 * baseMatch.attributeScore + 0.45 * aiTextScore);

    const enhancedMatch = {
      ...baseMatch,
      totalScore: combinedTotal,
      aiSimilarityScore: aiTextScore,
      aiExplanation: parsedAi.explanation,
      aiKeySharedAttributes: parsedAi.keySharedAttributes || [],
      aiDiscrepancies: parsedAi.discrepancies || [],
      hasVisualAnalysis: hasBothImages,
      visualSimilarityScore: parsedAi.visualSimilarityScore,
      isHighConfidence: combinedTotal >= 75,
    };

    return res.json({
      aiAvailable: true,
      match: enhancedMatch,
    });
  } catch (error: any) {
    console.error('Gemini AI similarity error:', error);
    return res.json({
      aiAvailable: false,
      error: error?.message || 'Failed to call Gemini API',
      match: baseMatch,
    });
  }
});

/* ========================================================================== */
/*                             CLAIMS ENDPOINTS                               */
/* ========================================================================== */

app.get('/api/claims', (req, res) => {
  const userId = getUserIdFromReq(req);
  const db = loadDatabase();

  if (!userId) {
    // Return sample claims for guest or demo view
    return res.json({ claims: db.claims });
  }

  // Filter claims where user is either claimant or owner of the item
  const userClaims = db.claims.filter(c => c.claimantId === userId || c.itemOwnerId === userId);
  return res.json({ claims: userClaims });
});

app.post('/api/claims', (req, res) => {
  const userId = getUserIdFromReq(req);
  const { itemId, verificationDetails, claimantName, claimantEmail, claimantPhone } = req.body;

  if (!itemId || !verificationDetails) {
    return res.status(400).json({ error: 'Item ID and verification details are required.' });
  }

  const db = loadDatabase();
  const item = db.items.find(i => i.id === itemId);
  if (!item) {
    return res.status(404).json({ error: 'Target item not found.' });
  }

  const now = new Date().toISOString();
  const newClaim: ClaimRequest = {
    id: `claim-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    itemId: item.id,
    itemTitle: item.title,
    itemType: item.type,
    itemOwnerId: item.userId,
    claimantId: userId || `guest-${Date.now()}`,
    claimantName: claimantName || 'Anonymous Student',
    claimantEmail: claimantEmail || 'student@campus.edu',
    claimantPhone: claimantPhone || undefined,
    verificationDetails: verificationDetails.trim(),
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  db.claims.unshift(newClaim);

  // Update item status to 'claim_pending' if active
  if (item.status === 'active' || item.status === 'potential_match') {
    item.status = 'claim_pending';
    item.updatedAt = now;
  }

  saveDatabase(db);

  // Real-Time Email Notification to Item Owner
  try {
    const claimSubject = `🛡️ [CampusFind AI] Action Required: New Ownership Claim on "${item.title}"`;
    const claimHtml = generateClaimEmailHtml({
      ownerName: item.userName,
      itemTitle: item.title,
      claimantName: newClaim.claimantName,
      claimantEmail: newClaim.claimantEmail,
      verificationDetails: newClaim.verificationDetails,
    });

    dispatchEmailNotification({
      recipientEmail: item.userEmail,
      recipientName: item.userName,
      userId: item.userId,
      type: 'claim_initiated',
      subject: claimSubject,
      previewText: `${newClaim.claimantName} filed an ownership verification claim for your report "${item.title}".`,
      htmlContent: claimHtml,
      relatedItemId: item.id,
      relatedItemTitle: item.title,
    });
  } catch (emailErr) {
    console.warn('Error sending claim email notification:', emailErr);
  }

  return res.status(201).json({ claim: newClaim });
});

app.put('/api/claims/:id', (req, res) => {
  const userId = getUserIdFromReq(req);
  const { status, ownerNote } = req.body;

  if (!['accepted', 'rejected', 'resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status update.' });
  }

  const db = loadDatabase();
  const claimIndex = db.claims.findIndex(c => c.id === req.params.id);

  if (claimIndex === -1) {
    return res.status(404).json({ error: 'Claim request not found.' });
  }

  const claim = db.claims[claimIndex];
  claim.status = status;
  if (ownerNote) claim.ownerNote = ownerNote.trim();
  claim.updatedAt = new Date().toISOString();

  // If accepted or resolved, update item status
  const item = db.items.find(i => i.id === claim.itemId);
  if (item) {
    if (status === 'resolved') {
      item.status = 'resolved';
    } else if (status === 'accepted') {
      item.status = 'potential_match';
    } else if (status === 'rejected') {
      item.status = 'active';
    }
    item.updatedAt = new Date().toISOString();
  }

  saveDatabase(db);

  // Real-Time Email Notification to Claimant regarding status update
  try {
    const statusSubject = `📬 [CampusFind AI] Claim ${status.toUpperCase()}: "${claim.itemTitle}"`;
    const statusHtml = generateClaimStatusEmailHtml({
      claimantName: claim.claimantName,
      itemTitle: claim.itemTitle,
      status,
      ownerNote: claim.ownerNote,
    });

    dispatchEmailNotification({
      recipientEmail: claim.claimantEmail,
      recipientName: claim.claimantName,
      userId: claim.claimantId,
      type: 'claim_status',
      subject: statusSubject,
      previewText: `Your ownership claim for "${claim.itemTitle}" was marked as ${status}.`,
      htmlContent: statusHtml,
      relatedItemId: claim.itemId,
      relatedItemTitle: claim.itemTitle,
    });
  } catch (emailErr) {
    console.warn('Error sending claim status email:', emailErr);
  }

  return res.json({ claim });
});

/* ========================================================================== */
/*                         EMAIL NOTIFICATION ENDPOINTS                       */
/* ========================================================================== */

app.get('/api/notifications', (req, res) => {
  const userId = getUserIdFromReq(req);
  const db = loadDatabase();
  const allNotifications = db.notifications || [];

  if (!userId) {
    // Return all notifications for demo evaluation
    return res.json({
      notifications: allNotifications,
      unreadCount: allNotifications.filter(n => !n.read).length,
    });
  }

  const user = db.users.find(u => u.id === userId);
  const userNotifications = allNotifications.filter(
    n => n.userId === userId || (user && n.recipientEmail.toLowerCase() === user.email.toLowerCase())
  );

  return res.json({
    notifications: userNotifications,
    unreadCount: userNotifications.filter(n => !n.read).length,
  });
});

app.put('/api/notifications/:id/read', (req, res) => {
  const db = loadDatabase();
  const notification = (db.notifications || []).find(n => n.id === req.params.id);
  if (notification) {
    notification.read = true;
    saveDatabase(db);
  }
  return res.json({ success: true, notification });
});

app.post('/api/notifications/read-all', (req, res) => {
  const userId = getUserIdFromReq(req);
  const db = loadDatabase();
  const user = db.users.find(u => u.id === userId);

  (db.notifications || []).forEach(n => {
    if (!userId || n.userId === userId || (user && n.recipientEmail.toLowerCase() === user.email.toLowerCase())) {
      n.read = true;
    }
  });

  saveDatabase(db);
  return res.json({ success: true });
});

app.post('/api/notifications/test-email', (req, res) => {
  const userId = getUserIdFromReq(req);
  const db = loadDatabase();
  const user = db.users.find(u => u.id === userId) || {
    name: 'Jordan Taylor',
    email: 'jtaylor88@campus.edu',
    id: 'user-demo-student',
  };

  const sampleReport1 = db.items[0];
  const sampleReport2 = db.items[1];

  const testNotification = dispatchEmailNotification({
    recipientEmail: user.email,
    recipientName: user.name,
    userId: user.id,
    type: 'potential_match',
    subject: `⚡ [CampusFind AI] High Match Alert (94%) Detected for "${sampleReport1.title}"`,
    previewText: `Our campus AI engine identified a high-confidence matching report on campus.`,
    htmlContent: generateMatchEmailHtml({
      recipientName: user.name,
      myReport: sampleReport1,
      matchedReport: sampleReport2,
      matchScore: 94,
      explanation: 'High semantic alignment, identical campus zone (Main Library), and within 24 hours of reporting.',
    }),
    relatedItemId: sampleReport1.id,
    relatedItemTitle: sampleReport1.title,
    matchScore: 94,
  });

  return res.json({ success: true, notification: testNotification });
});

app.put('/api/auth/notification-preferences', (req, res) => {
  const userId = getUserIdFromReq(req);
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  const { preferences } = req.body;
  const db = loadDatabase();
  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  user.notificationPreferences = preferences;
  saveDatabase(db);
  return res.json({ success: true, preferences: user.notificationPreferences });
});

/* ========================================================================== */
/*                             STATS & DEMO RESET                             */
/* ========================================================================== */

app.get('/api/stats', (_req, res) => {
  const db = loadDatabase();
  const totalLost = db.items.filter(i => i.type === 'lost').length;
  const totalFound = db.items.filter(i => i.type === 'found').length;
  const activeReports = db.items.filter(i => i.status === 'active' || i.status === 'potential_match').length;
  const resolvedCount = db.items.filter(i => i.status === 'resolved').length;
  const allMatches = computeAllMatches(db.items);
  const potentialMatchesCount = allMatches.filter(m => m.totalScore >= 60).length;

  return res.json({
    totalLost,
    totalFound,
    activeReports,
    potentialMatchesCount,
    resolvedCount,
  });
});

app.post('/api/reset-demo', (_req, res) => {
  const db = loadDatabase();
  db.items = [...SAMPLE_REPORTS];
  saveDatabase(db);
  return res.json({ success: true, message: 'Campus sample reports restored successfully.', items: db.items });
});

/* ========================================================================== */
/*                           VITE DEV / STATIC SERVE                          */
/* ========================================================================== */

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CampusFind AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
