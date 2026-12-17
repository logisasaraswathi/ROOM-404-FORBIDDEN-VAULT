
const openingWords = [
  "HELLO.",
  "WELCOME.",
  "YOU ARE NOT SUPPOSED TO BE HERE.",
  "ROOM 404 IS NOW ACTIVE."
];
const opening = document.getElementById("opening");

if (opening) {
  let line = 0;
  function showLine() {
    if (line >= openingWords.length) return;
    const words = openingWords[line].split(" ");
    let i = 0;
    opening.textContent = "";
    const interval = setInterval(() => {
      opening.textContent += (i ? " " : "") + words[i];
      i++;
      if (i >= words.length) {
        clearInterval(interval);
        line++;
        setTimeout(showLine, 850);
      }
    }, 350);
  }
  showLine();
}

function startGame() {
  ["room404_active","room404_deadline","room404_keys",
   "room404_level","room404_failed","room404_fail_reason"]
    .forEach(k => localStorage.removeItem(k));

  localStorage.setItem("room404_active", "yes");
  localStorage.setItem("room404_deadline", Date.now() + 15*60*1000);
  localStorage.setItem("room404_keys", JSON.stringify([null,null,null,null,null]));
  localStorage.setItem("room404_level", "1");
  localStorage.setItem("room404_failed", "no");
  location.href = "room.html?level=1";
}

function resetGame() {
  localStorage.removeItem("room404_active");
  localStorage.removeItem("room404_deadline");
  localStorage.removeItem("room404_keys");
  localStorage.removeItem("room404_level");
  localStorage.removeItem("room404_failed");
  localStorage.removeItem("room404_fail_reason");
  location.href = "index.html";
}

const failureReason = document.getElementById("failure-reason");
if (failureReason) {
  failureReason.textContent =
    localStorage.getItem("room404_fail_reason") ||
    "The security system has rejected your access.";
}
