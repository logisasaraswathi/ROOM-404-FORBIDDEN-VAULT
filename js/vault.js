
let vaultFinished = false;

function playVaultTone(frequency=700, duration=.3) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(.08,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime+duration);
  } catch(e) {}
}

function vaultFail(reason) {
  if (vaultFinished) return;
  vaultFinished = true;
  localStorage.setItem("room404_fail_reason",reason);
  localStorage.setItem("room404_failed","yes");
  localStorage.setItem("room404_active","no");
  document.body.classList.add("shake");
  playVaultTone(150,.4);
  const overlay = document.getElementById("popup");
  overlay.querySelector(".popup-card").classList.add("error");
  overlay.querySelector(".popup-icon").textContent = "✕";
  overlay.querySelector("h1").textContent = "ACCESS DENIED";
  overlay.querySelector(".popup-number").textContent = "YOU FAILED";
  overlay.querySelector("p:last-child").textContent = "MISSION TERMINATED";
  overlay.classList.add("show");
  setTimeout(() => location.href="failed.html",1600);
}

function openVault() {
  if (vaultFinished) return;

  const entered = document.getElementById("vault-password").value.trim();
  const keys = JSON.parse(localStorage.getItem("room404_keys") ||
                          "[null,null,null,null,null]");
  const count = keys.filter(k => k!==null && k!==undefined).length;

  if (localStorage.getItem("room404_active") !== "yes" ||
      localStorage.getItem("room404_failed") === "yes") {
    location.href = "failed.html";
    return;
  }

  if (count !== 5) {
    location.href = "room.html?level=" + (count+1);
    return;
  }

  if (entered === "") {
    document.getElementById("vault-message").textContent =
      "ENTER THE PASSWORD FIRST.";
    return;
  }

  if (entered !== keys.join("")) {
    vaultFail("Incorrect vault password. Final security access denied.");
    return;
  }

  vaultFinished = true;
  localStorage.setItem("room404_active","no");
  playVaultTone(900,.3);
  document.getElementById("popup").classList.add("show");
  setTimeout(() => location.href="ending.html",2200);
}

function renderVaultKeys() {
  const keys = JSON.parse(localStorage.getItem("room404_keys") ||
                          "[null,null,null,null,null]");
  document.getElementById("vault-key-slots").innerHTML =
    keys.map((key,i) => `
      <div class="key-slot ${key!==null ? "collected" : ""}">
        <strong>${key!==null ? key : "?"}</strong>
        <small>KEY ${i+1}</small>
      </div>
    `).join("");
}

function updateVaultTimer() {
  if (vaultFinished) return;
  const deadline = Number(localStorage.getItem("room404_deadline"));
  if (!deadline) return;
  if (Date.now() >= deadline) {
    vaultFail("TIME EXPIRED. You ran out of time.");
  }
}

const vaultKeys = JSON.parse(localStorage.getItem("room404_keys") ||
                             "[null,null,null,null,null]");
const vaultCount = vaultKeys.filter(k => k!==null && k!==undefined).length;

if (localStorage.getItem("room404_active") !== "yes" ||
    localStorage.getItem("room404_failed") === "yes") {
  location.replace("failed.html");
} else if (vaultCount !== 5 ||
           Number(localStorage.getItem("room404_level")) !== 6) {
  location.replace("room.html?level=" + (vaultCount+1));
} else {
  renderVaultKeys();
  updateVaultTimer();
  setInterval(updateVaultTimer,1000);
}
