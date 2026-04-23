/* ============================================================
   Daily Poll widget — Firefox New Tab prototype
   Static HTML/CSS/JS, no build. Mounts into #poll-widget.
   ============================================================ */

const POLLS = [
  {
    id: "desk-companion",
    question: "Your ideal desk companion?",
    options: [
      { label: "Cats",       baseVotes: 5912 },
      { label: "Dogs",       baseVotes: 6104 },
      { label: "Red pandas", baseVotes: 2312 },
    ],
  },
  {
    id: "pineapple-pizza",
    question: "Pineapple on pizza: settle it.",
    options: [
      { label: "Absolutely",          baseVotes: 6017 },
      { label: "Never",               baseVotes: 5444 },
      { label: "Depends on my mood",  baseVotes: 2867 },
    ],
  },
  {
    id: "ai-daily",
    question: "AI in your daily life?",
    options: [
      { label: "Yes",       baseVotes: 7422 },
      { label: "Sometimes", baseVotes: 5108 },
      { label: "Never",     baseVotes: 1798 },
    ],
  },
  {
    id: "best-work",
    question: "When do you do your best work?",
    options: [
      { label: "Morning",    baseVotes: 4981 },
      { label: "Afternoon",  baseVotes: 3602 },
      { label: "Late night", baseVotes: 5745 },
    ],
  },
  {
    id: "weekend-energy",
    question: "Perfect weekend energy?",
    options: [
      { label: "Chill at home",      baseVotes: 6520 },
      { label: "Outdoor adventure",  baseVotes: 4103 },
      { label: "See friends",        baseVotes: 3705 },
    ],
  },
  {
    id: "tabs-open",
    question: "Tabs open right now?",
    options: [
      { label: "1–5",  baseVotes: 3812 },
      { label: "6–25", baseVotes: 8124 },
      { label: "50+",  baseVotes: 4506 },
    ],
  },
  {
    id: "coffee-tea",
    question: "Coffee, tea, or neither?",
    options: [
      { label: "Coffee",  baseVotes: 7903 },
      { label: "Tea",     baseVotes: 4217 },
      { label: "Neither", baseVotes: 2108 },
    ],
  },
  {
    id: "dark-light",
    question: "Your vibe: dark mode or light mode?",
    options: [
      { label: "Dark always",  baseVotes: 8744 },
      { label: "Light always", baseVotes: 3021 },
      { label: "Auto / depends", baseVotes: 3115 },
    ],
  },
  {
    id: "phone-nightstand",
    question: "Phone on the nightstand?",
    options: [
      { label: "Right next to me", baseVotes: 9013 },
      { label: "In another room",  baseVotes: 4221 },
      { label: "Airplane mode",    baseVotes: 1507 },
    ],
  },
  {
    id: "inbox",
    question: "Inbox situation?",
    options: [
      { label: "Inbox zero",              baseVotes: 2104 },
      { label: "Somewhere in the middle", baseVotes: 5993 },
      { label: "Sea of unread",           baseVotes: 6508 },
    ],
  },
  {
    id: "season",
    question: "Favorite season?",
    options: [
      { label: "Spring",            baseVotes: 4002 },
      { label: "Summer",            baseVotes: 4521 },
      { label: "Fall-winter team",  baseVotes: 6115 },
    ],
  },
  {
    id: "book-or-adaptation",
    question: "Book or the adaptation?",
    options: [
      { label: "Read the book", baseVotes: 5112 },
      { label: "Watch it",      baseVotes: 3904 },
      { label: "Why not both",  baseVotes: 5998 },
    ],
  },
  {
    id: "socks-sandals",
    question: "Socks with sandals?",
    options: [
      { label: "Hard no",   baseVotes: 9844 },
      { label: "Sometimes", baseVotes: 3211 },
      { label: "Iconic",    baseVotes: 1409 },
    ],
  },
  {
    id: "late-night-snack",
    question: "Late-night snack energy?",
    options: [
      { label: "Sweet",                   baseVotes: 6221 },
      { label: "Salty",                   baseVotes: 5912 },
      { label: "I don't snack at night",  baseVotes: 2988 },
    ],
  },
  {
    id: "album-drop",
    question: "New album drops: how do you listen?",
    options: [
      { label: "Start to finish", baseVotes: 4501 },
      { label: "Shuffle",         baseVotes: 6823 },
      { label: "Just the singles", baseVotes: 3104 },
    ],
  },
  {
    id: "productivity",
    question: "Productivity hack of choice?",
    options: [
      { label: "Pomodoro",              baseVotes: 5123 },
      { label: "Long deep-work blocks", baseVotes: 4811 },
      { label: "Vibes",                 baseVotes: 5204 },
    ],
  },
  {
    id: "news",
    question: "Best way to read the news?",
    options: [
      { label: "Newsletter",          baseVotes: 4021 },
      { label: "Scrolling headlines", baseVotes: 7612 },
      { label: "Podcast",             baseVotes: 2992 },
    ],
  },
];

