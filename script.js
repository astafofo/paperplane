const key = "paperplane.letters.v1";
const form = document.querySelector("#letterForm");
const dateInput = document.querySelector("#openDate");
const bodyInput = document.querySelector("#letterBody");
const reader = document.querySelector("#reader");
let letters = [];
let openedId = null;
function todayKey() { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`; }
function tomorrowKey() { const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1); return `${tomorrow.getFullYear()}-${String(tomorrow.getMonth()+1).padStart(2,"0")}-${String(tomorrow.getDate()).padStart(2,"0")}`; }
dateInput.min = tomorrowKey();
function load() { try { const saved = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(saved) ? saved.filter(x => x && typeof x.id === "string" && typeof x.body === "string" && typeof x.openDate === "string") : []; } catch { return []; } }
function persist() { try { localStorage.setItem(key, JSON.stringify(letters)); return true; } catch { alert("The browser could not save this letter. Try a shorter note or free local storage."); return false; } }
function render() {
  const list = document.querySelector("#letterList"); list.replaceChildren();
  const sorted = [...letters].sort((a,b) => a.openDate.localeCompare(b.openDate));
  document.querySelector("#empty").hidden = sorted.length > 0;
  document.querySelector("#letterCount").textContent = `${letters.length} ${letters.length === 1 ? "letter" : "letters"}`;
  sorted.forEach(letter => {
    const ready = letter.openDate <= todayKey();
    const card = document.createElement("button"); card.type = "button"; card.className = "card";
    const title = document.createElement("strong"); title.textContent = letter.title;
    const date = document.createElement("span"); date.textContent = ready ? "READY TO OPEN" : `OPENS ${new Date(`${letter.openDate}T12:00:00`).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}`;
    card.append(title,date); card.addEventListener("click", () => { if (ready) openLetter(letter); }); card.disabled = !ready; list.append(card);
  });
}
function openLetter(letter) {
  openedId = letter.id;
  document.querySelector("#readerTitle").textContent = letter.title;
  document.querySelector("#readerDate").textContent = `Written ${new Date(letter.createdAt).toLocaleDateString()}`;
  document.querySelector("#readerBody").textContent = letter.body;
  reader.showModal();
}
bodyInput.addEventListener("input", () => { document.querySelector("#charCount").textContent = `${bodyInput.value.length} / 2000`; });
form.addEventListener("submit", event => {
  event.preventDefault();
  const title = document.querySelector("#letterTitle").value.trim();
  const body = bodyInput.value.trim();
  if (!title || !body || dateInput.value <= todayKey()) { alert("Add a title, a letter and a future opening date."); return; }
  letters.push({ id: `${Date.now()}-${Math.random()}`, title, body, openDate: dateInput.value, createdAt: new Date().toISOString() });
  if (persist()) { form.reset(); document.querySelector("#charCount").textContent = "0 / 2000"; dateInput.min = tomorrowKey(); render(); }
});
document.querySelector("#closeReader").addEventListener("click", () => reader.close());
document.querySelector("#deleteLetter").addEventListener("click", () => {
  if (!confirm("Permanently delete this letter from this browser?")) return;
  letters = letters.filter(letter => letter.id !== openedId);
  if (persist()) { reader.close(); render(); }
});
render();
