import type { ItemReport, MatchResult, MatchAttributeBreakdown } from '../types/index.ts';

// Common campus synonyms and stopwords
const STOPWORDS = new Set([
  'a', 'an', 'the', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from',
  'and', 'or', 'is', 'was', 'my', 'it', 'has', 'have', 'had', 'been', 'near',
  'around', 'beside', 'lost', 'found', 'item', 'something', 'please', 'help',
]);

// Color clusters and synonyms
const COLOR_FAMILIES: Record<string, string[]> = {
  blue: ['blue', 'navy', 'dark blue', 'light blue', 'cyan', 'azure', 'cobalt', 'royal blue', 'denim', 'indigo'],
  black: ['black', 'dark', 'charcoal', 'jet black', 'matte black', 'ebony'],
  white: ['white', 'ivory', 'cream', 'off-white', 'silver', 'pearl'],
  gray: ['gray', 'grey', 'silver', 'space gray', 'slate', 'graphite', 'aluminum', 'ash'],
  red: ['red', 'crimson', 'scarlet', 'maroon', 'burgundy', 'ruby', 'cherry'],
  green: ['green', 'olive', 'lime', 'emerald', 'mint', 'forest green', 'sage'],
  yellow: ['yellow', 'gold', 'golden', 'amber', 'mustard', 'lemon'],
  purple: ['purple', 'violet', 'lavender', 'plum', 'magenta'],
  brown: ['brown', 'tan', 'beige', 'khaki', 'caramel', 'chocolate'],
  orange: ['orange', 'peach', 'coral', 'rust', 'terracotta'],
  pink: ['pink', 'rose', 'blush', 'salmon'],
};

// Campus Location Zones & Proximity
// Groups buildings/areas on campus that are in the same cluster or adjacent
const CAMPUS_ZONES: Record<string, string[]> = {
  'library_hub': [
    'library', 'main library', 'library 1st floor', 'library 2nd floor', 'library stacks',
    'study commons', 'quiet study', 'research wing', 'library cafe'
  ],
  'student_center_hub': [
    'student union', 'student center', 'campus center', 'dining commons', 'cafeteria',
    'food court', 'bookstore', 'campus post office', 'lounge'
  ],
  'science_engineering_hub': [
    'engineering hall', 'engineering building', 'makerspace', 'science center',
    'physics lab', 'chemistry hall', 'computer science lab', 'hall 102', 'hall 104'
  ],
  'athletics_rec_hub': [
    'recreation center', 'rec gym', 'basketball court', 'locker room', 'fitness center',
    'stadium', 'track field', 'swimming pool', 'field house'
  ],
  'arts_humanities_hub': [
    'performing arts center', 'theater', 'music hall', 'humanities building',
    'art studio', 'lecture hall a', 'auditorium'
  ],
  'outdoor_quad_hub': [
    'central quad', 'north quad', 'south lawn', 'fountain plaza', 'quad benches',
    'bell tower plaza', 'courtyard', 'amphitheater'
  ],
  'parking_transit_hub': [
    'north parking lot', 'south garage', 'bus stop', 'transit loop', 'commuter lot',
    'bike racks', 'west parking deck'
  ],
};

// Item text synonyms (e.g., "laptop" ~ "macbook")
const SYNONYM_GROUPS: string[][] = [
  ['macbook', 'laptop', 'notebook', 'computer', 'pc', 'chromebook'],
  ['airpods', 'earbuds', 'headphones', 'earphones', 'buds', 'headset'],
  ['phone', 'iphone', 'smartphone', 'android', 'galaxy', 'mobile'],
  ['id', 'badge', 'card', 'keycard', 'student id', 'dorm pass'],
  ['bottle', 'flask', 'hydroflask', 'hydro flask', 'tumbler', 'water bottle', 'mug'],
  ['bag', 'backpack', 'tote', 'knapsack', 'duffel', 'bookbag', 'satchel'],
  ['keys', 'keychain', 'fob', 'lanyard', 'car key'],
  ['jacket', 'hoodie', 'sweater', 'coat', 'fleece', 'windbreaker'],
  ['glasses', 'sunglasses', 'spectacles', 'frames', 'shades'],
  ['calculator', 'ti-84', 'scientific calculator', 'graphing calculator'],
];

