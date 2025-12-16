import kaplay from "kaplay";
import { changelog, months, stats } from "./data/changelog.js";

// Detect if mobile
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
  (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

// Create and append canvas BEFORE Kaplay init (fixes parentElement null error)
const gameCanvas = document.createElement("canvas");
gameCanvas.id = "game-canvas";
document.body.insertBefore(gameCanvas, document.body.firstChild);

// Initialize Kaplay - fullscreen with letterbox scaling
const k = kaplay({
  width: 1280,
  height: 720,
  background: [10, 10, 20],
  stretch: true,
  letterbox: true,
  crisp: true,
  canvas: gameCanvas,
  font: "monospace",
  touchToMouse: true,
});

// Mobile button state tracking
const mobileButtons = {
  up: false,
  down: false,
  left: false,
  right: false,
  action: false,
};

// Setup mobile controls
function setupMobileControls() {
  const btnUp = document.getElementById('btn-up');
  const btnDown = document.getElementById('btn-down');
  const btnLeft = document.getElementById('btn-left');
  const btnRight = document.getElementById('btn-right');
  const btnAction = document.getElementById('btn-action');
  
  const handleStart = (btn, key) => (e) => {
    e.preventDefault();
    mobileButtons[key] = true;
  };
  
  const handleEnd = (btn, key) => (e) => {
    e.preventDefault();
    mobileButtons[key] = false;
  };
  
  // Direction buttons
  [
    [btnUp, 'up'],
    [btnDown, 'down'],
    [btnLeft, 'left'],
    [btnRight, 'right'],
  ].forEach(([btn, key]) => {
    if (!btn) return;
    btn.addEventListener('touchstart', handleStart(btn, key), { passive: false });
    btn.addEventListener('touchend', handleEnd(btn, key), { passive: false });
    btn.addEventListener('touchcancel', handleEnd(btn, key), { passive: false });
  });
  
  // Action button - triggers space key behavior
  if (btnAction) {
    let actionPressed = false;
    btnAction.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (!actionPressed) {
        actionPressed = true;
        mobileButtons.action = true;
        // Dispatch a synthetic space keypress
        window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space' }));
      }
    }, { passive: false });
    btnAction.addEventListener('touchend', (e) => {
      e.preventDefault();
      actionPressed = false;
      mobileButtons.action = false;
    }, { passive: false });
    btnAction.addEventListener('touchcancel', (e) => {
      e.preventDefault();
      actionPressed = false;
      mobileButtons.action = false;
    }, { passive: false });
  }
}

// Initialize mobile controls when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupMobileControls);
} else {
  setupMobileControls();
}

// Constants
const TILE_SIZE = 32;
const PLAYER_SPEED = 150;
const SPRINT_MULTIPLIER = 1.8;
const WORLD_WIDTH = 50;
const WORLD_HEIGHT = 40;

// Animation state
let walkAnimFrame = 0;
let walkAnimTimer = 0;

// Color palette (CRT/retro feel)
const COLORS = {
  bg: k.rgb(10, 10, 20),
  ground: k.rgb(30, 35, 50),
  path: k.rgb(45, 50, 70),
  water: k.rgb(30, 60, 90),
  player: k.rgb(0, 255, 180),
  npc: k.rgb(255, 100, 150),
  text: k.rgb(255, 255, 255),
  highlight: k.rgb(0, 255, 180),
  july: k.rgb(255, 107, 107),
  august: k.rgb(78, 205, 196),
  september: k.rgb(69, 183, 209),
  october: k.rgb(150, 206, 180),
  november: k.rgb(255, 234, 167),
  december: k.rgb(221, 160, 221),
};

// Game state
let currentDialogue = null;
let dialogueTitle = null;
let canMove = true;
let visitedEntries = new Set();
let isSprinting = false;
let isPhotoMode = false;
let currentFilter = null;
let portalMenuOpen = false;
let discoveredZones = new Set();
let bgMusic = null;
let isMusicMuted = false;
let isChatOpen = false;
let isSettingsOpen = false;
let masterVolume = 0.3; // Default music volume

// ═══════════════════════════════════════════════════════════════
// NIA CHAT AGENT SYSTEM
// ═══════════════════════════════════════════════════════════════
const chatState = {
  messages: [],
  inputText: "",
  isLoading: false,
  cursorBlink: true,
  typingMessage: null,
  typingIndex: 0,
  loadingFrame: 0,
};

// Retro robot loading messages - cycles through these
const ROBOT_LOADING_FRAMES = [
  "Beep... boop...",
  "Beep-boop... scanning docs...",
  "Bzzzt... processing query...",
  "Whirrrr... searching...",
  "Beep... analyzing...",
  "Boop-beep... thinking...",
  "Clickety-clack... reading...",
  "Zzzap... computing...",
];

// Blink cursor effect
setInterval(() => {
  chatState.cursorBlink = !chatState.cursorBlink;
}, 530);

