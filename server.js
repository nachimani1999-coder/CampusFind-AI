// server.ts
import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

// src/data/sampleReports.ts
var SVG_ICONS = {
  laptop: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300" fill="none"><rect width="400" height="300" fill="%230f172a"/><rect x="80" y="60" width="240" height="150" rx="8" fill="%231e293b" stroke="%2338bdf8" stroke-width="3"/><rect x="95" y="75" width="210" height="120" rx="4" fill="%23090d16"/><circle cx="200" cy="135" r="16" fill="%2338bdf8" opacity="0.8"/><path d="M50 210H350C355 210 360 215 358 220L348 235C345 238 340 240 335 240H65C60 240 55 238 52 235L42 220C40 215 45 210 50 210Z" fill="%23334155"/><rect x="170" y="215" width="60" height="6" rx="3" fill="%2364748b"/></svg>`,
  idCard: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300" fill="none"><rect width="400" height="300" fill="%230369a1"/><rect x="90" y="50" width="220" height="200" rx="16" fill="%23ffffff" stroke="%23bae6fd" stroke-width="4"/><rect x="110" y="70" width="80" height="85" rx="8" fill="%230284c7"/><circle cx="150" cy="105" r="22" fill="%23e0f2fe"/><rect x="205" y="80" width="85" height="12" rx="4" fill="%230f172a"/><rect x="205" y="102" width="70" height="8" rx="3" fill="%2364748b"/><rect x="205" y="120" width="60" height="8" rx="3" fill="%230284c7"/><rect x="110" y="175" width="180" height="10" rx="3" fill="%23cbd5e1"/><rect x="110" y="195" width="130" height="8" rx="3" fill="%23e2e8f0"/><path d="M185 20C185 10 215 10 215 20V50H185V20Z" fill="%230284c7"/></svg>`,
  waterBottle: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300" fill="none"><rect width="400" height="300" fill="%231e3a8a"/><rect x="160" y="50" width="80" height="24" rx="6" fill="%2394a3b8"/><rect x="180" y="30" width="40" height="20" rx="4" fill="%23475569"/><rect x="150" y="74" width="100" height="180" rx="20" fill="%230284c7" stroke="%2338bdf8" stroke-width="3"/><rect x="165" y="120" width="70" height="70" rx="12" fill="%230369a1"/><circle cx="200" cy="155" r="15" fill="%23facc15"/><text x="175" y="225" fill="%23bae6fd" font-family="sans-serif" font-size="12" font-weight="bold">CAMPUS</text></svg>`,
  airpods: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300" fill="none"><rect width="400" height="300" fill="%230f172a"/><rect x="130" y="80" width="140" height="120" rx="28" fill="%231e293b" stroke="%23475569" stroke-width="4"/><line x1="130" y1="120" x2="270" y2="120" stroke="%23334155" stroke-width="2"/><circle cx="200" cy="140" r="4" fill="%2322c55e"/><circle cx="170" cy="95" r="8" fill="%23f8fafc"/><rect x="166" y="95" width="8" height="20" rx="4" fill="%23f8fafc"/><circle cx="230" cy="95" r="8" fill="%23f8fafc"/><rect x="226" y="95" width="8" height="20" rx="4" fill="%23f8fafc"/></svg>`,
  backpack: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300" fill="none"><rect width="400" height="300" fill="%230f2847"/><path d="M130 110C130 70 170 50 200 50C230 50 270 70 270 110V240C270 248 262 254 254 254H146C138 254 130 248 130 240V110Z" fill="%231e293b" stroke="%230284c7" stroke-width="4"/><rect x="150" y="150" width="100" height="70" rx="12" fill="%230f172a" stroke="%2338bdf8" stroke-width="2"/><rect x="180" y="130" width="40" height="8" rx="4" fill="%2338bdf8"/><path d="M170 50V35C170 28 178 22 185 22H215C222 22 230 28 230 35V50" stroke="%230284c7" stroke-width="4"/></svg>`,
  keys: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300" fill="none"><rect width="400" height="300" fill="%23172554"/><circle cx="160" cy="120" r="35" stroke="%23e2e8f0" stroke-width="6" fill="none"/><rect x="160" y="114" width="100" height="12" rx="4" fill="%23e2e8f0"/><rect x="230" y="126" width="10" height="20" rx="2" fill="%23e2e8f0"/><rect x="250" y="126" width="10" height="15" rx="2" fill="%23e2e8f0"/><circle cx="130" cy="190" r="28" fill="%230284c7"/><text x="118" y="196" fill="%23ffffff" font-family="sans-serif" font-size="16" font-weight="bold">dorm</text></svg>`,
  textbook: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300" fill="none"><rect width="400" height="300" fill="%230c1e3d"/><path d="M120 70H250C260 70 270 78 270 90V230C270 236 264 240 258 240H120V70Z" fill="%230369a1"/><rect x="105" y="70" width="20" height="170" rx="3" fill="%230f172a"/><rect x="140" y="100" width="100" height="12" rx="3" fill="%23f8fafc"/><rect x="140" y="125" width="80" height="8" rx="2" fill="%2394a3b8"/><text x="140" y="180" fill="%2338bdf8" font-family="sans-serif" font-size="14" font-weight="bold">PHYSICS</text></svg>`,
  jacket: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300" fill="none"><rect width="400" height="300" fill="%231e293b"/><path d="M140 70L90 120L120 150L140 120V240H260V120L280 150L310 120L260 70H140Z" fill="%2378350f" stroke="%23d97706" stroke-width="3"/><line x1="200" y1="70" x2="200" y2="240" stroke="%23fbbf24" stroke-width="3"/></svg>`
};
var SAMPLE_REPORTS = [
  // Pair 1: HIGH MATCH (~92%) - MacBook in Library
  {
    id: "sample-lost-01",
    userId: "user-sample-alex",
    userName: "Alex Chen",
    userEmail: "alex.chen@campus.edu",
    type: "lost",
    title: "Apple MacBook Air 13-inch M2 (Midnight Dark Blue)",
    category: "Electronics",
    color: "Dark Blue",
    description: "Left my laptop on a wooden desk near the big windows on the 2nd floor quiet study area. It has two stickers on the cover: one Octocat GitHub logo and an Oregon State Parks sticker.",
    location: "Main Library - 2nd Floor Quiet Study Area",
    date: "2026-10-06",
    imageUrl: SVG_ICONS.laptop,
    contactPreference: "in_app",
    status: "potential_match",
    isSample: true,
    createdAt: "2026-10-06T15:30:00Z",
    updatedAt: "2026-10-06T15:30:00Z"
  },
  {
    id: "sample-found-01",
    userId: "user-sample-librarian",
    userName: "Sarah Jenkins (Librarian Staff)",
    userEmail: "s.jenkins@campus.edu",
    type: "found",
    title: "Dark Blue MacBook Air Laptop",
    category: "Electronics",
    color: "Navy Blue",
    description: "Turned into the front desk: midnight blue Apple MacBook with coder stickers on the lid, found on 2nd floor desk by study commons windows at closing.",
    location: "Main Library - 2nd Floor Study Commons Desk",
    date: "2026-10-06",
    imageUrl: SVG_ICONS.laptop,
    contactPreference: "email",
    status: "potential_match",
    isSample: true,
    createdAt: "2026-10-06T20:15:00Z",
    updatedAt: "2026-10-06T20:15:00Z"
  },
  // Pair 2: HIGH MATCH (~88%) - Campus Student ID Card
  {
    id: "sample-lost-02",
    userId: "user-sample-jordan",
    userName: "Jordan Taylor",
    userEmail: "jtaylor88@campus.edu",
    type: "lost",
    title: "Student ID Card & Dorm Keycard (Jordan Taylor)",
    category: "ID Cards",
    color: "White & Blue",
    description: "Lost my university student ID card with magnetic strip. Has my name Jordan Taylor and student number ending in 4109. In an official blue campus lanyard.",
    location: "Student Union - Dining Commons Food Court",
    date: "2026-10-07",
    imageUrl: SVG_ICONS.idCard,
    contactPreference: "email",
    status: "potential_match",
    isSample: true,
    createdAt: "2026-10-07T13:45:00Z",
    updatedAt: "2026-10-07T13:45:00Z"
  },
  {
    id: "sample-found-02",
    userId: "user-sample-dining",
    userName: "Campus Dining Service",
    userEmail: "dining-services@campus.edu",
    type: "found",
    title: "Campus Student ID Card (Taylor) in blue lanyard",
    category: "ID Cards",
    color: "Blue",
    description: "Found university identification card on booth table near pizza counter. Cardholder last name Taylor, attached to blue campus lanyard.",
    location: "Student Union - Cafeteria Booth Area",
    date: "2026-10-07",
    imageUrl: SVG_ICONS.idCard,
    contactPreference: "in_app",
    status: "potential_match",
    isSample: true,
    createdAt: "2026-10-07T16:00:00Z",
    updatedAt: "2026-10-07T16:00:00Z"
  },
  // Pair 3: HIGH MATCH (~85%) - Hydro Flask Water Bottle
  {
    id: "sample-lost-03",
    userId: "user-sample-maya",
    userName: "Maya Patel",
    userEmail: "mpatel@campus.edu",
    type: "lost",
    title: "Hydro Flask 32oz Water Bottle (Cobalt Blue)",
    category: "Water Bottles",
    color: "Cobalt Blue",
    description: "Left my wide-mouth Hydro Flask bottle on the bleachers or locker area during evening pickup basketball. Has a slight dent at the bottom and a National Parks sticker.",
    location: "Campus Recreation Center - Basketball Courts",
    date: "2026-10-05",
    imageUrl: SVG_ICONS.waterBottle,
    contactPreference: "in_app",
    status: "potential_match",
    isSample: true,
    createdAt: "2026-10-05T19:20:00Z",
    updatedAt: "2026-10-05T19:20:00Z"
  },
  {
    id: "sample-found-03",
    userId: "user-sample-rec",
    userName: "Rec Center Front Desk",
    userEmail: "reccenter@campus.edu",
    type: "found",
    title: "Navy Blue Insulated Metal Water Bottle",
    category: "Water Bottles",
    color: "Dark Blue",
    description: "Turned in from gym court 2 bleachers. 32oz vacuum insulated bottle, dark blue with outdoor sticker and minor dent on base.",
    location: "Campus Recreation Center - Locker & Bleachers Area",
    date: "2026-10-05",
    imageUrl: SVG_ICONS.waterBottle,
    contactPreference: "in_app",
    status: "potential_match",
    isSample: true,
    createdAt: "2026-10-05T21:00:00Z",
    updatedAt: "2026-10-05T21:00:00Z"
  },
  // Pair 4: MEDIUM-HIGH MATCH (~76%) - AirPods Pro in Engineering
  {
    id: "sample-lost-04",
    userId: "user-sample-kevin",
    userName: "Kevin Wu",
    userEmail: "kwu@campus.edu",
    type: "lost",
    title: "AirPods Pro (2nd Gen) in Matte Black Spigen Case",
    category: "Electronics",
    color: "Black",
    description: "Slipped out of jacket pocket between Engineering Hall 104 and the Makerspace. Wireless charging case with silicone black bumper cover.",
    location: "Engineering Hall - 1st Floor Hallway near Rm 104",
    date: "2026-10-06",
    imageUrl: SVG_ICONS.airpods,
    contactPreference: "phone",
    contactPhone: "555-019-4822",
    status: "active",
    isSample: true,
    createdAt: "2026-10-06T11:00:00Z",
    updatedAt: "2026-10-06T11:00:00Z"
  },
  {
    id: "sample-found-04",
    userId: "user-sample-maker",
    userName: "Marcus Vance (TA)",
    userEmail: "mvance@campus.edu",
    type: "found",
    title: "Black Earbuds Charging Case",
    category: "Electronics",
    color: "Black",
    description: "Found on bench right outside the Engineering robotics lab / makerspace annex entrance. Black rubberized shell with white earbuds inside.",
    location: "Makerspace - Engineering Building Hallway",
    date: "2026-10-07",
    imageUrl: SVG_ICONS.airpods,
    contactPreference: "email",
    status: "active",
    isSample: true,
    createdAt: "2026-10-07T09:30:00Z",
    updatedAt: "2026-10-07T09:30:00Z"
  },
  // Item 5: LOW MATCH EXAMPLE (Physics Textbook vs Brown Leather Jacket)
  {
    id: "sample-lost-05",
    userId: "user-sample-elena",
    userName: "Elena Rostova",
    userEmail: "erostova@campus.edu",
    type: "lost",
    title: "The Feynman Lectures on Physics Volume 1 (Paperback)",
    category: "Books",
    color: "Red & White",
    description: "Left in Science Center physics lecture hall 304 after 10 AM seminar. Has handwritten marginalia in pencil on chapter 4.",
    location: "Science Center - Physics Lecture Hall 304",
    date: "2026-10-04",
    imageUrl: SVG_ICONS.textbook,
    contactPreference: "in_app",
    status: "active",
    isSample: true,
    createdAt: "2026-10-04T12:00:00Z",
    updatedAt: "2026-10-04T12:00:00Z"
  },
  {
    id: "sample-found-05",
    userId: "user-sample-arts",
    userName: "Theater Operations",
    userEmail: "theater-ops@campus.edu",
    type: "found",
    title: "Brown Leather Vintage Jacket with Brass Zippers",
    category: "Clothing",
    color: "Brown",
    description: "Found draped over seat row F in the main auditorium after the evening student play rehearsal.",
    location: "Performing Arts Center - Main Theater Hall",
    date: "2026-10-02",
    imageUrl: SVG_ICONS.jacket,
    contactPreference: "email",
    status: "active",
    isSample: true,
    createdAt: "2026-10-02T22:30:00Z",
    updatedAt: "2026-10-02T22:30:00Z"
  }
];

