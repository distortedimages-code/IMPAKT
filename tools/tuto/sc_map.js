// Tuto: assign M1 to the filter with the mouse (MAP latched), then see it on MOD
module.exports = {
  run: async ({ click, drag, wait }) => {
    await wait(900);
    await click('#play', { ms: 900 });                       // the beat
    await wait(1600);
    await click('#ptabs .ptab[data-tab="tn"]', { ms: 800 });                 // the TONE page: the filter
    await wait(1400);
    await click('#mkeysT .mkey[data-m="0"]', { ms: 900 });   // M1 touched: MAP M1
    await wait(1500);
    await drag('#k-FLT .knob:has(.lt:text-is("FREQ")) svg', 0, 70, { ms: 900, dur: 1400 });   // FREQ turned: the route
    await wait(2200);
    await click('#mapok', { ms: 900 });                      // OK
    await wait(1200);
    await click('#ptabs .ptab[data-tab="md"]', { ms: 900 });                  // MOD: M1 moving, its route
    await wait(2500);
    await drag('#k-LFO1 .knob:has(.lt:text-is("RATE")) svg', 0, -40, { ms: 900, dur: 1200 });  // M1 quicker
    await wait(2800);
    await click('#play', { ms: 900 });                       // stop
    await wait(1200);
  },
};
