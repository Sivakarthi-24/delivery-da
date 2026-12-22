// DELIVERY DA! - Dynamic Weather & Time of Day Lighting System

import { WEATHER_TYPES } from '../config/constants.js';
import { soundManager } from '../audio/soundManager.js';

export class WeatherSystem {
  constructor(scene) {
    this.scene = scene;
    this.currentWeather = WEATHER_TYPES.SUNNY;
    this.rainParticles = null;
    this.rainEmitter = null;
    this.skyColor = 0x87CEEB;
    this.ambientTint = 0xFFFFFF;
    this.isRaining = false;
    this.lightningTimer = 4;
    this.lightningFlash = null;
    this.lightningBolt = null;
  }

  init() {
    // Create rain droplet canvas texture
    const rCanvas = document.createElement('canvas');
    rCanvas.width = 4;
    rCanvas.height = 18;
    const rCtx = rCanvas.getContext('2d');
    rCtx.fillStyle = 'rgba(205, 220, 245, 0.85)';
    rCtx.fillRect(1, 0, 2, 18);
    this.scene.textures.addCanvas('rain_drop', rCanvas);

    // Create rain particle emitter
    this.rainParticles = this.scene.add.particles(0, 0, 'rain_drop', {
      x: { min: -50, max: 550 },
      y: -20,
      lifespan: 950,
      speedY: { min: 760, max: 1120 },
      speedX: { min: -210, max: -120 },
      frequency: 18,
      quantity: 2,
      scale: { start: 0.8, end: 1.35 },
      alpha: { start: 0.8, end: 0.2 }
    });
    this.rainParticles.setDepth(150);

    this.lightningFlash = this.scene.add.graphics().setDepth(148).setAlpha(0);
    this.lightningBolt = this.scene.add.graphics().setDepth(151).setAlpha(0);
    this.setWeather(WEATHER_TYPES.RAIN);
  }

  setWeather(weatherType) {
    this.currentWeather = weatherType;

    switch (weatherType) {
      case WEATHER_TYPES.RAIN:
        this.isRaining = true;
        this.rainParticles.setQuantity(2);
        this.skyColor = 0x30394A;
        this.ambientTint = 0x667184;
        break;

      case WEATHER_TYPES.NIGHT:
        this.isRaining = false;
        this.rainParticles.setQuantity(0);
        this.skyColor = 0x0D1B2A;
        this.ambientTint = 0x566573;
        break;

      case WEATHER_TYPES.CLOUDY:
        this.isRaining = false;
        this.rainParticles.setQuantity(0);
        this.skyColor = 0xAED6F1;
        this.ambientTint = 0xD5D8DC;
        break;

      case WEATHER_TYPES.SUNNY:
      default:
        this.isRaining = false;
        this.rainParticles.setQuantity(0);
        this.skyColor = 0x87CEEB;
        this.ambientTint = 0xFFFFFF;
        break;
    }
  }

  update(deltaSeconds) {
    if (!this.isRaining) return;

    this.lightningTimer -= deltaSeconds;
    if (this.lightningTimer <= 0) {
      this.flashLightning();
      this.lightningTimer = 5 + Math.random() * 8;
    }
  }

  flashLightning() {
    const flash = this.lightningFlash;
    const bolt = this.lightningBolt;
    if (!flash || !bolt) return;

    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const x = width * (0.25 + Math.random() * 0.5);
    let y = 0;

    flash.clear();
    flash.fillStyle(0xdce9ff, 0.18);
    flash.fillRect(0, 0, width, height);

    bolt.clear();
    bolt.lineStyle(3, 0xe7f0ff, 0.95);
    bolt.beginPath();
    bolt.moveTo(x, y);

    while (y < height * 0.72) {
      y += 28 + Math.random() * 40;
      bolt.lineTo(x + (Math.random() - 0.5) * 70, y);
    }
    bolt.strokePath();
    flash.setAlpha(1);
    bolt.setAlpha(1);

    this.scene.tweens.add({
      targets: [flash, bolt],
      alpha: 0,
      duration: 180,
      yoyo: true,
      hold: 60,
      repeat: 1,
      onComplete: () => {
        flash.clear();
        bolt.clear();
      }
    });

    this.scene.time.delayedCall(350, () => {
      soundManager.playThunder?.();
    });
  }
}
