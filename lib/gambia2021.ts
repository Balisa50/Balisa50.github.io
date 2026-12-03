/**
 * The Gambia, presidential election of 4 December 2021: results by constituency.
 *
 * Sources
 *   A. Premium Times (Nigeria), live page of the IEC's constituency declarations,
 *      in the order they were read out. Used as the primary transcription.
 *   B. Gambiana, its own live transcription of the same declarations. Used only
 *      to cross-check A: `b` lists every cell where B disagrees with A.
 *   National totals: IEC declaration of 5 December 2021 (as listed on Wikipedia
 *      and in the EU observation mission's report).
 *
 * Neither transcription sums to the IEC totals on its own. `reconcile` finds,
 * for each candidate, the smallest set of disputed cells which, switched from
 * A to B, makes the constituency sum equal the national total exactly. Five of
 * the six candidates have a unique solution; for NPP the smallest one (two
 * cells) is taken over the only alternative (four cells). Everything is plain
 * data and pure functions so the dashboard and the tests run the same code.
 */

export const CANDIDATES = [
  { key: "NPP", name: "Adama Barrow", party: "National People's Party", short: "Barrow", color: "#1D4ED8" },
  { key: "UDP", name: "Ousainou Darboe", party: "United Democratic Party", short: "Darboe", color: "#D97706" },
  { key: "GDC", name: "Mama Kandeh", party: "Gambia Democratic Congress", short: "Kandeh", color: "#7C3AED" },
  { key: "PDOIS", name: "Halifa Sallah", party: "PDOIS", short: "Sallah", color: "#BE123C" },
  { key: "IND", name: "Essa Mbye Faal", party: "Independent", short: "Faal", color: "#0891B2" },
  { key: "NUP", name: "Abdoulie Ebrima Jammeh", party: "National Unity Party", short: "Jammeh", color: "#65A30D" }
] as const;
export const NC = CANDIDATES.length;

export const REGIONS = [
  "Banjul",
  "Kanifing",
  "West Coast",
  "North Bank",
  "Lower River",
  "Central River North",
  "Central River South",
  "Upper River"
] as const;
export type Region = (typeof REGIONS)[number];

/** IEC national declaration. */
export const NATIONAL = {
  votes: [457519, 238253, 105902, 32435, 17206, 8252],
  valid: 859567,
  registered: 962157,
  turnout: 0.8934
};

export interface Constituency {
  /** Position in the IEC's order of declaration, 1 to 53. */
  seq: number;
  name: string;
  region: Region;
  /** Votes per candidate, in CANDIDATES order, as transcribed by source A. */
  a: number[];
  /** Cells where source B disagrees: [candidate index, B's value]. */
  b: [number, number][];
}

