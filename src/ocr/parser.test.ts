import { describe, expect, it } from 'vitest';
import { parseTooltip } from './parser';

describe('item tooltip parser',()=>{
  it('recognizes core, conditional, speed, Fury and rank affixes in pasted tooltip lines',()=>{
    const proposals=parseTooltip([
      '+120 Strength',
      '+4.0% Critical Strike Chance',
      '+15% Critical Strike Damage',
      '+12% Vulnerable Damage',
      '+8% Damage to Close Enemies',
      '+10% Damage to Elites',
      '+5% Damage while Healthy',
      '+6% Damage while Fortified',
      '+7% Damage while Berserking',
      '+9% Physical Damage',
      '+4.5% Attack Speed',
      '+20 Maximum Fury',
      '+3 Ranks to Whirlwind',
      '+2 Fury Regeneration',
      '+10% Fury Generation',
      '+3 Fury on Kill',
      'Unknown tooltip line',
    ].join('\n'));
    expect(proposals.map(p=>p.field)).toEqual([
      'strength','critChance','critAdditive','vulnerableAdditive','closeDamage','eliteDamage','healthyDamage','fortifiedDamage','berserkingDamage','physicalBonus','attackSpeedBonus','maxFury','rank','furyRegen','furyGeneration','furyOnKill',null,
    ]);
    expect(proposals.slice(0,3).map(p=>p.value)).toEqual([120,4,15]);
    expect(proposals.every(p=>!p.approved)).toBe(true);
  });
  it('recognizes label-first tooltip formatting and preserves unknown lines',()=>{
    const proposals=parseTooltip('Critical Strike Chance +5.5%\nDamage vs. Close +12%\nStrength +100\nRanks to Whirlwind +3\nMaximum Fury +20\nNot a known affix');
    expect(proposals.map(p=>p.field)).toEqual(['critChance','closeDamage','strength','rank','maxFury',null]);
    expect(proposals[0].value).toBe(5.5);
    expect(proposals[5].line).toBe('Not a known affix');
  });
});
