/* ===============================
   1. FIREBASE DATABASE CONNECTION
================================ */
const baseURL = "https://physicswithjb-f84c4-default-rtdb.asia-southeast1.firebasedatabase.app/";

function loadChapters(gradeName, listElementId) {
  const url = `${baseURL}${gradeName}.json`;
  const listContainer = document.getElementById(listElementId);
  if (!listContainer) return;

  fetch(url)
    .then(response => response.json())
    .then(data => {
      listContainer.innerHTML = "";
      if (!data) {
        listContainer.innerHTML = "<li>No chapters found.</li>";
        return;
      }
      for (const key in data) {
        const chapter = data[key];
        if (chapter.link && chapter.link.includes(",")) {
          const links = chapter.link.split(",");
          links.forEach((singleLink, index) => {
            const li = document.createElement("li");
            li.innerHTML = `<a href="${singleLink.trim()}" target="_blank" rel="noopener noreferrer">${chapter.title} (Part ${index + 1})</a>`;
            listContainer.appendChild(li);
          });
        } else {
          const li = document.createElement("li");
          li.innerHTML = `<a href="${chapter.link}" target="_blank" rel="noopener noreferrer">${chapter.title}</a>`;
          listContainer.appendChild(li);
        }
      }
    })
    .catch(() => {
      listContainer.innerHTML = "<li>Error loading data.</li>";
    });
}

loadChapters("grade12", "firebase-chapters");
loadChapters("grade10", "firebase-chapters-10");


/* ===============================
   2. INTERACTIVE PRACTICE LOGIC
================================ */
let practiceQuestions = [];
let currentQIndex = 0;
let currentCorrect = 0;

async function startPractice(grade, type, containerId) {
  const url = `${baseURL}practice/${grade}/${type}.json`;
  const startScreen = document.getElementById(containerId.replace("practice-area", "start"));
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '<p style="text-align:center;">Loading questions...</p>';
  container.style.display = "block";
  if (startScreen) startScreen.style.display = "none";

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!data) {
      container.innerHTML = '<p style="text-align:center; color:#dc2626;">No questions added yet.</p>';
      return;
    }

    practiceQuestions = Object.values(data);
    currentQIndex = 0;
    showQuestion(containerId);
  } catch (error) {
    container.innerHTML = '<p style="text-align:center; color:#dc2626;">Error loading questions.</p>';
  }
}

function showQuestion(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (currentQIndex >= practiceQuestions.length) {
    container.innerHTML = `
      <div style="background: var(--box-bg); padding: 20px; border-radius: 10px; text-align: center;">
        <h3>🎉 Practice Complete!</h3>
        <button type="button" class="main-button" style="margin-top:15px; width:100%;" onclick="document.getElementById('${containerId}').style.display='none';">Close</button>
      </div>
    `;
    return;
  }

  const q = practiceQuestions[currentQIndex];
  currentCorrect = q.correct;

  const optionsHTML = q.options
    .map((opt, index) => `<button type="button" class="practice-option" id="opt-${index}" onclick="checkAnswer(${index}, '${containerId}')">${opt}</button>`)
    .join("");

  const imageHTML = q.image
    ? `<div style="text-align: center; margin-bottom: 20px;"><img src="${q.image}" alt="Diagram" style="max-width: 100%; max-height: 250px; border-radius: 8px;"></div>`
    : "";

  container.innerHTML = `
    <div style="background: var(--box-bg); padding: 20px; border-radius: 10px; border: 1px solid var(--border-color);">
      <h4 style="margin-bottom: 15px; color: var(--section-heading); font-size: 18px; line-height: 1.4;">
        <span style="font-size: 22px;">Q:</span> ${q.question}
      </h4>
      ${imageHTML}
      <div style="display: flex; flex-direction: column; gap: 8px;">
        ${optionsHTML}
      </div>
      <div id="feedback-${containerId}" style="margin-top: 15px; display: none; padding: 15px; background: var(--bg-color); border-radius: 8px; border-left: 4px solid #fbbf24;">
        <strong id="fb-text-${containerId}"></strong>
        <p style="margin-top:8px; color: var(--card-text);"><span style="color: var(--section-heading); font-weight: bold;">A:</span> <span id="fb-exp-${containerId}"></span></p>
      </div>
      <button type="button" id="next-${containerId}" class="main-button" style="display: none; margin-top: 15px; width: 100%;" onclick="nextQ('${containerId}')">Next Question</button>
    </div>
  `;
}

function checkAnswer(selectedIndex, containerId) {
  const feedbackBox = document.getElementById(`feedback-${containerId}`);
  const fbText = document.getElementById(`fb-text-${containerId}`);
  const fbExp = document.getElementById(`fb-exp-${containerId}`);
  const nextBtn = document.getElementById(`next-${containerId}`);
  const q = practiceQuestions[currentQIndex];

  document.querySelectorAll(`#${containerId} .practice-option`).forEach(btn => {
    btn.style.pointerEvents = "none";
  });

  if (selectedIndex === currentCorrect) {
    const chosen = document.getElementById(`opt-${selectedIndex}`);
    if (chosen) {
      chosen.style.background = "#16a34a";
      chosen.style.color = "white";
    }
    if (fbText) {
      fbText.textContent = "✅ Correct!";
      fbText.style.color = "#16a34a";
    }
  } else {
    const chosen = document.getElementById(`opt-${selectedIndex}`);
    const right = document.getElementById(`opt-${currentCorrect}`);
    if (chosen) {
      chosen.style.background = "#dc2626";
      chosen.style.color = "white";
    }
    if (right) {
      right.style.background = "#16a34a";
      right.style.color = "white";
    }
    if (fbText) {
      fbText.textContent = "❌ Incorrect.";
      fbText.style.color = "#dc2626";
    }
  }

  if (fbExp) fbExp.textContent = q.explanation || "No explanation provided.";
  if (feedbackBox) feedbackBox.style.display = "block";
  if (nextBtn) nextBtn.style.display = "block";
}

