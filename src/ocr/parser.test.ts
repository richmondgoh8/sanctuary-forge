import { describe, expect, it } from 'vitest';
import { extractItemName, parseTooltip } from './parser';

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
      'strength','critChance','critAdditive','vulnerableAdditive','physicalBonus','maxFury','rank',
    ]);
    expect(proposals.slice(0,3).map(p=>p.value)).toEqual([120,4,15]);
    expect(proposals.every(p=>!p.approved)).toBe(true);
  });
  it('recognizes modeled label-first stats and hides unsupported lines',()=>{
    const proposals=parseTooltip('Critical Strike Chance +5.5%\nDamage vs. Close +12%\nStrength +100\nRanks to Whirlwind +3\nMaximum Fury +20\nNot a known affix');
    expect(proposals.map(p=>p.field)).toEqual(['critChance','strength','rank','maxFury']);
    expect(proposals[0].value).toBe(5.5);
  });
  it('reads the full Ramaladni tooltip OCR, including wrapped power and weapon values',()=>{
    const proposals=parseTooltip([
      "RAMALADNI'S MAGNUM",
      '@®PUS',
      'Ancestral Unique Sword $ i',
      '900 Item Power',
      '1,879 Damage Per Second',
      '{-0[1,393 - 2,023] Damage per Hit',
      '| 01.10 Attacks per Second (Fast)',
      '4 +138 Weapon Damage',
      '+ +162 Strength',
      '3* +25 Maximum Resource',
      '* x31% Critical Strike Damage',
      'Multiplier',
      '+ Skills deal 0.45%]x] [0.35 - 0.50]%',
      'increased damage per point of Fury',
      'you have, but 7% Fury Drains per',
      'second while in combat.',
      'CC Empty Socket',
    ].join('\n'));
    const recognized=proposals.filter(p=>p.field).map(p=>[p.field,p.value]);
    expect(recognized).toEqual([
      ['strength',162],['maxFury',25],['critGearPool',31],
    ]);
    expect(proposals.some(p=>p.line.includes('Damage per Hit')||p.line.includes('Attacks per Second')||p.line.includes('+138 Weapon Damage'))).toBe(false);
    expect(extractItemName([
      "RAMALADNI'S MAGNUM",
      'OPUS',
      'Ancestral Unique Sword',
      '900 Item Power',
      '1,879 Damage Per Second',
    ].join('\n'))).toBe("Ramaladni's Magnum Opus");
  });
  it('cleans noisy OCR in the item name: stray glyphs, ornament O, rarity line with trailing noise',()=>{
    const ocr=["RAMALADNI'S MAGNUM 7",'@®PUS /','Ancestral Unique Sword iV','900 Item Power','CR (©','1,879 Damage Per Second'].join('\n');
    expect(extractItemName(ocr)).toBe("Ramaladni's Magnum Opus");
    expect(extractItemName(['Harlequin Crest','Ancestral Unique Helm iV','925 Item Power'].join('\n'))).toBe('Harlequin Crest');
    expect(extractItemName(['Gloves of the Mauler','Sacred Rare Gloves','800 Item Power'].join('\n'))).toBe('Gloves of the Mauler');
  });
  it('keeps punctuation and titles that start with a rarity word',()=>{
    expect(extractItemName(['"Fury" Gloves','Sacred Rare Gloves','800 Item Power'].join('\n'))).toBe('"Fury" Gloves');
    expect(extractItemName(['Magic Mirror','Ancestral Unique Ring','900 Item Power'].join('\n'))).toBe('Magic Mirror');
  });
});
