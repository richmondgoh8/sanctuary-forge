export type RankMode = 'provisional' | 'measured';
export type DamageInputs = {
  rank: number | null; rankMode: RankMode; coefficient: number | null;
  strength: number | null; critChance: number | null; vulnerableUptime: number | null;
  otherAdditive: number | null; critAdditive: number | null; vulnerableAdditive: number | null;
  critGearPool: number | null; vulnerableGearPool: number | null; gearPool: number | null;
  critBase: number | null; vulnerableBase: number | null; critOnlyGlobal: number | null;
  vulnerableOnlyGlobal: number | null; otherGlobal: number | null;
  ramaladni: boolean; ramaladniRoll: number | null; currentFury: number | null; maxFury: number | null;
  weaponDamage: number | null; physicalBonus: number | null;
  closeDamage?: number | null; eliteDamage?: number | null; healthyDamage?: number | null; fortifiedDamage?: number | null; berserkingDamage?: number | null;
  weaponSpeed?: number | null; attackSpeedBonus?: number | null; furyRegen?: number | null; furyGeneration?: number | null; furyOnKill?: number | null;
};
export type Candidate = { id: string; name: string; slot: string; reviewed?: boolean; observedHitsPerSecond?: number | null; removed: Partial<Record<keyof DamageInputs, number>>; gained: Partial<Record<keyof DamageInputs, number>>; replace: Partial<DamageInputs>; };
export type Scenario = { fullFury: boolean; close?: boolean; elite?: boolean; healthy?: boolean; fortified?: boolean; berserking?: boolean; physical?: boolean };
export type Outcome = { status: 'complete'; change: number; index: number; breakdown: Record<string, number>; absoluteHit?: number } | { status: 'incomplete' | 'invalid'; reasons: string[] };
const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const positive = (n: unknown): n is number => finite(n) && n > 0;
export function validateDamage(x: DamageInputs): string[] {
  const errors: string[] = [];
  const required: (keyof DamageInputs)[] = ['rank','strength','critChance','vulnerableUptime','otherAdditive','critAdditive','vulnerableAdditive','critGearPool','vulnerableGearPool','gearPool','critBase','vulnerableBase','critOnlyGlobal','vulnerableOnlyGlobal','otherGlobal','ramaladniRoll','currentFury','maxFury'];
  for (const k of required) if (x[k] === null || x[k] === undefined) errors.push(`${String(k)} is required`);
  for (const k of ['rank','strength','critChance','vulnerableUptime','otherAdditive','critAdditive','vulnerableAdditive','critGearPool','vulnerableGearPool','gearPool','ramaladniRoll','currentFury','maxFury'] as const) if (x[k] !== null && !finite(x[k])) errors.push(`${k} must be finite`);
  if (x.rank !== null && (!Number.isInteger(x.rank) || x.rank < 1)) errors.push('rank must be a positive integer');
  for (const k of ['critChance','vulnerableUptime'] as const) if (finite(x[k]) && (x[k] < 0 || x[k] > 100)) errors.push(`${k} must be from 0 to 100%`);
  for (const k of ['critBase','vulnerableBase','critOnlyGlobal','vulnerableOnlyGlobal','otherGlobal'] as const) if (!positive(x[k])) errors.push(`${k} must be positive`);
  if (finite(x.strength) && x.strength < 0) errors.push('strength cannot be negative');
  if (finite(x.currentFury) && finite(x.maxFury) && (x.currentFury < 0 || x.maxFury < 0 || x.currentFury > x.maxFury)) errors.push('current Fury must be between zero and maximum Fury');
  if (x.ramaladni && finite(x.ramaladniRoll) && x.ramaladniRoll < 0) errors.push('Ramaladni roll cannot be negative');
  if (x.weaponDamage !== null && (!finite(x.weaponDamage) || x.weaponDamage <= 0)) errors.push('weapon damage must be positive when supplied');
  return [...new Set(errors)];
}
export function rankFactor(rank: number, mode: RankMode, coefficient?: number | null): number | null {
  if (!Number.isInteger(rank) || rank < 1) return null;
  if (mode === 'measured') return positive(coefficient) ? coefficient : null;
  return 1 + 0.1 * (rank - 1) + 0.05 * Math.floor(rank / 5);
}
export function expectation(x: DamageInputs, scenario: Scenario = {fullFury:false}): number {
  const c = (x.critChance ?? 0) / 100, v = (x.vulnerableUptime ?? 0) / 100;
  const contextualAdditive=(scenario.close?x.closeDamage??0:0)+(scenario.elite?x.eliteDamage??0:0)+(scenario.healthy?x.healthyDamage??0:0)+(scenario.fortified?x.fortifiedDamage??0:0)+(scenario.berserking?x.berserkingDamage??0:0)+(scenario.physical?x.physicalBonus??0:0);
  const A = 1 + ((x.otherAdditive ?? 0)+contextualAdditive) / 100, C = (x.critAdditive ?? 0) / 100, V = (x.vulnerableAdditive ?? 0) / 100;
  const Pc = 1 + (x.critGearPool ?? 0) / 100, Pv = 1 + (x.vulnerableGearPool ?? 0) / 100;
  const Mc = (x.critBase ?? 1.5) * (x.critOnlyGlobal ?? 1), Mv = (x.vulnerableBase ?? 1.2) * (x.vulnerableOnlyGlobal ?? 1);
  return (1-c)*(1-v)*A + c*(1-v)*(A+C)*Mc*Pc + (1-c)*v*(A+V)*Mv*Pv + c*v*(A+C+V)*Mc*Pc*Mv*Pv;
}
function adjusted(b: DamageInputs, c: Candidate): DamageInputs {
  const out = { ...b };
  for (const key of Object.keys(c.removed) as (keyof DamageInputs)[]) {
    const old = out[key], rem = c.removed[key];
    if (typeof old === 'number' && typeof rem === 'number') (out[key] as number) = old - rem;
  }
  for (const key of Object.keys(c.gained) as (keyof DamageInputs)[]) {
    const old = out[key], add = c.gained[key];
    if (typeof add === 'number') (out[key] as number) = (typeof old === 'number' ? old : 0) + add;
  }
  const result = { ...out, ...c.replace };
  if ('ramaladniRoll' in c.removed || 'ramaladniRoll' in c.gained || 'ramaladniRoll' in c.replace) result.ramaladni = (result.ramaladniRoll ?? 0) > 0;
  return result;
}
export function compare(baseline: DamageInputs, candidate: Candidate, scenario: Scenario = {fullFury:false}): Outcome {
  const cand = adjusted(baseline, candidate);
  const missing = [...validateDamage(baseline).map(e=>`Baseline: ${e}`), ...validateDamage(cand).map(e=>`Candidate: ${e}`)];
  if (missing.length) return { status: missing.some(x=>x.includes('must')||x.includes('cannot')) ? 'invalid' : 'incomplete', reasons: missing };
  if ((baseline.rankMode !== cand.rankMode) || (baseline.rankMode === 'measured' && cand.rankMode === 'measured' && (baseline.coefficient === null || cand.coefficient === null))) return {status:'incomplete',reasons:['Rank coefficients must use one comparable scale on both sides']};
  const bRank = rankFactor(baseline.rank!, baseline.rankMode, baseline.coefficient), cRank = rankFactor(cand.rank!, cand.rankMode, cand.coefficient);
  if (!bRank || !cRank) return {status:'incomplete',reasons:['Comparable rank coefficients are required']};
  if ((baseline.weaponDamage !== cand.weaponDamage) && (baseline.rankMode !== 'measured' || cand.rankMode !== 'measured')) return {status:'incomplete',reasons:['A weapon change requires measured comparable coefficients']};
  const bFury = scenario.fullFury ? baseline.maxFury! : baseline.currentFury!;
  const cFury = scenario.fullFury ? cand.maxFury! : (candidate.replace.currentFury ?? Math.min(baseline.currentFury!, cand.maxFury!));
  const ram = (x: DamageInputs, fury: number) => x.ramaladni ? 1 + fury * x.ramaladniRoll! / 100 : 1;
  const common = (x: DamageInputs, fury: number) => (1+x.strength!/1250) * ram(x,fury) * (1+x.gearPool!/100) * x.otherGlobal! * expectation(x,scenario);
  const b = common(baseline,bFury), c = common(cand,cFury);
  const weaponRatio = baseline.weaponDamage && cand.weaponDamage ? cand.weaponDamage / baseline.weaponDamage : 1;
  const ratio = (cRank / bRank) * (c / b) * weaponRatio;
  if (!positive(b) || !positive(c) || !finite(ratio)) return {status:'invalid',reasons:['Resulting damage index must be finite and positive']};
  const breakdown = { rank: cRank/bRank, strength: (1+cand.strength!/1250)/(1+baseline.strength!/1250), ramaladni: ram(cand,cFury)/ram(baseline,bFury), gearPool:(1+cand.gearPool!/100)/(1+baseline.gearPool!/100), otherGlobal:cand.otherGlobal!/baseline.otherGlobal!, expectation:expectation(cand,scenario)/expectation(baseline,scenario), weapon:weaponRatio };
  const absoluteRankFactor = cand.rankMode === 'provisional' ? rankFactor(cand.rank!, 'provisional') : 1;
  const absoluteHit = cand.coefficient && cand.weaponDamage && absoluteRankFactor ? cand.weaponDamage * cand.coefficient/100 * absoluteRankFactor * common(cand,cFury) : undefined;
  return {status:'complete',change:100*(ratio-1),index:b*ratio,breakdown,absoluteHit};
}
export type SurvivalInput = { hit:number|null; armorDR:number|null; resistanceDR:number|null; reductions:(number|null)[]; maxLife:number|null; life:number|null; barrier:number|null; scalar:number|null; damageType:string };
export function survival(x: SurvivalInput) {
  const vals=[x.hit,x.armorDR,x.resistanceDR,x.maxLife,x.life,x.barrier,x.scalar,...x.reductions];
  const missing=vals.some(v=>v===null || v===undefined);
  if(missing) return {status:'incomplete' as const,reasons:['Enter the hit and every observed mitigation/life input']};
  if(!positive(x.hit) || !finite(x.scalar) || x.scalar!<0 || !finite(x.maxLife)||x.maxLife!<=0 || !finite(x.life)||x.life!<0||x.life!>x.maxLife!||!finite(x.barrier)||x.barrier!<0||![x.armorDR,x.resistanceDR,...x.reductions].every(v=>finite(v)&&v!>=0&&v!<1)) return {status:'invalid' as const,reasons:['Hit and life values must be valid; each DR must be in [0, 1)']};
  const armor = x.armorDR as number, resistance = x.resistanceDR as number; const taken=(1-armor)*(1-resistance)*x.reductions.reduce<number>((p,d)=>p*(1-(d as number)),1), postHit=(x.hit as number)*(x.scalar as number)*taken, budget=(x.life as number)+(x.barrier as number), margin=budget-postHit;
  return {status:'complete' as const,taken,postHit,budget,margin,scenarioEffectiveHP:budget/taken,survives:margin>0};
}
export function marginal(base: DamageInputs, field: keyof DamageInputs, start: number, end: number, step = 1): {points:{x:number;y:number}[]; needed:number|null} {
  const points:{x:number;y:number}[]=[];
  const seed:Candidate={id:'m',name:'Marginal',slot:'',removed:{},gained:{},replace:{}};
  const baseResult=compare(base,seed);
  if(baseResult.status!=='complete') return {points,needed:null};
  for(let n=start;n<=end+1e-9;n+=step){ const c={...base,[field]:n} as DamageInputs; const r=compare(base,{...seed,replace:c}); if(r.status==='complete') points.push({x:n,y:r.change}); }
  const target=points.find(p=>p.y>=1); return {points,needed:target?.x ?? null};
}
