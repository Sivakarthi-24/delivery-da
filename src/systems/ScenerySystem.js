// DELIVERY DA! - Roadside Scenery & Parallax Environment System

import { GAME_CONFIG, FESTIVAL_TYPES } from '../config/constants.js';

export class ScenerySystem {
  constructor(scene) {
    this.scene = scene;
    this.sceneryItems = [];
    this.spawnTimer = 0;
    this.currentFestival = FESTIVAL_TYPES.NONE;
  }

  setFestival(festival) {
    this.currentFestival = festival;
  }

  update(deltaSeconds, playerSpeed) {
    this.spawnTimer += deltaSeconds;

    if (this.spawnTimer >= 0.85) {
      this.spawnTimer = 0;
      this.spawnSideItem(-1); // Left verge
      this.spawnSideItem(1);  // Right verge
    }

    for (let i = this.sceneryItems.length - 1; i >= 0; i--) {
      const item = this.sceneryItems[i];
      item.z += (playerSpeed / 520) * deltaSeconds;

      const zProgress = Math.max(0, item.z);
      const curveZ = Math.pow(zProgress, 1.45);

      const y = GAME_CONFIG.HORIZON_Y + (GAME_CONFIG.PLAYER_Y - GAME_CONFIG.HORIZON_Y) * curveZ;
      // Road outer edge + margin
      const roadEdge = (GAME_CONFIG.ROAD_TOP_WIDTH / 2) + 
        ((GAME_CONFIG.ROAD_BOTTOM_WIDTH - GAME_CONFIG.ROAD_TOP_WIDTH) / 2) * curveZ;
      
      const vergeOffset = 38 * Math.pow(zProgress, 1.2);
      const x = GAME_CONFIG.CENTER_X + item.side * (roadEdge + vergeOffset);

      const scale = 0.18 + (1.0 - 0.18) * Math.pow(zProgress, 1.25);

      item.sprite.setPosition(x, y);
      item.sprite.setScale(scale);
      item.sprite.setDepth(Math.floor(curveZ * 40));

      if (item.z > 1.25) {
        item.sprite.destroy();
        this.sceneryItems.splice(i, 1);
      }
    }
  }

  spawnSideItem(side) {
    // Pick scenery type based on regular or festival mode
    let keys = ['scenery_palm', 'scenery_lamp', 'shop_tea', 'shop_meals', 'shop_jigarthanda', 'shop_maligai'];

    if (this.currentFestival === FESTIVAL_TYPES.PONGAL) {
      keys.push('fest_sugarcane', 'fest_pongal_pot');
    }

    const key = keys[Math.floor(Math.random() * keys.length)];
    const sprite = this.scene.add.sprite(GAME_CONFIG.CENTER_X, GAME_CONFIG.HORIZON_Y, key);
    sprite.setOrigin(0.5, 0.95);
    sprite.setScale(0.18);

    this.sceneryItems.push({
      key,
      side, // -1 (Left), 1 (Right)
      z: 0.05,
      sprite
    });
  }

  clear() {
    this.sceneryItems.forEach(s => s.sprite.destroy());
    this.sceneryItems = [];
  }
}
