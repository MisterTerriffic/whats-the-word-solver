(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Solver = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  // Wordle-style feedback: g = green, b = blue (wrong spot), x = grey.
  // Duplicate letters are resolved the same way the game does it.
  function feedback(guess, answer) {
    const n = guess.length;
    const res = Array(n).fill('x');
    const left = {};
    for (let i = 0; i < n; i++) {
      if (guess[i] === answer[i]) res[i] = 'g';
      else left[answer[i]] = (left[answer[i]] || 0) + 1;
    }
    for (let i = 0; i < n; i++) {
      if (res[i] === 'g') continue;
      if (left[guess[i]] > 0) { res[i] = 'b'; left[guess[i]]--; }
    }
    return res.join('');
  }

  // A word stays a candidate only if it would have produced every observed pattern.
  function filterWords(words, guesses) {
    return words.filter(w => guesses.every(g => w.length === g.word.length && feedback(g.word, w) === g.pattern));
  }

  // Picks the word whose distinct letters appear in the most candidates.
  function suggest(candidates, limit) {
    const pool = candidates.slice(0, limit || 3000);
    const freq = {};
    for (const w of pool) for (const c of new Set(w)) freq[c] = (freq[c] || 0) + 1;
    let best = null, bestScore = -1;
    for (const w of pool) {
      let s = 0;
      for (const c of new Set(w)) s += freq[c];
      if (s > bestScore) { best = w; bestScore = s; }
    }
    return best;
  }

  return { feedback, filterWords, suggest };
});