// src/utils/matchingEngine.ts
var STOPWORDS = /* @__PURE__ */ new Set([
  "a",
  "an",
  "the",
  "in",
  "on",
  "at",
  "to",
  "for",
  "of",
  "with",
  "by",
  "from",
  "and",
  "or",
  "is",
  "was",
  "my",
  "it",
  "has",
  "have",
  "had",
  "been",
  "near",
  "around",
  "beside",
  "lost",
  "found",
  "item",
  "something",
  "please",
  "help"
]);
var COLOR_FAMILIES = {
  blue: ["blue", "navy", "dark blue", "light blue", "cyan", "azure", "cobalt", "royal blue", "denim", "indigo"],
  black: ["black", "dark", "charcoal", "jet black", "matte black", "ebony"],
  white: ["white", "ivory", "cream", "off-white", "silver", "pearl"],
  gray: ["gray", "grey", "silver", "space gray", "slate", "graphite", "aluminum", "ash"],
  red: ["red", "crimson", "scarlet", "maroon", "burgundy", "ruby", "cherry"],
  green: ["green", "olive", "lime", "emerald", "mint", "forest green", "sage"],
  yellow: ["yellow", "gold", "golden", "amber", "mustard", "lemon"],
  purple: ["purple", "violet", "lavender", "plum", "magenta"],
  brown: ["brown", "tan", "beige", "khaki", "caramel", "chocolate"],
  orange: ["orange", "peach", "coral", "rust", "terracotta"],
  pink: ["pink", "rose", "blush", "salmon"]
};
var CAMPUS_ZONES = {
  "library_hub": [
    "library",
    "main library",
    "library 1st floor",
    "library 2nd floor",
    "library stacks",
    "study commons",
    "quiet study",
    "research wing",
    "library cafe"
  ],
  "student_center_hub": [
    "student union",
    "student center",
    "campus center",
    "dining commons",
    "cafeteria",
    "food court",
    "bookstore",
    "campus post office",
    "lounge"
  ],
  "science_engineering_hub": [
    "engineering hall",
    "engineering building",
    "makerspace",
    "science center",
    "physics lab",
    "chemistry hall",
    "computer science lab",
    "hall 102",
    "hall 104"
  ],
  "athletics_rec_hub": [
    "recreation center",
    "rec gym",
    "basketball court",
    "locker room",
    "fitness center",
    "stadium",
    "track field",
    "swimming pool",
    "field house"
  ],
  "arts_humanities_hub": [
    "performing arts center",
    "theater",
    "music hall",
    "humanities building",
    "art studio",
    "lecture hall a",
    "auditorium"
  ],
  "outdoor_quad_hub": [
    "central quad",
    "north quad",
    "south lawn",
    "fountain plaza",
    "quad benches",
    "bell tower plaza",
    "courtyard",
    "amphitheater"
  ],
  "parking_transit_hub": [
    "north parking lot",
    "south garage",
    "bus stop",
    "transit loop",
    "commuter lot",
    "bike racks",
    "west parking deck"
  ]
};
var SYNONYM_GROUPS = [
  ["macbook", "laptop", "notebook", "computer", "pc", "chromebook"],
  ["airpods", "earbuds", "headphones", "earphones", "buds", "headset"],
  ["phone", "iphone", "smartphone", "android", "galaxy", "mobile"],
  ["id", "badge", "card", "keycard", "student id", "dorm pass"],
  ["bottle", "flask", "hydroflask", "hydro flask", "tumbler", "water bottle", "mug"],
  ["bag", "backpack", "tote", "knapsack", "duffel", "bookbag", "satchel"],
  ["keys", "keychain", "fob", "lanyard", "car key"],
  ["jacket", "hoodie", "sweater", "coat", "fleece", "windbreaker"],
  ["glasses", "sunglasses", "spectacles", "frames", "shades"],
  ["calculator", "ti-84", "scientific calculator", "graphing calculator"]
];
function tokenize(text) {
  if (!text) return [];
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((word) => word.length > 1 && !STOPWORDS.has(word));
}
function areSynonyms(wordA, wordB) {
  if (wordA === wordB) return true;
  for (const group of SYNONYM_GROUPS) {
    if (group.includes(wordA) && group.includes(wordB)) {
      return true;
    }
  }
  return false;
}
function calculateTextSimilarity(text1, text2) {
  const tokens1 = tokenize(text1);
  const tokens2 = tokenize(text2);
  if (tokens1.length === 0 || tokens2.length === 0) return 0;
  let matchCount = 0;
  const matchedFrom2 = /* @__PURE__ */ new Set();
  for (const t1 of tokens1) {
    let bestMatchForToken = 0;
    let bestIdx = -1;
    for (let j = 0; j < tokens2.length; j++) {
      if (matchedFrom2.has(j)) continue;
      const t2 = tokens2[j];
      if (t1 === t2) {
        bestMatchForToken = 1;
        bestIdx = j;
        break;
      } else if (areSynonyms(t1, t2)) {
        if (bestMatchForToken < 0.9) {
          bestMatchForToken = 0.9;
          bestIdx = j;
        }
      } else if (t1.includes(t2) || t2.includes(t1)) {
        const lenRatio = Math.min(t1.length, t2.length) / Math.max(t1.length, t2.length);
        if (lenRatio > 0.6 && bestMatchForToken < 0.75) {
          bestMatchForToken = 0.75;
          bestIdx = j;
        }
      }
    }
    if (bestMatchForToken > 0 && bestIdx !== -1) {
      matchCount += bestMatchForToken;
      matchedFrom2.add(bestIdx);
    }
  }
  const unionSize = tokens1.length + tokens2.length - matchCount;
  return unionSize > 0 ? Math.min(1, matchCount / unionSize) : 0;
}
function calculateColorSimilarity(color1, color2) {
  const c1 = color1.trim().toLowerCase();
  const c2 = color2.trim().toLowerCase();
  if (!c1 || !c2) {
    return { score: 50, details: "Missing color attribute (neutral partial score)" };
  }
  if (c1 === c2) {
    return { score: 100, details: `Exact color match ("${color1}")` };
  }
  for (const [familyName, shades] of Object.entries(COLOR_FAMILIES)) {
    const c1Match = shades.some((shade) => c1.includes(shade) || shade.includes(c1));
    const c2Match = shades.some((shade) => c2.includes(shade) || shade.includes(c2));
    if (c1Match && c2Match) {
      return {
        score: 88,
        details: `Same color family (${familyName}: "${color1}" & "${color2}")`
      };
    }
  }
  if (c1.includes("black") && c2.includes("dark") || c1.includes("dark") && c2.includes("black") || c1.includes("gray") && c2.includes("silver") || c1.includes("silver") && c2.includes("gray")) {
    return { score: 75, details: `Close neutral tones ("${color1}" & "${color2}")` };
  }
  return { score: 15, details: `Different colors ("${color1}" vs "${color2}")` };
}
function calculateCategorySimilarity(cat1, cat2) {
  if (cat1 === cat2) {
    return { score: 100, details: `Identical category (${cat1})` };
  }
  const compatiblePairs = [
    ["Electronics", "Accessories"],
    ["Bags", "Accessories"],
    ["Clothing", "Accessories"],
    ["Keys", "Accessories"],
    ["Books", "Other"]
  ];
  for (const [a, b] of compatiblePairs) {
    if (cat1 === a && cat2 === b || cat1 === b && cat2 === a) {
      return { score: 60, details: `Related categories (${cat1} and ${cat2})` };
    }
  }
  return { score: 0, details: `Non-matching categories (${cat1} vs ${cat2})` };
}
function calculateLocationSimilarity(loc1, loc2) {
  const l1 = loc1.toLowerCase();
  const l2 = loc2.toLowerCase();
  if (l1 === l2) {
    return { score: 100, details: `Exact location match ("${loc1}")` };
  }
  for (const [zoneName, places] of Object.entries(CAMPUS_ZONES)) {
    const in1 = places.some((p) => l1.includes(p));
    const in2 = places.some((p) => l2.includes(p));
    if (in1 && in2) {
      const zoneCleanName = zoneName.replace(/_/g, " ");
      return {
        score: 85,
        details: `Same campus zone (${zoneCleanName})`
      };
    }
  }
  const tokens1 = tokenize(loc1);
  const tokens2 = tokenize(loc2);
  const shared = tokens1.filter((t) => tokens2.includes(t));
  if (shared.length > 0) {
    const score = Math.min(80, 40 + shared.length * 20);
    return {
      score,
      details: `Nearby / common campus area keywords ("${shared.join(", ")}")`
    };
  }
  return { score: 15, details: `Different campus areas ("${loc1}" vs "${loc2}")` };
}
function calculateDateProximity(date1, date2) {
  try {
    const d1 = new Date(date1).getTime();
    const d2 = new Date(date2).getTime();
    if (isNaN(d1) || isNaN(d2)) {
      return { score: 50, details: "Unknown or irregular date format" };
    }
    const diffDays = Math.abs(d1 - d2) / (1e3 * 60 * 60 * 24);
    if (diffDays < 0.5) {
      return { score: 100, details: "Reported on the exact same date" };
    } else if (diffDays <= 1) {
      return { score: 90, details: "Dates within 24 hours of each other" };
    } else if (diffDays <= 3) {
      return { score: 75, details: `Dates within ${Math.ceil(diffDays)} days of each other` };
    } else if (diffDays <= 7) {
      return { score: 55, details: `Dates within ${Math.ceil(diffDays)} days (same week)` };
    } else if (diffDays <= 14) {
      return { score: 35, details: `Dates approximately 2 weeks apart (${Math.ceil(diffDays)} days)` };
    } else {
      return { score: 10, details: `Dates separated by ${Math.ceil(diffDays)} days` };
    }
  } catch {
    return { score: 40, details: "Date proximity could not be parsed" };
  }
}
function calculateNameAndDescriptionSimilarity(item1, item2) {
  const titleSim = calculateTextSimilarity(item1.title, item2.title);
  const fullText1 = `${item1.title} ${item1.description}`;
  const fullText2 = `${item2.title} ${item2.description}`;
  const fullSim = calculateTextSimilarity(fullText1, fullText2);
  const combined = Math.round((titleSim * 0.6 + fullSim * 0.4) * 100);
  const finalScore = Math.max(0, Math.min(100, combined));
  let detailMsg = "Low textual similarity";
  if (finalScore >= 80) {
    detailMsg = "Strong keyword & descriptive alignment";
  } else if (finalScore >= 50) {
    detailMsg = "Moderate semantic and title correspondence";
  } else if (finalScore >= 25) {
    detailMsg = "Partial word overlap";
  }
  return { score: finalScore, details: detailMsg };
}
function computeItemMatch(lost, found) {
  if (!lost || !found) return null;
  if (lost.id === found.id) return null;
  if (lost.type === found.type) return null;
  const lostItem = lost.type === "lost" ? lost : found;
  const foundItem = found.type === "found" ? found : lost;
  if (lostItem.status === "closed" || foundItem.status === "closed") {
    return null;
  }
  const nameDesc = calculateNameAndDescriptionSimilarity(lostItem, foundItem);
  const nameDescScore = nameDesc.score;
  const nameDescContribution = nameDescScore * 0.3;
  const color = calculateColorSimilarity(lostItem.color, foundItem.color);
  const colorScore = color.score;
  const colorContribution = colorScore * 0.2;
  const category = calculateCategorySimilarity(lostItem.category, foundItem.category);
  const categoryScore = category.score;
  const categoryContribution = categoryScore * 0.2;
  const location = calculateLocationSimilarity(lostItem.location, foundItem.location);
  const locationScore = location.score;
  const locationContribution = locationScore * 0.2;
  const date = calculateDateProximity(lostItem.date, foundItem.date);
  const dateScore = date.score;
  const dateContribution = dateScore * 0.1;
  const rawAttributeScore = nameDescContribution + colorContribution + categoryContribution + locationContribution + dateContribution;
  const attributeScore = Math.round(Math.min(100, Math.max(0, rawAttributeScore)));
  const breakdown = {
    nameAndDescription: {
      score: nameDescScore,
      weight: 30,
      contribution: Math.round(nameDescContribution * 10) / 10,
      details: nameDesc.details
    },
    color: {
      score: colorScore,
      weight: 20,
      contribution: Math.round(colorContribution * 10) / 10,
      details: color.details
    },
    category: {
      score: categoryScore,
      weight: 20,
      contribution: Math.round(categoryContribution * 10) / 10,
      details: category.details
    },
    location: {
      score: locationScore,
      weight: 20,
      contribution: Math.round(locationContribution * 10) / 10,
      details: location.details
    },
    date: {
      score: dateScore,
      weight: 10,
      contribution: Math.round(dateContribution * 10) / 10,
      details: date.details
    }
  };
  const matchedAttributesSummary = [];
  if (categoryScore >= 60) matchedAttributesSummary.push("Matching Category");
  if (colorScore >= 70) matchedAttributesSummary.push("Compatible Color");
  if (locationScore >= 70) matchedAttributesSummary.push("Nearby Location");
  if (nameDescScore >= 60) matchedAttributesSummary.push("Similar Description");
  if (dateScore >= 70) matchedAttributesSummary.push("Close Dates");
  let explanation = "";
  if (attributeScore >= 80) {
    explanation = `High potential match: ${category.details.toLowerCase()}, ${color.details.toLowerCase()}, ${location.details.toLowerCase()}, and ${date.details.toLowerCase()}.`;
  } else if (attributeScore >= 60) {
    explanation = `Moderate potential match: ${category.details.toLowerCase()} with ${location.details.toLowerCase()} and ${nameDesc.details.toLowerCase()}.`;
  } else if (attributeScore >= 40) {
    explanation = `Possible match: Some attribute overlap in ${matchedAttributesSummary.join(", ") || "basic attributes"}, but noticeable differences remain.`;
  } else {
    explanation = `Low similarity: Significant disparities in category, location, or visual description.`;
  }
  const resultId = `${lostItem.id}__${foundItem.id}`;
  return {
    id: resultId,
    lostItem,
    foundItem,
    totalScore: attributeScore,
    attributeScore,
    breakdown,
    matchedAttributesSummary,
    explanation,
    isHighConfidence: attributeScore >= 75
  };
}
function computeAllMatches(items) {
  const lostItems = items.filter((i) => i.type === "lost" && i.status !== "closed");
  const foundItems = items.filter((i) => i.type === "found" && i.status !== "closed");
  const matches = [];
  for (const lost of lostItems) {
    for (const found of foundItems) {
      const match = computeItemMatch(lost, found);
      if (match) {
        matches.push(match);
      }
    }
  }
  return matches.sort((a, b) => b.totalScore - a.totalScore);
}