/**
 * Tokenize text into normalized lowercase tokens removing punctuation and stopwords
 */
function tokenize(text: string): string[] {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 1 && !STOPWORDS.has(word));
}

/**
 * Check if word A and word B are synonyms based on predefined synonym groups
 */
function areSynonyms(wordA: string, wordB: string): boolean {
  if (wordA === wordB) return true;
  for (const group of SYNONYM_GROUPS) {
    if (group.includes(wordA) && group.includes(wordB)) {
      return true;
    }
  }
  return false;
}

/**
 * Calculate Jaccard similarity with synonym expansion between two texts
 */
function calculateTextSimilarity(text1: string, text2: string): number {
  const tokens1 = tokenize(text1);
  const tokens2 = tokenize(text2);

  if (tokens1.length === 0 || tokens2.length === 0) return 0;

  let matchCount = 0;
  const matchedFrom2 = new Set<number>();

  for (const t1 of tokens1) {
    let bestMatchForToken = 0;
    let bestIdx = -1;

    for (let j = 0; j < tokens2.length; j++) {
      if (matchedFrom2.has(j)) continue;
      const t2 = tokens2[j];

      if (t1 === t2) {
        bestMatchForToken = 1.0;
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

/**
 * Compare Color attributes (0 to 100)
 */
export function calculateColorSimilarity(color1: string, color2: string): { score: number; details: string } {
  const c1 = color1.trim().toLowerCase();
  const c2 = color2.trim().toLowerCase();

  if (!c1 || !c2) {
    return { score: 50, details: 'Missing color attribute (neutral partial score)' };
  }

  if (c1 === c2) {
    return { score: 100, details: `Exact color match ("${color1}")` };
  }

  // Check color families
  for (const [familyName, shades] of Object.entries(COLOR_FAMILIES)) {
    const c1Match = shades.some(shade => c1.includes(shade) || shade.includes(c1));
    const c2Match = shades.some(shade => c2.includes(shade) || shade.includes(c2));

    if (c1Match && c2Match) {
      return {
        score: 88,
        details: `Same color family (${familyName}: "${color1}" & "${color2}")`,
      };
    }
  }

  // Common neutral cross-matches (e.g. silver & space gray, black & dark blue)
  if (
    (c1.includes('black') && c2.includes('dark')) ||
    (c1.includes('dark') && c2.includes('black')) ||
    (c1.includes('gray') && c2.includes('silver')) ||
    (c1.includes('silver') && c2.includes('gray'))
  ) {
    return { score: 75, details: `Close neutral tones ("${color1}" & "${color2}")` };
  }

  return { score: 15, details: `Different colors ("${color1}" vs "${color2}")` };
}

/**
 * Compare Category attributes (0 to 100)
 */
export function calculateCategorySimilarity(cat1: string, cat2: string): { score: number; details: string } {
  if (cat1 === cat2) {
    return { score: 100, details: `Identical category (${cat1})` };
  }

  // Compatible cross-categories
  const compatiblePairs = [
    ['Electronics', 'Accessories'],
    ['Bags', 'Accessories'],
    ['Clothing', 'Accessories'],
    ['Keys', 'Accessories'],
    ['Books', 'Other'],
  ];

  for (const [a, b] of compatiblePairs) {
    if ((cat1 === a && cat2 === b) || (cat1 === b && cat2 === a)) {
      return { score: 60, details: `Related categories (${cat1} and ${cat2})` };
    }
  }

  return { score: 0, details: `Non-matching categories (${cat1} vs ${cat2})` };
}

/**
 * Compare Location attributes (0 to 100)
 */
export function calculateLocationSimilarity(loc1: string, loc2: string): { score: number; details: string } {
  const l1 = loc1.toLowerCase();
  const l2 = loc2.toLowerCase();

  if (l1 === l2) {
    return { score: 100, details: `Exact location match ("${loc1}")` };
  }

  // Check campus zone membership
  for (const [zoneName, places] of Object.entries(CAMPUS_ZONES)) {
    const in1 = places.some(p => l1.includes(p));
    const in2 = places.some(p => l2.includes(p));

    if (in1 && in2) {
      const zoneCleanName = zoneName.replace(/_/g, ' ');
      return {
        score: 85,
        details: `Same campus zone (${zoneCleanName})`,
      };
    }
  }

  // Shared keywords in location
  const tokens1 = tokenize(loc1);
  const tokens2 = tokenize(loc2);
  const shared = tokens1.filter(t => tokens2.includes(t));

  if (shared.length > 0) {
    const score = Math.min(80, 40 + shared.length * 20);
    return {
      score,
      details: `Nearby / common campus area keywords ("${shared.join(', ')}")`,
    };
  }

  return { score: 15, details: `Different campus areas ("${loc1}" vs "${loc2}")` };
}

/**
 * Compare Date proximity (0 to 100)
 */
export function calculateDateProximity(date1: string, date2: string): { score: number; details: string } {
  try {
    const d1 = new Date(date1).getTime();
    const d2 = new Date(date2).getTime();

    if (isNaN(d1) || isNaN(d2)) {
      return { score: 50, details: 'Unknown or irregular date format' };
    }

    const diffDays = Math.abs(d1 - d2) / (1000 * 60 * 60 * 24);

    if (diffDays < 0.5) {
      return { score: 100, details: 'Reported on the exact same date' };
    } else if (diffDays <= 1) {
      return { score: 90, details: 'Dates within 24 hours of each other' };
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
    return { score: 40, details: 'Date proximity could not be parsed' };
  }
}

/**
 * Compare Name & Description text similarity (0 to 100)
 */
export function calculateNameAndDescriptionSimilarity(
  item1: ItemReport,
  item2: ItemReport
): { score: number; details: string } {
  // Title similarity carries 60% of text weight, description carries 40%
  const titleSim = calculateTextSimilarity(item1.title, item2.title);
  const fullText1 = `${item1.title} ${item1.description}`;
  const fullText2 = `${item2.title} ${item2.description}`;
  const fullSim = calculateTextSimilarity(fullText1, fullText2);

  const combined = Math.round((titleSim * 0.6 + fullSim * 0.4) * 100);
  const finalScore = Math.max(0, Math.min(100, combined));

  let detailMsg = 'Low textual similarity';
  if (finalScore >= 80) {
    detailMsg = 'Strong keyword & descriptive alignment';
  } else if (finalScore >= 50) {
    detailMsg = 'Moderate semantic and title correspondence';
  } else if (finalScore >= 25) {
    detailMsg = 'Partial word overlap';
  }

  return { score: finalScore, details: detailMsg };
}

/**
 * Compute the complete Match Result between a Lost item and a Found item
 */
export function computeItemMatch(lost: ItemReport, found: ItemReport): MatchResult | null {
  // Integrity checks
  if (!lost || !found) return null;
  if (lost.id === found.id) return null;
  // Do not compare two lost reports or two found reports
  if (lost.type === found.type) return null;
  // Ensure lost is lost and found is found for consistent presentation
  const lostItem = lost.type === 'lost' ? lost : found;
  const foundItem = found.type === 'found' ? found : lost;

  // Exclude closed reports
  if (lostItem.status === 'closed' || foundItem.status === 'closed') {
    return null;
  }

  // 1. Name and description similarity (Weight: 30%)
  const nameDesc = calculateNameAndDescriptionSimilarity(lostItem, foundItem);
  const nameDescScore = nameDesc.score;
  const nameDescContribution = nameDescScore * 0.3;

  // 2. Color similarity (Weight: 20%)
  const color = calculateColorSimilarity(lostItem.color, foundItem.color);
  const colorScore = color.score;
  const colorContribution = colorScore * 0.2;

  // 3. Category similarity (Weight: 20%)
  const category = calculateCategorySimilarity(lostItem.category, foundItem.category);
  const categoryScore = category.score;
  const categoryContribution = categoryScore * 0.2;

  // 4. Location similarity (Weight: 20%)
  const location = calculateLocationSimilarity(lostItem.location, foundItem.location);
  const locationScore = location.score;
  const locationContribution = locationScore * 0.2;

  // 5. Date proximity (Weight: 10%)
  const date = calculateDateProximity(lostItem.date, foundItem.date);
  const dateScore = date.score;
  const dateContribution = dateScore * 0.1;

  const rawAttributeScore =
    nameDescContribution + colorContribution + categoryContribution + locationContribution + dateContribution;
  const attributeScore = Math.round(Math.min(100, Math.max(0, rawAttributeScore)));

  const breakdown: MatchAttributeBreakdown = {
    nameAndDescription: {
      score: nameDescScore,
      weight: 30,
      contribution: Math.round(nameDescContribution * 10) / 10,
      details: nameDesc.details,
    },
    color: {
      score: colorScore,
      weight: 20,
      contribution: Math.round(colorContribution * 10) / 10,
      details: color.details,
    },
    category: {
      score: categoryScore,
      weight: 20,
      contribution: Math.round(categoryContribution * 10) / 10,
      details: category.details,
    },
    location: {
      score: locationScore,
      weight: 20,
      contribution: Math.round(locationContribution * 10) / 10,
      details: location.details,
    },
    date: {
      score: dateScore,
      weight: 10,
      contribution: Math.round(dateContribution * 10) / 10,
      details: date.details,
    },
  };

  // Generate matched attributes summary and natural language explanation
  const matchedAttributesSummary: string[] = [];
  if (categoryScore >= 60) matchedAttributesSummary.push('Matching Category');
  if (colorScore >= 70) matchedAttributesSummary.push('Compatible Color');
  if (locationScore >= 70) matchedAttributesSummary.push('Nearby Location');
  if (nameDescScore >= 60) matchedAttributesSummary.push('Similar Description');
  if (dateScore >= 70) matchedAttributesSummary.push('Close Dates');

  let explanation = '';
  if (attributeScore >= 80) {
    explanation = `High potential match: ${category.details.toLowerCase()}, ${color.details.toLowerCase()}, ${location.details.toLowerCase()}, and ${date.details.toLowerCase()}.`;
  } else if (attributeScore >= 60) {
    explanation = `Moderate potential match: ${category.details.toLowerCase()} with ${location.details.toLowerCase()} and ${nameDesc.details.toLowerCase()}.`;
  } else if (attributeScore >= 40) {
    explanation = `Possible match: Some attribute overlap in ${matchedAttributesSummary.join(', ') || 'basic attributes'}, but noticeable differences remain.`;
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
    isHighConfidence: attributeScore >= 75,
  };
}

/**
 * Compute all potential matches across a list of items
 */
export function computeAllMatches(items: ItemReport[]): MatchResult[] {
  const lostItems = items.filter(i => i.type === 'lost' && i.status !== 'closed');
  const foundItems = items.filter(i => i.type === 'found' && i.status !== 'closed');

  const matches: MatchResult[] = [];

  for (const lost of lostItems) {
    for (const found of foundItems) {
      const match = computeItemMatch(lost, found);
      if (match) {
        matches.push(match);
      }
    }
  }

  // Sort by highest score first
  return matches.sort((a, b) => b.totalScore - a.totalScore);
}
