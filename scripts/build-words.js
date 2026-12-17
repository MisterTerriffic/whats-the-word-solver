// Usage: node scripts/build-words.js
// Downloads a common-word list and a full valid-word list, then writes
// words/<length>.json with common words first, then the rest alphabetically.
const fs = require('fs');
const path = require('path');

const COMMON = 'https://raw.githubusercontent.com/first20hours/google-10000-english/master/google-10000-english-no-swears.txt';
const VALID = 'https://raw.githubusercontent.com/dolph/dictionary/master/enable1.txt';
const MIN = 3, MAX = 10;

async function lines(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url + ' -> ' + res.status);
  return (await res.text()).split(/\r?\n/).map(s => s.trim().toLowerCase()).filter(s => /^[a-z]+$/.test(s));
}

(async () => {
  const [common, valid] = await Promise.all([lines(COMMON), lines(VALID)]);
  const validSet = new Set(valid);
  const dir = path.join(__dirname, '..', 'words');
  fs.mkdirSync(dir, { recursive: true });
  for (let n = MIN; n <= MAX; n++) {
    const top = [...new Set(common.filter(w => w.length === n && validSet.has(w)))];
    const topSet = new Set(top);
    const rest = valid.filter(w => w.length === n && !topSet.has(w)).sort();
    fs.writeFileSync(path.join(dir, n + '.json'), JSON.stringify([...top, ...rest]));
    console.log(n + ' letters: ' + (top.length + rest.length) + ' words, ' + top.length + ' common');
  }
})().catch(e => { console.error(e); process.exit(1); });
