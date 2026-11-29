// AFX take 0: the machine picker open, the pointer running over the 47 machines
module.exports = {
  state: '../afx1.json',
  setup: async a => { await a.eval(() => { const I = window.__impakt; I.selectTrack(0); I.renderAll(); }); await a.wait(600); },
  run: async a => {
    a.mark('open'); await a.click('#mid', { ms: 500 });
    await a.wait(400); a.mark('sweep');
    const rows = [225, 310, 395, 480, 565, 650, 735], cols = [296, 407, 518, 628, 739, 850, 960, 1071];
    for (let r = 0; r < rows.length; r++) for (let k = 0; k < cols.length; k++) { const c = r % 2 ? cols[cols.length - 1 - k] : cols[k]; await a.move({ x: c * 2, y: rows[r] * 2 }, 70); }
    a.mark('end'); await a.wait(500);
  },
};
