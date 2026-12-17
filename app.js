(function () {
  const MAX_GUESSES = 6,
    MIN_LEN = 3,
    MAX_LEN = 10,
    SHOW = 150;
  const $ = (id) => document.getElementById(id);
  const cache = {};
  const state = { length: 5, guesses: [], pattern: [] };

  const lengthEl = $("length"),
    wordEl = $("word"),
    tilesEl = $("tiles"),
    addEl = $("add");

  for (let n = MIN_LEN; n <= MAX_LEN; n++)
    lengthEl.add(new Option(n + " letters", n, n === 5, n === 5));

  function save() {
    try {
      localStorage.setItem(
        "wtw",
        JSON.stringify({ length: state.length, guesses: state.guesses }),
      );
    } catch (e) {}
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem("wtw"));
      if (s && s.length >= MIN_LEN && s.length <= MAX_LEN) {
        state.length = s.length;
        state.guesses = s.guesses || [];
      }
    } catch (e) {}
    lengthEl.value = state.length;
  }

  async function words() {
    const n = state.length;
    if (cache[n]) return cache[n];
    const res = await fetch("words/" + n + ".json");
    if (!res.ok) throw new Error("missing");
    return (cache[n] = await res.json());
  }

  function tile(letter, cls) {
    const t = document.createElement("button");
    t.type = "button";
    t.className = "tile " + (cls === "x" ? "" : cls);
    t.textContent = letter;
    return t;
  }

  function renderEntry() {
    const w = wordEl.value
      .toLowerCase()
      .replace(/[^a-z]/g, "")
      .slice(0, state.length);
    wordEl.value = w;
    wordEl.maxLength = state.length;
    while (state.pattern.length < w.length) state.pattern.push("x");
    state.pattern.length = w.length;
    tilesEl.textContent = "";
    [...w].forEach((ch, i) => {
      const t = tile(ch, state.pattern[i]);
      t.onclick = () => {
        state.pattern[i] = { x: "b", b: "g", g: "x" }[state.pattern[i]];
        renderEntry();
      };
      tilesEl.appendChild(t);
    });
    addEl.disabled =
      w.length !== state.length || state.guesses.length >= MAX_GUESSES;
    $("guessCount").textContent =
      "Guess " +
      Math.min(state.guesses.length + 1, MAX_GUESSES) +
      " of " +
      MAX_GUESSES;
  }

  function renderHistory() {
    const h = $("history");
    h.textContent = "";
    h.hidden = !state.guesses.length;
    state.guesses.forEach((g) => {
      const row = document.createElement("div");
      row.className = "row done";
      [...g.word].forEach((ch, i) => row.appendChild(tile(ch, g.pattern[i])));
      h.appendChild(row);
    });
  }

  async function renderResults() {
    const list = $("list"),
      status = $("status");
    list.textContent = "";
    status.textContent = "";
    let all;
    try {
      all = await words();
    } catch (e) {
      $("count").textContent = "";
      $("suggestion").textContent = "";
      status.textContent =
        "Word list for " +
        state.length +
        ' letters not found. Run "npm run words" to build it.';
      return;
    }
    const left = Solver.filterWords(all, state.guesses);
    $("count").textContent = "(" + left.length.toLocaleString() + ")";
    const pick = Solver.suggest(left);
    $("suggestion").innerHTML = pick
      ? "Suggested guess: <strong></strong>"
      : "";
    if (pick) $("suggestion").querySelector("strong").textContent = pick;
    left.slice(0, SHOW).forEach((w) => {
      const li = document.createElement("li");
      li.textContent = w;
      li.title = "Tap to use as your next guess";
      li.onclick = () => {
        wordEl.value = w;
        state.pattern = [];
        renderEntry();
      };
      list.appendChild(li);
    });
    if (!left.length)
      status.textContent =
        "No matches. Check the tile colors on the last guess.";
    else if (left.length > SHOW)
      status.textContent =
        "Showing the " +
        SHOW +
        " most common of " +
        left.length.toLocaleString() +
        ".";
  }

  function render() {
    renderHistory();
    renderEntry();
    renderResults();
  }

  wordEl.addEventListener("input", () => {
    state.pattern = state.pattern.slice(0, wordEl.value.length);
    renderEntry();
  });
  addEl.onclick = () => {
    const word = wordEl.value;
    if (word.length !== state.length) return;
    state.guesses.push({ word, pattern: state.pattern.join("") });
    state.pattern = [];
    wordEl.value = "";
    save();
    render();
  };
  $("undo").onclick = () => {
    state.guesses.pop();
    save();
    render();
  };
  $("reset").onclick = () => {
    state.guesses = [];
    state.pattern = [];
    wordEl.value = "";
    save();
    render();
  };
  lengthEl.onchange = () => {
    state.length = +lengthEl.value;
    state.guesses = [];
    state.pattern = [];
    wordEl.value = "";
    save();
    render();
  };

  load();
  render();
})();
