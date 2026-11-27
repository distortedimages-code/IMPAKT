// the demo beat alone, for the sound under the animated scenes (0, 1, 8, 10)
const C = require('../ram_common');
module.exports = { setup: async a => { await C.play(a); }, run: async a => { a.mark('beat'); await a.wait(42000); } };
