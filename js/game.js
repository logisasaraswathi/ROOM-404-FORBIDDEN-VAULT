
const puzzles = [
 {
  title:"THE HIDDEN NUMBER",
  code:"SECURITY LEVEL 01 // MATHEMATICS",
  story:"A message has been left on the control terminal. Find the missing value.",
  question:"A machine doubles a number and adds 8. The final result is 56. What was the original number?",
  hint:"Subtract 8 first, then divide by 2.",
  answer:"24", digit:"6"
 },
 {
  title:"THE COLOUR SEQUENCE",
  code:"SECURITY LEVEL 02 // PATTERN ANALYSIS",
  story:"The laboratory lights are flashing in a repeating pattern.",
  question:"RED → BLUE → RED → BLUE → RED → ? Which colour comes next?",
  hint:"The two colours take turns.",
  answer:"blue", digit:"2"
 },
 {
  title:"THE DETECTIVE FILE",
  code:"SECURITY LEVEL 03 // LOGICAL REASONING",
  story:"One scientist has the access card. Exactly ONE of these statements is true.",
  question:"Asha says: 'Ben has the card.'<br>Ben says: 'Chris has the card.'<br>Chris says: 'Ben has the card.'<br><br>Who has the card?",
  hint:"Test each person's name and count how many statements become true.",
  answer:"chris", digit:"3"
 },
 {
  title:"THE MYSTERY WHEEL",
  code:"SECURITY LEVEL 04 // RANDOMIZED SYSTEM",
  story:"The system has generated a secret number. Spin the wheel to reveal it.",
  question:"Spin the wheel and enter the number displayed.",
  hint:"Press SPIN. The number shown is your answer.",
  answer:null, digit:null
 },
 {
  title:"THE SECRET MESSAGE",
  code:"SECURITY LEVEL 05 // FINAL ANALYSIS",
  story:"The final terminal contains a scrambled security word.",
  question:"Unscramble these letters to identify the place where valuable objects are stored: T A U L V.",
  hint:"It is the place you are trying to unlock.",
  answer:"vault", digit:"4"
 }
];

const params = new URLSearchParams(location.search);
const level = Number(params.get("level"));
let keys = JSON.parse(localStorage.getItem("room404_keys") || "[null,null,null,null,null]");
let wheelNumber = null;
let finished = false;

function completedCount() {
  return keys.filter(k => k !== null && k !== undefined).length;
}

function fail(reason) {
  if (finished) return;
  finished = true;
  localStorage.setItem("room404_failed", "yes");
  localStorage.setItem("room404_active", "no");
  localStorage.setItem("room404_fail_reason", reason);
  playTone(150, .35, "sawtooth");
  document.body.classList.add("shake");
  showPopup({
    error:true,
    icon:"✕",
    title:"ACCESS DENIED",
    number:"YOU FAILED",
    message:"MISSION TERMINATED"
  });
  setTimeout(() => location.href = "failed.html", 1600);
}

function playTone(frequency=600, duration=.16, type="sine") {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime+duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime+duration);
  } catch(e) {}
}

function showPopup(data) {
  const overlay = document.getElementById("popup");
  const card = document.getElementById("popup-card");
  if (!overlay || !card) return;
  card.classList.toggle("error", !!data.error);
  document.getElementById("popup-icon").textContent = data.icon;
  document.getElementById("popup-eyebrow").textContent =
    data.error ? "SECURITY BREACH" : "SECURITY SYSTEM";
  document.getElementById("popup-title").textContent = data.title;
  document.getElementById("popup-number").textContent = data.number;
  document.getElementById("popup-message").textContent = data.message;
  overlay.classList.add("show");
}

function renderKeys() {
  const slots = document.getElementById("key-slots");
  slots.innerHTML = keys.map((key,i) => `
    <div class="key-slot ${key !== null ? "collected" : ""}">
      <strong>${key !== null ? key : "?"}</strong>
      <small>KEY ${i+1}</small>
    </div>
  `).join("");

  const count = completedCount();
  document.getElementById("key-count").textContent =
    count + " OUT OF 5 KEYS COLLECTED";
  document.getElementById("progress-text").textContent =
    count + " / 5 COMPLETE";
  document.getElementById("progress-bar").style.width =
    (count/5*100) + "%";

  document.getElementById("level-list").innerHTML =
    puzzles.map((p,i) => {
      const status = keys[i] !== null ? "done" :
        (i+1 === level ? "current" : "");
      const label = keys[i] !== null ? "✓ COMPLETE" :
        (i+1 === level ? "● ACTIVE" : "🔒 LOCKED");
      return `<div class="level-item ${status}">LEVEL ${i+1} — ${label}</div>`;
    }).join("");
}

