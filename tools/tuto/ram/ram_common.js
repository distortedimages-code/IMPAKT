// shared steps for the RAM tutorial scenes (fast when used in a setup, before the recording starts)
const WORK = 300;                     // the working view: the machine, the pads and the steps on one screen (page px)
const step = i => `#steps .step >> nth=${i}`;
const sideOpt = (name, i) => `.knob[aria-label="${name}"] .sw b[data-i="${i}"]`;
const SIDE = { PLAY: 0, OSC: 1, SPEC: 2, REC: 3 };
const fast = { ms: 120, before: 40, after: 60 };

async function play(a) { await a.click('#play', fast); await a.wait(400); }
async function ramOn(a, padIndex) {
  await a.click(`.pad >> nth=${padIndex}`, fast); await a.wait(150);
  await a.click('#mid', fast); await a.wait(250);
  await a.click('#mpick button[data-m="27"]', fast); await a.wait(250);
}
async function side(a, name, o = fast) { await a.click(sideOpt('SIDE', SIDE[name]), o); }
// a take of `src` (the RAM track shown), one bar, its REC trig taken off again: the take stays
async function take(a, src, dir = -1) {
  await side(a, 'REC'); await a.turnTo('SRC', src, { ms: 120, speed: 900, dir });
  await a.scrollTo(WORK, { ms: 60 });
  await a.click(step(0), fast); await a.wait(2400);
  await a.click(step(0), fast); await a.wait(200);
}
async function playTrigs(a, steps) { for (const s of steps) await a.click(step(s), fast); }
module.exports = { WORK, step, sideOpt, SIDE, fast, play, ramOn, side, take, playTrigs };
