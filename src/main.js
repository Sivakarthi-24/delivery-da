// DELIVERY DA! - Main Entry Point & Phaser 3 Game Initializer

import { GAME_CONFIG } from './config/constants.js';
import { BootScene } from './scenes/BootScene.js';
import { GameScene } from './scenes/GameScene.js';
import { UIManager } from './ui/UIManager.js';
import { soundManager } from './audio/soundManager.js';
import { saveManager } from './data/saveManager.js';
import { setLanguage } from './config/translations.js';

// Load saved language preference
const savedLang = saveManager.get('language') || 'en';
setLanguage(savedLang);

const config = {
  type: Phaser.AUTO,
  parent: 'phaser-container',
  width: GAME_CONFIG.WIDTH,
  height: GAME_CONFIG.HEIGHT,
  backgroundColor: '#150A26',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  },
  scene: [BootScene, GameScene]
};

// Initialize Phaser Game instance
const game = new Phaser.Game(config);

// Initialize HTML/CSS UI Manager
const ui = new UIManager(game);

// Wire scene ready event
game.events.on('SCENE_READY', (scene) => {
  ui.setGameScene(scene);
});

// Unlock Web Audio context on first user tap/key
const unlockAudio = () => {
  soundManager.ensureContext();
  window.removeEventListener('pointerdown', unlockAudio);
  window.removeEventListener('keydown', unlockAudio);
};
window.addEventListener('pointerdown', unlockAudio, { once: true });
window.addEventListener('keydown', unlockAudio, { once: true });

console.log('🛵 DELIVERY DA! Game Initialized Successfully!');
