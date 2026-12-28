export type Proposal = { line: string; field: string | null; value: number | null; unit: string; approved: boolean };
type Rule = { pattern: RegExp; field: string; unit: string };
const amount = '([+-]?\\s*[\\d,.]+)';
const rules: Rule[] = [
  { pattern: new RegExp(`${amount}\\s*(?:%\\s*)?strength\\b`, 'i'), field: 'strength', unit: 'points' },
  { pattern: new RegExp(`${amount}\\s*%\\s*(?:critical strike chance|crit chance)\\b`, 'i'), field: 'critChance', unit: 'percentage points' },
  { pattern: new RegExp(`(?:x\\s*)?${amount}\\s*%\\s*critical strike damage multiplier\\b`, 'i'), field: 'critGearPool', unit: 'multiplicative percent' },
  { pattern: new RegExp(`${amount}\\s*%\\s*(?:critical strike damage|crit damage)\\b`, 'i'), field: 'critAdditive', unit: 'percentage points' },
  { pattern: new RegExp(`${amount}\\s*%\\s*vulnerable damage\\b`, 'i'), field: 'vulnerableAdditive', unit: 'percentage points' },
  { pattern: new RegExp(`${amount}\\s*%\\s*(?:damage (?:to|vs\\.?|against) close(?: enemies)?|close damage)\\b`, 'i'), field: 'closeDamage', unit: 'percentage points' },
  { pattern: new RegExp(`${amount}\\s*%\\s*(?:damage (?:to|vs\\.?|against) elites?|elite damage)\\b`, 'i'), field: 'eliteDamage', unit: 'percentage points' },
  { pattern: new RegExp(`${amount}\\s*%\\s*damage while healthy\\b`, 'i'), field: 'healthyDamage', unit: 'percentage points' },
  { pattern: new RegExp(`${amount}\\s*%\\s*damage while fortified\\b`, 'i'), field: 'fortifiedDamage', unit: 'percentage points' },
  { pattern: new RegExp(`${amount}\\s*%\\s*damage while berserking\\b`, 'i'), field: 'berserkingDamage', unit: 'percentage points' },
  { pattern: new RegExp(`${amount}\\s*%\\s*(?:physical damage|damage with physical)\\b`, 'i'), field: 'physicalBonus', unit: 'percentage points' },
  { pattern: new RegExp(`${amount}\\s*%\\s*(?:attack speed|increased attack speed)\\b`, 'i'), field: 'attackSpeedBonus', unit: 'percentage points' },
  { pattern: new RegExp(`${amount}\\s*(?:attacks? per second|weapon speed)\\b`, 'i'), field: 'weaponSpeed', unit: 'attacks per second' },
  { pattern: new RegExp(`${amount}\\s*(?:average )?(?:bludgeoning )?weapon damage\\b`, 'i'), field: 'weaponDamage', unit: 'damage' },
  { pattern: new RegExp(`${amount}\\s*(?:maximum fury|max(?:imum)? resource)\\b`, 'i'), field: 'maxFury', unit: 'points' },
  { pattern: new RegExp(`${amount}\\s*(?:ranks? to whirlwind|whirlwind ranks?)\\b`, 'i'), field: 'rank', unit: 'ranks' },
  { pattern: new RegExp(`${amount}\\s*(?:fury regeneration|fury regen|fury per second)\\b`, 'i'), field: 'furyRegen', unit: 'Fury per second' },
  { pattern: new RegExp(`${amount}\\s*%?\\s*(?:fury generation|fury generated)\\b`, 'i'), field: 'furyGeneration', unit: 'percentage points' },
  { pattern: new RegExp(`${amount}\\s*(?:fury on kill|fury per kill)\\b`, 'i'), field: 'furyOnKill', unit: 'Fury' },
  { pattern: new RegExp(`(?:critical strike chance|crit chance)\\s*${amount}\\s*%`, 'i'), field: 'critChance', unit: 'percentage points' },
  { pattern: new RegExp(`(?:critical strike damage|crit damage)\\s*${amount}\\s*%`, 'i'), field: 'critAdditive', unit: 'percentage points' },
  { pattern: new RegExp(`(?:damage to close enemies|damage vs\\.? close)\\s*${amount}\\s*%`, 'i'), field: 'closeDamage', unit: 'percentage points' },
  { pattern: new RegExp(`(?:damage to elites?|damage vs\\.? elites?)\\s*${amount}\\s*%`, 'i'), field: 'eliteDamage', unit: 'percentage points' },
  { pattern: new RegExp(`(?:attack speed|increased attack speed)\\s*${amount}\\s*%`, 'i'), field: 'attackSpeedBonus', unit: 'percentage points' },
  { pattern: new RegExp(`(?:all damage|damage)\\s*${amount}\\s*%`, 'i'), field: 'otherAdditive', unit: 'percentage points' },
  { pattern: new RegExp(`(?:strength)\\s*${amount}`, 'i'), field: 'strength', unit: 'points' },
  { pattern: new RegExp(`(?:vulnerable damage)\\s*${amount}\\s*%`, 'i'), field: 'vulnerableAdditive', unit: 'percentage points' },
  { pattern: new RegExp(`(?:damage while healthy)\\s*${amount}\\s*%`, 'i'), field: 'healthyDamage', unit: 'percentage points' },
  { pattern: new RegExp(`(?:damage while fortified)\\s*${amount}\\s*%`, 'i'), field: 'fortifiedDamage', unit: 'percentage points' },
  { pattern: new RegExp(`(?:damage while berserking)\\s*${amount}\\s*%`, 'i'), field: 'berserkingDamage', unit: 'percentage points' },
  { pattern: new RegExp(`(?:physical damage|damage with physical)\\s*${amount}\\s*%`, 'i'), field: 'physicalBonus', unit: 'percentage points' },
  { pattern: new RegExp(`(?:all damage|damage)\\s*${amount}\\s*%`, 'i'), field: 'otherAdditive', unit: 'percentage points' },
  { pattern: new RegExp(`(?:maximum fury|max(?:imum)? resource)\\s*${amount}`, 'i'), field: 'maxFury', unit: 'points' },
  { pattern: new RegExp(`(?:ranks? to whirlwind|whirlwind ranks?)\\s*${amount}`, 'i'), field: 'rank', unit: 'ranks' },
  { pattern: new RegExp(`(?:fury regeneration|fury regen|fury per second)\\s*${amount}`, 'i'), field: 'furyRegen', unit: 'Fury per second' },
  { pattern: new RegExp(`(?:fury generation|fury generated)\\s*${amount}\\s*%?`, 'i'), field: 'furyGeneration', unit: 'percentage points' },
  { pattern: new RegExp(`(?:fury on kill|fury per kill)\\s*${amount}`, 'i'), field: 'furyOnKill', unit: 'Fury' },
];
function numberFrom(text: string): number | null { const value = Number(text.replaceAll(' ', '').replaceAll(',', '')); return Number.isFinite(value) ? value : null; }
function proposal(line: string): Proposal {
  const normalized = line.trim().replace(/[•·◇◆✦✧]/g, ' ').replace(/\s+/g, ' ');
  for (const rule of rules) { const match = normalized.match(rule.pattern); if (match) return { line, field: rule.field, value: numberFrom(match[1]), unit: rule.unit, approved: false }; }
  return { line, field: null, value: null, unit: 'unresolved', approved: false };
}
export function parseTooltip(text: string): Proposal[] {
  const lines: string[] = [];
  for (const line of text.split(/\r?\n/).filter(line => line.trim())) {
    if (/^multiplier\s*$/i.test(line.trim()) && /critical strike damage/i.test(lines.at(-1) ?? '')) lines[lines.length - 1] += ' Multiplier';
    else lines.push(line);
  }
  const hasDamageRange = /[\d,]+(?:\.\d+)?\s*[-–]\s*[\d,]+(?:\.\d+)?\s*\]?\s*damage per hit/i.test(text);
  const proposals = lines.map(line => {
    const range = line.match(/([\d,]+(?:\.\d+)?)\s*[-–]\s*([\d,]+(?:\.\d+)?)\s*\]?\s*damage per hit/i);
    if (range) {
      const min = numberFrom(range[1]!)!, max = numberFrom(range[2]!)!;
      return { line, field: 'weaponDamage', value: (min + max) / 2, unit: 'average damage per hit', approved: false };
    }
    if (hasDamageRange && /weapon damage/i.test(line)) return { line, field: null, value: null, unit: 'included in damage-per-hit range', approved: false };
    return proposal(line);
  });
  const joined = lines.join(' ').replace(/\s+/g, ' ');
  const ramaladni = joined.match(/skills deal\s*([\d,.]+)\s*%.*?increased damage per point of fury/i);
  if (ramaladni) proposals.push({ line: lines.filter(line => /skills deal|increased damage per point of fury|you have, but|fury drains per second|second while in combat/i.test(line)).join(' '), field: 'ramaladniRoll', value: numberFrom(ramaladni[1]!), unit: 'percentage points per Fury', approved: false });
  return proposals.filter(item => item.field !== null && !['weaponDamage','weaponSpeed','attackSpeedBonus','ramaladniRoll','closeDamage','eliteDamage','healthyDamage','fortifiedDamage','berserkingDamage','furyRegen','furyGeneration','furyOnKill'].includes(item.field));
}

export function extractItemName(text: string): string | null {
  const lines = text.split(/\r?\n/).map(line => line.replace(/[•·◇◆✦✧]/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
  const ignored = /^(?:ancestral|sacred|unique|legendary|rare|magic|common|mythic|normal|ancestral unique|ancestral legendary|unique|legendary|rare|magic|common|mythic)(?:\s+(?:unique|legendary|sword|axe|mace|gloves|helm|chest armor|pants|boots|ring|amulet|dagger|polearm|two-handed|one-handed|weapon))*$/i;
  const name: string[] = [];
  for (const line of lines.slice(0, 5)) {
    if (/item power|damage per second|damage per hit|attacks? per second|empty socket/i.test(line) || ignored.test(line) || proposal(line).field !== null) break;
    if (/^\d[\d,]*\s/.test(line) || line.length > 48) break;
    name.push(line);
  }
  const result = name.join(' ').replace(/\s+/g, ' ').trim();
  return result && result.length <= 72 ? result : null;
}
