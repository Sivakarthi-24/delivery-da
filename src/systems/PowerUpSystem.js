// DELIVERY DA! - Collectibles & Power-Ups System

import { GAME_CONFIG, LANES, POWER_UP_TYPES } from '../config/constants.js';
import { soundManager } from '../audio/soundManager.js';
import { saveManager } from '../data/saveManager.js';

export class PowerUpSystem {
  constructor(scene) {
    this.scene = scene;
    this.collectibles = [];
    this.coinSpawnTimer = 0;
    this.powerUpSpawnTimer = 0;

    // Active power-up buffs
    this.activePowerUps = {}; // { [powerUpId]: remainingSeconds }
  }

  update(deltaSeconds, playerSpeed, playerLane, player) {
    // Update active timers
    for (const [id, remaining] of Object.entries(this.activePowerUps)) {
      if (remaining > 0) {
        this.activePowerUps[id] -= deltaSeconds;
        if (this.activePowerUps[id] <= 0) {
          delete this.activePowerUps[id];
          if (this.scene.ui) this.scene.ui.updatePowerUpHUD(this.activePowerUps);
        }
      }
    }

    // Spawn coins in patterns (arcs or straight lines in a lane)
    this.coinSpawnTimer += deltaSeconds;
    if (this.coinSpawnTimer >= 1.6) {
      this.coinSpawnTimer = 0;
      this.spawnCoinCluster();
    }

    // Spawn occasional power-up orb
    this.powerUpSpawnTimer += deltaSeconds;
    if (this.powerUpSpawnTimer >= 12.0) {
      this.powerUpSpawnTimer = 0;
      this.spawnPowerUp();
    }

    const collisionRadius = 0.08;

    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const item = this.collectibles[i];
      item.z += (playerSpeed / 520) * deltaSeconds;

      // Coin Magnet behavior
      if (item.type === 'coin' && player.hasMagnet && item.z > 0.4 && item.z < 1.05) {
        // Smoothly pull item towards player's lane
        item.lane += (playerLane - item.lane) * deltaSeconds * 4.5;
      }

      // Perspective projection
      const zProgress = Math.max(0, item.z);
      const curveZ = Math.pow(zProgress, 1.45);

      const y = GAME_CONFIG.HORIZON_Y + (GAME_CONFIG.PLAYER_Y - GAME_CONFIG.HORIZON_Y) * curveZ;
      const spread = GAME_CONFIG.LANE_SPREAD_TOP + (GAME_CONFIG.LANE_SPREAD_BOTTOM - GAME_CONFIG.LANE_SPREAD_TOP) * curveZ;
      const x = GAME_CONFIG.CENTER_X + item.lane * spread;

      const scale = 0.25 + (1.0 - 0.25) * Math.pow(zProgress, 1.25);

      item.sprite.setPosition(x, y);
      item.sprite.setScale(scale);
      item.sprite.setDepth(Math.floor(curveZ * 95));

      // Check collection
      if (item.z >= (1.0 - collisionRadius) && item.z <= (1.0 + collisionRadius)) {
        if (Math.abs(item.lane - playerLane) < 0.65 && !item.collected) {
          item.collected = true;
          this.collectItem(item, player);
        }
      }

      // Despawn
      if (item.z > 1.25 || item.collected) {
        item.sprite.destroy();
        this.collectibles.splice(i, 1);
      }
    }
  }

  spawnCoinCluster() {
    const lane = [LANES.LEFT, LANES.CENTER, LANES.RIGHT][Math.floor(Math.random() * 3)];
    const count = Math.floor(Math.random() * 3) + 2; // 2 to 4 coins in a row

    for (let c = 0; c < count; c++) {
      const sprite = this.scene.add.sprite(GAME_CONFIG.CENTER_X, GAME_CONFIG.HORIZON_Y, 'collectible_coin');
      sprite.setOrigin(0.5, 0.5);
      sprite.setScale(0.25);

      this.collectibles.push({
        type: 'coin',
        lane,
        z: 0.05 - c * 0.08, // Staggered along Z axis
        sprite,
        collected: false
      });
    }
  }

  spawnPowerUp() {
    const lane = [LANES.LEFT, LANES.CENTER, LANES.RIGHT][Math.floor(Math.random() * 3)];
    const powerKeys = ['powerup_shield', 'powerup_magnet', 'powerup_boost', 'powerup_time', 'powerup_double_coins'];
    const pKey = powerKeys[Math.floor(Math.random() * powerKeys.length)];

    const sprite = this.scene.add.sprite(GAME_CONFIG.CENTER_X, GAME_CONFIG.HORIZON_Y, pKey);
    sprite.setOrigin(0.5, 0.5);
    sprite.setScale(0.25);

    this.collectibles.push({
      type: 'powerup',
      powerUpKey: pKey,
      lane,
      z: 0.05,
      sprite,
      collected: false
    });
  }

  collectItem(item, player) {
    if (item.type === 'coin') {
      const isDouble = !!this.activePowerUps.double_coins;
      const coinGain = GAME_CONFIG.COIN_VALUE * (isDouble ? 2 : 1);
      saveManager.addCoins(coinGain);
      soundManager.playCoin();

      if (this.scene.ui) {
        this.scene.ui.showCoinPopup(item.sprite.x, item.sprite.y, `+${coinGain}`);
      }
    } else if (item.type === 'powerup') {
      this.activatePowerUp(item.powerUpKey, player);
    }
  }

  activatePowerUp(powerKey, player) {
    soundManager.playPowerUp();
    this.scene.showGameQuip?.('powerup');

    switch (powerKey) {
      case 'powerup_shield':
        player.activateShield(12000);
        this.activePowerUps.shield = 12.0;
        break;

      case 'powerup_magnet':
        player.activateMagnet(10000);
        this.activePowerUps.magnet = 10.0;
        break;

      case 'powerup_boost':
        player.activateTurbo(6000);
        this.activePowerUps.boost = 6.0;
        const stats = saveManager.data;
        stats.coffeeBoosts = (stats.coffeeBoosts || 0) + 1;
        saveManager.save();
        break;

      case 'powerup_time':
        if (this.scene.deliverySystem) {
          this.scene.deliverySystem.addExtraTime(15);
        }
        break;

      case 'powerup_double_coins':
        this.activePowerUps.double_coins = 12.0;
        break;
    }

    if (this.scene.ui) {
      this.scene.ui.updatePowerUpHUD(this.activePowerUps);
    }
  }

  clear() {
    this.collectibles.forEach(c => c.sprite.destroy());
    this.collectibles = [];
    this.activePowerUps = {};
  }
}
