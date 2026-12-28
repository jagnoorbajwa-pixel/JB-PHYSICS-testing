const m9Slides = [
  {
    label: "Q18 · Force & Laws of Motion",
    question: "A hammer of mass 500 g, moving at 50 m/s strikes a nail. The nail stops the hammer in a very short time of 0.01 s. What is the magnitude of the force of the nail on the hammer?",
    image: "",
    options: ["250 N", "500 N", "2500 N", "5000 N"],
    correct: 2,
    explanation: "F = m(v - u) / t = 0.5 × (0 - 50) / 0.01 = -2500 N, so magnitude is 2500 N."
  },
  {
    label: "Q19 · Force & Laws of Motion",
    question: "A stone of 1 kg is thrown with a velocity of 20 m/s across the frozen surface of a lake and comes to rest after travelling a distance of 50 m. What is the force of friction?",
    image: "",
    options: ["-2 N", "-4 N", "-8 N", "-10 N"],
    correct: 1,
    explanation: "v<sup>2</sup> - u<sup>2</sup> = 2as → 0 - 400 = 2a(50) → a = -4 m/s<sup>2</sup>; F = 1 × (-4) = -4 N."
  },
  {
    label: "Q20 · Force & Laws of Motion",
    question: "A truck starts from rest and rolls down a hill with a constant acceleration. It travels a distance of 400 m in 20 s. If its mass is 7 tonnes (7000 kg), find the force acting on it:",
    image: "",
    options: ["7000 N", "14000 N", "21000 N", "28000 N"],
    correct: 1,
    explanation: "s = ut + 1/2 at<sup>2</sup> → 400 = 1/2 × a × 400 → a = 2 m/s<sup>2</sup>; F = 7000 × 2 = 14000 N."
  },
  {
    label: "Q1 · Motion: Extra Numericals & Graphs",
    question: "The velocity-time (v-t) graph shows a car accelerating uniformly from 0 to 15 m/s in 5 s, moving uniformly for 5 s, and then braking to rest in 5 s. Find the total distance covered:",
    image: "./images/q1-vt-graph.png",
    options: ["112.5 m", "150 m", "175 m", "225 m"],
    correct: 1,
    explanation: "Area = 1/2(5)(15) + (5)(15) + 1/2(5)(15) = 37.5 + 75 + 37.5 = 150 m."
  },
  {
    label: "Q2 · Motion: Extra Numericals & Graphs",
    question: "From the given distance-time (S-t) graph of a cyclist, find the total time for which the cyclist was at rest and the speed during the last 4 s:",
    image: "./images/q2-st-graph.png",
    options: ["Rest: 4 s; Speed: 5 m/s", "Rest: 6 s; Speed: 10 m/s", "Rest: 4 s; Speed: 10 m/s", "Rest: 2 s; Speed: 5 m/s"],
    correct: 0,
    explanation: "Flat from 2 s to 6 s (4 s at rest); speed in last 4 s = (40 - 20) / (10 - 6) = 5 m/s."
  },
  {
    label: "Q3 · Motion: Extra Numericals & Graphs",
    question: "The speed-time graph of a body starts at 10 m/s and increases uniformly to 30 m/s in 4 s. Calculate the acceleration and distance travelled during these 4 s:",
    image: "./images/q3-vt-graph.png",
    options: ["5 m/s<sup>2</sup>; 80 m", "5 m/s<sup>2</sup>; 60 m", "7.5 m/s<sup>2</sup>; 80 m", "10 m/s<sup>2</sup>; 120 m"],
    correct: 0,
    explanation: "a = (30 - 10) / 4 = 5 m/s<sup>2</sup>; Area = 1/2(10 + 30) × 4 = 80 m."
  }
];

let m9Idx = 0;
let m9Sec = 0;
let m9Wrong = 0;
let m9Locked = false;

