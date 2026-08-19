const state = {
  messages: JSON.parse(localStorage.getItem("nebula_messages") || "[]"),
  chats: JSON.parse(localStorage.getItem("nebula_chats") || "[]")
};

const $ = s => document.querySelector(s);
const chat = $("#chat"), welcome = $("#welcome"), input = $("#input"), history = $("#history");
const sendBtn = $("#sendBtn"), statusDot = $("#statusDot"), statusText = $("#statusText");

function save() {
  localStorage.setItem("nebula_messages", JSON.stringify(state.messages));
  localStorage.setItem("nebula_chats", JSON.stringify(state.chats));
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;" }[c]));
}

function markdown(text) {
  let html = escapeHtml(text);
  html = html.replace(/```([\s\S]*?)```/g, (_, code) => `<pre><code>${code.trim()}</code></pre>`);
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  html = html.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>");
  return `<p>${html}</p>`;
}

function render() {
  chat.innerHTML = "";
  state.messages.forEach(m => {
    const row = document.createElement("div");
    row.className = `message ${m.role}`;
    row.innerHTML = `
      <div class="avatar">${m.role === "assistant" ? "✦" : "G"}</div>
      <div class="bubble">${m.role === "assistant" ? markdown(m.content) : `<p>${escapeHtml(m.content).replace(/\n/g,"<br>")}</p>`}</div>
    `;
    chat.appendChild(row);
  });
  const hasMessages = state.messages.length > 0;
  welcome.style.display = hasMessages ? "none" : "block";
  chat.style.display = hasMessages ? "block" : "none";
  renderHistory();
  chat.scrollTop = chat.scrollHeight;
}

function renderHistory() {
  history.innerHTML = "";
  state.chats.slice(-12).reverse().forEach((title, i) => {
    const b = document.createElement("button");
    b.textContent = title;
    b.onclick = () => {};
    history.appendChild(b);
  });
}

async function health() {
  try {
    const r = await fetch("/api/health");
    const d = await r.json();
    statusDot.classList.toggle("live", d.configured);
    statusText.textContent = d.configured ? "AI connected" : "Demo mode";
  } catch {
    statusText.textContent = "Offline";
  }
}

async function send(text) {
  text = text.trim();
  if (!text || sendBtn.disabled) return;

  state.messages.push({ role: "user", content: text });
  if (!state.chats.length || state.messages.length === 1) {
    state.chats.push(text.slice(0, 42));
  }
  save(); render();
  input.value = ""; resize();
  sendBtn.disabled = true;
  sendBtn.textContent = "…";

  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: state.messages })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "Request failed");
    state.messages.push({ role: "assistant", content: d.text });
  } catch (e) {
    state.messages.push({ role: "assistant", content: `**Something went wrong.**\n\n${e.message}` });
  } finally {
    save(); render();
    sendBtn.disabled = false;
    sendBtn.textContent = "↑";
  }
}

function resize() {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 180) + "px";
}

$("#composer").addEventListener("submit", e => { e.preventDefault(); send(input.value); });
input.addEventListener("input", resize);
input.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input.value); }
});
document.querySelectorAll("[data-prompt]").forEach(b => b.onclick = () => { input.value = b.dataset.prompt; resize(); input.focus(); });

$("#newChat").onclick = () => { state.messages = []; save(); render(); input.focus(); };
$("#clearBtn").onclick = () => { if (confirm("Clear saved conversations?")) { state.messages=[]; state.chats=[]; save(); render(); } };
$("#exportBtn").onclick = () => {
  const text = state.messages.map(m => `${m.role.toUpperCase()}\n${m.content}`).join("\n\n---\n\n");
  const blob = new Blob([text || "No messages yet."], { type:"text/plain" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "nebula-chat.txt"; a.click();
};
$("#themeBtn").onclick = () => {
  const dark = document.documentElement.dataset.theme === "dark";
  document.documentElement.dataset.theme = dark ? "" : "dark";
  localStorage.setItem("nebula_theme", dark ? "light" : "dark");
};

document.documentElement.dataset.theme = localStorage.getItem("nebula_theme") === "dark" ? "dark" : "";
render(); health(); resize();