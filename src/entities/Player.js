// DELIVERY DA! - Player Rider Entity with 3-Lane Movement & Power-Ups

import { GAME_CONFIG, LANES } from '../config/constants.js';
import { soundManager } from '../audio/soundManager.js';
import { saveManager } from '../data/saveManager.js';
import { VEHICLES } from '../config/vehicles.js';

export class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.baseY = y || GAME_CONFIG.PLAYER_Y;
    this.currentY = this.baseY;

    // Lane state: -1 (Left), 0 (Center), 1 (Right)
    this.currentLane = LANES.CENTER;
    this.targetLane = LANES.CENTER;
    this.isSwitchingLane = false;
    this.laneTween = null;

    // Movement & physics
    this.speed = GAME_CONFIG.BASE_SPEED;
    this.maxSpeed = GAME_CONFIG.MAX_SPEED;
    this.acceleration = GAME_CONFIG.ACCELERATION;
    this.isAccelerating = false;
    this.isBraking = false;
    this.isJumping = false;
    this.jumpYOffset = 0;

    // Upgrades & Vehicle stats
    this.vehicleConfig = VEHICLES.scooter_basic;
    this.upgrades = { speed: 1, acceleration: 1, handling: 1, protection: 1, capacity: 1 };
    this.applyVehicleStats();

    // Sprite & Visuals
    this.sprite = scene.add.sprite(x || GAME_CONFIG.CENTER_X, this.currentY, 'player_rider');
    this.sprite.setOrigin(0.5, 0.9);
    this.sprite.setDepth(100);

    // Dynamic 3D-style ground shadow (scales & fades with jump height)
    this.shadow = scene.add.ellipse(this.sprite.x, this.baseY + 4, 58, 18, 0x000000, 0.42);
    this.shadow.setDepth(95);

    // Shield Aura Graphic
    this.shieldAura = scene.add.circle(this.sprite.x, this.sprite.y - 45, 52, 0x3498DB, 0.35);
    this.shieldAura.setStrokeStyle(3, 0x74B9FF);
    this.shieldAura.setDepth(101);
    this.shieldAura.setVisible(false);

    // Magnet Aura Graphic
    this.magnetAura = scene.add.circle(this.sprite.x, this.sprite.y - 45, 60, 0xF39C12, 0.2);
    this.magnetAura.setStrokeStyle(2, 0xF1C40F);
    this.magnetAura.setDepth(99);
    this.magnetAura.setVisible(false);

    // Invulnerability & Collision states
    this.isInvulnerable = false;
    this.invulnerabilityTimer = 0;
    this.hasShield = false;
    this.hasMagnet = false;
    this.hasTurbo = false;
    this.turboTimer = 0;
    this.powerUpEvents = {};

    // Lean tilt angle
    this.targetAngle = 0;
  }

  applyVehicleStats() {
    const vehId = saveManager.get('selectedVehicleId') || 'scooter_basic';
    this.vehicleConfig = VEHICLES[vehId] || VEHICLES.scooter_basic;
    this.upgrades = saveManager.getVehicleUpgrades(vehId);

    // Apply stat formulas
    this.maxSpeed = (GAME_CONFIG.BASE_SPEED + this.vehicleConfig.stats.speed * 28) * (1 + (this.upgrades.speed - 1) * 0.08);
    this.acceleration = (GAME_CONFIG.ACCELERATION + this.vehicleConfig.stats.acceleration * 14) * (1 + (this.upgrades.acceleration - 1) * 0.12);
  }

  getLaneX(lane) {
    return GAME_CONFIG.CENTER_X + lane * GAME_CONFIG.LANE_SPREAD_BOTTOM;
  }

  switchLane(direction) {
    // direction: -1 (Left), 1 (Right)
    const nextLane = this.currentLane + direction;
    if (nextLane < LANES.LEFT || nextLane > LANES.RIGHT) {
      return false; // Already at road edge
    }

    this.currentLane = nextLane;
    const targetX = this.getLaneX(this.currentLane);
    this.targetAngle = direction * 14; // Lean tilt

    if (this.laneTween) this.laneTween.stop();

    // Handling upgrade speeds up lane switch
    const handlingFactor = 1 - (this.upgrades.handling - 1) * 0.08;
    const duration = Math.max(100, GAME_CONFIG.LANE_CHANGE_TIME * handlingFactor);

    this.isSwitchingLane = true;
    this.laneTween = this.scene.tweens.add({
      targets: this.sprite,
      x: targetX,
      angle: this.targetAngle,
      duration: duration,
      ease: 'Quad.easeInOut',
      onComplete: () => {
        this.isSwitchingLane = false;
        // Re-center tilt
        this.scene.tweens.add({
          targets: this.sprite,
          angle: 0,
          duration: 90,
          ease: 'Quad.easeOut'
        });
      }
    });

    return true;
  }

  jump() {
    if (this.isJumping) return;
    this.isJumping = true;
    soundManager.playJump();

    // Squash & stretch launch
    this.scene.tweens.add({
      targets: this.sprite,
      scaleX: 0.88,
      scaleY: 1.14,
      duration: 110,
      yoyo: true,
      ease: 'Quad.easeOut'
    });

    this.scene.tweens.add({
      targets: this,
      jumpYOffset: GAME_CONFIG.JUMP_HEIGHT,
      duration: GAME_CONFIG.JUMP_DURATION / 2,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.isJumping = false;
        this.jumpYOffset = 0;
        // Landing squash
        this.scene.tweens.add({
          targets: this.sprite,
          scaleX: 1.12,
          scaleY: 0.88,
          duration: 90,
          yoyo: true,
          ease: 'Quad.easeOut'
        });
      }
    });
  }

  honk() {
    soundManager.playHorn(false);
  }

  setAccelerating(val) {
    this.isAccelerating = val;
  }

  setBraking(val) {
    this.isBraking = val;
  }

  activateShield(durationMs = 12000) {
    this.hasShield = true;
    this.shieldAura.setVisible(true);
    soundManager.playPowerUp();

    this.replacePowerUpExpiry('shield', durationMs, () => {
      this.hasShield = false;
      this.shieldAura.setVisible(false);
    });
  }

  activateMagnet(durationMs = 10000) {
    this.hasMagnet = true;
    this.magnetAura.setVisible(true);
    soundManager.playPowerUp();

    this.replacePowerUpExpiry('magnet', durationMs, () => {
      this.hasMagnet = false;
      this.magnetAura.setVisible(false);
    });
  }

  activateTurbo(durationMs = 6000) {
    this.hasTurbo = true;
    this.turboTimer = durationMs;
    soundManager.playPowerUp();

    this.replacePowerUpExpiry('turbo', durationMs, () => {
      this.hasTurbo = false;
    });
  }

  replacePowerUpExpiry(key, durationMs, callback) {
    this.powerUpEvents[key]?.remove(false);
    this.powerUpEvents[key] = this.scene.time.delayedCall(durationMs, () => {
      this.powerUpEvents[key] = null;
      callback();
    });
  }

  resetForNewGame() {
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.killTweensOf(this.sprite);
    Object.values(this.powerUpEvents).forEach(event => event?.remove(false));
    this.powerUpEvents = {};

    this.currentLane = LANES.CENTER;
    this.targetLane = LANES.CENTER;
    this.isSwitchingLane = false;
    this.laneTween = null;
    this.speed = GAME_CONFIG.BASE_SPEED;
    this.isAccelerating = false;
    this.isBraking = false;
    this.isJumping = false;
    this.jumpYOffset = 0;
    this.hasShield = false;
    this.hasMagnet = false;
    this.hasTurbo = false;
    this.isInvulnerable = false;
    this.invulnerabilityTimer = 0;
    this.shieldAura.setVisible(false);
    this.magnetAura.setVisible(false);
    this.sprite.setPosition(GAME_CONFIG.CENTER_X, this.baseY);
    this.sprite.setAlpha(1);
    this.sprite.setAngle(0);
  }

  onCollision(obstacleType = 'vehicle') {
    if (this.isInvulnerable) return false;

    // If shield is active, absorb hit!
    if (this.hasShield) {
      this.hasShield = false;
      this.shieldAura.setVisible(false);
      this.triggerInvulnerability(1500);
      soundManager.playCrash();
      // Screen shake
      this.scene.cameras.main.shake(200, 0.015);
      return false; // Not a failure
    }

    // Heavy crash
    soundManager.playCrash();
    this.triggerInvulnerability(GAME_CONFIG.INVULNERABILITY_TIME);
    this.scene.cameras.main.shake(350, 0.03);

    // Slow down
    this.speed = Math.max(GAME_CONFIG.MIN_SPEED, this.speed * 0.4);

    return true; // Crash occurred
  }

  triggerInvulnerability(durationMs) {
    this.isInvulnerable = true;
    this.invulnerabilityTimer = durationMs;

    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0.3,
      duration: 100,
      yoyo: true,
      repeat: Math.floor(durationMs / 200),
      onComplete: () => {
        this.sprite.alpha = 1.0;
        this.isInvulnerable = false;
      }
    });
  }

  update(time, delta) {
    const dt = delta / 1000;

    // Turbo speed boost
    if (this.hasTurbo) {
      this.speed = GAME_CONFIG.BOOST_SPEED;
    } else if (this.isAccelerating) {
      this.speed = Math.min(this.maxSpeed, this.speed + this.acceleration * dt * 1.5);
    } else if (this.isBraking) {
      this.speed = Math.max(GAME_CONFIG.MIN_SPEED, this.speed - GAME_CONFIG.DECELERATION * dt * 2.2);
    } else {
      // Natural return to cruising speed
      const cruise = GAME_CONFIG.BASE_SPEED * 1.1;
      if (this.speed > cruise) {
        this.speed = Math.max(cruise, this.speed - 80 * dt);
      } else if (this.speed < cruise) {
        this.speed = Math.min(cruise, this.speed + 60 * dt);
      }
    }

    // Apply jump offset
    this.sprite.y = this.baseY - this.jumpYOffset;

    // Update 3D-style ground shadow
    if (this.shadow) {
      const jumpRatio = Math.min(1, this.jumpYOffset / Math.max(1, GAME_CONFIG.JUMP_HEIGHT));
      this.shadow.x = this.sprite.x;
      this.shadow.y = this.baseY + 4;
      this.shadow.setScale(1 - jumpRatio * 0.48, 1 - jumpRatio * 0.35);
      this.shadow.setAlpha(0.42 * (1 - jumpRatio * 0.65));
    }

    // Synchronize aura positions
    this.shieldAura.x = this.sprite.x;
    this.shieldAura.y = this.sprite.y - 45;

    this.magnetAura.x = this.sprite.x;
    this.magnetAura.y = this.sprite.y - 45;

    // Subtle engine vibration & speed-reactive suspension bob
    if (!this.isJumping) {
      const speedFactor = this.speed / GAME_CONFIG.BASE_SPEED;
      this.sprite.y += Math.sin(time * 0.022 * speedFactor) * 1.4;
    }

    // Update procedural engine sound
    const normSpeed = (this.speed - GAME_CONFIG.MIN_SPEED) / (GAME_CONFIG.MAX_SPEED - GAME_CONFIG.MIN_SPEED);
    soundManager.updateEngine(normSpeed, this.isAccelerating, this.isBraking);
  }

  refreshTexture() {
    this.sprite.setTexture('player_rider');
    this.applyVehicleStats();
  }
}