export const CONSTITUENCIES: Constituency[] = [
  { seq: 1, name: "Janjanbureh", region: "Central River South", a: [657, 454, 97, 21, 31, 12], b: [] },
  { seq: 2, name: "Serekunda", region: "Kanifing", a: [7143, 1952, 727, 1927, 272, 56], b: [] },
  { seq: 3, name: "Kiang Central", region: "Lower River", a: [3496, 2469, 270, 42, 72, 52], b: [] },
  { seq: 4, name: "Jarra Central", region: "Lower River", a: [3303, 1313, 494, 50, 71, 60], b: [] },
  { seq: 5, name: "Banjul South", region: "Banjul", a: [3641, 857, 182, 565, 187, 19], b: [] },
  { seq: 6, name: "Banjul North", region: "Banjul", a: [3430, 1778, 186, 447, 165, 19], b: [] },
  { seq: 7, name: "Banjul Central", region: "Banjul", a: [4749, 1453, 306, 719, 260, 14], b: [] },
  { seq: 8, name: "Bundung", region: "Kanifing", a: [10542, 7132, 2225, 1310, 321, 81], b: [] },
  { seq: 9, name: "Kiang East", region: "Lower River", a: [2073, 2485, 61, 24, 43, 47], b: [[1,2085],[2,71]] },
  { seq: 10, name: "Kiang West", region: "Lower River", a: [2602, 6619, 200, 96, 64, 179], b: [] },
  { seq: 11, name: "Jarra East", region: "Lower River", a: [4778, 3805, 599, 121, 121, 100], b: [] },
  { seq: 12, name: "Niamina Dankunku", region: "Central River South", a: [2410, 543, 296, 67, 54, 48], b: [] },
  { seq: 13, name: "Niamina East", region: "Central River South", a: [7739, 2168, 1320, 384, 193, 179], b: [[0,7789]] },
  { seq: 14, name: "Niamina West", region: "Central River South", a: [2986, 890, 541, 87, 65, 78], b: [] },
  { seq: 15, name: "Central Baddibu", region: "North Bank", a: [3927, 3994, 606, 85, 76, 112], b: [] },
  { seq: 16, name: "Lower Baddibu", region: "North Bank", a: [3828, 3638, 433, 99, 83, 81], b: [] },
  { seq: 17, name: "Jokadu", region: "North Bank", a: [5980, 1702, 1716, 621, 217, 165], b: [] },
  { seq: 18, name: "Wuli West", region: "Upper River", a: [7489, 995, 872, 762, 126, 182], b: [[0,7469],[2,871],[4,217],[5,126]] },
  { seq: 19, name: "Sandu", region: "Upper River", a: [7605, 1590, 1889, 128, 189, 160], b: [] },
  { seq: 20, name: "Tumana", region: "Upper River", a: [11380, 2252, 774, 148, 134, 215], b: [] },
  { seq: 21, name: "Upper Fulladu West", region: "Central River South", a: [13264, 3890, 2992, 490, 449, 337], b: [[2,490]] },
  { seq: 22, name: "Talinding Kunjang", region: "Kanifing", a: [8624, 6242, 2280, 772, 310, 57], b: [] },
  { seq: 23, name: "Basse", region: "Upper River", a: [15904, 1777, 688, 229, 195, 151], b: [] },
  { seq: 24, name: "Jimara", region: "Upper River", a: [13105, 933, 4051, 246, 385, 340], b: [] },
  { seq: 25, name: "Kantora", region: "Upper River", a: [12112, 1474, 713, 296, 163, 283], b: [[1,933]] },
  { seq: 26, name: "Latrikunda Sabiji", region: "Kanifing", a: [15304, 10839, 4687, 1590, 639, 186], b: [[3,1190]] },
  { seq: 27, name: "Illiassa", region: "North Bank", a: [9282, 7179, 2023, 289, 475, 252], b: [[1,10839],[2,2083],[3,287]] },
  { seq: 28, name: "Wuli East", region: "Upper River", a: [7783, 881, 819, 1046, 115, 173], b: [] },
  { seq: 29, name: "Jarra West", region: "Lower River", a: [6441, 5862, 575, 101, 196, 185], b: [] },
  { seq: 30, name: "Bakau", region: "Kanifing", a: [5060, 5706, 612, 761, 357, 46], b: [[1,5076]] },
  { seq: 31, name: "Jeshwang", region: "Kanifing", a: [12854, 6791, 2187, 1873, 564, 83], b: [] },
  { seq: 32, name: "Upper Niumi", region: "North Bank", a: [3764, 3855, 1814, 355, 185, 196], b: [[0,8764]] },
  { seq: 33, name: "Lower Niumi", region: "North Bank", a: [17013, 4387, 2000, 748, 633, 313], b: [] },
  { seq: 34, name: "Sabach Sanjal", region: "North Bank", a: [8067, 1436, 861, 411, 327, 172], b: [[1,4387]] },
  { seq: 35, name: "Sami", region: "Central River North", a: [5496, 5638, 770, 167, 154, 177], b: [] },
  { seq: 36, name: "Lower Saloum", region: "Central River North", a: [6281, 710, 158, 225, 169, 74], b: [] },
  { seq: 37, name: "Lower Fulladu West", region: "Central River South", a: [11655, 3637, 1295, 278, 480, 279], b: [] },
  { seq: 38, name: "Upper Saloum", region: "Central River North", a: [7563, 408, 397, 139, 178, 97], b: [[4,478]] },
  { seq: 39, name: "Nianija", region: "Central River North", a: [3262, 918, 282, 63, 103, 46], b: [] },
  { seq: 40, name: "Niani", region: "Central River North", a: [7187, 2929, 1868, 171, 241, 214], b: [] },
  { seq: 41, name: "Serekunda West", region: "Kanifing", a: [20768, 9596, 4101, 3757, 1180, 158], b: [] },
  { seq: 42, name: "Busumbala", region: "West Coast", a: [20072, 19177, 6315, 1772, 757, 338], b: [] },
  { seq: 43, name: "Brikama North", region: "West Coast", a: [12983, 14551, 3781, 891, 677, 306], b: [[0,12973]] },
  { seq: 44, name: "Old Yundum", region: "West Coast", a: [25635, 8880, 6183, 2414, 1036, 344], b: [] },
  { seq: 45, name: "Foni Bondali", region: "West Coast", a: [2095, 287, 1785, 73, 102, 36], b: [] },
  { seq: 46, name: "Foni Jarrol", region: "West Coast", a: [2379, 721, 1472, 84, 173, 39], b: [[2,1072],[1,287],[4,103]] },
  { seq: 47, name: "Foni Kansala", region: "West Coast", a: [1710, 414, 6121, 149, 180, 80], b: [] },
  { seq: 48, name: "Kombo South", region: "West Coast", a: [25075, 20669, 7398, 1337, 1230, 507], b: [[0,25025]] },
  { seq: 49, name: "Foni Brefet", region: "West Coast", a: [3352, 1301, 3274, 194, 228, 69], b: [] },
  { seq: 50, name: "Foni Bintang", region: "West Coast", a: [2579, 1250, 5887, 166, 254, 71], b: [] },
  { seq: 51, name: "Brikama South", region: "West Coast", a: [14425, 11353, 6020, 794, 754, 296], b: [[1,11753],[5,295]] },
  { seq: 52, name: "Sanneh Mentereng", region: "West Coast", a: [21514, 18289, 4162, 2437, 1214, 260], b: [] },
  { seq: 53, name: "Kombo East", region: "West Coast", a: [10163, 7784, 4538, 416, 429, 228], b: [] },
];