function loadPuzzle() {
  const p = puzzles[level-1];
  document.getElementById("level-label").textContent =
    "SECURITY LEVEL 0" + level;
  document.getElementById("room-code").textContent = p.code;
  document.getElementById("puzzle-title").textContent = p.title;
  document.getElementById("puzzle-story").textContent = p.story;

  document.getElementById("puzzle-content").innerHTML =
    `<div class="question">${p.question}</div>` +
    (level === 4
      ? `<button class="btn" onclick="spinWheel()">SPIN THE WHEEL</button>
         <div id="wheel-result" class="question" style="color:#00e5ff"></div>
         <input id="answer" class="answer-input" placeholder="ENTER NUMBER" inputmode="numeric">`
      : `<input id="answer" class="answer-input" placeholder="TYPE YOUR ANSWER" autocomplete="off">`);

  renderKeys();
}

function showHint() {
  document.getElementById("hint-text").textContent =
    puzzles[level-1].hint;
}

function spinWheel() {
  wheelNumber = Math.floor(Math.random()*9)+1;
  document.getElementById("wheel-result").textContent =
    "GENERATED NUMBER: " + wheelNumber;
  playTone(750,.18);
}

function submitAnswer() {
  if (finished) return;

  const input = document.getElementById("answer");
  const value = input.value.trim().toLowerCase();
  const p = puzzles[level-1];

  if (level === 4 && wheelNumber === null) {
    document.getElementById("status-message").textContent =
      "SPIN THE WHEEL FIRST.";
    return;
  }

  if (value === "") {
    document.getElementById("status-message").textContent =
      "ENTER AN ANSWER FIRST.";
    input.focus();
    return;
  }

  const correct = level === 4
    ? value === String(wheelNumber)
    : value === p.answer;

  if (!correct) {
    fail("Incorrect answer at Security Level 0" + level +
         ". The system rejected your response.");
    return;
  }

  finished = true;
  const digit = level === 4 ? String(wheelNumber) : p.digit;
  keys[level-1] = digit;

  localStorage.setItem("room404_keys", JSON.stringify(keys));
  localStorage.setItem("room404_level", String(level+1));

  renderKeys();
  playTone(850,.2);
  setTimeout(() => playTone(1100,.25),150);

  showPopup({
    error:false,
    icon:"🔑",
    title:"KEY ACQUIRED!",
    number:"+ " + digit,
    message:"SECURITY LEVEL 0" + level + " CLEARED"
  });

  setTimeout(() => {
    if (completedCount() === 5) {
      location.href = "vault.html";
    } else {
      location.href = "room.html?level=" + (level+1);
    }
  }, 2100);
}

function updateTimer() {
  if (finished) return;
  const deadline = Number(localStorage.getItem("room404_deadline"));
  const remaining = Math.max(0, Math.ceil((deadline-Date.now())/1000));
  const mins = Math.floor(remaining/60);
  const secs = remaining%60;
  document.getElementById("timer").textContent =
    String(mins).padStart(2,"0") + ":" +
    String(secs).padStart(2,"0");

  if (remaining <= 0) {
    fail("TIME EXPIRED. You ran out of time.");
  }
}

if (localStorage.getItem("room404_active") !== "yes" ||
    localStorage.getItem("room404_failed") === "yes") {
  location.replace("failed.html");
} else if (!Number.isInteger(level) || level<1 || level>5 ||
           level !== Number(localStorage.getItem("room404_level")) ||
           completedCount() !== level-1) {
  location.replace("index.html");
} else {
  loadPuzzle();
  updateTimer();
  setInterval(updateTimer,1000);
  document.addEventListener("keydown", e => {
    if (e.key === "Enter") submitAnswer();
  });
}
