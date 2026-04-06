/* ═══════════════════════════════════════════════════════════
   Gemi Chat — Frontend Logic
   ═══════════════════════════════════════════════════════════ */

// ── DOM refs ──────────────────────────────────────────────────
const messagesEl    = document.getElementById('messages');
const chatForm      = document.getElementById('chatForm');
const userInput     = document.getElementById('userInput');
const sendBtn       = document.getElementById('sendBtn');
const resetBtn      = document.getElementById('resetBtn');
const statusEl      = document.getElementById('status');
const initTimeEl    = document.getElementById('initTime');
const menuBtn       = document.getElementById('menuBtn');
const sidebar       = document.getElementById('sidebar');
const sidebarClose  = document.getElementById('sidebarClose');
const clearBtn      = document.getElementById('clearBtn');
const exportBtn     = document.getElementById('exportBtn');
const themeBtn      = document.getElementById('themeBtn');
const themeIcon     = document.getElementById('themeIcon');
const scrollFab     = document.getElementById('scrollFab');
const charCounter   = document.getElementById('charCounter');
const msgCountEl    = document.getElementById('msgCount');
const sessionDateEl = document.getElementById('sessionDate');
const sessionDurEl  = document.getElementById('sessionDuration');
const toastCont     = document.getElementById('toastContainer');

// ── State ─────────────────────────────────────────────────────
let msgCount    = 0;
const startTime = Date.now();
const MAX_CHARS = 2000;

// ── Init ──────────────────────────────────────────────────────
initTimeEl.textContent = formatTime(new Date());
sessionDateEl.textContent = new Date().toLocaleDateString('es-CR', { weekday:'long', day:'numeric', month:'long' });
updateDuration();
setInterval(updateDuration, 30_000);

// ── Helpers ───────────────────────────────────────────────────
function formatTime(d) {
  return d.toLocaleTimeString('es-CR', { hour: '2-digit', minute: '2-digit' });
}

function updateDuration() {
  const mins = Math.floor((Date.now() - startTime) / 60_000);
  sessionDurEl.textContent = mins < 1 ? 'Menos de 1 min' : `${mins} min`;
}

function updateMsgCount() {
  msgCountEl.textContent = `${msgCount} mensaje${msgCount !== 1 ? 's' : ''}`;
}

function scrollToBottom() {
  messagesEl.scrollTo({ top: messagesEl.scrollHeight, behavior: 'smooth' });
}

// ── Scroll FAB visibility ─────────────────────────────────────
messagesEl.addEventListener('scroll', () => {
  const nearBottom = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight < 120;
  scrollFab.classList.toggle('hidden', nearBottom);
});
scrollFab.addEventListener('click', scrollToBottom);

// ── Toast system ──────────────────────────────────────────────
function showToast(msg, type = 'info', duration = 3000) {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  toastCont.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('toast-out');
    toast.addEventListener('animationend', () => toast.remove());
  }, duration);
}

// ── Basic markdown renderer ───────────────────────────────────
function renderMarkdown(text) {
  return text
    // Bold **text**
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic *text*
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Inline code `code`
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    // Unordered lists (lines starting with - or *)
    .replace(/^[-•]\s+(.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
    // Line breaks
    .replace(/\n/g, '<br/>');
}

// ── Add message to DOM ────────────────────────────────────────
function addMessage(text, role) {
  const wrapper = document.createElement('div');
  wrapper.className = `message ${role}`;

  if (role === 'bot') {
    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.textContent = 'G';
    wrapper.appendChild(avatar);
  }

  const body = document.createElement('div');
  body.className = 'msg-body';

  const bubble = document.createElement('div');
  bubble.className = 'bubble';

  if (role === 'bot') {
    bubble.innerHTML = renderMarkdown(text);
    bubble.dataset.copyLabel = '📋 Copiar';
  } else {
    bubble.textContent = text;
  }

  // Click to copy
  bubble.addEventListener('click', () => {
    navigator.clipboard.writeText(text).then(() => showToast('Copiado al portapapeles', 'success', 2000));
  });

  const time = document.createElement('span');
  time.className = 'time';
  time.textContent = formatTime(new Date());

  body.appendChild(bubble);
  body.appendChild(time);
  wrapper.appendChild(body);
  messagesEl.appendChild(wrapper);

  scrollToBottom();
  msgCount++;
  updateMsgCount();
  return wrapper;
}

// ── Typing indicator ──────────────────────────────────────────
function showTyping() {
  const wrapper = document.createElement('div');
  wrapper.className = 'message bot typing';
  wrapper.id = 'typing';

  const avatar = document.createElement('div');
  avatar.className = 'msg-avatar';
  avatar.textContent = 'G';

  const body = document.createElement('div');
  body.className = 'msg-body';

  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';

  body.appendChild(bubble);
  wrapper.appendChild(avatar);
  wrapper.appendChild(body);
  messagesEl.appendChild(wrapper);
  scrollToBottom();
}

function removeTyping() {
  document.getElementById('typing')?.remove();
}

// ── Loading state ─────────────────────────────────────────────
function setLoading(loading) {
  sendBtn.disabled   = loading;
  userInput.disabled = loading;
  statusEl.textContent = loading ? 'Gemi está escribiendo…' : 'En línea · Gemini Flash';
}

// ── Auto-resize textarea ──────────────────────────────────────
userInput.addEventListener('input', () => {
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 140) + 'px';

  const len = userInput.value.length;
  charCounter.textContent = `${len} / ${MAX_CHARS}`;
  charCounter.className = 'char-counter' +
    (len > MAX_CHARS * 0.9 ? ' limit' : len > MAX_CHARS * 0.75 ? ' warn' : '');
});

// ── Send: Enter = send, Shift+Enter = newline ─────────────────
userInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    chatForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  }
});