/* Show "today" in the header. One poll per load, so date can be live. */
const TODAY = new Date();
const HEADER_DATE = `${TODAY.toLocaleDateString("en-US", { weekday: "short" })} · ${TODAY.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;

const root = document.getElementById("poll-widget");
const hint = document.getElementById("toggle-hint");

const state = {
  currentDay: Math.floor(Math.random() * POLLS.length),
  selection: null,      // option index user has selected pre-submit
  voted: false,         // whether user has submitted
  optionDeltas: [],     // per-option vote deltas accumulated live post-vote
  liveTimer: null,
};

/* ---------- helpers ---------- */

const fmt = (n) => n.toLocaleString("en-US");

const baseSum = (poll) =>
  poll.options.reduce((acc, o) => acc + o.baseVotes, 0);

const currentVotes = (poll) =>
  poll.options.map((o, i) => o.baseVotes + (state.optionDeltas[i] || 0));

const currentTotal = (poll) =>
  currentVotes(poll).reduce((a, b) => a + b, 0);

function animateNumber(el, from, to, duration) {
  const start = performance.now();
  const delta = to - from;
  function step(now) {
    const t = Math.min(1, (now - start) / duration);
    // ease-out cubic
    const eased = 1 - Math.pow(1 - t, 3);
    const value = Math.round(from + delta * eased);
    el.textContent = fmt(value);
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function clearLiveTimer() {
  if (state.liveTimer) {
    clearTimeout(state.liveTimer);
    state.liveTimer = null;
  }
}

/* ---------- renderers ---------- */

function renderPreVote() {
  const poll = POLLS[state.currentDay];
  const total = baseSum(poll);

  root.innerHTML = `
    <div class="poll-inner">
      <div class="poll-header">
        <span class="poll-live">
          <span class="poll-dot" aria-hidden="true"></span>
          <span class="poll-label">Live · Daily Poll</span>
        </span>
        <span class="poll-date">${HEADER_DATE}</span>
      </div>

      <h3 class="poll-question" id="poll-heading">${poll.question}</h3>

      <div class="poll-options" role="radiogroup" aria-labelledby="poll-heading">
        ${poll.options.map((o, i) => `
          <button
            class="poll-option"
            role="radio"
            aria-checked="false"
            data-index="${i}"
          >${o.label}</button>
        `).join("")}
      </div>

      <button class="poll-submit" disabled aria-disabled="true">Submit vote</button>

      <div class="poll-footer">
        <span class="poll-total" data-role="total">${fmt(total)}</span>
        <span>Firefox users voting today</span>
      </div>
    </div>
  `;

  const options = root.querySelectorAll(".poll-option");
  options.forEach((btn) => {
    btn.addEventListener("click", () => selectOption(Number(btn.dataset.index)));
  });
  root.querySelector(".poll-submit").addEventListener("click", submitVote);
}

function selectOption(index) {
  state.selection = index;
  const options = root.querySelectorAll(".poll-option");
  options.forEach((btn, i) => {
    btn.setAttribute("aria-checked", i === index ? "true" : "false");
  });
  const submit = root.querySelector(".poll-submit");
  submit.removeAttribute("disabled");
  submit.removeAttribute("aria-disabled");
}

function submitVote() {
  if (state.selection == null) return;
  state.voted = true;
  renderResults();
}

function renderResults() {
  const poll = POLLS[state.currentDay];
  state.optionDeltas = new Array(poll.options.length).fill(0);
  const total = baseSum(poll);
  const userIdx = state.selection;

  root.innerHTML = `
    <div class="poll-inner">
      <div class="poll-header">
        <span class="poll-live">
          <span class="poll-dot" aria-hidden="true"></span>
          <span class="poll-label">Live · Results</span>
        </span>
        <span class="poll-date">${HEADER_DATE}</span>
      </div>

      <h3 class="poll-question" id="poll-heading">${poll.question}</h3>

      <div class="poll-results" aria-live="polite">
        ${poll.options.map((o, i) => {
          const pct = Math.round((o.baseVotes / total) * 100);
          const isUser = i === userIdx;
          return `
            <div class="poll-result ${isUser ? "is-user" : ""}"
                 role="img"
                 aria-label="${o.label}, ${pct} percent, ${fmt(o.baseVotes)} votes">
              <div class="poll-result-label">
                <span>${o.label}</span>
                ${isUser ? `<span class="poll-result-chip">← your pick</span>` : ""}
              </div>
              <div class="poll-result-pct" data-role="pct" data-target="${pct}">${pct}%</div>
              <div class="poll-result-bar">
                <div class="poll-result-fill" data-role="fill" data-target="${pct}"></div>
              </div>
              <div class="poll-result-count" data-role="count" data-target="${o.baseVotes}">0 votes</div>
            </div>
          `;
        }).join("")}
      </div>

      <div class="poll-footer">
        <span class="poll-total" data-role="total">${fmt(total)}</span>
        <span>votes · updates live</span>
      </div>
    </div>
  `;

  // Stagger the bar fills + count ticks per row.
  const rows = root.querySelectorAll(".poll-result");
  rows.forEach((row, i) => {
    const fill  = row.querySelector('[data-role="fill"]');
    const count = row.querySelector('[data-role="count"]');
    const target = Number(fill.dataset.target);
    const votes  = Number(count.dataset.target);
    const delay = i * 80;

    setTimeout(() => {
      // Trigger bar animation.
      fill.style.width = target + "%";
      // Tick count from 0 → votes.
      animateNumber(
        { set textContent(v) { count.textContent = v + " votes"; } },
        0, votes, 900,
      );
      // Fade percentage in once the bar has nearly settled.
      setTimeout(() => row.classList.add("is-settled"), 500);
    }, delay);
  });

  scheduleLiveIncrement();
}

function scheduleLiveIncrement() {
  clearLiveTimer();
  const delay = 4000 + Math.random() * 2000; // 4–6s
  state.liveTimer = setTimeout(() => {
    if (!state.voted) return;
    const poll = POLLS[state.currentDay];
    const bump = 3 + Math.floor(Math.random() * 15); // +3..+17

    // Snapshot votes before this tick.
    const before = currentVotes(poll);
    const totalBefore = before.reduce((a, b) => a + b, 0);

    // Distribute the bump across options, weighted by current share.
    const perOption = new Array(poll.options.length).fill(0);
    for (let k = 0; k < bump; k++) {
      const r = Math.random() * totalBefore;
      let acc = 0;
      for (let i = 0; i < before.length; i++) {
        acc += before[i];
        if (r <= acc) { perOption[i] += 1; break; }
      }
    }
    perOption.forEach((d, i) => { state.optionDeltas[i] += d; });

    const after = currentVotes(poll);
    const totalAfter = totalBefore + bump;

    // Animate each option's count + bar + percentage.
    const rows = root.querySelectorAll(".poll-result");
    rows.forEach((row, i) => {
      const countEl = row.querySelector('[data-role="count"]');
      const pctEl   = row.querySelector('[data-role="pct"]');
      const fillEl  = row.querySelector('[data-role="fill"]');
      const nextPct = Math.round((after[i] / totalAfter) * 100);

      if (countEl) {
        animateNumber(
          { set textContent(v) { countEl.textContent = v + " votes"; } },
          before[i], after[i], 600,
        );
      }
      if (pctEl)  pctEl.textContent = nextPct + "%";
      if (fillEl) fillEl.style.width = nextPct + "%";

      row.setAttribute(
        "aria-label",
        `${poll.options[i].label}, ${nextPct} percent, ${fmt(after[i])} votes`
      );

      // Brief highlight on rows that actually gained votes.
      if (perOption[i] > 0) {
        row.classList.add("is-ticking");
        setTimeout(() => row.classList.remove("is-ticking"), 600);
      }
    });

    // Animate the grand total + flash the footer.
    const totalEl = root.querySelector('[data-role="total"]');
    const footer  = root.querySelector(".poll-footer");
    if (totalEl) animateNumber(totalEl, totalBefore, totalAfter, 600);
    if (footer) {
      footer.classList.add("flash");
      setTimeout(() => footer.classList.remove("flash"), 600);
    }

    scheduleLiveIncrement();
  }, delay);
}

/* ---------- day swap ---------- */

function switchToDay(index) {
  if (index < 0 || index >= POLLS.length) return;
  if (index === state.currentDay && !state.voted) return;

  clearLiveTimer();
  state.currentDay = index;
  state.selection = null;
  state.voted = false;
  state.optionDeltas = [];

  root.classList.add("is-swapping");
  setTimeout(() => {
    renderPreVote();
    // Let the DOM settle, then remove the swap class to fade back in.
    requestAnimationFrame(() => {
      root.classList.remove("is-swapping");
    });
  }, 220);
}

function resetCurrent() {
  clearLiveTimer();
  state.selection = null;
  state.voted = false;
  state.optionDeltas = [];
  root.classList.add("is-swapping");
  setTimeout(() => {
    renderPreVote();
    requestAnimationFrame(() => root.classList.remove("is-swapping"));
  }, 220);
}

/* ---------- keyboard ---------- */

function onKeydown(e) {
  // Ignore when typing in any editable element.
  const tag = (e.target && e.target.tagName) || "";
  if (tag === "INPUT" || tag === "TEXTAREA" || e.target.isContentEditable) return;

  if (e.key === "ArrowRight") {
    fadeHint();
    switchToDay((state.currentDay + 1) % POLLS.length);
  } else if (e.key === "ArrowLeft") {
    fadeHint();
    switchToDay((state.currentDay - 1 + POLLS.length) % POLLS.length);
  } else if (e.key === "r" || e.key === "R") {
    fadeHint();
    resetCurrent();
  }
}

function fadeHint() {
  if (hint && !hint.classList.contains("is-faded")) {
    hint.classList.add("is-faded");
  }
}

/* ---------- boot ---------- */

renderPreVote();
document.addEventListener("keydown", onKeydown);
