/**
 * The projection engine of the gambia-population-projection repository, ported
 * from src/independent_projection.py, so the page works out its own figures.
 * Every step is the same: a life table for each sex and year, everyone one year
 * older, births from the women of each age, then migration. Checked against the
 * Python in scripts/check-projection.mjs.
 */
import model from "./viz/model.json" with { type: "json" };

export interface Choices {
  /** The population it starts from. */
  start: "census" | "un";
  /** Children per woman in 2074. The path bends evenly towards it. */
  births: number;
  /** How fast death rates fall. 1 is the trend from 1950 to 2023. */
  health: number;
  /** Net migration, as a multiple of the UN's central path. */
  moving: number;
}

export const YEARS = model.tfr.length;
export const CENTRAL: Choices = { start: "census", births: model.tfr[YEARS - 1], health: 1, moving: 1 };
/** Net migrants a year, averaged over the projection. */
export const MOVING = model.mig.reduce((a, b) => a + b, 0) / YEARS;

const A = 101;
type Sex = typeof model.F;

/** Person-years lived at each age by a cohort of one, from the year's death rates. */
function lifeTable(s: Sex, k: number, female: boolean, L: Float64Array): number {
  let l = 1, m = 0;
  for (let a = 0; a < A; a++) {
    m = Math.exp(s.ax[a] + s.bx[a] * k);
    if (a === A - 1) { L[a] = l / m; break; }
    const ax = a ? 0.5 : female ? (m < 0.107 ? 0.053 + 2.8 * m : 0.35) : m < 0.107 ? 0.045 + 2.684 * m : 0.33;
    const q = Math.min(1, Math.max(0, m / (1 + (1 - ax) * m)));
    const next = l * (1 - q);
    L[a] = next + ax * (l - next);
    l = next;
  }
  return Math.exp(-m);
}

const Lf = new Float64Array(A), Lm = new Float64Array(A), nf = new Float64Array(A), nm = new Float64Array(A);

/** One draw of chance: two drifts, then a shock for each sex and for births in each year. */
export const DRAWS = 2 + 3 * YEARS;

export interface Year { total: number; young: number; old: number; life: number }
/** Women and men at each age, 0 to 100 and over. */
export interface Ages { f: number[]; m: number[] }
export const CENSUS: Ages = { f: model.f, m: model.m };

/** One future. Without `z` it is the central path; with it, one possible world. */
export function project(c: Choices, z?: Float32Array, at = 0, end?: (ages: Ages) => void): Year[] {
  const f = Float64Array.from(c.start === "census" ? model.f : model.unF);
  const m = Float64Array.from(c.start === "census" ? model.m : model.unM);
  const out: Year[] = [];
  let kf = model.F.k0, km = model.M.k0;
  const df = model.F.drift * c.health + (z ? z[at] * model.F.se : 0);
  const dm = model.M.drift * c.health + (z ? z[at + 1] * model.M.se : 0);
  for (let h = 0; h < YEARS; h++) {
    kf += df + (z ? z[at + 2 + h] * model.F.sigma : 0);
    km += dm + (z ? z[at + 2 + YEARS + h] * model.M.sigma : 0);
    const openF = lifeTable(model.F, kf, true, Lf), openM = lifeTable(model.M, km, false, Lm);
    let allF = 0, allM = 0, movers = 0, mothers = 0;
    for (let a = 0; a < A; a++) {
      nf[a] = a ? (f[a - 1] * Lf[a]) / Lf[a - 1] : 0;
      nm[a] = a ? (m[a - 1] * Lm[a]) / Lm[a - 1] : 0;
      if (a === A - 1) { nf[a] += f[a] * openF; nm[a] += m[a] * openM; }
      mothers += model.pasfr[a] * 0.5 * (f[a] + nf[a]);
      allF += f[a];
      allM += m[a];
      if (a <= 64) movers += f[a] + m[a];
    }
    const tfr = Math.max(0.5, model.tfr[h] + ((c.births - CENTRAL.births) * (h + 1)) / YEARS + (z ? z[at + 2 + 2 * YEARS + h] * model.tfrSd[h] : 0));
    const births = mothers * tfr;
    nf[0] = (births / (1 + model.srb)) * Lf[0];
    nm[0] = ((births * model.srb) / (1 + model.srb)) * Lm[0];
    const net = (model.mig[h] * c.moving) / movers, women = allF / (allF + allM);
    let total = 0, young = 0, old = 0, life = 0;
    for (let a = 0; a < A; a++) {
      const move = a <= 64 ? net * (f[a] + m[a]) : 0;
      f[a] = Math.max(0, nf[a] + move * women);
      m[a] = Math.max(0, nm[a] + move * (1 - women));
      const p = f[a] + m[a];
      total += p;
      if (a < 15) young += p;
      else if (a > 64) old += p;
      life += (Lf[a] + Lm[a]) / 2;
    }
    const work = (total - young - old) / 100;
    out.push({ total, young: young / work, old: old / work, life });
  }
  end?.({ f: [...f], m: [...m] });
  return out;
}

/** The same draws every time, so two runs differ only by what was assumed. */
export function chance(runs: number): Float32Array {
  const z = new Float32Array(runs * DRAWS);
  let s = 2074;
  const u = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < z.length; i += 2) {
    const r = Math.sqrt(-2 * Math.log(1 - u())), a = 2 * Math.PI * u();
    z[i] = r * Math.cos(a);
    if (i + 1 < z.length) z[i + 1] = r * Math.sin(a);
  }
  return z;
}