async function sendChatMessage(userMessage) {
  if (!userMessage.trim() || chatState.isLoading) return;

  // Add user message
  chatState.messages.push({ role: "user", content: userMessage });
  chatState.inputText = "";
  chatState.isLoading = true;
  chatState.loadingFrame = 0; // Reset robot animation

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 300000); // 5 min timeout for agent

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: chatState.messages.map(m => ({
          role: m.role,
          content: m.content,
        })),
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API error: ${response.status}`);
    }

    const data = await response.json();
    
    // Format tool calls if present (shows what the agent did)
    let toolCallsText = null;
    if (data.toolCalls && data.toolCalls.length > 0) {
      const toolIcons = {
        searchDocs: "🔍",
        searchCode: "💻",
        browseDocs: "📂",
        listDocsDirectory: "📁",
        readDocPage: "📖",
        grepDocs: "🔎",
        grepCode: "⌨️",
        getSourceContent: "📄",
        webSearch: "🌐",
      };
      
      toolCallsText = data.toolCalls.map(tc => {
        const toolName = tc.split("(")[0];
        const icon = toolIcons[toolName] || "🔧";
        const shortNames = {
          searchDocs: "Searched docs",
          searchCode: "Searched code",
          browseDocs: "Browsed docs",
          listDocsDirectory: "Listed directory",
          readDocPage: "Read page",
          grepDocs: "Grep docs",
          grepCode: "Grep code",
          getSourceContent: "Read source",
          webSearch: "Web search",
        };
        return `${icon} ${shortNames[toolName] || toolName}`;
      }).join(" → ");
    }
    
    const assistantMessage = data.response || "Hmm, I couldn't process that. Try again!";

    // Start typewriter effect for response
    chatState.typingMessage = assistantMessage;
    chatState.typingIndex = 0;
    chatState.messages.push({ role: "assistant", content: "", toolCalls: toolCallsText });

  } catch (error) {
    console.error("Chat error:", error);
    let errorMsg = "[!] Connection error! Make sure the server is running.";
    if (error.name === 'AbortError') {
      errorMsg = "[!] Request timed out. The AI is taking too long to respond.";
    } else if (error.message.includes("NIA_API_KEY")) {
      errorMsg = "[!] API key not configured. Set NIA_API_KEY in .env file.";
    }
    chatState.messages.push({
      role: "assistant",
      content: errorMsg
    });
  } finally {
    chatState.isLoading = false;
  }
}

// Handle typewriter effect for chat - returns true if content was updated
function updateChatTyping() {
  if (chatState.typingMessage && chatState.typingIndex < chatState.typingMessage.length) {
    const lastMsg = chatState.messages[chatState.messages.length - 1];
    if (lastMsg && lastMsg.role === "assistant") {
      chatState.typingIndex += 2; // Type 2 chars at a time for speed
      lastMsg.content = chatState.typingMessage.slice(0, chatState.typingIndex);
      
      // Play typing sound occasionally
      if (chatState.typingIndex % 8 === 0) {
        playSound('type');
      }
      return true; // Content updated
    }
  } else if (chatState.typingMessage && chatState.typingIndex >= chatState.typingMessage.length) {
    chatState.typingMessage = null;
    return true; // Typing finished
  }
  return false; // No update
}

// ═══════════════════════════════════════════════════════════════
// SOUND SYSTEM - Web Audio API 8-bit sounds
// ═══════════════════════════════════════════════════════════════
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
}

function playSound(type) {
  if (!audioCtx) return;
  
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  const now = audioCtx.currentTime;
  
  switch(type) {
    case 'discover':
      // Triumphant discovery arpeggio
      osc.type = 'square';
      osc.frequency.setValueAtTime(523, now);        // C5
      osc.frequency.setValueAtTime(659, now + 0.08); // E5
      osc.frequency.setValueAtTime(784, now + 0.16); // G5
      osc.frequency.setValueAtTime(1047, now + 0.24); // C6
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialDecayTo && gain.gain.exponentialDecayTo(0.01, now + 0.4);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
      break;
      
    case 'milestone':
      // Epic milestone fanfare
      osc.type = 'square';
      osc.frequency.setValueAtTime(392, now);        // G4
      osc.frequency.setValueAtTime(523, now + 0.1);  // C5
      osc.frequency.setValueAtTime(659, now + 0.2);  // E5
      osc.frequency.setValueAtTime(784, now + 0.3);  // G5
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.5);
      break;
      
    case 'close':
      // Soft close
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.linearRampToValueAtTime(200, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
      break;
      
    case 'step':
      // Soft footstep
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(80 + Math.random() * 40, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
      break;
      
    case 'type':
      // Typewriter click
      osc.type = 'square';
      osc.frequency.setValueAtTime(800 + Math.random() * 200, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.02);
      osc.start(now);
      osc.stop(now + 0.02);
      break;
  }
}

// ═══════════════════════════════════════════════════════════════
// SPRITE SYSTEM
// ═══════════════════════════════════════════════════════════════
const SPRITE_COLORS = {
  0: null,
  1: "#3D3229",           // hair dark
  2: "#5C4A3D",           // hair mid
  3: "#F0D0BC",           // skin
  4: "#D4B8A4",           // skin shadow
  5: "#1A1A1A",           // eyes/black
  6: "#0D0D0D",           // shirt black
  7: "#1F1F1F",           // pants dark
  8: "#4A4A4A",           // shoes gray
  9: "#FFFFFF",           // white highlight
  "A": "#FF6B9D",         // pink (NPC)
  "B": "#FFD700",         // gold (sign)
  "C": "#00FFB4",         // cyan accent
};

function createPixelSprite(width, height, pixels) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  
  pixels.forEach((row, y) => {
    row.forEach((color, x) => {
      const colorKey = typeof color === 'string' ? color : color;
      if (SPRITE_COLORS[colorKey]) {
        ctx.fillStyle = SPRITE_COLORS[colorKey];
        ctx.fillRect(x, y, 1, 1);
      }
    });
  });
  
  return canvas;
}

// ARLAN - 16x16 pixel sprite
const arlanPixels = [
  [0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0],
  [0,0,0,0,1,2,1,1,1,1,2,1,0,0,0,0],
  [0,0,0,1,2,1,2,1,1,2,1,2,1,0,0,0],
  [0,0,1,2,1,1,1,1,1,1,1,1,2,1,0,0],
  [0,1,2,1,3,3,3,3,3,3,3,3,1,2,1,0],
  [0,1,1,3,3,5,3,3,3,3,5,3,3,1,1,0],
  [0,1,2,3,3,3,3,3,3,3,3,3,3,2,1,0],
  [0,0,1,3,3,3,3,4,4,3,3,3,3,1,0,0],
  [0,0,1,2,3,3,3,3,3,3,3,3,2,1,0,0],
  [0,0,0,1,4,6,6,6,6,6,6,4,1,0,0,0],
  [0,0,0,6,6,6,6,6,6,6,6,6,6,0,0,0],
  [0,0,6,6,6,6,6,6,6,6,6,6,6,6,0,0],
  [0,0,6,6,6,6,6,6,6,6,6,6,6,6,0,0],
  [0,0,0,6,6,7,7,7,7,7,7,6,6,0,0,0],
  [0,0,0,0,7,7,7,0,0,7,7,7,0,0,0,0],
  [0,0,0,0,8,8,8,0,0,8,8,8,0,0,0,0],
];

const npcPixels = [
  [0,0,"A","A","A","A",0,0],
  [0,"A","A","A","A","A","A",0],
  [0,"A",9,"A","A",9,"A",0],
  [0,"A","A","A","A","A","A",0],
  [0,0,"A","A","A","A",0,0],
  [0,"A","A","A","A","A","A",0],
  ["A","A","A","A","A","A","A","A"],
  [0,"A",0,0,0,0,"A",0],
];

const signPixels = [
  [0,"B","B","B","B","B","B",0],
  ["B","B","B","B","B","B","B","B"],
  ["B","B",0,"B","B",0,"B","B"],
  ["B","B","B","B","B","B","B","B"],
  [0,"B","B","B","B","B","B",0],
  [0,0,0,"B","B",0,0,0],
  [0,0,0,"B","B",0,0,0],
  [0,0,"B","B","B","B",0,0],
];

const portalPixels = [
  [0,0,"C","C","C","C",0,0],
  [0,"C","C",9,"C",9,"C",0],
  ["C","C",9,"C","C","C","C","C"],
  ["C",9,"C","C","C","C",9,"C"],
  ["C",9,"C","C","C","C",9,"C"],
  ["C","C",9,"C","C","C","C","C"],
  [0,"C","C",9,"C",9,"C",0],
  [0,0,"C","C","C","C",0,0],
];

k.loadSprite("player", createPixelSprite(16, 16, arlanPixels).toDataURL());
k.loadSprite("npc", createPixelSprite(8, 8, npcPixels).toDataURL());
k.loadSprite("sign", createPixelSprite(8, 8, signPixels).toDataURL());
k.loadSprite("portal", createPixelSprite(8, 8, portalPixels).toDataURL());

// Load background music
k.loadSound("bgmusic", "/music/NewJeans - New Jeans.mp3");

// ═══════════════════════════════════════════════════════════════
// PARTICLE SYSTEM
// ═══════════════════════════════════════════════════════════════
function spawnParticle(x, y, color, opts = {}) {
  const {
    size = k.rand(2, 5),
    lifetime = k.rand(0.3, 0.8),
    velocityX = k.rand(-30, 30),
    velocityY = k.rand(-50, -20),
    gravity = 80,
    fadeOut = true,
  } = opts;
  
  k.add([
    k.rect(size, size),
    k.pos(x, y),
    k.color(color),
    k.opacity(1),
    k.anchor("center"),
    k.z(50),
    {
      vx: velocityX,
      vy: velocityY,
      life: lifetime,
      maxLife: lifetime,
      update() {
        this.pos.x += this.vx * k.dt();
        this.pos.y += this.vy * k.dt();
        this.vy += gravity * k.dt();
        this.life -= k.dt();
        if (fadeOut) {
          this.opacity = this.life / this.maxLife;
        }
        if (this.life <= 0) {
          this.destroy();
        }
      }
    }
  ]);
}

function spawnTrailParticle(x, y, color) {
  spawnParticle(x, y, color, {
    size: k.rand(2, 4),
    lifetime: k.rand(0.2, 0.4),
    velocityX: k.rand(-10, 10),
    velocityY: k.rand(-5, 5),
    gravity: 0,
  });
}

function spawnDiscoveryBurst(x, y, color) {
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2;
    const speed = k.rand(60, 120);
    spawnParticle(x, y, color, {
      size: k.rand(3, 6),
      lifetime: k.rand(0.5, 1),
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      gravity: 20,
    });
  }
}

function spawnSparkle(x, y, color) {
  k.add([
    k.text("✨", { size: 16 }),
    k.pos(x, y),
    k.anchor("center"),
    k.opacity(1),
    k.z(55),
    {
      life: 0.6,
      update() {
        this.pos.y -= 30 * k.dt();
        this.life -= k.dt();
        this.opacity = this.life / 0.6;
        if (this.life <= 0) this.destroy();
      }
    }
  ]);
}

// ═══════════════════════════════════════════════════════════════
// SCREEN EFFECTS
// ═══════════════════════════════════════════════════════════════
let screenShake = 0;
let screenFlash = 0;
let screenFlashColor = k.rgb(255, 255, 255);

function shakeScreen(intensity = 5, duration = 0.3) {
  screenShake = duration;
}

function flashScreen(color, duration = 0.15) {
  screenFlash = duration;
  screenFlashColor = color;
}

// ═══════════════════════════════════════════════════════════════
// ACHIEVEMENT TOAST SYSTEM
// ═══════════════════════════════════════════════════════════════
let toastQueue = [];
let currentToast = null;

function showToast(title, subtitle, color) {
  toastQueue.push({ title, subtitle, color });
}

function processToasts() {
  if (currentToast || toastQueue.length === 0) return;
  
  const toast = toastQueue.shift();
  const startY = -80;
  const targetY = 60;
  
  const bg = k.add([
    k.rect(300, 70),
    k.pos(k.width() / 2, startY),
    k.anchor("center"),
    k.color(15, 15, 25),
    k.outline(2, toast.color),
    k.opacity(0.95),
    k.fixed(),
    k.z(400),
    "toast",
  ]);
  
  const titleText = k.add([
    k.text(toast.title, { size: 16 }),
    k.pos(k.width() / 2, startY - 10),
    k.anchor("center"),
    k.color(toast.color),
    k.fixed(),
    k.z(401),
    "toast",
  ]);
  
  const subText = k.add([
    k.text(toast.subtitle, { size: 12 }),
    k.pos(k.width() / 2, startY + 12),
    k.anchor("center"),
    k.color(180, 180, 200),
    k.fixed(),
    k.z(401),
    "toast",
  ]);
  
  currentToast = { bg, titleText, subText, timer: 3, phase: 'in' };
}

function updateToasts() {
  processToasts();
  
  if (!currentToast) return;
  
  const { bg, titleText, subText } = currentToast;
  const targetY = 60;
  const startY = -80;
  
  if (currentToast.phase === 'in') {
    bg.pos.y = k.lerp(bg.pos.y, targetY, 0.15);
    titleText.pos.y = bg.pos.y - 10;
    subText.pos.y = bg.pos.y + 12;
    if (Math.abs(bg.pos.y - targetY) < 1) {
      currentToast.phase = 'hold';
    }
  } else if (currentToast.phase === 'hold') {
    currentToast.timer -= k.dt();
    if (currentToast.timer <= 0) {
      currentToast.phase = 'out';
    }
  } else if (currentToast.phase === 'out') {
    bg.pos.y = k.lerp(bg.pos.y, startY, 0.15);
    titleText.pos.y = bg.pos.y - 10;
    subText.pos.y = bg.pos.y + 12;
    if (bg.pos.y < startY + 10) {
      bg.destroy();
      titleText.destroy();
      subText.destroy();
      currentToast = null;
    }
  }
}

// ═══════════════════════════════════════════════════════════════
// TITLE SCENE
// ═══════════════════════════════════════════════════════════════
k.scene("title", () => {
  // Starfield background
  for (let i = 0; i < 100; i++) {
    k.add([
      k.rect(2, 2),
      k.pos(k.rand(0, k.width()), k.rand(0, k.height())),
      k.color(255, 255, 255),
      k.opacity(k.rand(0.2, 0.8)),
      k.anchor("center"),
      {
        speed: k.rand(10, 30),
        update() {
          this.pos.y += this.speed * k.dt();
          if (this.pos.y > k.height()) {
            this.pos.y = 0;
            this.pos.x = k.rand(0, k.width());
          }
        }
      }
    ]);
  }

  // Floating particles
  for (let i = 0; i < 30; i++) {
    k.add([
      k.circle(k.rand(2, 4)),
      k.pos(k.rand(0, k.width()), k.rand(0, k.height())),
      k.color(0, 255, 180),
      k.opacity(k.rand(0.1, 0.3)),
      k.anchor("center"),
      {
        baseY: k.rand(0, k.height()),
        t: k.rand(0, Math.PI * 2),
        speed: k.rand(0.5, 1.5),
        update() {
          this.t += k.dt() * this.speed;
          this.pos.y = this.baseY + Math.sin(this.t) * 20;
        }
      }
    ]);
  }

  // Title with chromatic aberration effect
  const titleY = k.height() * 0.28;
  const titleOffsets = [
    { color: k.rgb(255, 50, 50), offset: -4 },
    { color: k.rgb(50, 255, 50), offset: 0 },
    { color: k.rgb(50, 50, 255), offset: 4 },
  ];
  
  titleOffsets.forEach(({ color, offset }) => {
    k.add([
      k.text("NIA", { size: 100 }),
      k.pos(k.width() / 2 + offset, titleY),
      k.anchor("center"),
      k.color(color),
      k.opacity(offset === 0 ? 1 : 0.3),
    ]);
  });

  // Main title glow
  k.add([
    k.text("NIA", { size: 100 }),
    k.pos(k.width() / 2, titleY),
    k.anchor("center"),
    k.color(0, 255, 180),
    {
      t: 0,
      update() {
        this.t += k.dt() * 2;
        this.color = k.rgb(
          0,
          200 + Math.sin(this.t) * 55,
          180 + Math.cos(this.t) * 20
        );
      }
    }
  ]);

  k.add([
    k.text("Nozomio Labs", { size: 28 }),
    k.pos(k.width() / 2, titleY + 70),
    k.anchor("center"),
    k.color(150, 150, 180),
  ]);

  k.add([
    k.text("2025 WRAPPED", { size: 40 }),
    k.pos(k.width() / 2, titleY + 130),
    k.anchor("center"),
    k.color(255, 100, 150),
  ]);

  k.add([
    k.text("Changelog from 6 months of building", { size: 18 }),
    k.pos(k.width() / 2, titleY + 175),
    k.anchor("center"),
    k.color(200, 150, 180),
    k.opacity(0.8),
  ]);

  // Built with Kaplay
  k.add([
    k.text("built with", { size: 14 }),
    k.pos(k.width() / 2, titleY + 270),
    k.anchor("center"),
    k.color(80, 80, 100),
  ]);

  k.add([
    k.text("KAPLAY", { size: 28 }),
    k.pos(k.width() / 2, titleY + 298),
    k.anchor("center"),
    k.color(255, 220, 100),
    {
      t: 0,
      update() {
        this.t += k.dt() * 2;
        this.color = k.rgb(
          255,
          200 + Math.sin(this.t) * 55,
          80 + Math.cos(this.t * 1.5) * 40
        );
      }
    }
  ]);

  // Nia agent hint - right under Kaplay
  k.add([
    k.text("Press N in-game to ask Nia about Kaplay!", { size: 13 }),
    k.pos(k.width() / 2, titleY + 335),
    k.anchor("center"),
    k.color(0, 200, 150),
    k.opacity(0.7),
    {
      t: 0,
      update() {
        this.t += k.dt() * 2;
        this.opacity = 0.5 + Math.sin(this.t) * 0.25;
      }
    }
  ]);

  // Start prompt
  k.add([
    k.text(isMobile ? "[ TAP TO EXPLORE ]" : "[ PRESS SPACE TO EXPLORE ]", { size: 18 }),
    k.pos(k.width() / 2, k.height() - 120),
    k.anchor("center"),
    k.color(255, 255, 255),
    k.opacity(1),
    {
      t: 0,
      update() {
        this.t += k.dt() * 3;
        this.opacity = 0.5 + Math.sin(this.t) * 0.5;
      }
    }
  ]);

  // Controls hint
  k.add([
    k.text(isMobile ? "D-Pad: Move • Action: Interact" : "WASD: Move • SHIFT: Sprint • SPACE: Interact • P: Photo • M: Music • N: Ask Nia • ESC: Settings", { size: 11 }),
    k.pos(k.width() / 2, k.height() - 70),
    k.anchor("center"),
    k.color(80, 80, 100),
  ]);
  
  // Mobile tap to start
  if (isMobile) {
    k.onClick(() => {
      initAudio();
      k.go("welcome");
    });
  }

  k.onKeyPress("space", () => {
    initAudio();
    k.go("welcome");
  });

  // Settings on title screen
  k.onKeyPress("escape", () => {
    if (isSettingsOpen) {
      hideSettings();
    } else {
      showSettings();
    }
  });
});

// ═══════════════════════════════════════════════════════════════
// WELCOME/INTRO SCENE
// ═══════════════════════════════════════════════════════════════
k.scene("welcome", () => {
  // CRT scanline effect
  for (let i = 0; i < k.height(); i += 3) {
    k.add([
      k.rect(k.width(), 1),
      k.pos(0, i),
      k.color(0, 0, 0),
      k.opacity(0.15),
      k.z(100),
    ]);
  }

  // Retro terminal background with subtle grid
  k.add([
    k.rect(k.width(), k.height()),
    k.pos(0, 0),
    k.color(10, 15, 20),
    k.z(-1),
  ]);

  // Glowing border effect
  k.add([
    k.rect(k.width() - 40, k.height() - 40),
    k.pos(20, 20),
    k.outline(3, COLORS.highlight),
    k.opacity(0.5),
    {
      t: 0,
      update() {
        this.t += k.dt() * 2;
        this.opacity = 0.3 + Math.sin(this.t) * 0.2;
      }
    }
  ]);

  // Animated cursor line
  const cursorLine = k.add([
    k.rect(k.width() - 100, 2),
    k.pos(50, 80),
    k.color(COLORS.highlight),
    k.opacity(0),
  ]);

  // Header
  const header = k.add([
    k.text("SYSTEM BOOT: NIA_WRAPPED_2025.EXE", { size: 14 }),
    k.pos(50, 50),
    k.color(COLORS.highlight),
    k.opacity(0),
  ]);

  // Main content with typewriter effect
  const lines = [
    { text: "> WELCOME TO THE CHANGELOG_", delay: 0.5, size: 24, color: COLORS.highlight },
    { text: "", delay: 0.1, size: 12, color: k.rgb(100, 100, 120) },
    { text: "2025 was just the beginning—there's a lot more to come!", delay: 0.8, size: 16, color: k.rgb(255, 180, 100) },
    { text: "", delay: 0.1, size: 12, color: k.rgb(100, 100, 120) },
    { text: "Here are some of the things that Nozomio Labs shipped", delay: 1, size: 14, color: k.rgb(180, 180, 200) },
    { text: "for Nia over the past 6 months since we started in June", delay: 0.2, size: 14, color: k.rgb(180, 180, 200) },
    { text: "during the YC Summer 2025 batch.", delay: 0.3, size: 14, color: k.rgb(180, 180, 200) },
    { text: "", delay: 0.3, size: 12, color: k.rgb(100, 100, 120) },
    { text: "🎮 EXPLORE different features we added, improvements,", delay: 0.5, size: 14, color: k.rgb(255, 180, 100) },
    { text: "   bug fixes, and milestones across the map.", delay: 0.2, size: 14, color: k.rgb(255, 180, 100) },
    { text: "", delay: 0.2, size: 12, color: k.rgb(100, 100, 120) },
    { text: "⚠️  NOTE: It's not everything—a lot of stuff is still", delay: 0.5, size: 13, color: k.rgb(150, 150, 170) },
    { text: "   buried in Discord, but this is a big part of it!", delay: 0.2, size: 13, color: k.rgb(150, 150, 170) },
    { text: "", delay: 0.3, size: 12, color: k.rgb(100, 100, 120) },
    { text: "💬 PRESS 'N' IN-GAME to ask Nia Agent anything about", delay: 0.7, size: 14, color: COLORS.highlight },
    { text: "   Kaplay—the game framework we used to build this.", delay: 0.2, size: 14, color: COLORS.highlight },
    { text: "   Feel free to test the agent in action!", delay: 0.2, size: 14, color: COLORS.highlight },
  ];

  let currentLine = 0;
  let totalDelay = 1.0;
  let currentY = 120;
  const lineSpacing = 28;

  // Fade in header first
  let fadeTimer = 0;
  header.onUpdate(() => {
    fadeTimer += k.dt() * 2;
    header.opacity = Math.min(1, fadeTimer);
    cursorLine.opacity = Math.min(0.8, fadeTimer);
    
    if (fadeTimer >= 1 && currentLine < lines.length) {
      totalDelay -= k.dt();
      if (totalDelay <= 0) {
        const line = lines[currentLine];
        
        const textObj = k.add([
          k.text(line.text, { size: line.size, width: k.width() - 100 }),
          k.pos(50, currentY),
          k.color(line.color),
          k.opacity(0),
        ]);

        // Fade in animation
        let lineOpacity = 0;
        textObj.onUpdate(() => {
          lineOpacity += k.dt() * 4;
          textObj.opacity = Math.min(1, lineOpacity);
        });

        // Sound effect for non-empty lines
        if (line.text.trim() !== "") {
          playSound('type');
        }

        currentY += line.text === "" ? lineSpacing * 0.5 : lineSpacing;
        currentLine++;
        totalDelay = line.delay;
      }
    }
  });

  // Continue prompt
  const continuePrompt = k.add([
    k.text(isMobile ? "[ TAP TO BEGIN ]" : "[ PRESS SPACE TO BEGIN ]", { size: 16 }),
    k.pos(k.width() / 2, k.height() - 80),
    k.anchor("center"),
    k.color(255, 100, 150),
    k.opacity(0),
    {
      t: 0,
      showDelay: 8,
      update() {
        if (this.showDelay > 0) {
          this.showDelay -= k.dt();
        } else {
          this.t += k.dt() * 3;
          this.opacity = 0.5 + Math.sin(this.t) * 0.5;
        }
      }
    }
  ]);

  // Retro pixel particles
  for (let i = 0; i < 30; i++) {
    k.add([
      k.rect(2, 2),
      k.pos(k.rand(50, k.width() - 50), k.rand(100, k.height() - 100)),
      k.color(0, 255, 180),
      k.opacity(k.rand(0.1, 0.3)),
      k.z(1),
      {
        baseY: k.rand(100, k.height() - 100),
        t: k.rand(0, Math.PI * 2),
        speed: k.rand(0.3, 0.8),
        update() {
          this.t += k.dt() * this.speed;
          this.pos.y = this.baseY + Math.sin(this.t) * 10;
          this.opacity = 0.1 + Math.sin(this.t * 2) * 0.2;
        }
      }
    ]);
  }

  // Start game
  function startGame() {
    playSound('discover');
    flashScreen(COLORS.highlight, 0.3);
    k.go("game");
  }

  k.onKeyPress("space", startGame);
  
  if (isMobile) {
    k.onClick(startGame);
  }

  // Skip intro with ESC
  k.onKeyPress("escape", startGame);
});

// ═══════════════════════════════════════════════════════════════
// MAIN GAME SCENE
// ═══════════════════════════════════════════════════════════════
k.scene("game", () => {
  let trailTimer = 0;
  let stepTimer = 0;
  
  // Start background music
  if (!bgMusic) {
    bgMusic = k.play("bgmusic", {
      loop: true,
      volume: masterVolume,
    });
  }
  
  // Zone positions
  const zonePositions = [
    { month: "spawn", x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2, color: COLORS.highlight, name: "SPAWN POINT" },
    { month: "july", x: 8, y: 8, color: COLORS.july },
    { month: "august", x: 24, y: 8, color: COLORS.august },
    { month: "september", x: 40, y: 8, color: COLORS.september },
    { month: "october", x: 8, y: 28, color: COLORS.october },
    { month: "november", x: 24, y: 28, color: COLORS.november },
    { month: "december", x: 40, y: 28, color: COLORS.december },
  ];

  // Mark spawn as discovered from the start
  discoveredZones.add("spawn");

  // Current zone color for tinting
  let currentZoneColor = k.rgb(150, 150, 180);
  
  // Zone transition system
  let lastZoneTransition = 0;
  let zoneTransitionBanner = null;

  function showZoneTransition(zoneName) {
    const now = Date.now();
    if (now - lastZoneTransition < 2000) return; // Cooldown
    lastZoneTransition = now;
    
    if (zoneTransitionBanner) {
      zoneTransitionBanner.destroy();
    }
    
    const zoneData = zonePositions.find(z => z.month === zoneName);
    const displayName = zoneData?.name || zoneName.toUpperCase();
    const color = zoneData?.color || k.rgb(255, 255, 255);
    
    zoneTransitionBanner = k.add([
      k.text(displayName === "SPAWN POINT" ? "🏠 HOME" : `${displayName} 2025`, { size: 28 }),
      k.pos(k.width() / 2, k.height() / 2 - 150),
      k.anchor("center"),
      k.color(color),
      k.opacity(0),
      k.fixed(),
      k.z(500),
      k.outline(2, k.rgb(0, 0, 0)),
    ]);
    
    // Fade in, hold, fade out
    let transitionTimer = 0;
    const fadeInDuration = 0.3;
    const holdDuration = 1.5;
    const fadeOutDuration = 0.3;
    const totalDuration = fadeInDuration + holdDuration + fadeOutDuration;
    
    zoneTransitionBanner.onUpdate(() => {
      transitionTimer += k.dt();
      
      if (transitionTimer < fadeInDuration) {
        // Fade in
        zoneTransitionBanner.opacity = transitionTimer / fadeInDuration;
        zoneTransitionBanner.pos.y = k.height() / 2 - 150 - (1 - transitionTimer / fadeInDuration) * 20;
      } else if (transitionTimer < fadeInDuration + holdDuration) {
        // Hold
        zoneTransitionBanner.opacity = 1;
        zoneTransitionBanner.pos.y = k.height() / 2 - 150;
      } else if (transitionTimer < totalDuration) {
        // Fade out
        const fadeProgress = (transitionTimer - fadeInDuration - holdDuration) / fadeOutDuration;
        zoneTransitionBanner.opacity = 1 - fadeProgress;
        zoneTransitionBanner.pos.y = k.height() / 2 - 150 + fadeProgress * 20;
      } else {
        // Destroy
        zoneTransitionBanner.destroy();
        zoneTransitionBanner = null;
      }
    });
    
    playSound('discover');
  }

  // Create ground tiles
  for (let x = 0; x < WORLD_WIDTH; x++) {
    for (let y = 0; y < WORLD_HEIGHT; y++) {
      const isPath = (x > 3 && x < WORLD_WIDTH - 3 && (y === 12 || y === 24)) ||
                     (y > 3 && y < WORLD_HEIGHT - 3 && (x === 8 || x === 16 || x === 24 || x === 32 || x === 40));
      
      k.add([
        k.rect(TILE_SIZE - 1, TILE_SIZE - 1),
        k.pos(x * TILE_SIZE, y * TILE_SIZE),
        k.color(isPath ? COLORS.path : COLORS.ground),
        k.opacity(0.8 + Math.random() * 0.2),
        "ground",
      ]);
    }
  }

  // ═══════════════════════════════════════════════════════════════
  // PROCEDURAL WORLD DECORATIONS
  // ═══════════════════════════════════════════════════════════════

  // Glowing crystals near zones
  zonePositions.forEach(zone => {
    for (let i = 0; i < 5; i++) {
      const angle = k.rand(0, Math.PI * 2);
      const dist = k.rand(TILE_SIZE * 5, TILE_SIZE * 8);
      const x = zone.x * TILE_SIZE + Math.cos(angle) * dist;
      const y = zone.y * TILE_SIZE + Math.sin(angle) * dist;
      
      // Crystal glow
      k.add([
        k.circle(k.rand(8, 15)),
        k.pos(x, y),
        k.anchor("center"),
        k.color(zone.color),
        k.opacity(0.2),
        {
          t: k.rand(0, Math.PI * 2),
          update() {
            this.t += k.dt() * 1.5;
            this.opacity = 0.1 + Math.sin(this.t) * 0.1;
          }
        }
      ]);
      
      // Crystal
      k.add([
        k.text("💎", { size: k.rand(10, 16) }),
        k.pos(x, y),
        k.anchor("center"),
        k.opacity(0.7),
      ]);
    }
  });

  // Ambient floating particles
  for (let i = 0; i < 50; i++) {
    k.add([
      k.circle(k.rand(1, 3)),
      k.pos(k.rand(0, WORLD_WIDTH * TILE_SIZE), k.rand(0, WORLD_HEIGHT * TILE_SIZE)),
      k.color(0, 255, 180),
      k.opacity(k.rand(0.1, 0.3)),
      k.anchor("center"),
      {
        baseX: k.rand(0, WORLD_WIDTH * TILE_SIZE),
        baseY: k.rand(0, WORLD_HEIGHT * TILE_SIZE),
        t: k.rand(0, Math.PI * 2),
        speed: k.rand(0.3, 1),
        orbitRadius: k.rand(20, 50),
        update() {
          this.t += k.dt() * this.speed;
          this.pos.x = this.baseX + Math.cos(this.t) * this.orbitRadius;
          this.pos.y = this.baseY + Math.sin(this.t * 0.7) * this.orbitRadius;
        }
      }
    ]);
  }

  // Zone label with glow (skip spawn point)
  zonePositions.forEach(zone => {
    if (zone.month === "spawn") return; // Skip spawn label
    
    k.add([
      k.text(zone.month.toUpperCase(), { size: 16 }),
      k.pos(zone.x * TILE_SIZE, (zone.y - 4) * TILE_SIZE),
      k.anchor("center"),
      k.color(zone.color),
      k.opacity(0.9),
      {
        t: 0,
        update() {
          this.t += k.dt() * 2;
          this.opacity = 0.7 + Math.sin(this.t) * 0.2;
        }
      }
    ]);
  });

  // ═══════════════════════════════════════════════════════════════
  // TELEPORTATION PORTALS
  // ═══════════════════════════════════════════════════════════════
  
  // Add spawn point label with special decoration
  k.add([
    k.text("🏠 HOME", { size: 18 }),
    k.pos((WORLD_WIDTH / 2) * TILE_SIZE, (WORLD_HEIGHT / 2 - 7) * TILE_SIZE),
    k.anchor("center"),
    k.color(COLORS.highlight),
    k.opacity(0.9),
    {
      t: 0,
      update() {
        this.t += k.dt() * 2;
        this.opacity = 0.7 + Math.sin(this.t) * 0.2;
        this.scale = k.vec2(1 + Math.sin(this.t * 0.5) * 0.05);
      }
    }
  ]);

  // Add decorative stars around spawn
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const radius = TILE_SIZE * 6;
    const x = (WORLD_WIDTH / 2) * TILE_SIZE + Math.cos(angle) * radius;
    const y = (WORLD_HEIGHT / 2) * TILE_SIZE + Math.sin(angle) * radius;
    
    k.add([
      k.text("✨", { size: 14 }),
      k.pos(x, y),
      k.anchor("center"),
      k.opacity(0.6),
      {
        baseY: y,
        t: i * Math.PI / 4,
        update() {
          this.t += k.dt() * 2;
          this.pos.y = this.baseY + Math.sin(this.t) * 8;
          this.opacity = 0.4 + Math.sin(this.t * 1.5) * 0.2;
        }
      }
    ]);
  }

  zonePositions.forEach(zone => {
    // Extra large glow for spawn portal
    if (zone.month === "spawn") {
      k.add([
        k.circle(50),
        k.pos(zone.x * TILE_SIZE, (zone.y + 3.5) * TILE_SIZE),
        k.anchor("center"),
        k.color(zone.color),
        k.opacity(0.1),
        {
          t: Math.random() * Math.PI * 2,
          update() {
            this.t += k.dt() * 2;
            this.opacity = 0.08 + Math.sin(this.t) * 0.05;
            this.scale = k.vec2(1 + Math.sin(this.t * 0.5) * 0.2);
          }
        }
      ]);
    }

    // Portal glow
    k.add([
      k.circle(25),
      k.pos(zone.x * TILE_SIZE, (zone.y + 3.5) * TILE_SIZE),
      k.anchor("center"),
      k.color(zone.color),
      k.opacity(0.15),
      {
        t: Math.random() * Math.PI * 2,
        update() {
          this.t += k.dt() * 4;
          this.opacity = 0.1 + Math.sin(this.t) * 0.08;
          this.scale = k.vec2(1 + Math.sin(this.t * 0.7) * 0.15);
        }
      }
    ]);

    // Portal sprite
    k.add([
      k.sprite("portal"),
      k.pos(zone.x * TILE_SIZE, (zone.y + 3.5) * TILE_SIZE),
      k.scale(3),
      k.anchor("center"),
      k.area(),
      k.color(zone.color),
      "portal",
      {
        zoneId: zone.month,
        zoneName: zone.month.toUpperCase(),
        zoneColor: zone.color,
        targetPos: k.vec2(zone.x * TILE_SIZE, zone.y * TILE_SIZE),
        t: Math.random() * Math.PI * 2,
        update() {
          this.t += k.dt() * 3;
          this.angle = Math.sin(this.t) * 10;
          this.opacity = 0.8 + Math.sin(this.t * 2) * 0.2;
        }
      }
    ]);

    // Portal icon
    const icon = zone.month === "spawn" ? "🏠" : "🌀";
    k.add([
      k.text(icon, { size: 18 }),
      k.pos(zone.x * TILE_SIZE, (zone.y + 2.2) * TILE_SIZE),
      k.anchor("center"),
      {
        baseY: (zone.y + 2.2) * TILE_SIZE,
        t: Math.random() * Math.PI * 2,
        update() {
          this.t += k.dt() * 3;
          this.pos.y = this.baseY + Math.sin(this.t) * 4;
        }
      }
    ]);
  });

  // Spawn NPCs for changelog entries
  const entryPositions = [];
  
  months.forEach((month, monthIndex) => {
    const zone = zonePositions.find(z => z.month === month.id) || zonePositions[monthIndex];
    
    month.entries.forEach((entry, entryIndex) => {
      const angle = (entryIndex / month.entries.length) * Math.PI * 2;
      const radius = 2.5 + (entryIndex % 3) * 0.8;
      const x = zone.x + Math.cos(angle) * radius;
      const y = zone.y + Math.sin(angle) * radius + 1;
      
      entryPositions.push({ x: x * TILE_SIZE, y: y * TILE_SIZE, entry });

      // Enhanced glow for milestones/launches
      if (entry.type === "milestone" || entry.type === "launch") {
        // Pulsing outer glow
        k.add([
          k.circle(30),
          k.pos(x * TILE_SIZE, y * TILE_SIZE),
          k.anchor("center"),
          k.color(zone.color),
          k.opacity(0.15),
          {
            t: Math.random() * Math.PI * 2,
            update() {
              this.t += k.dt() * 3;
              this.opacity = 0.1 + Math.sin(this.t) * 0.08;
              this.scale = k.vec2(1 + Math.sin(this.t * 0.5) * 0.1);
            }
          }
        ]);
        
        // Inner glow
        k.add([
          k.circle(18),
          k.pos(x * TILE_SIZE, y * TILE_SIZE),
          k.anchor("center"),
          k.color(zone.color),
          k.opacity(0.25),
          {
            t: Math.random() * Math.PI * 2,
            update() {
              this.t += k.dt() * 2;
              this.opacity = 0.2 + Math.sin(this.t) * 0.1;
            }
          }
        ]);
      }

      // NPC/Sign entity - bigger for milestones/launches
      const isMajorEntry = entry.type === "milestone" || entry.type === "launch" || entry.type === "partnership";
      const spriteScale = isMajorEntry ? 4 : 3;
      
      const npcObj = k.add([
        k.sprite(isMajorEntry ? "npc" : "sign"),
        k.pos(x * TILE_SIZE, y * TILE_SIZE),
        k.scale(spriteScale),
        k.anchor("center"),
        k.area(),
        "interactable",
        {
          entry: entry,
          monthColor: zone.color,
          baseScale: spriteScale,
          discovered: false,
        }
      ]);
      
      // Add discovery scale pulse effect
      npcObj.onCollide("player", () => {
        if (!npcObj.discovered && !visitedEntries.has(entry.id)) {
          npcObj.discovered = true;
          
          // Scale pulse animation
          let pulseTimer = 0;
          const pulseDuration = 0.4;
          const originalUpdate = npcObj.update;
          
          npcObj.update = function() {
            if (originalUpdate) originalUpdate.call(this);
            
            if (pulseTimer < pulseDuration) {
              pulseTimer += k.dt();
              const progress = pulseTimer / pulseDuration;
              
              if (progress < 0.5) {
                // Scale up
                const scaleProgress = progress * 2;
                this.scale = k.vec2(this.baseScale * (1 + scaleProgress * 0.3));
              } else {
                // Scale down
                const scaleProgress = (progress - 0.5) * 2;
                this.scale = k.vec2(this.baseScale * (1.3 - scaleProgress * 0.3));
              }
            }
          };
        }
      });

      // Floating icon with better animation
      k.add([
        k.text(entry.icon, { size: 18 }),
        k.pos(x * TILE_SIZE, (y - 1.3) * TILE_SIZE),
        k.anchor("center"),
        {
          baseY: (y - 1.3) * TILE_SIZE,
          t: Math.random() * Math.PI * 2,
          update() {
            this.t += k.dt() * 2.5;
            this.pos.y = this.baseY + Math.sin(this.t) * 5;
          }
        }
      ]);
    });
  });

  // Player - Arlan
  const player = k.add([
    k.sprite("player"),
    k.pos(WORLD_WIDTH * TILE_SIZE / 2, WORLD_HEIGHT * TILE_SIZE / 2),
    k.scale(2),
    k.anchor("center"),
    k.area(),
    "player",
    {
      facingRight: true,
      velocity: k.vec2(0, 0),
      isMoving: false,
      bobOffset: 0,
    }
  ]);

  // Camera follow with shake
  player.onUpdate(() => {
    let camX = player.pos.x;
    let camY = player.pos.y;
    
    if (screenShake > 0) {
      camX += k.rand(-5, 5) * (screenShake / 0.3);
      camY += k.rand(-5, 5) * (screenShake / 0.3);
      screenShake -= k.dt();
    }
    
    k.camPos(camX, camY);
  });

  // Movement with sprint, direction flip, and walking animation
  k.onUpdate(() => {
    if (!canMove) {
      player.velocity = k.vec2(0, 0);
      player.isMoving = false;
      return;
    }
    
    isSprinting = k.isKeyDown("shift");
    const speed = PLAYER_SPEED * (isSprinting ? SPRINT_MULTIPLIER : 1);
    const moveVec = k.vec2(0, 0);
    
    if (k.isKeyDown("left") || k.isKeyDown("a") || mobileButtons.left) {
      moveVec.x = -1;
      if (player.facingRight) {
        player.flipX = true;
        player.facingRight = false;
      }
    }
    if (k.isKeyDown("right") || k.isKeyDown("d") || mobileButtons.right) {
      moveVec.x = 1;
      if (!player.facingRight) {
        player.flipX = false;
        player.facingRight = true;
      }
    }
    if (k.isKeyDown("up") || k.isKeyDown("w") || mobileButtons.up) moveVec.y = -1;
    if (k.isKeyDown("down") || k.isKeyDown("s") || mobileButtons.down) moveVec.y = 1;

    if (moveVec.len() > 0) {
      player.isMoving = true;
      
      // Direct movement (smooth and responsive)
      player.pos = player.pos.add(moveVec.unit().scale(speed * k.dt()));
      
      // Bounds
      player.pos.x = Math.max(TILE_SIZE, Math.min(player.pos.x, (WORLD_WIDTH - 1) * TILE_SIZE));
      player.pos.y = Math.max(TILE_SIZE, Math.min(player.pos.y, (WORLD_HEIGHT - 1) * TILE_SIZE));
      
      // Walking bob animation (visual only, doesn't affect actual position)
      walkAnimTimer += k.dt() * (isSprinting ? 12 : 8);
      const visualBobOffset = Math.sin(walkAnimTimer) * 2;
      // Apply bob as a visual offset
      player.offset = k.vec2(0, visualBobOffset);
      
      // Particle trail
      trailTimer += k.dt();
      if (trailTimer > (isSprinting ? 0.03 : 0.08)) {
        trailTimer = 0;
        spawnTrailParticle(
          player.pos.x + k.rand(-8, 8),
          player.pos.y + 12,
          isSprinting ? k.rgb(255, 200, 100) : k.rgb(100, 150, 180)
        );
      }
      
      // Footstep sounds
      stepTimer += k.dt();
      if (stepTimer > (isSprinting ? 0.15 : 0.25)) {
        stepTimer = 0;
        playSound('step');
      }
    } else {
      player.isMoving = false;
      walkAnimTimer = 0;
      player.offset = k.vec2(0, 0);
    }
    
    // Update toasts
    updateToasts();
  });

  // Interaction and zone tracking
  let nearbyInteractable = null;
  let nearbyPortal = null;
  let currentZone = "spawn";
  let entryPreview = null;

  player.onUpdate(() => {
    nearbyInteractable = null;
    nearbyPortal = null;
    let closestDist = TILE_SIZE * 2;
    
    k.get("interactable").forEach((obj) => {
      const dist = player.pos.dist(obj.pos);
      if (dist < closestDist) {
        closestDist = dist;
        nearbyInteractable = obj;
      }
    });

    // Check for nearby portals
    let closestPortalDist = TILE_SIZE * 2.5;
    k.get("portal").forEach((portal) => {
      const dist = player.pos.dist(portal.pos);
      if (dist < closestPortalDist) {
        closestPortalDist = dist;
        nearbyPortal = portal;
      }
    });
    
    // Show entry preview when near interactable
    if (nearbyInteractable && !currentDialogue && !isPhotoMode && !portalMenuOpen) {
      if (!entryPreview) {
        entryPreview = k.add([
          k.text(nearbyInteractable.entry.title, { size: 13, width: 300 }),
          k.pos(nearbyInteractable.pos.x, nearbyInteractable.pos.y - 50),
          k.anchor("center"),
          k.color(nearbyInteractable.monthColor),
          k.opacity(0),
          k.outline(1, k.rgb(0, 0, 0)),
          k.z(160),
          "preview",
        ]);
        
        // Fade in
        let fadeTimer = 0;
        entryPreview.onUpdate(() => {
          fadeTimer += k.dt() * 3;
          entryPreview.opacity = Math.min(0.9, fadeTimer);
        });
      }
    } else if (entryPreview) {
      entryPreview.destroy();
      entryPreview = null;
    }
    
    // Update current zone and trigger zone transition banner
    let newZone = "spawn";
    zonePositions.forEach(zone => {
      const zoneCenter = k.vec2(zone.x * TILE_SIZE, zone.y * TILE_SIZE);
      if (player.pos.dist(zoneCenter) < TILE_SIZE * 10) {
        currentZoneColor = zone.color;
        discoveredZones.add(zone.month);
        newZone = zone.month;
      }
    });
    
    if (newZone !== currentZone && !currentDialogue && !portalMenuOpen) {
      currentZone = newZone;
      showZoneTransition(newZone);
    }
  });

  // Interaction prompt
  const promptText = k.add([
    k.text("", { size: 14 }),
    k.pos(0, 0),
    k.anchor("center"),
    k.color(255, 255, 255),
    k.fixed(),
    k.z(100),
    {
      t: 0,
      update() {
        this.t += k.dt() * 4;
        this.opacity = 0.7 + Math.sin(this.t) * 0.3;
      }
    }
  ]);

  promptText.onUpdate(() => {
    if (portalMenuOpen || isPhotoMode) {
      promptText.text = "";
    } else if (nearbyPortal && !currentDialogue) {
      promptText.text = "[ SPACE to Teleport ]";
      promptText.pos = k.vec2(k.width() / 2, k.height() - 80);
    } else if (nearbyInteractable && !currentDialogue) {
      promptText.text = "[ SPACE ]";
      promptText.pos = k.vec2(k.width() / 2, k.height() - 80);
    } else {
      promptText.text = "";
    }
  });

  // ═══════════════════════════════════════════════════════════════
  // PORTAL TELEPORTATION SYSTEM
  // ═══════════════════════════════════════════════════════════════
  let portalMenuBg = null;
  let portalMenuTitle = null;
  let portalMenuItems = [];
  let selectedPortalIndex = 0;

  function showPortalMenu() {
    portalMenuOpen = true;
    canMove = false;
    playSound('discover');

    // Background
    portalMenuBg = k.add([
      k.rect(k.width() - 100, 400),
      k.pos(50, k.height() / 2 - 200),
      k.color(12, 12, 22),
      k.outline(3, COLORS.highlight),
      k.fixed(),
      k.z(250),
    ]);

    // Title
    portalMenuTitle = k.add([
      k.text("🌀 TELEPORT TO...", { size: 20 }),
      k.pos(k.width() / 2, k.height() / 2 - 160),
      k.anchor("center"),
      k.color(COLORS.highlight),
      k.fixed(),
      k.z(251),
    ]);

    // Menu items for discovered zones
    const discoveredZoneList = zonePositions.filter(z => discoveredZones.has(z.month));
    selectedPortalIndex = 0;

    discoveredZoneList.forEach((zone, index) => {
      const yPos = k.height() / 2 - 100 + index * 50;
      const displayName = zone.name || `${zone.month.toUpperCase()} 2025`;
      
      const item = k.add([
        k.text(displayName, { size: 18 }),
        k.pos(k.width() / 2, yPos),
        k.anchor("center"),
        k.color(zone.color),
        k.fixed(),
        k.z(251),
        {
          zoneId: zone.month,
          targetPos: zone,
          index: index,
        }
      ]);
      
      portalMenuItems.push(item);
    });

    // Controls hint
    const hint = k.add([
      k.text("↑↓: Select • SPACE: Teleport • ESC: Cancel", { size: 12 }),
      k.pos(k.width() / 2, k.height() / 2 + 160),
      k.anchor("center"),
      k.color(120, 120, 150),
      k.fixed(),
      k.z(251),
    ]);
    portalMenuItems.push(hint);

    updatePortalMenuSelection();
  }

  function updatePortalMenuSelection() {
    portalMenuItems.forEach((item, index) => {
      if (item.index === selectedPortalIndex) {
        item.scale = k.vec2(1.2);
        item.opacity = 1;
      } else if (typeof item.index === 'number') {
        item.scale = k.vec2(1);
        item.opacity = 0.6;
      }
    });
  }

  function teleportToZone(zone) {
    const targetX = zone.x * TILE_SIZE;
    const targetY = zone.y * TILE_SIZE;
    
    canMove = false;
    
    // Teleport effect - shrink player
    playSound('milestone');
    flashScreen(zone.color, 0.15);
    shakeScreen(6, 0.3);
    
    // Spawn particle burst at origin
    spawnDiscoveryBurst(player.pos.x, player.pos.y, COLORS.highlight);
    
    // Shrink animation
    const originalScale = player.scale;
    let shrinkTimer = 0;
    const shrinkDuration = 0.25;
    
    const shrinkInterval = setInterval(() => {
      shrinkTimer += 0.016; // ~60fps
      const progress = Math.min(1, shrinkTimer / shrinkDuration);
      const easeProgress = 1 - Math.pow(1 - progress, 3); // ease in cubic
      player.scale = k.vec2(2 * (1 - easeProgress));
      player.opacity = 1 - easeProgress;
      
      if (progress >= 1) {
        clearInterval(shrinkInterval);
        
        // Warp!
        flashScreen(k.rgb(255, 255, 255), 0.2);
        player.pos = k.vec2(targetX, targetY);
        player.scale = k.vec2(0);
        player.opacity = 0;
        
        // Spawn particle burst at destination
        spawnDiscoveryBurst(targetX, targetY, zone.color);
        
        // Expand animation
        let expandTimer = 0;
        const expandInterval = setInterval(() => {
          expandTimer += 0.016;
          const progress = Math.min(1, expandTimer / shrinkDuration);
          const easeProgress = 1 - Math.pow(1 - progress, 2); // ease out
          player.scale = k.vec2(2 * easeProgress);
          player.opacity = easeProgress;
          
          if (progress >= 1) {
            clearInterval(expandInterval);
            player.scale = originalScale;
            player.opacity = 1;
            canMove = true;
            hidePortalMenu();
          }
        }, 16);
      }
    }, 16);
  }

  function hidePortalMenu() {
    if (portalMenuBg) portalMenuBg.destroy();
    if (portalMenuTitle) portalMenuTitle.destroy();
    portalMenuItems.forEach(item => item.destroy());
    portalMenuItems = [];
    
    playSound('close');
    portalMenuOpen = false;
    canMove = true;
  }

  // ═══════════════════════════════════════════════════════════════
  // TYPEWRITER DIALOGUE SYSTEM
  // ═══════════════════════════════════════════════════════════════
  let dialogueBox = null;
  let dialogueTitleText = null;
  let dialogueContentText = null;
  let dialogueDateText = null;
  let dialogueHint = null;
  let dialogueTypeBadge = null;
  let typewriterInterval = null;
  let fullDescription = "";
  let currentCharIndex = 0;

  function showDialogue(entry, color) {
    currentDialogue = entry.id;
    dialogueTitle = entry.title;
    canMove = false;
    
    const isNewDiscovery = !visitedEntries.has(entry.id);
    visitedEntries.add(entry.id);

    // Play sound and effects for new discoveries
    if (isNewDiscovery) {
      if (entry.type === "milestone" || entry.type === "launch") {
        playSound('milestone');
        shakeScreen(8, 0.4);
        flashScreen(color, 0.2);
        spawnDiscoveryBurst(k.width() / 2, k.height() / 2, color);
        showToast(
          entry.type === "milestone" ? "🏆 MILESTONE UNLOCKED!" : "🚀 LAUNCH DISCOVERED!",
          entry.title,
          color
        );
      } else {
        playSound('discover');
        flashScreen(color, 0.1);
        spawnSparkle(k.width() / 2, k.height() / 2 - 50, color);
      }
    }

    // Background overlay - slide in from bottom
    const startY = k.height();
    const targetY = k.height() - 260;
    
    dialogueBox = k.add([
      k.rect(k.width() - 60, 220),
      k.pos(30, startY),
      k.color(12, 12, 22),
      k.outline(3, color),
      k.fixed(),
      k.z(200),
    ]);
    
    // Slide animation
    let slideTimer = 0;
    const slideDuration = 0.25;
    dialogueBox.onUpdate(() => {
      if (slideTimer < slideDuration) {
        slideTimer += k.dt();
        const progress = Math.min(1, slideTimer / slideDuration);
        const easeProgress = 1 - Math.pow(1 - progress, 3); // ease out cubic
        dialogueBox.pos.y = startY + (targetY - startY) * easeProgress;
      }
    });

    // Type badge
    const typeLabels = {
      feature: "✨ FEATURE",
      improvement: "⚡ IMPROVEMENT",
      milestone: "🏆 MILESTONE",
      launch: "🚀 LAUNCH",
      partnership: "🤝 PARTNERSHIP",
      fix: "🔧 FIX",
    };
    
    dialogueTypeBadge = k.add([
      k.text(typeLabels[entry.type] || "📝 UPDATE", { size: 10 }),
      k.pos(50, startY + 15),
      k.color(color),
      k.opacity(0.8),
      k.fixed(),
      k.z(201),
    ]);
    
    dialogueTypeBadge.onUpdate(() => {
      dialogueTypeBadge.pos.y = dialogueBox.pos.y + 15;
    });

    // Title - starts at same Y as box
    dialogueTitleText = k.add([
      k.text(entry.title, { size: 18, width: k.width() - 140 }),
      k.pos(50, startY + 35),
      k.color(color),
      k.fixed(),
      k.z(201),
    ]);
    
    dialogueTitleText.onUpdate(() => {
      dialogueTitleText.pos.y = dialogueBox.pos.y + 35;
    });

    // Date
    dialogueDateText = k.add([
      k.text(entry.date, { size: 11 }),
      k.pos(k.width() - 50, startY + 15),
      k.anchor("topright"),
      k.color(120, 120, 150),
      k.fixed(),
      k.z(201),
    ]);
    
    dialogueDateText.onUpdate(() => {
      dialogueDateText.pos.y = dialogueBox.pos.y + 15;
    });

    // Typewriter content
    fullDescription = entry.description;
    currentCharIndex = 0;
    
    dialogueContentText = k.add([
      k.text("", { size: 14, width: k.width() - 100 }),
      k.pos(50, startY + 75),
      k.color(200, 200, 220),
      k.fixed(),
      k.z(201),
    ]);
    
    dialogueContentText.onUpdate(() => {
      dialogueContentText.pos.y = dialogueBox.pos.y + 75;
    });

    // Typewriter effect
    typewriterInterval = setInterval(() => {
      if (currentCharIndex < fullDescription.length) {
        currentCharIndex++;
        dialogueContentText.text = fullDescription.substring(0, currentCharIndex);
        if (currentCharIndex % 3 === 0) playSound('type');
      } else {
        clearInterval(typewriterInterval);
      }
    }, 20);

    // Close hint
    dialogueHint = k.add([
      k.text("[ SPACE to close ]", { size: 11 }),
      k.pos(k.width() / 2, k.height() - 55),
      k.anchor("center"),
      k.color(80, 80, 100),
      k.fixed(),
      k.z(201),
      {
        t: 0,
        update() {
          this.t += k.dt() * 3;
          this.opacity = 0.5 + Math.sin(this.t) * 0.3;
        }
      }
    ]);
  }

  function hideDialogue() {
    if (typewriterInterval) {
      clearInterval(typewriterInterval);
    }
    if (dialogueBox) dialogueBox.destroy();
    if (dialogueTitleText) dialogueTitleText.destroy();
    if (dialogueContentText) dialogueContentText.destroy();
    if (dialogueDateText) dialogueDateText.destroy();
    if (dialogueHint) dialogueHint.destroy();
    if (dialogueTypeBadge) dialogueTypeBadge.destroy();
    
    playSound('close');
    currentDialogue = null;
    dialogueTitle = null;
    canMove = true;
  }

  k.onKeyPress("space", () => {
    if (isPhotoMode || isChatOpen || isSettingsOpen) return;
    
    if (portalMenuOpen) {
      const discoveredZoneList = zonePositions.filter(z => discoveredZones.has(z.month));
      if (discoveredZoneList[selectedPortalIndex]) {
        teleportToZone(discoveredZoneList[selectedPortalIndex]);
      }
    } else if (currentDialogue) {
      // Skip typewriter or close
      if (currentCharIndex < fullDescription.length) {
        clearInterval(typewriterInterval);
        currentCharIndex = fullDescription.length;
        dialogueContentText.text = fullDescription;
      } else {
        hideDialogue();
      }
    } else if (nearbyPortal && !currentDialogue) {
      showPortalMenu();
    } else if (nearbyInteractable) {
      showDialogue(nearbyInteractable.entry, nearbyInteractable.monthColor);
    }
  });

  // Universal menu navigation
  k.onKeyPress("up", () => {
    if (isChatOpen || isSettingsOpen) return;
    if (portalMenuOpen) {
      const discoveredZoneList = zonePositions.filter(z => discoveredZones.has(z.month));
      selectedPortalIndex = (selectedPortalIndex - 1 + discoveredZoneList.length) % discoveredZoneList.length;
      updatePortalMenuSelection();
      playSound('type');
    } else if (isPhotoMode) {
      selectedFilterIndex = (selectedFilterIndex - 1 + filters.length) % filters.length;
      updatePhotoModeSelection();
      playSound('type');
    }
  });

  k.onKeyPress("down", () => {
    if (isChatOpen || isSettingsOpen) return;
    if (portalMenuOpen) {
      const discoveredZoneList = zonePositions.filter(z => discoveredZones.has(z.month));
      selectedPortalIndex = (selectedPortalIndex + 1) % discoveredZoneList.length;
      updatePortalMenuSelection();
      playSound('type');
    } else if (isPhotoMode) {
      selectedFilterIndex = (selectedFilterIndex + 1) % filters.length;
      updatePhotoModeSelection();
      playSound('type');
    }
  });

  k.onKeyPress("escape", () => {
    if (isChatOpen) {
      closeChat();
    } else if (isSettingsOpen) {
      hideSettings();
    } else if (portalMenuOpen) {
      hidePortalMenu();
    } else if (isPhotoMode) {
      hidePhotoMode();
    } else if (!currentDialogue && !portalMenuOpen && !isPhotoMode && !isChatOpen) {
      // Open settings if nothing else is open
      showSettings();
    }
  });

  // ═══════════════════════════════════════════════════════════════
  // PHOTO MODE
  // ═══════════════════════════════════════════════════════════════
  const filters = [
    { name: "NONE", color: null },
    { name: "GAME BOY", color: k.rgb(155, 188, 15) },
    { name: "CRT BLUE", color: k.rgb(100, 150, 255) },
    { name: "SEPIA", color: k.rgb(255, 200, 150) },
    { name: "NIGHT VISION", color: k.rgb(50, 255, 50) },
    { name: "VAPORWAVE", color: k.rgb(255, 100, 200) },
  ];

  let photoModeUI = [];
  let selectedFilterIndex = 0;
  let filterOverlay = null;

  function showPhotoMode() {
    isPhotoMode = true;
    canMove = false;
    selectedFilterIndex = 0;
    playSound('discover');

    // Dark overlay background
    const bg = k.add([
      k.rect(k.width(), k.height()),
      k.pos(0, 0),
      k.color(0, 0, 0),
      k.opacity(0.3),
      k.fixed(),
      k.z(350),
    ]);
    photoModeUI.push(bg);

    // Filter overlay
    filterOverlay = k.add([
      k.rect(k.width(), k.height()),
      k.pos(0, 0),
      k.color(255, 255, 255),
      k.opacity(0),
      k.fixed(),
      k.z(351),
    ]);
    photoModeUI.push(filterOverlay);

    // Title
    const title = k.add([
      k.text("📸 PHOTO MODE", { size: 24 }),
      k.pos(k.width() / 2, 40),
      k.anchor("center"),
      k.color(COLORS.highlight),
      k.fixed(),
      k.z(360),
    ]);
    photoModeUI.push(title);

    // Filter selection UI
    const filterBox = k.add([
      k.rect(280, 260),
      k.pos(k.width() / 2 - 140, k.height() - 300),
      k.color(15, 15, 25),
      k.outline(2, COLORS.highlight),
      k.opacity(0.95),
      k.fixed(),
      k.z(360),
    ]);
    photoModeUI.push(filterBox);

    const filterTitle = k.add([
      k.text("FILTERS", { size: 14 }),
      k.pos(k.width() / 2, k.height() - 280),
      k.anchor("center"),
      k.color(COLORS.highlight),
      k.fixed(),
      k.z(361),
    ]);
    photoModeUI.push(filterTitle);

    // Filter options
    filters.forEach((filter, index) => {
      const yPos = k.height() - 240 + index * 30;
      const item = k.add([
        k.text(filter.name, { size: 13 }),
        k.pos(k.width() / 2, yPos),
        k.anchor("center"),
        k.color(200, 200, 220),
        k.fixed(),
        k.z(361),
        {
          filterIndex: index,
        }
      ]);
      photoModeUI.push(item);
    });

    // Controls
    const controls = k.add([
      k.text("↑↓: Filter • ENTER: Capture • ESC: Exit", { size: 12 }),
      k.pos(k.width() / 2, k.height() - 70),
      k.anchor("center"),
      k.color(120, 120, 150),
      k.fixed(),
      k.z(361),
    ]);
    photoModeUI.push(controls);

    updatePhotoModeSelection();
  }

  function updatePhotoModeSelection() {
    photoModeUI.forEach((item) => {
      if (item.filterIndex === selectedFilterIndex) {
        item.scale = k.vec2(1.15);
        item.color = COLORS.highlight;
      } else if (typeof item.filterIndex === 'number') {
        item.scale = k.vec2(1);
        item.color = k.rgb(200, 200, 220);
      }
    });

    // Update filter overlay
    const currentFilter = filters[selectedFilterIndex];
    if (filterOverlay) {
      if (currentFilter.color) {
        filterOverlay.color = currentFilter.color;
        filterOverlay.opacity = 0.25;
      } else {
        filterOverlay.opacity = 0;
      }
    }
  }

  function capturePhoto() {
    playSound('milestone');
    flashScreen(COLORS.highlight, 0.3);
    
    // Hide UI temporarily
    photoModeUI.forEach(ui => ui.hidden = true);
    
    setTimeout(() => {
      // Capture canvas
      const canvas = k.canvas;
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const filterName = filters[selectedFilterIndex].name.toLowerCase().replace(/\s+/g, '-');
        link.download = `nia-2025-wrapped-${filterName}-${Date.now()}.png`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        
        // Show success message
        showToast("📸 PHOTO SAVED!", `Filter: ${filters[selectedFilterIndex].name}`, COLORS.highlight);
      });
      
      // Show UI again
      photoModeUI.forEach(ui => ui.hidden = false);
    }, 100);
  }

  function hidePhotoMode() {
    photoModeUI.forEach(ui => ui.destroy());
    photoModeUI = [];
    filterOverlay = null;
    isPhotoMode = false;
    canMove = true;
    playSound('close');
  }

  // Photo mode key binding
  k.onKeyPress("p", () => {
    if (!currentDialogue && !portalMenuOpen && !isChatOpen && !isSettingsOpen) {
      if (isPhotoMode) {
        hidePhotoMode();
      } else {
        showPhotoMode();
      }
    }
  });

  // Music toggle
  k.onKeyPress("m", () => {
    if (!portalMenuOpen && !currentDialogue && !isPhotoMode && !isChatOpen && !isSettingsOpen) {
      isMusicMuted = !isMusicMuted;
      if (bgMusic) {
        bgMusic.paused = isMusicMuted;
      }
      playSound('type');
      
      showToast(
        isMusicMuted ? "🔇 MUSIC MUTED" : "🎵 MUSIC ON",
        "Press M to toggle",
        isMusicMuted ? k.rgb(150, 150, 150) : COLORS.highlight
      );
    }
  });

  // ═══════════════════════════════════════════════════════════════
  // SETTINGS MENU
  // ═══════════════════════════════════════════════════════════════
  let settingsUI = [];
  let volumeSlider = null;
  let volumeSliderValue = masterVolume;

  function showSettings() {
    isSettingsOpen = true;
    canMove = false;
    playSound('discover');

    // Dark overlay
    const overlay = k.add([
      k.rect(k.width(), k.height()),
      k.pos(0, 0),
      k.color(0, 0, 0),
      k.opacity(0.5),
      k.fixed(),
      k.z(450),
    ]);
    settingsUI.push(overlay);

    // Settings box
    const boxWidth = 500;
    const boxHeight = 400;
    const box = k.add([
      k.rect(boxWidth, boxHeight),
      k.pos(k.width() / 2 - boxWidth / 2, k.height() / 2 - boxHeight / 2),
      k.color(12, 12, 22),
      k.outline(3, COLORS.highlight),
      k.opacity(0.98),
      k.fixed(),
      k.z(451),
    ]);
    settingsUI.push(box);

    // Title
    const title = k.add([
      k.text("⚙️ SETTINGS", { size: 24 }),
      k.pos(k.width() / 2, k.height() / 2 - 170),
      k.anchor("center"),
      k.color(COLORS.highlight),
      k.fixed(),
      k.z(452),
    ]);
    settingsUI.push(title);

    // Volume label
    const volumeLabel = k.add([
      k.text("🎵 Music Volume", { size: 16 }),
      k.pos(k.width() / 2 - 200, k.height() / 2 - 100),
      k.color(200, 200, 220),
      k.fixed(),
      k.z(452),
    ]);
    settingsUI.push(volumeLabel);

    // Volume slider background
    const sliderBg = k.add([
      k.rect(360, 10),
      k.pos(k.width() / 2 - 180, k.height() / 2 - 60),
      k.color(40, 40, 50),
      k.fixed(),
      k.z(452),
    ]);
    settingsUI.push(sliderBg);

    // Volume slider fill
    volumeSlider = k.add([
      k.rect(360 * volumeSliderValue, 10),
      k.pos(k.width() / 2 - 180, k.height() / 2 - 60),
      k.color(COLORS.highlight),
      k.fixed(),
      k.z(453),
    ]);
    settingsUI.push(volumeSlider);

    // Volume percentage
    const volumePercent = k.add([
      k.text(`${Math.round(volumeSliderValue * 100)}%`, { size: 14 }),
      k.pos(k.width() / 2 + 200, k.height() / 2 - 65),
      k.color(COLORS.highlight),
      k.fixed(),
      k.z(452),
    ]);
    settingsUI.push(volumePercent);

    // Mute toggle button
    const muteBtn = k.add([
      k.rect(360, 40),
      k.pos(k.width() / 2 - 180, k.height() / 2),
      k.color(isMusicMuted ? k.rgb(60, 30, 30) : k.rgb(30, 60, 40)),
      k.outline(2, isMusicMuted ? k.rgb(150, 70, 70) : COLORS.highlight),
      k.area(),
      k.anchor("topleft"),
      k.fixed(),
      k.z(452),
      "settings-mute-btn",
    ]);
    settingsUI.push(muteBtn);

    const muteBtnText = k.add([
      k.text(isMusicMuted ? "🔇 UNMUTE MUSIC" : "🔊 MUTE MUSIC", { size: 14 }),
      k.pos(k.width() / 2, k.height() / 2 + 20),
      k.anchor("center"),
      k.color(isMusicMuted ? k.rgb(255, 150, 150) : k.rgb(150, 255, 200)),
      k.fixed(),
      k.z(453),
      "settings-mute-text",
    ]);
    settingsUI.push(muteBtnText);

    // Open Nia Chat button
    const niaBtn = k.add([
      k.rect(360, 40),
      k.pos(k.width() / 2 - 180, k.height() / 2 + 60),
      k.color(30, 50, 45),
      k.outline(2, k.rgb(0, 200, 150)),
      k.area(),
      k.anchor("topleft"),
      k.fixed(),
      k.z(452),
      "settings-nia-btn",
    ]);
    settingsUI.push(niaBtn);

    const niaBtnText = k.add([
      k.text("💬 OPEN NIA AGENT", { size: 14 }),
      k.pos(k.width() / 2, k.height() / 2 + 80),
      k.anchor("center"),
      k.color(0, 255, 180),
      k.fixed(),
      k.z(453),
    ]);
    settingsUI.push(niaBtnText);

    // Controls hint
    const hint = k.add([
      k.text("←→: Adjust Volume • CLICK: Toggle • ESC: Close", { size: 12 }),
      k.pos(k.width() / 2, k.height() / 2 + 160),
      k.anchor("center"),
      k.color(120, 120, 150),
      k.fixed(),
      k.z(452),
    ]);
    settingsUI.push(hint);

    // Handle volume adjustment
    k.onKeyPress("left", () => {
      if (isSettingsOpen) {
        volumeSliderValue = Math.max(0, volumeSliderValue - 0.1);
        updateVolumeSlider();
        playSound('type');
      }
    });

    k.onKeyPress("right", () => {
      if (isSettingsOpen) {
        volumeSliderValue = Math.min(1, volumeSliderValue + 0.1);
        updateVolumeSlider();
        playSound('type');
      }
    });
  }

  function updateVolumeSlider() {
    masterVolume = volumeSliderValue;
    if (bgMusic && !isMusicMuted) {
      bgMusic.volume = masterVolume;
    }
    
    // Update slider visuals
    const volumeSlider = k.get("*").find(obj => settingsUI.includes(obj) && obj.width !== undefined && obj.height === 10 && obj.color.r === COLORS.highlight.r);
    const volumePercent = settingsUI.find(obj => obj.text && obj.text.includes("%"));
    
    if (volumeSlider) {
      volumeSlider.width = 360 * volumeSliderValue;
    }
    if (volumePercent) {
      volumePercent.text = `${Math.round(volumeSliderValue * 100)}%`;
    }
  }

  function hideSettings() {
    settingsUI.forEach(ui => ui.destroy());
    settingsUI = [];
    volumeSlider = null;
    isSettingsOpen = false;
    canMove = true;
    playSound('close');
  }

  // Click handlers for settings buttons
  k.onClick("settings-mute-btn", () => {
    isMusicMuted = !isMusicMuted;
    if (bgMusic) {
      bgMusic.paused = isMusicMuted;
    }
    playSound('type');
    
    // Update button appearance
    const btn = k.get("settings-mute-btn")[0];
    const btnText = k.get("settings-mute-text")[0];
    if (btn) {
      btn.color = isMusicMuted ? k.rgb(60, 30, 30) : k.rgb(30, 60, 40);
      btn.outline.color = isMusicMuted ? k.rgb(150, 70, 70) : COLORS.highlight;
    }
    if (btnText) {
      btnText.text = isMusicMuted ? "🔇 UNMUTE MUSIC" : "🔊 MUTE MUSIC";
      btnText.color = isMusicMuted ? k.rgb(255, 150, 150) : k.rgb(150, 255, 200);
    }
  });

  k.onClick("settings-nia-btn", () => {
    hideSettings();
    openChat();
  });

  // ═══════════════════════════════════════════════════════════════
  // MINI-MAP
  // ═══════════════════════════════════════════════════════════════
  const MINIMAP_SIZE = isMobile ? 100 : 140;
  const MINIMAP_SCALE = MINIMAP_SIZE / (WORLD_WIDTH * TILE_SIZE);
  
  // Minimap background - position higher on mobile to avoid controls
  const minimapY = isMobile ? k.height() - MINIMAP_SIZE - 140 : k.height() - MINIMAP_SIZE - 14;
  k.add([
    k.rect(MINIMAP_SIZE + 4, MINIMAP_SIZE + 4),
    k.pos(k.width() - MINIMAP_SIZE - 14, minimapY),
    k.color(0, 0, 0),
    k.opacity(0.7),
    k.outline(1, k.rgb(60, 60, 80)),
    k.fixed(),
    k.z(150),
  ]);

  // Minimap zone dots
  zonePositions.forEach(zone => {
    const size = zone.month === "spawn" ? 10 : 8; // Spawn is slightly larger
    k.add([
      k.circle(size),
      k.pos(
        k.width() - MINIMAP_SIZE - 12 + zone.x * TILE_SIZE * MINIMAP_SCALE,
        minimapY + 2 + zone.y * TILE_SIZE * MINIMAP_SCALE
      ),
      k.color(zone.color),
      k.opacity(zone.month === "spawn" ? 0.7 : 0.5),
      k.fixed(),
      k.z(151),
      zone.month === "spawn" ? {
        t: 0,
        update() {
          this.t += k.dt() * 3;
          this.opacity = 0.5 + Math.sin(this.t) * 0.2;
        }
      } : {}
    ]);
  });

  // Minimap player dot
  const minimapPlayer = k.add([
    k.circle(4),
    k.pos(0, 0),
    k.color(255, 255, 255),
    k.fixed(),
    k.z(152),
  ]);

  minimapPlayer.onUpdate(() => {
    minimapPlayer.pos.x = k.width() - MINIMAP_SIZE - 12 + player.pos.x * MINIMAP_SCALE;
    minimapPlayer.pos.y = minimapY + 2 + player.pos.y * MINIMAP_SCALE;
  });

  // ═══════════════════════════════════════════════════════════════
  // HUD
  // ═══════════════════════════════════════════════════════════════
  const progressText = k.add([
    k.text("", { size: 12 }),
    k.pos(20, 20),
    k.color(150, 150, 180),
    k.fixed(),
    k.z(100),
  ]);

  progressText.onUpdate(() => {
    const pct = Math.round((visitedEntries.size / changelog.length) * 100);
    progressText.text = `Discovered: ${visitedEntries.size}/${changelog.length} (${pct}%)`;
    
    // Check for completion
    if (visitedEntries.size === changelog.length && !currentDialogue) {
      k.go("summary");
    }
  });

  // Current Zone display
  const zoneText = k.add([
    k.text("", { size: 14 }),
    k.pos(20, 45),
    k.fixed(),
    k.z(100),
  ]);

  zoneText.onUpdate(() => {
    let currentZone = "EXPLORING";
    let zoneColor = k.rgb(150, 150, 180);
    
    zonePositions.forEach(zone => {
      const zoneCenter = k.vec2(zone.x * TILE_SIZE, zone.y * TILE_SIZE);
      if (player.pos.dist(zoneCenter) < TILE_SIZE * 10) {
        currentZone = zone.name || zone.month.toUpperCase();
        zoneColor = zone.color;
      }
    });
    
    zoneText.text = currentZone;
    zoneText.color = zoneColor;
  });

  // Music indicator
  const musicIndicator = k.add([
    k.text("", { size: 12 }),
    k.pos(k.width() - 20, 20),
    k.anchor("topright"),
    k.color(150, 150, 180),
    k.fixed(),
    k.z(100),
    {
      t: 0,
      update() {
        this.t += k.dt() * 3;
        this.text = isMusicMuted ? "🔇" : "🎵";
        this.opacity = isMusicMuted ? 0.4 : (0.7 + Math.sin(this.t) * 0.3);
      }
    }
  ]);

  // Controls hint (hide on mobile since we have on-screen buttons)
  if (!isMobile) {
  k.add([
      k.text("WASD: Move • SHIFT: Sprint • P: Photo • M: Music • N: Ask Nia • ESC: Settings", { size: 11 }),
    k.pos(20, k.height() - 30),
    k.color(60, 60, 80),
    k.fixed(),
    k.z(100),
  ]);
  }

  // Screen flash overlay
  const flashOverlay = k.add([
    k.rect(k.width(), k.height()),
    k.pos(0, 0),
    k.color(255, 255, 255),
    k.opacity(0),
    k.fixed(),
    k.z(290),
  ]);

  flashOverlay.onUpdate(() => {
    if (screenFlash > 0) {
      flashOverlay.opacity = screenFlash / 0.15 * 0.4;
      flashOverlay.color = screenFlashColor;
      screenFlash -= k.dt();
    } else {
      flashOverlay.opacity = 0;
    }
  });

  // CRT scanline effect
  for (let i = 0; i < k.height(); i += 4) {
    k.add([
      k.rect(k.width(), 1),
      k.pos(0, i),
      k.color(0, 0, 0),
      k.opacity(0.08),
      k.fixed(),
      k.z(300),
    ]);
  }

  // ═══════════════════════════════════════════════════════════════
  // NIA CHAT - HTML OVERLAY SYSTEM
  // ═══════════════════════════════════════════════════════════════
  const chatOverlay = document.getElementById('nia-chat');
  const chatMessages = document.getElementById('chat-messages');
  const chatInput = document.getElementById('chat-input');
  const chatCloseBtn = document.getElementById('chat-close-btn');
  
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
  
  function formatMessage(content) {
    // Simple markdown-like formatting
    let html = escapeHtml(content);
    
    // Code blocks ```code```
    html = html.replace(/```(\w*)\n?([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
    
    // Inline code `code`
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Bold **text**
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    
    // Convert newlines to <br>
    html = html.replace(/\n/g, '<br>');
    
    return html;
  }
  
  function renderChatMessages() {
    // Clear previous messages but keep welcome if empty
    const hasMessages = chatState.messages.length > 0 || chatState.isLoading;
    const welcomeEl = chatMessages.querySelector('.chat-welcome');
    
    if (hasMessages && welcomeEl) {
      welcomeEl.remove();
    }
    
    // Remove old message elements (but not welcome)
    chatMessages.querySelectorAll('.chat-message, .chat-loading').forEach(el => el.remove());
    
    // Render messages
    chatState.messages.forEach((msg) => {
      if (!msg || typeof msg.content !== 'string') return;
      
      const msgEl = document.createElement('div');
      msgEl.className = `chat-message ${msg.role}`;
      
      if (msg.role === 'assistant' && msg.toolCalls) {
        const toolsHtml = `<div class="tool-calls">${escapeHtml(msg.toolCalls)}</div>`;
        msgEl.innerHTML = toolsHtml + formatMessage(msg.content);
      } else {
        msgEl.innerHTML = formatMessage(msg.content);
      }
      
      chatMessages.appendChild(msgEl);
    });
    
    // Show loading indicator
    if (chatState.isLoading) {
      const loadingEl = document.createElement('div');
      loadingEl.className = 'chat-loading';
      const frame = ROBOT_LOADING_FRAMES[chatState.loadingFrame % ROBOT_LOADING_FRAMES.length];
      loadingEl.innerHTML = `<div class="spinner"></div><span>${escapeHtml(frame)}</span>`;
      chatMessages.appendChild(loadingEl);
    }
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
  
  function openChat() {
    if (currentDialogue || portalMenuOpen || isPhotoMode) return;
    
    isChatOpen = true;
    canMove = false;
    playSound('discover');
    
    chatOverlay.classList.remove('hidden');
    chatInput.focus();
    renderChatMessages();
  }
  
  function closeChat() {
    isChatOpen = false;
    canMove = true;
    playSound('close');
    
    chatOverlay.classList.add('hidden');
    chatInput.blur();
  }
  
  // Close button click
  chatCloseBtn.addEventListener('click', closeChat);
  
  // Handle input
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (text && !chatState.isLoading) {
        chatState.inputText = text;
        chatInput.value = '';
        sendChatMessage(text);
        renderChatMessages();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeChat();
    }
  });
  
  // Prevent game input while typing
  chatInput.addEventListener('keydown', (e) => {
    e.stopPropagation();
  });
  
  // Toggle chat with 'N' key (for Nia)
  k.onKeyPress("n", () => {
    if (currentDialogue || portalMenuOpen || isPhotoMode || isChatOpen || isSettingsOpen) return;
    openChat();
  });
  
  // Handle enter for photo mode when chat is closed
  k.onKeyPress("enter", () => {
    if (isChatOpen) return; // Chat handles its own enter
    if (isPhotoMode) {
      capturePhoto();
    }
  });
  
  // Update chat typing effect and loading animation
  let lastLoadingFrame = 0;
  k.onUpdate(() => {
    if (isChatOpen) {
      const needsTypingUpdate = updateChatTyping();
      const now = k.time();
      
      // Animate loading frames every 400ms
      if (chatState.isLoading && now - lastLoadingFrame > 0.4) {
        lastLoadingFrame = now;
        chatState.loadingFrame++;
        renderChatMessages();
      }
      // Update for typing effect
      else if (needsTypingUpdate) {
        renderChatMessages();
      }
    }
  });
  
  // Chat button hint in HUD (hide on mobile)
  if (!isMobile) {
  k.add([
      k.text("N: Nia Agent • ESC: Settings", { size: 11 }),
    k.pos(20, k.height() - 45),
    k.color(0, 180, 140),
    k.fixed(),
    k.z(100),
  ]);
  }
});

