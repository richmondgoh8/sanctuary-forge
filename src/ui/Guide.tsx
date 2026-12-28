const FAQ: { q: string; a: string }[] = [
  {
    q: 'Whirlwind core skill rank vs Maximum Resource: which is better?',
    a: 'It depends on your Ramaladni roll. In this calculator, extra Whirlwind ranks always raise damage through the skill rank factor, while extra Maximum Resource only adds damage when you wear Ramaladni\'s Magnum Opus (roll above 0%), because its bonus scales with Resource. Enter your rank, roll and Maximum Resource on the Upgrade tab to see both gains side by side and which one wins.',
  },
  {
    q: 'How much damage does Maximum Resource give with Ramaladni\'s Magnum Opus?',
    a: 'The modeled bonus is 1 + Maximum Resource × roll% ÷ 100. For example, 250 Maximum Resource with a 0.40% roll gives a ×2.0 multiplier; every extra 10 Resource at that roll adds about 4% of the base. The roll range used here is 0.35–0.50% per point of Resource. Put your own roll in once; equipment screenshots never overwrite it.',
  },
  {
    q: 'How is Whirlwind skill rank modeled?',
    a: 'The skill rank factor is a provisional estimate: each rank adds about 10% of the rank-1 value and every fifth rank adds a further 5%. It is not a confirmed in-game formula, so treat results as a guide to the better upgrade rather than exact numbers.',
  },
  {
    q: 'How do I compare Barbarian gear for Whirlwind DPS?',
    a: 'Open the DPS tab, edit the example build to match your character, then paste a screenshot of your equipped item and of each item you want to compare. Supported affixes such as Strength, Maximum Resource, Critical Strike Damage and Vulnerable Damage are read automatically, and every other item shows its DPS change against the one you mark Equipped.',
  },
  {
    q: 'Are my screenshots uploaded anywhere?',
    a: 'No. Item screenshots are read with OCR inside your browser and never leave your device. Your build is saved in local storage, and a share link only contains the build you choose to share.',
  },
  {
    q: 'How accurate are the numbers?',
    a: 'They are estimates. The example build, the simulated 2.5 hits per second and the rank factor are illustrative, and several mechanics are still unverified. Sanctuary Forge is a fan-made tool and is not affiliated with or endorsed by Blizzard Entertainment. Diablo is a trademark of Blizzard Entertainment.',
  },
];

export function Guide() {
  return (
    <section class="guide" aria-labelledby="guide-title">
      <h2 id="guide-title">Whirlwind Barbarian guide: core skill rank vs Maximum Resource</h2>
      <p>
        Sanctuary Forge is a free Diablo 4 Whirlwind Barbarian calculator. Use it to decide whether to put points into the Whirlwind core skill rank
        or into Maximum Resource, and to compare gear pieces by estimated DPS without a spreadsheet.
      </p>
      <div class="faq">
        {FAQ.map(item => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
