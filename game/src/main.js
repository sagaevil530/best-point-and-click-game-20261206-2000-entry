// Lanternlight at Mirewick Quay — boot and game loop. The loop owns time:
// it steps Pip's walk, runs the queued action when he arrives, and draws
// the scene, the characters, the interface and the screen for the moment.
import { createGameState } from './state.js';
import { drawBackdrop, drawBeam } from './scene.js';
import { drawPip, drawMaren } from './characters.js';
import { drawHotspotGlows } from './hotspots.js';
import {
  drawHud,
  drawTitleScreen,
  drawPauseScreen,
  drawWinScreen,
  drawLostScreen,
} from './render.js';
import { attachInput } from './input.js';
import { ensureAudio, setSoundEnabled, startMusic, stopMusic, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

// One holder for the live state, so a restart can swap it without
// re-attaching the input listeners (which would double-fire every click).
const holder = { state: createGameState() };
const getState = () => holder.state;
let lastStepAt = 0;
let lastStatus = '';

const api = {
  startGame() {
    const state = getState();
    ensureAudio();
    startMusic();
    state.screen = 'playing';
    state.stats.startedAt = Date.now();
    announce('The game has begun. Light the quay lantern before the boats come in.');
  },
  restart() {
    const old = getState();
    const musicWasOn = old.musicOn;
    holder.state = createGameState();
    holder.state.musicOn = musicWasOn;
    if (!musicWasOn) setSoundEnabled(false);
    holder.state.screen = 'playing';
    holder.state.stats.startedAt = Date.now();
    announce('A fresh night on the quay. Light the lantern.');
  },
  togglePause() {
    const state = getState();
    if (state.screen === 'playing') {
      state.screen = 'paused';
      announce('Paused.');
    } else if (state.screen === 'paused') {
      state.screen = 'playing';
      announce('Carrying on.');
    }
  },
  toggleMusic() {
    const state = getState();
    state.musicOn = !state.musicOn;
    ensureAudio();
    setSoundEnabled(state.musicOn);
    if (state.musicOn) startMusic();
    else stopMusic();
    announce(state.musicOn ? 'Music on.' : 'Music off.');
  },
};

attachInput(canvas, getState, api);

// A tiny read-only handle for play-testing: the state, and nothing else.
// It writes nothing and changes no behaviour.
window.__mirewick = {
  get state() {
    return getState();
  },
};

function announce(text) {
  if (text === lastStatus) return;
  lastStatus = text;
  statusEl.textContent = text;
}

// Step Pip toward his target. When he arrives, run the queued action.
function stepWalk(state, now, dt) {
  const pip = state.pip;
  if (pip.targetX === null) {
    pip.walking = false;
    return;
  }
  const speed = 150;
  const dx = pip.targetX - pip.x;
  const step = speed * dt;
  if (Math.abs(dx) <= step) {
    pip.x = pip.targetX;
    pip.targetX = null;
    pip.walking = false;
    const action = state.pendingAction;
    state.pendingAction = null;
    if (action) action();
    return;
  }
  pip.facing = dx > 0 ? 1 : -1;
  pip.walking = true;
  pip.x += Math.sign(dx) * step;
  // Footsteps, timed to the stride.
  if (Math.floor(now / 260) !== Math.floor(lastStepAt / 260)) sfx.step();
  lastStepAt = now;
}

function frame(now) {
  const state = getState();
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  const t = now;

  if (state.screen === 'playing' && !state.dialogueOpen) stepWalk(state, now, dt);
  if (state.screen === 'playing' && state.dialogueOpen) state.pip.walking = false;

  ctx.clearRect(0, 0, 1280, 720);
  drawBackdrop(ctx, state, t);
  drawBeam(ctx, state, t);
  drawMaren(ctx, state, t);
  drawPip(ctx, state.pip, t);
  if (state.screen === 'playing') drawHotspotGlows(ctx, state, t);

  if (state.screen === 'title') drawTitleScreen(ctx, state, t);
  else if (state.screen === 'paused') {
    drawHud(ctx, state);
    drawPauseScreen(ctx);
  } else if (state.screen === 'won') {
    drawHud(ctx, state);
    drawWinScreen(ctx, state);
  } else if (state.screen === 'lost') {
    drawHud(ctx, state);
    drawLostScreen(ctx);
  } else {
    drawHud(ctx, state);
  }

  // Keep the screen-reader line in step with the dialogue.
  if (state.dialogueOpen && state.dialogue.length > 0) {
    announce(`${state.dialogue[0].speaker}: ${state.dialogue[0].text}`);
  }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
