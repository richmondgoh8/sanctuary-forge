export type Proposal={line:string;field:string|null;value:number|null;unit:string;approved:boolean};

type Rule={pattern:RegExp;field:string;unit:string};
const amount='([+-]?\\s*[\\d,.]+)';
const rules:Rule[]=[
  {pattern:new RegExp(`^${amount}\\s*(?:%\\s*)?strength$`,'i'),field:'strength',unit:'points'},
  {pattern:new RegExp(`^${amount}\\s*%\\s*(?:critical strike chance|crit chance)$`,'i'),field:'critChance',unit:'percentage points'},
  {pattern:new RegExp(`^${amount}\\s*%\\s*(?:critical strike damage|crit damage)$`,'i'),field:'critAdditive',unit:'percentage points'},
  {pattern:new RegExp(`^${amount}\\s*%\\s*vulnerable damage$`,'i'),field:'vulnerableAdditive',unit:'percentage points'},
  {pattern:new RegExp(`^${amount}\\s*%\\s*(?:damage (?:to|vs\\.?|against) close(?: enemies)?|close damage)$`,'i'),field:'closeDamage',unit:'percentage points'},
  {pattern:new RegExp(`^${amount}\\s*%\\s*(?:damage (?:to|vs\\.?|against) elites?|elite damage)$`,'i'),field:'eliteDamage',unit:'percentage points'},
  {pattern:new RegExp(`^${amount}\\s*%\\s*damage while healthy$`,'i'),field:'healthyDamage',unit:'percentage points'},
  {pattern:new RegExp(`^${amount}\\s*%\\s*damage while fortified$`,'i'),field:'fortifiedDamage',unit:'percentage points'},
  {pattern:new RegExp(`^${amount}\\s*%\\s*damage while berserking$`,'i'),field:'berserkingDamage',unit:'percentage points'},
  {pattern:new RegExp(`^${amount}\\s*%\\s*(?:physical damage|damage with physical)$`,'i'),field:'physicalBonus',unit:'percentage points'},
  {pattern:new RegExp(`^${amount}\\s*%\\s*(?:attack speed|increased attack speed)$`,'i'),field:'attackSpeedBonus',unit:'percentage points'},
  {pattern:new RegExp(`^${amount}\\s*(?:weapon speed)$`,'i'),field:'weaponSpeed',unit:'attacks per second'},
  {pattern:new RegExp(`^${amount}\\s*(?:average )?(?:bludgeoning )?weapon damage$`,'i'),field:'weaponDamage',unit:'damage'},
  {pattern:new RegExp(`^${amount}\\s*(?:maximum fury|max fury)$`,'i'),field:'maxFury',unit:'points'},
  {pattern:new RegExp(`^${amount}\\s*(?:ranks? to whirlwind|whirlwind ranks?)$`,'i'),field:'rank',unit:'ranks'},
  {pattern:new RegExp(`^${amount}\\s*(?:fury regeneration|fury regen|fury per second)$`,'i'),field:'furyRegen',unit:'Fury per second'},
  {pattern:new RegExp(`^${amount}\\s*%?\\s*(?:fury generation|fury generated)$`,'i'),field:'furyGeneration',unit:'percentage points'},
  {pattern:new RegExp(`^${amount}\\s*(?:fury on kill|fury per kill)$`,'i'),field:'furyOnKill',unit:'Fury'},
  {pattern:new RegExp(`^(?:critical strike chance|crit chance)\\s*${amount}\\s*%$`,'i'),field:'critChance',unit:'percentage points'},
  {pattern:new RegExp(`^(?:critical strike damage|crit damage)\\s*${amount}\\s*%$`,'i'),field:'critAdditive',unit:'percentage points'},
  {pattern:new RegExp(`^(?:damage to close enemies|damage vs\\.? close)\\s*${amount}\\s*%$`,'i'),field:'closeDamage',unit:'percentage points'},
  {pattern:new RegExp(`^(?:damage to elites?|damage vs\\.? elites?)\\s*${amount}\\s*%$`,'i'),field:'eliteDamage',unit:'percentage points'},
  {pattern:new RegExp(`^(?:attack speed|increased attack speed)\\s*${amount}\\s*%$`,'i'),field:'attackSpeedBonus',unit:'percentage points'},
  {pattern:new RegExp(`^strength\\s*${amount}$`,'i'),field:'strength',unit:'points'},
  {pattern:new RegExp(`^vulnerable damage\\s*${amount}\\s*%$`,'i'),field:'vulnerableAdditive',unit:'percentage points'},
  {pattern:new RegExp(`^damage while healthy\\s*${amount}\\s*%$`,'i'),field:'healthyDamage',unit:'percentage points'},
  {pattern:new RegExp(`^damage while fortified\\s*${amount}\\s*%$`,'i'),field:'fortifiedDamage',unit:'percentage points'},
  {pattern:new RegExp(`^damage while berserking\\s*${amount}\\s*%$`,'i'),field:'berserkingDamage',unit:'percentage points'},
  {pattern:new RegExp(`^(?:physical damage|damage with physical)\\s*${amount}\\s*%$`,'i'),field:'physicalBonus',unit:'percentage points'},
  {pattern:new RegExp(`^(?:all damage|damage)\\s*${amount}\\s*%$`,'i'),field:'otherAdditive',unit:'percentage points'},
  {pattern:new RegExp(`^(?:maximum fury|max fury)\\s*${amount}$`,'i'),field:'maxFury',unit:'points'},
  {pattern:new RegExp(`^(?:ranks? to whirlwind|whirlwind ranks?)\\s*${amount}$`,'i'),field:'rank',unit:'ranks'},
  {pattern:new RegExp(`^(?:fury regeneration|fury regen|fury per second)\\s*${amount}$`,'i'),field:'furyRegen',unit:'Fury per second'},
  {pattern:new RegExp(`^(?:fury generation|fury generated)\\s*${amount}\\s*%?$`,'i'),field:'furyGeneration',unit:'percentage points'},
  {pattern:new RegExp(`^(?:fury on kill|fury per kill)\\s*${amount}$`,'i'),field:'furyOnKill',unit:'Fury'},
  {pattern:new RegExp(`^${amount}\\s*%\\s*(?:all damage|damage)$`,'i'),field:'otherAdditive',unit:'percentage points'},
];
function numberFrom(text:string):number|null{const value=Number(text.replaceAll(' ','').replaceAll(',',''));return Number.isFinite(value)?value:null;}
export function parseTooltip(text:string):Proposal[]{return text.split(/\r?\n/).filter(x=>x.trim()).map(line=>{const normalized=line.trim().replace(/[•·]/g,' ').replace(/\s+/g,' ');for(const rule of rules){const match=normalized.match(rule.pattern);if(match){return {line,field:rule.field,value:numberFrom(match[1]),unit:rule.unit,approved:false};}}return {line,field:null,value:null,unit:'unresolved',approved:false};});}