function formatM9Time(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function updateM9Pace() {
  const el = document.getElementById('m9-pace-status');
  if (!el) return;
  if (m9Sec < 120) {
    el.textContent = "⚡ Under 2 minutes: Perfect speed!";
    el.style.borderLeftColor = "#16a34a";
  } else if (m9Sec <= 240) {
    el.textContent = "👍 2–4 minutes: Good pace—keep practicing.";
    el.style.borderLeftColor = "#3b82f6";
  } else {
    el.textContent = "📘 Over 4 minutes: Look for the concept behind this question.";
    el.style.borderLeftColor = "#dc2626";
  }
}

setInterval(() => {
  m9Sec++;
  const t = document.getElementById('m9-slide-time');
  if (t) t.textContent = formatM9Time(m9Sec);
  updateM9Pace();
}, 1000);

function renderM9Slide() {
  const q = m9Slides[m9Idx];
  const stage = document.getElementById('m9-slide-stage');
  const counter = document.getElementById('m9-slide-counter');
  if (!q || !stage) return;

  m9Sec = 0;
  m9Wrong = 0;
  m9Locked = false;
  document.getElementById('m9-slide-time').textContent = "00:00";
  updateM9Pace();
  if (counter) counter.textContent = `Slide ${m9Idx + 1} of ${m9Slides.length} · ${q.label}`;

  const imgHtml = q.image
    ? `<div style="text-align:center; margin:14px 0;"><img src="${q.image}" alt="${q.label} diagram" style="max-width:100%; max-height:280px; border-radius:8px;"></div>`
    : "";

  const optsHtml = q.options
    .map((opt, i) => `<button type="button" class="practice-option" id="m9opt-${i}" onclick="handleM9Choice(${i})">${opt}</button>`)
    .join("");

  stage.innerHTML = `
    <h4 style="color:var(--section-heading); font-size:18px; margin-bottom:10px;">${q.question}</h4>
    ${imgHtml}
    <div style="display:flex; flex-direction:column; gap:8px;">${optsHtml}</div>
    <div id="m9-answer-box" class="jb-answer-panel" style="display:none;"></div>
  `;
}

function handleM9Choice(choiceIdx) {
  if (m9Locked) return;
  const q = m9Slides[m9Idx];
  const btn = document.getElementById(`m9opt-${choiceIdx}`);
  const ansBox = document.getElementById('m9-answer-box');

  if (choiceIdx === q.correct) {
    m9Locked = true;
    document.querySelectorAll('#m9-slide-stage .practice-option').forEach(b => b.style.pointerEvents = 'none');
    btn.style.background = '#16a34a';
    btn.style.color = '#ffffff';
    ansBox.style.display = 'block';
    ansBox.innerHTML = `<strong style="color:#16a34a;">✅ Correct!</strong><p style="margin-top:8px; color:var(--card-text);">${q.explanation}</p>`;
    return;
  }

  m9Wrong++;
  if (btn) {
    btn.style.background = '#dc2626';
    btn.style.color = '#ffffff';
    btn.style.pointerEvents = 'none';
  }

  if (m9Wrong === 1) {
    ansBox.style.display = 'block';
    ansBox.innerHTML = `<strong style="color:#f59e0b;">⚠️ Incorrect — 1 retry chance left!</strong><p style="margin-top:6px; color:var(--card-text);">Check the values and units, then try one more option.</p>`;
  } else {
    showM9AnswerSlide();
  }
}

function showM9AnswerSlide() {
  m9Locked = true;
  const q = m9Slides[m9Idx];
  const ansBox = document.getElementById('m9-answer-box');
  document.querySelectorAll('#m9-slide-stage .practice-option').forEach((b, i) => {
    b.style.pointerEvents = 'none';
    if (i === q.correct) {
      b.style.background = '#16a34a';
      b.style.color = '#ffffff';
    }
  });
  if (ansBox) {
    ansBox.style.display = 'block';
    ansBox.innerHTML = `
      <strong style="color:#16a34a;">Answer Slide — Correct Answer: ${q.options[q.correct]}</strong>
      <p style="margin-top:8px; color:var(--card-text);">${q.explanation}</p>
    `;
  }
}

function nextM9Slide() {
  if (m9Idx < m9Slides.length - 1) {
    m9Idx++;
    renderM9Slide();
  }
}

function prevM9Slide() {
  if (m9Idx > 0) {
    m9Idx--;
    renderM9Slide();
  }
}

async function toggleM9QuizSize() {
  const quiz = document.getElementById('jb-motion9-quiz');
  const btn = document.getElementById('m9-max-btn');
  if (!quiz) return;
  const isMax = quiz.classList.contains('maximized') || Boolean(document.fullscreenElement);

  if (!isMax) {
    quiz.classList.add('maximized');
    if (btn) btn.textContent = "🗗 Minimize";
    try {
      if (quiz.requestFullscreen) await quiz.requestFullscreen();
    } catch (e) {}
  } else {
    quiz.classList.remove('maximized');
    if (btn) btn.textContent = "⛶ Maximize";
    try {
      if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
    } catch (e) {}
  }
}

renderM9Slide();