function nextQ(containerId) {
  currentQIndex++;
  showQuestion(containerId);
}


/* ===============================
   3. THEME & MUSIC
================================ */
function toggleTheme() {
  const body = document.body;
  const themeBtn = document.getElementById("theme-btn");
  body.classList.toggle("light-mode");
  if (themeBtn) {
    themeBtn.textContent = body.classList.contains("light-mode") ? "🌙" : "☀️";
  }
}

const audio = document.getElementById("bg-music");
const musicText = document.getElementById("music-text");
const musicIcon = document.getElementById("music-icon");
const playlist = ["Jheelay.mp3", "Tere Layi.mp3", "Aujla Szn.mp3", "Straight Up.mp3"];
let currentSongIndex = 0;

if (audio) {
  audio.src = playlist[currentSongIndex];
  audio.addEventListener("ended", playNext);
}

function toggleMusic() {
  if (!audio) return;
  if (audio.paused) {
    audio.play().catch(() => {});
    if (musicText) musicText.textContent = "Stop";
    if (musicIcon) musicIcon.textContent = "⏸️";
  } else {
    audio.pause();
    if (musicText) musicText.textContent = "Play";
    if (musicIcon) musicIcon.textContent = "🎵";
  }
}

function playNext() {
  if (!audio) return;
  currentSongIndex = (currentSongIndex + 1) % playlist.length;
  audio.src = playlist[currentSongIndex];
  audio.play().catch(() => {});
}

function playBack() {
  if (!audio) return;
  currentSongIndex = (currentSongIndex - 1 + playlist.length) % playlist.length;
  audio.src = playlist[currentSongIndex];
  audio.play().catch(() => {});
}


/* ===============================
   4. NAVIGATION & SUB-TABS
================================ */
function showSection(sectionId, button) {
  const targetSection = document.getElementById(sectionId);
  if (!targetSection) return;

  document.querySelectorAll(".page-section").forEach(section => section.classList.remove("active"));
  targetSection.classList.add("active");

  document.querySelectorAll("nav button").forEach(btn => btn.classList.remove("active"));
  const matchedNav = button || document.querySelector(`nav button[data-section="${sectionId}"]`);
  if (matchedNav) matchedNav.classList.add("active");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showSubSection(parentId, subId, btn) {
  const parent = document.getElementById(parentId);
  const subSection = document.getElementById(subId);
  if (!parent || !subSection) return;

  parent.querySelectorAll(".sub-section").forEach(sub => sub.classList.remove("active"));
  subSection.classList.add("active");

  parent.querySelectorAll(".sub-tab-btn").forEach(b => b.classList.remove("active"));
  const matchedSubBtn = btn || parent.querySelector(`.sub-tab-btn[data-sub="${subId}"]`);
  if (matchedSubBtn) matchedSubBtn.classList.add("active");
}

function openGradeSection(parentId, subId) {
  showSection(parentId, document.querySelector(`nav button[data-section="${parentId}"]`));
  showSubSection(parentId, subId, document.querySelector(`#${parentId} .sub-tab-btn[data-sub="${subId}"]`));
}


/* ===============================
   5. COUNTDOWN TIMER
================================ */
function setCounterBoxes(prefix, diffMs) {
  const daysEl = document.getElementById(`days${prefix}`);
  const hoursEl = document.getElementById(`hours${prefix}`);
  const minutesEl = document.getElementById(`minutes${prefix}`);
  const secondsEl = document.getElementById(`seconds${prefix}`);
  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const clamped = Math.max(0, diffMs);
  const d = Math.floor(clamped / (1000 * 60 * 60 * 24));
  const h = Math.floor((clamped / (1000 * 60 * 60)) % 24);
  const m = Math.floor((clamped / (1000 * 60)) % 60);
  const s = Math.floor((clamped / 1000) % 60);

  daysEl.textContent = String(d).padStart(3, "0");
  hoursEl.textContent = String(h).padStart(2, "0");
  minutesEl.textContent = String(m).padStart(2, "0");
  secondsEl.textContent = String(s).padStart(2, "0");
}

function updateCountdowns() {
  const now = Date.now();
  const examDate10 = new Date(2027, 1, 22, 0, 0, 0).getTime();
  const examDate12 = new Date(2027, 1, 16, 0, 0, 0).getTime();

  setCounterBoxes("10", examDate10 - now);
  setCounterBoxes("12", examDate12 - now);
}

updateCountdowns();
setInterval(updateCountdowns, 1000);
