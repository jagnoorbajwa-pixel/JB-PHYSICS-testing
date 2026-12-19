/* FIREBASE BASE URL */
const baseURL = "https://physicswithjb-f84c4-default-rtdb.asia-southeast1.firebasedatabase.app/";

function loadChapters(gradeName, listElementId) {
  const url = `${baseURL}${gradeName}.json`;
  const listContainer = document.getElementById(listElementId);
  if (!listContainer) return;

  fetch(url)
    .then(res => res.json())
    .then(data => {
      listContainer.innerHTML = '';
      if (!data) {
        listContainer.innerHTML = '<li>No chapters found.</li>';
        return;
      }
      for (const key in data) {
        const chapter = data[key];
        if (chapter.link && chapter.link.includes(',')) {
          chapter.link.split(',').forEach((singleLink, idx) => {
            const li = document.createElement('li');
            li.innerHTML = `<a href="${singleLink.trim()}" target="_blank">${chapter.title} (Part ${idx + 1})</a>`;
            listContainer.appendChild(li);
          });
        } else {
          const li = document.createElement('li');
          li.innerHTML = `<a href="${chapter.link}" target="_blank">${chapter.title}</a>`;
          listContainer.appendChild(li);
        }
      }
    })
    .catch(() => {
      listContainer.innerHTML = '<li>Error loading data.</li>';
    });
}

loadChapters('grade12', 'firebase-chapters');
loadChapters('grade10', 'firebase-chapters-10');

/* PRACTICE QUIZ */
let practiceQuestions = [], currentQIndex = 0, currentCorrect = 0;

async function startPractice(grade, type, containerId) {
  const url = `${baseURL}practice/${grade}/${type}.json`;
  const startScreen = document.getElementById(containerId.replace('practice-area', 'start'));
  const container = document.getElementById(containerId);

  container.innerHTML = '<p style="text-align:center;">Loading questions...</p>';
  container.style.display = 'block';
  startScreen.style.display = 'none';

  try {
    const res = await fetch(url);
    const data = await res.json();
    if (!data) {
      container.innerHTML = '<p style="text-align:center; color:#dc2626;">No questions added yet.</p>';
      return;
    }
    practiceQuestions = Object.values(data);
    currentQIndex = 0;
    showQuestion(containerId);
  } catch {
    container.innerHTML = '<p style="text-align:center; color:#dc2626;">Error loading questions.</p>';
  }
}

function showQuestion(containerId) {
  const container = document.getElementById(containerId);
  if (currentQIndex >= practiceQuestions.length) {
    container.innerHTML = `
      <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 10px; text-align: center;">
        <h3>🎉 Practice Complete!</h3>
        <button class="main-button" style="margin-top:15px; width:100%;" onclick="document.getElementById('${containerId}').style.display='none';">Close</button>
      </div>`;
    return;
  }

  const q = practiceQuestions[currentQIndex];
  currentCorrect = q.correct;
  let optionsHTML = q.options.map((opt, i) =>
    `<button class="practice-option" id="opt-${i}" onclick="checkAnswer(${i}, '${containerId}')">${opt}</button>`
  ).join('');

  const imageHTML = q.image ? `<div style="text-align:center;margin-bottom:20px;"><img src="${q.image}" style="max-width:100%;max-height:250px;border-radius:8px;"></div>` : '';

  container.innerHTML = `
    <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1);">
      <h4 style="margin-bottom: 15px; color: #fbbf24; font-size: 18px;"><span style="font-size:22px;">Q:</span> ${q.question}</h4>
      ${imageHTML}
      <div style="display:flex;flex-direction:column;gap:8px;">${optionsHTML}</div>
      <div id="feedback-${containerId}" style="margin-top:15px;display:none;padding:15px;background:rgba(0,0,0,0.3);border-radius:8px;border-left:4px solid #fbbf24;">
        <strong id="fb-text-${containerId}"></strong>
        <p style="margin-top:8px;"><span style="color:#fbbf24;font-weight:bold;">A:</span> <span id="fb-exp-${containerId}"></span></p>
      </div>
      <button id="next-${containerId}" class="main-button" style="display:none;margin-top:15px;width:100%;" onclick="nextQ('${containerId}')">Next Question</button>
    </div>`;
}

