import { describe, expect, it } from 'vitest';
import { compare, survival, type Candidate, type DamageInputs } from './core';
const base:DamageInputs={rank:29,rankMode:'provisional',coefficient:null,strength:1250,critChance:50,vulnerableUptime:50,otherAdditive:100,critAdditive:100,vulnerableAdditive:100,critGearPool:0,vulnerableGearPool:0,gearPool:0,critBase:1.5,vulnerableBase:1.2,critOnlyGlobal:1,vulnerableOnlyGlobal:1,otherGlobal:1,ramaladni:false,ramaladniRoll:.4,currentFury:100,maxFury:150,weaponDamage:null,physicalBonus:0};
const cand=(replace:Partial<DamageInputs>={},gained:Candidate['gained']={},removed:Candidate['removed']={}):Candidate=>({id:'x',name:'X',slot:'Ring',replace,gained,removed});
describe('damage model acceptance',()=>{
 it('ties identical complete candidates',()=>{const r=compare(base,cand());expect(r.status).toBe('complete');if(r.status==='complete')expect(r.change).toBe(0);});
 it('models Strength 1250 to 2500 as +50%',()=>{const r=compare(base,cand({strength:2500}));expect(r.status).toBe('complete');if(r.status==='complete')expect(r.change).toBeCloseTo(50,8);});
 it('models provisional rank 29 to 32',()=>{const r=compare(base,cand({rank:32}));expect(r.status).toBe('complete');if(r.status==='complete')expect(r.change).toBeCloseTo(100*(4.4/4.05-1),8);});
 it('compares measured coefficients on the same scale',()=>{const b={...base,rankMode:'measured' as const,coefficient:100};const r=compare(b,cand({rankMode:'measured',coefficient:110}));expect(r.status).toBe('complete');if(r.status==='complete')expect(r.change).toBeCloseTo(10,8);});
 it('has no critical additive effect without critical chance',()=>{const b={...base,critChance:0};const r=compare(b,cand({}, {critAdditive:100}));expect(r.status).toBe('complete');if(r.status==='complete')expect(r.change).toBeCloseTo(0,8);});
 it('applies separate critical and vulnerable pools multiplicatively',()=>{const b={...base,critChance:100,vulnerableUptime:100,critGearPool:7000,vulnerableGearPool:279};const c=compare(b,cand({}, {critGearPool:100}));const v=compare(b,cand({}, {vulnerableGearPool:100}));expect(c.status).toBe('complete');expect(v.status).toBe('complete');if(c.status==='complete')expect(c.change).toBeCloseTo(100/71,6);if(v.status==='complete')expect(v.change).toBeCloseTo(100/3.79,6);});
 it('uses current fury immediately and full fury only in scenario',()=>{const b={...base,ramaladni:true,currentFury:100,maxFury:150};const c=cand({maxFury:175});const immediate=compare(b,c);const full=compare(b,c,{fullFury:true});expect(immediate.status).toBe('complete');expect(full.status).toBe('complete');if(immediate.status==='complete')expect(immediate.change).toBeCloseTo(0,8);if(full.status==='complete')expect(full.change).toBeCloseTo(6.25,8);});
 it('withholds winner for missing baseline input',()=>{expect(compare({...base,strength:null},cand()).status).toBe('incomplete');});
});
describe('survival sandbox acceptance',()=>{
 const input={hit:1000,armorDR:.5,resistanceDR:.2,reductions:[0],maxLife:500,life:401,barrier:0,scalar:1,damageType:'Physical'};
 it('calculates post-hit and strict survival margin',()=>{const r=survival(input);expect(r.status).toBe('complete');if(r.status==='complete'){expect(r.postHit).toBe(400);expect(r.survives).toBe(true);}const fail=survival({...input,life:400});expect(fail.status).toBe('complete');if(fail.status==='complete')expect(fail.survives).toBe(false);});
});