// src/utils/emailTemplates.ts
function generateMatchEmailHtml(params) {
  const { recipientName, myReport, matchedReport, matchScore, explanation } = params;
  const isMyReportLost = myReport.type === "lost";
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Potential Match Alert</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
    <!-- University Brand Header -->
    <tr>
      <td style="background-color: #0f172a; padding: 24px 32px; text-align: left;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td>
              <span style="display: inline-block; background-color: #0284c7; color: #ffffff; font-weight: 800; font-size: 14px; padding: 4px 10px; border-radius: 8px; margin-bottom: 6px;">CampusFind AI</span>
              <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.5px;">Campus Lost &amp; Found Notification</h1>
            </td>
            <td align="right">
              <span style="background-color: #22c55e; color: #ffffff; font-weight: bold; font-size: 13px; padding: 6px 12px; border-radius: 20px; display: inline-block;">
                ${matchScore}% Match
              </span>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Body Content -->
    <tr>
      <td style="padding: 32px;">
        <p style="font-size: 16px; line-height: 24px; margin-top: 0; color: #334155;">
          Hello <strong>${recipientName}</strong>,
        </p>
        <p style="font-size: 15px; line-height: 24px; color: #475569;">
          Good news! Our campus matching engine has detected a <strong>high-confidence potential match (${matchScore}%)</strong> for your <strong>${isMyReportLost ? "lost" : "found"}</strong> report:
        </p>

        <!-- Your Report Reference -->
        <div style="background-color: #f1f5f9; padding: 14px 18px; border-radius: 12px; margin-bottom: 20px; border-left: 4px solid #64748b;">
          <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 700; color: #64748b;">Your Filed Report</span>
          <div style="font-size: 15px; font-weight: 700; color: #0f172a; margin-top: 2px;">${myReport.title}</div>
          <div style="font-size: 13px; color: #64748b;">${myReport.category} &bull; ${myReport.color} &bull; ${myReport.location} (${myReport.date})</div>
        </div>

        <!-- Matched Candidate Box -->
        <div style="background-color: #e0f2fe; padding: 20px; border-radius: 14px; border: 1px solid #bae6fd; margin-bottom: 24px;">
          <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 700; color: #0369a1;">
            Newly Discovered Candidate (${matchedReport.type.toUpperCase()})
          </span>
          <div style="font-size: 18px; font-weight: 800; color: #0c4a6e; margin-top: 4px;">
            ${matchedReport.title}
          </div>
          <div style="font-size: 13px; color: #0369a1; margin-top: 4px;">
            <strong>Location:</strong> ${matchedReport.location} &bull; <strong>Date:</strong> ${matchedReport.date}
          </div>
          <p style="font-size: 13px; line-height: 20px; color: #075985; margin: 12px 0 0 0; background-color: #ffffff; padding: 12px; border-radius: 8px; border: 1px solid #e0f2fe;">
            &ldquo;${matchedReport.description}&rdquo;
          </p>
        </div>

        <!-- AI & Attribute Explanation -->
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; margin-bottom: 28px;">
          <strong style="font-size: 13px; color: #0f172a;">Match Rationale:</strong>
          <p style="font-size: 13px; color: #64748b; margin: 4px 0 0 0; line-height: 18px;">
            ${explanation}
          </p>
        </div>

        <!-- CTA Link -->
        <table width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center">
              <a href="#/matches" style="background-color: #0284c7; color: #ffffff; font-weight: 700; font-size: 15px; padding: 14px 28px; border-radius: 12px; text-decoration: none; display: inline-block; box-shadow: 0 4px 6px -1px rgba(2, 132, 199, 0.3);">
                Review Potential Match in Portal &rarr;
              </a>
            </td>
          </tr>
        </table>

        <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 24px; margin-bottom: 0;">
          All comparisons are classified as potential matches until ownership is verified by the parties.
        </p>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="background-color: #f8fafc; padding: 20px 32px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center;">
        CampusFind AI Notification System &bull; University Campus Safety &bull; Protected Safe Relay
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}
function generateClaimEmailHtml(params) {
  const { ownerName, itemTitle, claimantName, claimantEmail, verificationDetails } = params;
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Ownership Claim Request</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
    <!-- Header -->
    <tr>
      <td style="background-color: #0f172a; padding: 24px 32px; text-align: left;">
        <span style="display: inline-block; background-color: #0284c7; color: #ffffff; font-weight: 800; font-size: 14px; padding: 4px 10px; border-radius: 8px; margin-bottom: 6px;">CampusFind AI</span>
        <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 700;">Action Required: New Ownership Claim</h1>
      </td>
    </tr>

    <!-- Body -->
    <tr>
      <td style="padding: 32px;">
        <p style="font-size: 16px; line-height: 24px; margin-top: 0; color: #334155;">
          Hello <strong>${ownerName}</strong>,
        </p>
        <p style="font-size: 15px; line-height: 24px; color: #475569;">
          Another student (<strong>${claimantName}</strong>) has submitted an ownership claim request for the item you reported: <strong>${itemTitle}</strong>.
        </p>

        <!-- Submitted Proof -->
        <div style="background-color: #fef3c7; border: 1px solid #fde68a; border-radius: 12px; padding: 18px; margin: 20px 0;">
          <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 700; color: #92400e;">
            Claimant's Submitted Ownership Proof:
          </span>
          <p style="font-size: 14px; color: #78350f; margin: 8px 0 0 0; font-family: monospace; line-height: 22px;">
            &ldquo;${verificationDetails}&rdquo;
          </p>
        </div>

        <p style="font-size: 14px; color: #64748b; line-height: 20px;">
          Please log into your portal to verify whether the proof matches your item's private characteristics. If satisfied, you can accept the claim to release contact coordinates for safe campus handoff.
        </p>

        <!-- CTA -->
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top: 24px;">
          <tr>
            <td align="center">
              <a href="#/my-reports" style="background-color: #0f172a; color: #ffffff; font-weight: 700; font-size: 15px; padding: 14px 28px; border-radius: 12px; text-decoration: none; display: inline-block;">
                Review &amp; Respond to Claim &rarr;
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="background-color: #f8fafc; padding: 20px 32px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center;">
        CampusFind AI Notification System &bull; University Privacy Protocol Enforced
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}
function generateClaimStatusEmailHtml(params) {
  const { claimantName, itemTitle, status, ownerNote } = params;
  const isAccepted = status === "accepted" || status === "resolved";
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Claim Status Update</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0;">
    <tr>
      <td style="background-color: ${isAccepted ? "#065f46" : "#991b1b"}; padding: 24px 32px; text-align: left;">
        <span style="display: inline-block; background-color: rgba(255,255,255,0.2); color: #ffffff; font-weight: 800; font-size: 14px; padding: 4px 10px; border-radius: 8px; margin-bottom: 6px;">CampusFind AI</span>
        <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 700;">Claim Status: ${status.toUpperCase()}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 32px;">
        <p style="font-size: 16px; line-height: 24px; margin-top: 0; color: #334155;">
          Hello <strong>${claimantName}</strong>,
        </p>
        <p style="font-size: 15px; line-height: 24px; color: #475569;">
          Your ownership claim for <strong>${itemTitle}</strong> has been marked as <strong>${status.toUpperCase()}</strong> by the item reporter.
        </p>

        ${ownerNote ? `
        <div style="background-color: #f1f5f9; border-radius: 10px; padding: 14px; margin: 16px 0;">
          <strong style="font-size: 12px; color: #475569; text-transform: uppercase;">Message from Reporter:</strong>
          <p style="font-size: 14px; color: #0f172a; margin: 4px 0 0 0;">&ldquo;${ownerNote}&rdquo;</p>
        </div>` : ""}

        <p style="font-size: 13px; color: #64748b; margin-top: 20px;">
          ${isAccepted ? "Please proceed with campus handoff at a public building (e.g. Student Center or Library Desk)." : "If you believe this was an error, please file a detailed lost report or contact Campus Security."}
        </p>
      </td>
    </tr>
    <tr>
      <td style="background-color: #f8fafc; padding: 20px 32px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center;">
        CampusFind AI Notification System
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

// server.ts
dotenv.config();
var app = express();
var PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3e3;
var IS_PROD = process.env.NODE_ENV === "production" || fs.existsSync(path.resolve(process.cwd(), "dist"));
app.use(express.json({ limit: "25mb" }));
var geminiApiKey = process.env.GEMINI_API_KEY;
var aiClient = null;
if (geminiApiKey) {
  aiClient = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
var DATA_DIR = path.resolve(process.cwd(), "data");
var DB_FILE = path.join(DATA_DIR, "campusfind_db.json");
function ensureDataDirectory() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}
function hashPassword(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 1e3, 64, "sha512").toString("hex");
}
function loadDatabase() {
  ensureDataDirectory();
  if (!fs.existsSync(DB_FILE)) {
    const defaultSalt = crypto.randomBytes(16).toString("hex");
    const defaultPasswordHash = hashPassword("campus123", defaultSalt);
    const initialUsers = [
      {
        id: "user-demo-student",
        name: "Jordan Taylor",
        email: "jtaylor88@campus.edu",
        studentId: "STU-94021",
        phone: "555-019-3281",
        department: "Computer Science",
        role: "student",
        createdAt: "2026-09-01T08:00:00Z",
        passwordHash: defaultPasswordHash,
        salt: defaultSalt
      },
      {
        id: "user-sample-alex",
        name: "Alex Chen",
        email: "alex.chen@campus.edu",
        studentId: "STU-88210",
        phone: "555-014-9920",
        department: "Data Science",
        role: "student",
        createdAt: "2026-09-02T10:00:00Z",
        passwordHash: defaultPasswordHash,
        salt: defaultSalt
      },
      {
        id: "user-sample-librarian",
        name: "Sarah Jenkins (Library Staff)",
        email: "s.jenkins@campus.edu",
        studentId: "FAC-1004",
        department: "Campus Library Services",
        role: "staff",
        createdAt: "2026-08-15T09:00:00Z",
        passwordHash: defaultPasswordHash,
        salt: defaultSalt
      }
    ];
    const initialDb = {
      users: initialUsers,
      items: SAMPLE_REPORTS,
      claims: [
        {
          id: "claim-demo-1",
          itemId: "sample-found-02",
          itemTitle: "Campus Student ID Card (Taylor) in blue lanyard",
          itemType: "found",
          itemOwnerId: "user-sample-dining",
          claimantId: "user-demo-student",
          claimantName: "Jordan Taylor",
          claimantEmail: "jtaylor88@campus.edu",
          claimantPhone: "555-019-3281",
          verificationDetails: "My student card has my photo, full name Jordan Taylor, and student number ending in 4109. There is also a dorm laundry chip in the clear sleeve.",
          status: "pending",
          createdAt: "2026-10-07T17:15:00Z",
          updatedAt: "2026-10-07T17:15:00Z"
        }
      ],
      notifications: [
        {
          id: "email-init-1",
          recipientEmail: "alex.chen@campus.edu",
          recipientName: "Alex Chen",
          userId: "user-sample-alex",
          type: "potential_match",
          subject: '\u26A1 [CampusFind AI] High Potential Match (92%) Detected for "Apple MacBook Air 13-inch M2"',
          previewText: "A new found report in Main Library 2nd Floor matches your laptop by 92%. Review details now.",
          htmlContent: generateMatchEmailHtml({
            recipientName: "Alex Chen",
            myReport: SAMPLE_REPORTS[0],
            matchedReport: SAMPLE_REPORTS[1],
            matchScore: 92,
            explanation: "Same category (Electronics), compatible dark/navy blue color, exact campus library 2nd floor zone, and identical date."
          }),
          relatedItemId: "sample-lost-01",
          relatedItemTitle: "Apple MacBook Air 13-inch M2 (Midnight Dark Blue)",
          matchScore: 92,
          status: "delivered",
          read: false,
          createdAt: "2026-10-06T20:20:00Z"
        },
        {
          id: "email-init-2",
          recipientEmail: "jtaylor88@campus.edu",
          recipientName: "Jordan Taylor",
          userId: "user-demo-student",
          type: "potential_match",
          subject: '\u26A1 [CampusFind AI] Potential Match (88%) Detected for "Student ID Card & Dorm Keycard"',
          previewText: "Dining services reported finding a campus ID card matching your lost report in Student Union.",
          htmlContent: generateMatchEmailHtml({
            recipientName: "Jordan Taylor",
            myReport: SAMPLE_REPORTS[2],
            matchedReport: SAMPLE_REPORTS[3],
            matchScore: 88,
            explanation: "Matching category (ID Cards), blue lanyard attribute overlap, Student Union location, and same date."
          }),
          relatedItemId: "sample-lost-02",
          relatedItemTitle: "Student ID Card & Dorm Keycard (Jordan Taylor)",
          matchScore: 88,
          status: "delivered",
          read: false,
          createdAt: "2026-10-07T16:05:00Z"
        }
      ]
    };
    saveDatabase(initialDb);
    return initialDb;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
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
    console.error("Failed to parse database file, rebuilding:", err);
    const fallback = {
      users: [],
      items: SAMPLE_REPORTS,
      claims: [],
      notifications: []
    };
    saveDatabase(fallback);
    return fallback;
  }
}
function saveDatabase(db) {
  ensureDataDirectory();
  const tempPath = `${DB_FILE}.tmp.${Date.now()}`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), "utf-8");
  fs.renameSync(tempPath, DB_FILE);
}
function dispatchEmailNotification(params) {
  const db = loadDatabase();
  if (!db.notifications) {
    db.notifications = [];
  }
  const notification = {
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
    status: "delivered",
    read: false,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.notifications.unshift(notification);
  saveDatabase(db);
  console.log(`[CampusFind Email Dispatcher] Delivered ${params.type} email to ${params.recipientEmail}: "${params.subject}"`);
  return notification;
}
var SESSIONS = /* @__PURE__ */ new Map();
function getUserIdFromReq(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  return SESSIONS.get(token) || null;
}
app.post("/api/auth/register", (req, res) => {
  const { name, email, password, studentId, department, phone } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required." });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters long." });
  }
  const db = loadDatabase();
  const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: "An account with this email address already exists." });
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const passwordHash = hashPassword(password, salt);
  const newUser = {
    id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    studentId: studentId ? studentId.trim() : `STU-${Math.floor(1e4 + Math.random() * 9e4)}`,
    department: department ? department.trim() : "Undergraduate",
    phone: phone ? phone.trim() : void 0,
    role: "student",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.users.push({ ...newUser, passwordHash, salt });
  saveDatabase(db);
  const token = crypto.randomBytes(32).toString("hex");
  SESSIONS.set(token, newUser.id);
  return res.status(201).json({
    token,
    user: newUser
  });
});
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }
  const db = loadDatabase();
  const userRecord = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
  if (!userRecord) {
    return res.status(401).json({ error: "Invalid email or password." });
  }
  const computedHash = hashPassword(password, userRecord.salt);
  if (computedHash !== userRecord.passwordHash) {
    return res.status(401).json({ error: "Invalid email or password." });
  }
  const token = crypto.randomBytes(32).toString("hex");
  SESSIONS.set(token, userRecord.id);
  const { passwordHash: _, salt: __, ...userProfile } = userRecord;
  return res.json({
    token,
    user: userProfile
  });
});
app.get("/api/auth/me", (req, res) => {
  const userId = getUserIdFromReq(req);
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized. Please sign in." });
  }
  const db = loadDatabase();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User profile not found." });
  }
  const { passwordHash: _, salt: __, ...userProfile } = user;
  return res.json({ user: userProfile });
});
app.put("/api/auth/profile", (req, res) => {
  const userId = getUserIdFromReq(req);
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized." });
  }
  const { name, phone, studentId, department } = req.body;
  const db = loadDatabase();
  const userIndex = db.users.findIndex((u) => u.id === userId);
  if (userIndex === -1) {
    return res.status(404).json({ error: "User not found." });
  }
  if (name) db.users[userIndex].name = name.trim();
  if (phone !== void 0) db.users[userIndex].phone = phone.trim();
  if (studentId !== void 0) db.users[userIndex].studentId = studentId.trim();
  if (department !== void 0) db.users[userIndex].department = department.trim();
  saveDatabase(db);
  const { passwordHash: _, salt: __, ...userProfile } = db.users[userIndex];
  return res.json({ user: userProfile });
});
app.get("/api/items", (req, res) => {
  const db = loadDatabase();
  const { type, category, status, search, mine } = req.query;
  const userId = getUserIdFromReq(req);
  let filtered = [...db.items];
  if (mine === "true" && userId) {
    filtered = filtered.filter((item) => item.userId === userId);
  }
  if (type && type !== "all") {
    filtered = filtered.filter((item) => item.type === type);
  }
  if (category && category !== "all") {
    filtered = filtered.filter((item) => item.category === category);
  }
  if (status && status !== "all") {
    filtered = filtered.filter((item) => item.status === status);
  }
  if (search && typeof search === "string") {
    const q = search.toLowerCase().trim();
    filtered = filtered.filter(
      (item) => item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q) || item.location.toLowerCase().includes(q) || item.color.toLowerCase().includes(q)
    );
  }
  filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return res.json({ items: filtered, total: filtered.length });
});
app.post("/api/items", (req, res) => {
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
    userEmail
  } = req.body;
  if (!type || !title || !category || !color || !description || !location || !date) {
    return res.status(400).json({ error: "Please provide all required fields." });
  }
  if (type !== "lost" && type !== "found") {
    return res.status(400).json({ error: 'Report type must be "lost" or "found".' });
  }
  const db = loadDatabase();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  let resolvedUserId = userId || "guest-user";
  let resolvedUserName = userName || "Campus Student";
  let resolvedUserEmail = userEmail || "student@campus.edu";
  if (userId) {
    const u = db.users.find((usr) => usr.id === userId);
    if (u) {
      resolvedUserName = u.name;
      resolvedUserEmail = u.email;
    }
  }
  const newItem = {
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
    imageUrl: imageUrl || void 0,
    contactPreference: contactPreference || "in_app",
    contactPhone: contactPhone ? contactPhone.trim() : void 0,
    status: "active",
    isSample: false,
    createdAt: now,
    updatedAt: now
  };
  db.items.unshift(newItem);
  saveDatabase(db);
  try {
    const opposingItems = db.items.filter(
      (other) => other.id !== newItem.id && other.type !== newItem.type && other.status !== "closed"
    );
    for (const opp of opposingItems) {
      const match = computeItemMatch(newItem.type === "lost" ? newItem : opp, newItem.type === "found" ? newItem : opp);
      if (match && match.totalScore >= 60) {
        const alertSubjectExisting = `\u26A1 [CampusFind AI] Potential Match (${match.totalScore}%) Detected for "${opp.title}"`;
        const htmlExisting = generateMatchEmailHtml({
          recipientName: opp.userName,
          myReport: opp,
          matchedReport: newItem,
          matchScore: match.totalScore,
          explanation: match.explanation
        });
        dispatchEmailNotification({
          recipientEmail: opp.userEmail,
          recipientName: opp.userName,
          userId: opp.userId,
          type: "potential_match",
          subject: alertSubjectExisting,
          previewText: `A new ${newItem.type} report (${newItem.title}) matches your item by ${match.totalScore}%.`,
          htmlContent: htmlExisting,
          relatedItemId: opp.id,
          relatedItemTitle: opp.title,
          matchScore: match.totalScore
        });
        const alertSubjectNew = `\u26A1 [CampusFind AI] Immediate Match (${match.totalScore}%) Found for Your Report "${newItem.title}"`;
        const htmlNew = generateMatchEmailHtml({
          recipientName: newItem.userName,
          myReport: newItem,
          matchedReport: opp,
          matchScore: match.totalScore,
          explanation: match.explanation
        });
        dispatchEmailNotification({
          recipientEmail: newItem.userEmail,
          recipientName: newItem.userName,
          userId: newItem.userId,
          type: "potential_match",
          subject: alertSubjectNew,
          previewText: `We discovered an existing ${opp.type} report (${opp.title}) that matches your item by ${match.totalScore}%.`,
          htmlContent: htmlNew,
          relatedItemId: newItem.id,
          relatedItemTitle: newItem.title,
          matchScore: match.totalScore
        });
      }
    }
  } catch (notifErr) {
    console.warn("Match email notification error:", notifErr);
  }
  return res.status(201).json({ item: newItem });
});
app.get("/api/items/:id", (req, res) => {
  const db = loadDatabase();
  const item = db.items.find((i) => i.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: "Item report not found." });
  }
  const potentialMatches = db.items.filter((other) => other.id !== item.id && other.type !== item.type && other.status !== "closed").map((other) => computeItemMatch(item.type === "lost" ? item : other, item.type === "found" ? item : other)).filter(Boolean).sort((a, b) => (b?.totalScore || 0) - (a?.totalScore || 0));
  return res.json({ item, matches: potentialMatches });
});
app.put("/api/items/:id", (req, res) => {
  const userId = getUserIdFromReq(req);
  const { title, category, color, description, location, date, imageUrl, status, contactPreference } = req.body;
  const db = loadDatabase();
  const itemIndex = db.items.findIndex((i) => i.id === req.params.id);
  if (itemIndex === -1) {
    return res.status(404).json({ error: "Item report not found." });
  }
  const existing = db.items[itemIndex];
  if (userId && existing.userId !== userId && !existing.isSample) {
    return res.status(403).json({ error: "You are not authorized to edit this report." });
  }
  if (title) existing.title = title.trim();
  if (category) existing.category = category;
  if (color) existing.color = color.trim();
  if (description) existing.description = description.trim();
  if (location) existing.location = location.trim();
  if (date) existing.date = date;
  if (imageUrl !== void 0) existing.imageUrl = imageUrl;
  if (status) existing.status = status;
  if (contactPreference) existing.contactPreference = contactPreference;
  existing.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  saveDatabase(db);
  return res.json({ item: existing });
});
app.delete("/api/items/:id", (req, res) => {
  const userId = getUserIdFromReq(req);
  const db = loadDatabase();
  const itemIndex = db.items.findIndex((i) => i.id === req.params.id);
  if (itemIndex === -1) {
    return res.status(404).json({ error: "Item report not found." });
  }
  const existing = db.items[itemIndex];
  if (userId && existing.userId !== userId && !existing.isSample) {
    return res.status(403).json({ error: "Unauthorized to delete this report." });
  }
  existing.status = "closed";
  existing.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  saveDatabase(db);
  return res.json({ success: true, message: "Report successfully closed." });
});
app.get("/api/matches", (req, res) => {
  const db = loadDatabase();
  const allMatches = computeAllMatches(db.items);
  return res.json({ matches: allMatches, count: allMatches.length });
});
app.post("/api/matches/ai-analyze", async (req, res) => {
  const { lostItemId, foundItemId } = req.body;
  const db = loadDatabase();
  const lostItem = db.items.find((i) => i.id === lostItemId && i.type === "lost");
  const foundItem = db.items.find((i) => i.id === foundItemId && i.type === "found");
  if (!lostItem || !foundItem) {
    return res.status(404).json({ error: "Valid lost and found item pair required." });
  }
  const baseMatch = computeItemMatch(lostItem, foundItem);
  if (!baseMatch) {
    return res.status(400).json({ error: "Cannot compute match between given items." });
  }
  if (!aiClient) {
    return res.json({
      aiAvailable: false,
      message: "Gemini API is not configured. Falling back to the deterministic weighted campus matching engine.",
      match: baseMatch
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
    const contents = [{ role: "user", parts: [{ text: prompt }] }];
    let hasBothImages = false;
    if (lostItem.imageUrl?.startsWith("data:image/") && foundItem.imageUrl?.startsWith("data:image/")) {
      try {
        const lostMime = lostItem.imageUrl.substring(5, lostItem.imageUrl.indexOf(";"));
        const lostB64 = lostItem.imageUrl.split(",")[1];
        const foundMime = foundItem.imageUrl.substring(5, foundItem.imageUrl.indexOf(";"));
        const foundB64 = foundItem.imageUrl.split(",")[1];
        if (lostB64 && foundB64) {
          contents[0].parts.push({
            inlineData: { mimeType: lostMime, data: lostB64 }
          });
          contents[0].parts.push({
            inlineData: { mimeType: foundMime, data: foundB64 }
          });
          contents[0].parts.push({
            text: "Also compare the two uploaded item images for visual resemblance in shape, color tone, and physical appearance."
          });
          hasBothImages = true;
        }
      } catch (err) {
        console.warn("Could not parse image parts for Gemini:", err);
      }
    }
    const response = await aiClient.models.generateContent({
      model: "gemini-3.8-flash",
      contents,
      config: {
        systemInstruction: "You are an expert college campus lost-and-found matcher. Provide objective, structured evaluations without fabricating facts.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            textSemanticScore: {
              type: Type.NUMBER,
              description: "Score between 0 and 100 indicating semantic and descriptive correspondence"
            },
            visualSimilarityScore: {
              type: Type.NUMBER,
              description: "Score between 0 and 100 indicating visual appearance resemblance (or null/0 if no images)"
            },
            keySharedAttributes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Key matching characteristics and shared identifiers"
            },
            discrepancies: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Key contradictions or missing alignment points"
            },
            confidenceLevel: {
              type: Type.STRING,
              description: "high, medium, or low"
            },
            explanation: {
              type: Type.STRING,
              description: "Brief 1-2 sentence rationale for the score"
            }
          },
          required: ["textSemanticScore", "keySharedAttributes", "discrepancies", "confidenceLevel", "explanation"]
        }
      }
    });
    const parsedAi = JSON.parse(response.text || "{}");
    const aiTextScore = Math.max(0, Math.min(100, Math.round(parsedAi.textSemanticScore ?? baseMatch.attributeScore)));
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
      isHighConfidence: combinedTotal >= 75
    };
    return res.json({
      aiAvailable: true,
      match: enhancedMatch
    });
  } catch (error) {
    console.error("Gemini AI similarity error:", error);
    return res.json({
      aiAvailable: false,
      error: error?.message || "Failed to call Gemini API",
      match: baseMatch
    });
  }
});
app.get("/api/claims", (req, res) => {
  const userId = getUserIdFromReq(req);
  const db = loadDatabase();
  if (!userId) {
    return res.json({ claims: db.claims });
  }
  const userClaims = db.claims.filter((c) => c.claimantId === userId || c.itemOwnerId === userId);
  return res.json({ claims: userClaims });
});
app.post("/api/claims", (req, res) => {
  const userId = getUserIdFromReq(req);
  const { itemId, verificationDetails, claimantName, claimantEmail, claimantPhone } = req.body;
  if (!itemId || !verificationDetails) {
    return res.status(400).json({ error: "Item ID and verification details are required." });
  }
  const db = loadDatabase();
  const item = db.items.find((i) => i.id === itemId);
  if (!item) {
    return res.status(404).json({ error: "Target item not found." });
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const newClaim = {
    id: `claim-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    itemId: item.id,
    itemTitle: item.title,
    itemType: item.type,
    itemOwnerId: item.userId,
    claimantId: userId || `guest-${Date.now()}`,
    claimantName: claimantName || "Anonymous Student",
    claimantEmail: claimantEmail || "student@campus.edu",
    claimantPhone: claimantPhone || void 0,
    verificationDetails: verificationDetails.trim(),
    status: "pending",
    createdAt: now,
    updatedAt: now
  };
  db.claims.unshift(newClaim);
  if (item.status === "active" || item.status === "potential_match") {
    item.status = "claim_pending";
    item.updatedAt = now;
  }
  saveDatabase(db);
  try {
    const claimSubject = `\u{1F6E1}\uFE0F [CampusFind AI] Action Required: New Ownership Claim on "${item.title}"`;
    const claimHtml = generateClaimEmailHtml({
      ownerName: item.userName,
      itemTitle: item.title,
      claimantName: newClaim.claimantName,
      claimantEmail: newClaim.claimantEmail,
      verificationDetails: newClaim.verificationDetails
    });
    dispatchEmailNotification({
      recipientEmail: item.userEmail,
      recipientName: item.userName,
      userId: item.userId,
      type: "claim_initiated",
      subject: claimSubject,
      previewText: `${newClaim.claimantName} filed an ownership verification claim for your report "${item.title}".`,
      htmlContent: claimHtml,
      relatedItemId: item.id,
      relatedItemTitle: item.title
    });
  } catch (emailErr) {
    console.warn("Error sending claim email notification:", emailErr);
  }
  return res.status(201).json({ claim: newClaim });
});
app.put("/api/claims/:id", (req, res) => {
  const userId = getUserIdFromReq(req);
  const { status, ownerNote } = req.body;
  if (!["accepted", "rejected", "resolved"].includes(status)) {
    return res.status(400).json({ error: "Invalid status update." });
  }
  const db = loadDatabase();
  const claimIndex = db.claims.findIndex((c) => c.id === req.params.id);
  if (claimIndex === -1) {
    return res.status(404).json({ error: "Claim request not found." });
  }
  const claim = db.claims[claimIndex];
  claim.status = status;
  if (ownerNote) claim.ownerNote = ownerNote.trim();
  claim.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  const item = db.items.find((i) => i.id === claim.itemId);
  if (item) {
    if (status === "resolved") {
      item.status = "resolved";
    } else if (status === "accepted") {
      item.status = "potential_match";
    } else if (status === "rejected") {
      item.status = "active";
    }
    item.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  }
  saveDatabase(db);
  try {
    const statusSubject = `\u{1F4EC} [CampusFind AI] Claim ${status.toUpperCase()}: "${claim.itemTitle}"`;
    const statusHtml = generateClaimStatusEmailHtml({
      claimantName: claim.claimantName,
      itemTitle: claim.itemTitle,
      status,
      ownerNote: claim.ownerNote
    });
    dispatchEmailNotification({
      recipientEmail: claim.claimantEmail,
      recipientName: claim.claimantName,
      userId: claim.claimantId,
      type: "claim_status",
      subject: statusSubject,
      previewText: `Your ownership claim for "${claim.itemTitle}" was marked as ${status}.`,
      htmlContent: statusHtml,
      relatedItemId: claim.itemId,
      relatedItemTitle: claim.itemTitle
    });
  } catch (emailErr) {
    console.warn("Error sending claim status email:", emailErr);
  }
  return res.json({ claim });
});
app.get("/api/notifications", (req, res) => {
  const userId = getUserIdFromReq(req);
  const db = loadDatabase();
  const allNotifications = db.notifications || [];
  if (!userId) {
    return res.json({
      notifications: allNotifications,
      unreadCount: allNotifications.filter((n) => !n.read).length
    });
  }
  const user = db.users.find((u) => u.id === userId);
  const userNotifications = allNotifications.filter(
    (n) => n.userId === userId || user && n.recipientEmail.toLowerCase() === user.email.toLowerCase()
  );
  return res.json({
    notifications: userNotifications,
    unreadCount: userNotifications.filter((n) => !n.read).length
  });
});
app.put("/api/notifications/:id/read", (req, res) => {
  const db = loadDatabase();
  const notification = (db.notifications || []).find((n) => n.id === req.params.id);
  if (notification) {
    notification.read = true;
    saveDatabase(db);
  }
  return res.json({ success: true, notification });
});
app.post("/api/notifications/read-all", (req, res) => {
  const userId = getUserIdFromReq(req);
  const db = loadDatabase();
  const user = db.users.find((u) => u.id === userId);
  (db.notifications || []).forEach((n) => {
    if (!userId || n.userId === userId || user && n.recipientEmail.toLowerCase() === user.email.toLowerCase()) {
      n.read = true;
    }
  });
  saveDatabase(db);
  return res.json({ success: true });
});
app.post("/api/notifications/test-email", (req, res) => {
  const userId = getUserIdFromReq(req);
  const db = loadDatabase();
  const user = db.users.find((u) => u.id === userId) || {
    name: "Jordan Taylor",
    email: "jtaylor88@campus.edu",
    id: "user-demo-student"
  };
  const sampleReport1 = db.items[0];
  const sampleReport2 = db.items[1];
  const testNotification = dispatchEmailNotification({
    recipientEmail: user.email,
    recipientName: user.name,
    userId: user.id,
    type: "potential_match",
    subject: `\u26A1 [CampusFind AI] High Match Alert (94%) Detected for "${sampleReport1.title}"`,
    previewText: `Our campus AI engine identified a high-confidence matching report on campus.`,
    htmlContent: generateMatchEmailHtml({
      recipientName: user.name,
      myReport: sampleReport1,
      matchedReport: sampleReport2,
      matchScore: 94,
      explanation: "High semantic alignment, identical campus zone (Main Library), and within 24 hours of reporting."
    }),
    relatedItemId: sampleReport1.id,
    relatedItemTitle: sampleReport1.title,
    matchScore: 94
  });
  return res.json({ success: true, notification: testNotification });
});
app.put("/api/auth/notification-preferences", (req, res) => {
  const userId = getUserIdFromReq(req);
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized." });
  }
  const { preferences } = req.body;
  const db = loadDatabase();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }
  user.notificationPreferences = preferences;
  saveDatabase(db);
  return res.json({ success: true, preferences: user.notificationPreferences });
});
app.get("/api/stats", (_req, res) => {
  const db = loadDatabase();
  const totalLost = db.items.filter((i) => i.type === "lost").length;
  const totalFound = db.items.filter((i) => i.type === "found").length;
  const activeReports = db.items.filter((i) => i.status === "active" || i.status === "potential_match").length;
  const resolvedCount = db.items.filter((i) => i.status === "resolved").length;
  const allMatches = computeAllMatches(db.items);
  const potentialMatchesCount = allMatches.filter((m) => m.totalScore >= 60).length;
  return res.json({
    totalLost,
    totalFound,
    activeReports,
    potentialMatchesCount,
    resolvedCount
  });
});
app.post("/api/reset-demo", (_req, res) => {
  const db = loadDatabase();
  db.items = [...SAMPLE_REPORTS];
  saveDatabase(db);
  return res.json({ success: true, message: "Campus sample reports restored successfully.", items: db.items });
});
async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CampusFind AI server running on http://0.0.0.0:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