function checkAnswer(selectedIndex, containerId) {
  const q = practiceQuestions[currentQIndex];
  const feedbackBox = document.getElementById(`feedback-${containerId}`);
  const fbText = document.getElementById(`fb-text-${containerId}`);
  const fbExp = document.getElementById(`fb-exp-${containerId}`);
  const nextBtn = document.getElementById(`next-${containerId}`);

  document.querySelectorAll(`#${containerId} .practice-option`).forEach(b => b.style.pointerEvents = 'none');

  if (selectedIndex === currentCorrect) {
    document.getElementById(`opt-${selectedIndex}`).style.background = '#16a34a';
    fbText.textContent = "✅ Correct!";
    fbText.style.color = "#16a34a";
  } else {
    document.getElementById(`opt-${selectedIndex}`).style.background = '#dc2626';
    document.getElementById(`opt-${currentCorrect}`).style.background = '#16a34a';
    fbText.textContent = "❌ Incorrect.";
    fbText.style.color = "#dc2626";
  }
  fbExp.textContent = q.explanation || "No explanation provided.";
  feedbackBox.style.display = 'block';
  nextBtn.style.display = 'block';
}

function nextQ(containerId) {
  currentQIndex++;
  showQuestion(containerId);
}

/* THEME & MUSIC */
function toggleTheme() {
  document.body.classList.toggle('light-mode');
  document.getElementById('theme-btn').textContent = document.body.classList.contains('light-mode') ? '🌙' : '☀️';
}

const audio = document.getElementById('bg-music');
const musicText = document.getElementById('music-text');
const musicIcon = document.getElementById('music-icon');
const playlist = ["Jheelay.mp3", "Tere Layi.mp3", "Aujla Szn.mp3", "Straight Up.mp3"];
let currentSongIndex = 0;

audio.src = playlist[currentSongIndex];
audio.addEventListener('ended', playNext);

function toggleMusic() {
  if (audio.paused) {
    audio.play();
    musicText.textContent = "Stop";
    musicIcon.textContent = "⏸️";
  } else {
    audio.pause();
    musicText.textContent = "Play";
    musicIcon.textContent = "🎵";
  }
}
function playNext() {
  currentSongIndex = (currentSongIndex + 1) % playlist.length;
  audio.src = playlist[currentSongIndex];
  audio.play();
}
function playBack() {
  currentSongIndex = (currentSongIndex - 1 + playlist.length) % playlist.length;
  audio.src = playlist[currentSongIndex];
  audio.play();
}

/* NAVIGATION */
function showSection(sectionId, button) {
  document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
  document.getElementById(sectionId).classList.add('active');
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
  if (button) button.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showSubSection(parentId, subId, btn) {
  const parent = document.getElementById(parentId);
  parent.querySelectorAll('.sub-section').forEach(s => s.classList.remove('active'));
  document.getElementById(subId).classList.add('active');
  parent.querySelectorAll('.sub-tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
}

/* COUNTDOWN */
function updateCountdowns() {
  const now = Date.now();

  const d10 = new Date(2027, 1, 22, 0, 0, 0).getTime() - now;
  if (d10 > 0) {
    document.getElementById('days10').textContent = String(Math.floor(d10 / 86400000)).padStart(3, '0');
    document.getElementById('hours10').textContent = String(Math.floor((d10 / 3600000) % 24)).padStart(2, '0');
    document.getElementById('minutes10').textContent = String(Math.floor((d10 / 60000) % 60)).padStart(2, '0');
    document.getElementById('seconds10').textContent = String(Math.floor((d10 / 1000) % 60)).padStart(2, '0');
  }

  const d12 = new Date(2027, 1, 16, 0, 0, 0).getTime() - now;
  if (d12 > 0) {
    document.getElementById('days12').textContent = String(Math.floor(d12 / 86400000)).padStart(3, '0');
    document.getElementById('hours12').textContent = String(Math.floor((d12 / 3600000) % 24)).padStart(2, '0');
    document.getElementById('minutes12').textContent = String(Math.floor((d12 / 60000) % 60)).padStart(2, '0');
    document.getElementById('seconds12').textContent = String(Math.floor((d12 / 1000) % 60)).padStart(2, '0');
  }
}
updateCountdowns();
setInterval(updateCountdowns, 1000);