export interface Correction {
  seq: number;
  name: string;
  cand: number;
  from: number;
  to: number;
}
export interface Reconciliation {
  corrections: Correction[];
  /** Per candidate: sum of A, gap to the IEC total, residual after corrections. */
  check: { sumA: number; gap: number; residual: number; unique: boolean }[];
}

/**
 * For each candidate, search the subsets of disputed cells (never more than a
 * few per candidate, so exhaustive search is cheap) for the smallest one whose
 * switch closes the gap to the national total.
 */
export function reconcile(rows: Constituency[], national: number[]): Reconciliation {
  const corrections: Correction[] = [];
  const check: Reconciliation["check"] = [];
  for (let c = 0; c < NC; c++) {
    const sumA = rows.reduce((s, r) => s + r.a[c], 0);
    const gap = national[c] - sumA;
    const opts = rows.flatMap((r) =>
      r.b.filter(([k]) => k === c).map(([, v]) => ({ seq: r.seq, name: r.name, from: r.a[c], to: v, d: v - r.a[c] }))
    );
    let best: typeof opts | null = null;
    let solutions = 0;
    for (let mask = 0; mask < 1 << opts.length; mask++) {
      const pick = opts.filter((_, i) => mask & (1 << i));
      if (pick.reduce((s, o) => s + o.d, 0) !== gap) continue;
      solutions++;
      if (!best || pick.length < best.length) best = pick;
    }
    const chosen = best ?? [];
    for (const o of chosen) corrections.push({ seq: o.seq, name: o.name, cand: c, from: o.from, to: o.to });
    check.push({ sumA, gap, residual: gap - chosen.reduce((s, o) => s + o.d, 0), unique: solutions === 1 });
  }
  corrections.sort((x, y) => x.seq - y.seq || x.cand - y.cand);
  return { corrections, check };
}

export const winnerOf = (v: number[]) => v.indexOf(Math.max(...v));
export const sum = (v: number[]) => v.reduce((s, x) => s + x, 0);