// ═══════════════════════════════════════════════════════════════
// SUMMARY SCENE
// ═══════════════════════════════════════════════════════════════
k.scene("summary", () => {
  // Celebratory particles
  for (let i = 0; i < 50; i++) {
    setTimeout(() => {
      spawnParticle(
        k.rand(100, k.width() - 100),
        k.height() + 20,
        k.rgb(k.rand(100, 255), k.rand(100, 255), k.rand(100, 255)),
        {
          velocityY: k.rand(-300, -150),
          velocityX: k.rand(-50, 50),
          lifetime: k.rand(2, 4),
          size: k.rand(4, 8),
          gravity: 50,
        }
      );
    }, i * 50);
  }

  k.add([
    k.text("2025 COMPLETE!", { size: 48 }),
    k.pos(k.width() / 2, 80),
    k.anchor("center"),
    k.color(0, 255, 180),
    {
      t: 0,
      update() {
        this.t += k.dt() * 3;
        this.scale = k.vec2(1 + Math.sin(this.t) * 0.05);
      }
    }
  ]);

  k.add([
    k.text("What a year it's been!", { size: 18 }),
    k.pos(k.width() / 2, 140),
    k.anchor("center"),
    k.color(180, 180, 200),
  ]);

  const summaryStats = [
    { icon: "🚀", label: "Major Launches", value: stats.totalLaunches, color: COLORS.july },
    { icon: "✨", label: "New Features", value: stats.totalFeatures, color: COLORS.august },
    { icon: "⚡", label: "Improvements", value: stats.totalImprovements, color: COLORS.september },
    { icon: "🏆", label: "Milestones", value: stats.totalMilestones, color: COLORS.october },
    { icon: "🤝", label: "Partnerships", value: stats.totalPartnerships, color: COLORS.november },
  ];

  summaryStats.forEach((stat, i) => {
    // Staggered animation
    k.add([
      k.text(`${stat.icon}  ${stat.value} ${stat.label}`, { size: 22 }),
      k.pos(k.width() / 2, 200 + i * 55),
      k.anchor("center"),
      k.color(stat.color),
      k.opacity(0),
      {
        delay: i * 0.2,
        t: 0,
        update() {
          this.t += k.dt();
          if (this.t > this.delay) {
            this.opacity = Math.min(1, this.opacity + k.dt() * 2);
          }
        }
      }
    ]);
  });

  k.add([
    k.text("Thank you for exploring Nia's 2025 journey!", { size: 16 }),
    k.pos(k.width() / 2, 490),
    k.anchor("center"),
    k.color(255, 100, 150),
    k.opacity(0),
    {
      t: 0,
      update() {
        this.t += k.dt();
        if (this.t > 1.2) {
          this.opacity = Math.min(1, this.opacity + k.dt() * 2);
        }
      }
    }
  ]);

  k.add([
    k.text("[ SPACE to explore again ]", { size: 14 }),
    k.pos(k.width() / 2, 550),
    k.anchor("center"),
    k.color(100, 100, 120),
    {
      t: 0,
      update() {
        this.t += k.dt() * 3;
        this.opacity = 0.5 + Math.sin(this.t) * 0.5;
      }
    }
  ]);

  k.onKeyPress("space", () => {
    visitedEntries.clear();
    discoveredZones.clear();
    discoveredZones.add("spawn");
    k.go("title");
  });
});

// Start with title screen
k.go("title");
