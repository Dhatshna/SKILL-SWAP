/**
 * Smart Skill Matching Engine
 * Scores how well a candidate user matches the current user based on:
 * - Mutual complementary swaps (A teaches what B wants AND B teaches what A wants)
 * - One-way matches (can teach you OR you can teach them)
 * - Shared interests overlap
 * - Reputation boost (average rating & review count)
 */

const normalize = (str = '') =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9+.#/\s-]/g, '')
    .trim();

const tokenize = (str = '') => {
  const stopWords = new Set(['and', 'the', 'for', 'with', 'basics', 'intro', 'development', 'designing']);
  return normalize(str)
    .split(/[\s/\-]+/)
    .filter((t) => t.length >= 2 && !stopWords.has(t));
};

const skillSimilarity = (skillA, skillB) => {
  const a = normalize(skillA);
  const b = normalize(skillB);
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.85;

  const tokensA = new Set(tokenize(skillA));
  const tokensB = new Set(tokenize(skillB));
  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  let overlap = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) overlap++;
  }
  if (overlap === 0) return 0;
  const ratio = overlap / Math.min(tokensA.size, tokensB.size);
  return ratio >= 0.5 ? 0.65 : 0;
};

const findMatchedSkills = (sourceSkills = [], targetSkills = []) => {
  const matches = [];
  const seen = new Set();

  for (const s of sourceSkills) {
    let bestSim = 0;
    let bestTarget = null;
    for (const t of targetSkills) {
      const sim = skillSimilarity(s.name, t.name);
      if (sim > bestSim) {
        bestSim = sim;
        bestTarget = t;
      }
    }
    if (bestSim > 0 && bestTarget) {
      const key = `${normalize(s.name)}->${normalize(bestTarget.name)}`;
      if (!seen.has(key)) {
        seen.add(key);
        matches.push({
          offered: s.name,
          wanted: bestTarget.name,
          level: s.level,
          similarity: bestSim,
          exact: bestSim === 1,
        });
      }
    }
  }

  return matches.sort((a, b) => b.similarity - a.similarity);
};

const computeMatch = (currentUser, candidateUser) => {
  // What candidate teaches that currentUser wants to learn
  const theyCanTeachYou = findMatchedSkills(
    candidateUser.skillsToTeach,
    currentUser.skillsToLearn
  );

  // What currentUser teaches that candidate wants to learn
  const youCanTeachThem = findMatchedSkills(
    currentUser.skillsToTeach,
    candidateUser.skillsToLearn
  );

  // Shared interests
  const currentInterests = new Set(
    (currentUser.interests || []).map((i) => normalize(i)).filter(Boolean)
  );
  const sharedInterests = (candidateUser.interests || []).filter((i) =>
    currentInterests.has(normalize(i))
  );

  let matchType = 'none';
  let score = 0;

  const hasTheyTeach = theyCanTeachYou.length > 0;
  const hasYouTeach = youCanTeachThem.length > 0;

  if (hasTheyTeach && hasYouTeach) {
    matchType = 'mutual';
    const teachQuality = Math.max(...theyCanTeachYou.map((m) => m.similarity));
    const learnQuality = Math.max(...youCanTeachThem.map((m) => m.similarity));
    score = 62 + Math.round((teachQuality + learnQuality) * 10);
    // Bonus for multiple overlapping skills
    score += Math.min(8, (theyCanTeachYou.length + youCanTeachThem.length - 2) * 4);
  } else if (hasTheyTeach) {
    matchType = 'they_teach_you';
    const q = Math.max(...theyCanTeachYou.map((m) => m.similarity));
    score = 38 + Math.round(q * 15) + Math.min(8, (theyCanTeachYou.length - 1) * 4);
  } else if (hasYouTeach) {
    matchType = 'you_teach_them';
    const q = Math.max(...youCanTeachThem.map((m) => m.similarity));
    score = 32 + Math.round(q * 14) + Math.min(8, (youCanTeachThem.length - 1) * 4);
  } else if (sharedInterests.length > 0) {
    matchType = 'shared_interests';
    score = 15 + Math.min(18, sharedInterests.length * 6);
  }

  // Small interest & reputation bonuses
  if (matchType !== 'shared_interests' && sharedInterests.length > 0) {
    score += Math.min(6, sharedInterests.length * 2);
  }

  if (candidateUser.reviewCount > 0 && score > 0) {
    score += Math.round((candidateUser.averageRating / 5) * 4);
  }

  score = Math.min(99, Math.max(0, score));

  return {
    score,
    matchType,
    theyCanTeachYou,
    youCanTeachThem,
    sharedInterests,
    suggestedOffer: youCanTeachThem[0]?.offered || currentUser.skillsToTeach?.[0]?.name || '',
    suggestedRequest: theyCanTeachYou[0]?.offered || candidateUser.skillsToTeach?.[0]?.name || '',
  };
};

module.exports = { computeMatch, skillSimilarity };

