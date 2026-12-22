// DELIVERY DA! - Road Obstacles System with Fair Spawning & Jump Mechanics

import { GAME_CONFIG, LANES } from '../config/constants.js';

export class ObstacleSystem {
  constructor(scene) {
    this.scene = scene;
    this.obstacles = [];
    this.spawnTimer = 0;
    this.spawnInterval = 3.2; // seconds
  }

  update(deltaSeconds, playerSpeed, playerLane, playerJumping) {
    this.spawnTimer += deltaSeconds;

    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      this.spawnObstacle();
      this.spawnInterval = 2.5 + Math.random() * 2.8;
    }

    const collisionRadius = 0.07;

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];

      // Road moves towards player at playerSpeed
      obs.z += (playerSpeed / 520) * deltaSeconds;

      // Perspective projection
      const zProgress = Math.max(0, obs.z);
      const curveZ = Math.pow(zProgress, 1.45);

      const y = GAME_CONFIG.HORIZON_Y + (GAME_CONFIG.PLAYER_Y - GAME_CONFIG.HORIZON_Y) * curveZ;
      const spread = GAME_CONFIG.LANE_SPREAD_TOP + (GAME_CONFIG.LANE_SPREAD_BOTTOM - GAME_CONFIG.LANE_SPREAD_TOP) * curveZ;
      const x = GAME_CONFIG.CENTER_X + obs.lane * spread;

      const scale = 0.20 + (1.0 - 0.20) * Math.pow(zProgress, 1.25);

      obs.sprite.setPosition(x, y);
      obs.sprite.setScale(scale);
      obs.sprite.setDepth(Math.floor(curveZ * 85));

      // Collision check
      if (obs.z >= (1.0 - collisionRadius) && obs.z <= (1.0 + collisionRadius)) {
        if (obs.lane === playerLane && !obs.hasCollided) {
          // Can this obstacle be jumped over?
          if (obs.isJumpable && playerJumping) {
            // Player successfully jumped over pothole/puddle/speed breaker!
            // Give small style bonus or ignore collision
          } else {
            obs.hasCollided = true;
            this.scene.handleCollision('obstacle', obs);
          }
        }
      }

      // Despawn
      if (obs.z > 1.25) {
        obs.sprite.destroy();
        this.obstacles.splice(i, 1);
      }
    }
  }

  spawnObstacle() {
    const lane = [LANES.LEFT, LANES.CENTER, LANES.RIGHT][Math.floor(Math.random() * 3)];

    const types = [
      { key: 'obstacle_pothole', isJumpable: true, weight: 0.35 },
      { key: 'obstacle_speed_breaker', isJumpable: true, weight: 0.25 },
      { key: 'obstacle_barricade', isJumpable: false, weight: 0.18 },
      { key: 'obstacle_cow', isJumpable: false, weight: 0.12 },
      { key: 'obstacle_puddle', isJumpable: true, weight: 0.10 }
    ];

    const chosen = this.weightedChoice(types);

    const sprite = this.scene.add.sprite(GAME_CONFIG.CENTER_X, GAME_CONFIG.HORIZON_Y, chosen.key);
    sprite.setOrigin(0.5, 0.85);
    sprite.setScale(0.20);

    this.obstacles.push({
      key: chosen.key,
      isJumpable: chosen.isJumpable,
      lane,
      z: 0.05,
      sprite,
      hasCollided: false
    });
  }

  weightedChoice(items) {
    const total = items.reduce((sum, item) => sum + item.weight, 0);
    let rand = Math.random() * total;
    for (let i = 0; i < items.length; i++) {
      if (rand < items[i].weight) return items[i];
      rand -= items[i].weight;
    }
    return items[0];
  }

  clear() {
    this.obstacles.forEach(o => o.sprite.destroy());
    this.obstacles = [];
  }
}
