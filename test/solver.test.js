const assert = require('assert');
const { feedback, filterWords, suggest } = require('../solver');

assert.strictEqual(feedback('dream', 'drama'), 'ggxbb');
assert.strictEqual(feedback('speed', 'abide'), 'xxbxb');   // second e is grey
assert.strictEqual(feedback('llama', 'hello'), 'bbxxx');   // only two l in answer
assert.strictEqual(feedback('drama', 'drama'), 'ggggg');

const words = ['drama', 'dream', 'cream', 'grama', 'arena', 'maria'];
const left = filterWords(words, [{ word: 'dream', pattern: 'ggxbb' }]);
assert.deepStrictEqual(left, ['drama']);

// Grey on a repeated letter caps the count instead of banning the letter.
const l2 = filterWords(['abide', 'speed', 'elder'], [{ word: 'speed', pattern: 'xxbxb' }]);
assert.deepStrictEqual(l2, ['abide']);

assert.strictEqual(suggest(['drama', 'dream']), 'dream');
console.log('all solver tests passed');