// ── Submit ────────────────────────────────────────────────────
chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = userInput.value.trim();
  if (!text) return;

  addMessage(text, 'user');
  userInput.value = '';
  userInput.style.height = 'auto';
  charCounter.textContent = `0 / ${MAX_CHARS}`;
  charCounter.className = 'char-counter';
  setLoading(true);
  showTyping();

  try {
    const res = await fetch('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text }),
    });
    const data = await res.json();
    removeTyping();
    if (data.reply) {
      addMessage(data.reply, 'bot');
    } else {
      addMessage(`⚠️ Error: ${data.error ?? 'Sin respuesta'}`, 'bot');
      showToast('Error al contactar a Gemi', 'error');
    }
  } catch {
    removeTyping();
    addMessage('⚠️ No pude conectarme con Gemi. Revisa tu conexión.', 'bot');
    showToast('Sin conexión', 'error');
  } finally {
    setLoading(false);
    userInput.focus();
  }
});

// ── Reset conversation ────────────────────────────────────────
async function resetConversation() {
  await fetch('/reset', { method: 'POST' });

  // Clear messages but keep date divider
  messagesEl.innerHTML = '';
  msgCount = 0;
  updateMsgCount();

  const divider = document.createElement('div');
  divider.className = 'date-divider';
  divider.innerHTML = '<span>Hoy</span>';
  messagesEl.appendChild(divider);

  addMessage('¡Conversación reiniciada! 🎉 ¿De qué quieres charlar ahora?', 'bot');
  showToast('Chat reiniciado', 'info');
  userInput.focus();
}

resetBtn.addEventListener('click', resetConversation);
clearBtn.addEventListener('click', resetConversation);

// ── Export conversation ───────────────────────────────────────
exportBtn.addEventListener('click', () => {
  const bubbles = messagesEl.querySelectorAll('.message');
  if (!bubbles.length) { showToast('No hay nada que exportar', 'error'); return; }

  const lines = [`# Conversación con Gemi\nFecha: ${new Date().toLocaleString('es-CR')}\n`];
  bubbles.forEach(msg => {
    const isUser = msg.classList.contains('user');
    const text   = msg.querySelector('.bubble')?.innerText ?? '';
    const time   = msg.querySelector('.time')?.textContent ?? '';
    lines.push(`**${isUser ? 'Yo' : 'Gemi'}** [${time}]\n${text}\n`);
  });

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `gemi-chat-${Date.now()}.md`;
  a.click();
  URL.revokeObjectURL(a.href);
  showToast('Conversación exportada ✓', 'success');
});

// ── Theme toggle ──────────────────────────────────────────────
const html = document.documentElement;
let darkMode = true;

const SUN_ICON = `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>`;
const MOON_ICON = `<path d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z"/>`;

themeBtn.addEventListener('click', () => {
  darkMode = !darkMode;
  html.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  themeIcon.innerHTML = darkMode ? MOON_ICON : SUN_ICON;
  showToast(darkMode ? 'Modo oscuro activado' : 'Modo claro activado', 'info', 2000);
});

// ── Sidebar toggle ────────────────────────────────────────────
function openSidebar()  { sidebar.classList.add('open');  }
function closeSidebar() { sidebar.classList.remove('open'); }

menuBtn.addEventListener('click', () => {
  if (window.innerWidth <= 700) {
    openSidebar();
  }
});
sidebarClose.addEventListener('click', closeSidebar);

// Close sidebar on overlay click (mobile)
document.addEventListener('click', (e) => {
  if (window.innerWidth <= 700 && sidebar.classList.contains('open') &&
      !sidebar.contains(e.target) && e.target !== menuBtn) {
    closeSidebar();
  }
});

// ── Keyboard shortcuts ────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  const ctrl = e.ctrlKey || e.metaKey;
  if (ctrl && e.key === 'r') { e.preventDefault(); resetConversation(); }
  if (ctrl && e.key === 'e') { e.preventDefault(); exportBtn.click(); }
});

// ── Auto-focus ────────────────────────────────────────────────
userInput.focus();
