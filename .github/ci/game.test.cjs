const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

function start() {
  const game = vm.createContext({
    stage: 0, stageTime: 11, life: 3, streak: 0, comboTime: 0,
    comboMark: 0, comboPing: 0, floor: Math.floor,
    memory: { write() {} }, tone() {}, message() {}, award() {}
  });
  vm.runInContext(readFileSync('battle.js', 'utf8'), game);
  return game;
}

test('a perfect first wave earns three seals; a missed wave cannot lower rank', () => {
  const game = start();
  game.linkCount(16);
  game.tally();
  assert.equal(vm.runInContext('seals', game), 3);
  assert.equal(vm.runInContext('rank', game), 1);
  game.stage = 1;
  game.stageTime = 20;
  vm.runInContext('sectionPeak = 0; sectionDamage = 1', game);
  game.tally();
  assert.equal(vm.runInContext('seals', game), 3);
  assert.equal(vm.runInContext('rank', game), 1);
});

test('energy caps at one and cannot recharge while boosted', () => {
  const game = start();
  game.charge = 0.8;
  game.pulseTime = 0;
  game.energy(0.4);
  assert.equal(game.charge, 1);
  game.pulseTime = 1;
  game.charge = 0;
  game.energy(0.5);
  assert.equal(game.charge, 0);
});
