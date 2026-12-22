// DELIVERY DA! - Tamil Nadu Traffic System with Perspective Scaling & Lane Behaviors

import { GAME_CONFIG, LANES } from '../config/constants.js';

export class TrafficSystem {
  constructor(scene) {
    this.scene = scene;
    this.vehicles = [];
    this.spawnTimer = 0;
    this.spawnInterval = 2.4; // seconds between vehicle spawns
    this.densityMultiplier = 1.0;
  }

  setDensity(multiplier) {
    this.densityMultiplier = Math.max(0.5, Math.min(2.0, multiplier));
  }

  update(deltaSeconds, playerSpeed, playerLane, playerJumping) {
    this.spawnTimer += deltaSeconds * this.densityMultiplier;

    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      this.spawnVehicle();
      // Randomize next interval
      this.spawnInterval = 1.8 + Math.random() * 2.2;
    }

    const collisionRadius = 0.08;

    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];

      // Move along Z perspective axis (0 at horizon -> 1 at player -> >1 behind player)
      // Relative motion: road travels towards player
      const relativeSpeed = (playerSpeed - v.speed) / 550;
      v.z += relativeSpeed * deltaSeconds;

      // Handle Auto Rickshaw lane changing behavior
      if (v.type === 'auto_rickshaw' && !v.isChangingLane && v.z > 0.35 && v.z < 0.65 && Math.random() < 0.015) {
        this.triggerLaneChange(v);
      }

      if (v.isChangingLane) {
        v.laneChangeProgress += deltaSeconds * 1.8;
        if (v.laneChangeProgress >= 1.0) {
          v.lane = v.targetLane;
          v.currentLaneFloat = v.targetLane;
          v.isChangingLane = false;
        } else {
          v.currentLaneFloat = v.startLane + (v.targetLane - v.startLane) * v.laneChangeProgress;
        }
      } else {
        v.currentLaneFloat = v.lane;
      }

      // Update 2D perspective screen position & scale
      const zProgress = Math.max(0, v.z);
      const curveZ = Math.pow(zProgress, 1.5);

      const y = GAME_CONFIG.HORIZON_Y + (GAME_CONFIG.PLAYER_Y - GAME_CONFIG.HORIZON_Y) * curveZ;
      const spread = GAME_CONFIG.LANE_SPREAD_TOP + (GAME_CONFIG.LANE_SPREAD_BOTTOM - GAME_CONFIG.LANE_SPREAD_TOP) * curveZ;
      const x = GAME_CONFIG.CENTER_X + v.currentLaneFloat * spread;

      const scale = 0.18 + (1.0 - 0.18) * Math.pow(zProgress, 1.2);

      v.sprite.setPosition(x, y);
      v.sprite.setScale(scale);
      v.sprite.setDepth(Math.floor(curveZ * 90));

      // Check collision with player
      if (v.z >= (1.0 - collisionRadius) && v.z <= (1.0 + collisionRadius)) {
        // Check lane alignment
        if (Math.abs(v.currentLaneFloat - playerLane) < 0.55) {
          if (!v.hasCollided) {
            v.hasCollided = true;
            this.scene.handleCollision('traffic', v);
          }
        }
      }

      // Despawn once well past the screen bottom
      if (v.z > 1.25) {
        v.sprite.destroy();
        this.vehicles.splice(i, 1);
      }
    }
  }

  spawnVehicle() {
    // Pick lane (-1, 0, 1)
    const availableLanes = [LANES.LEFT, LANES.CENTER, LANES.RIGHT];
    const lane = availableLanes[Math.floor(Math.random() * availableLanes.length)];

    // Vehicle types
    const types = ['bus_tnstc', 'auto_rickshaw', 'traffic_bike', 'traffic_bicycle'];
    const weights = [0.25, 0.40, 0.25, 0.10]; // Autos and buses most frequent
    const type = this.weightedChoice(types, weights);

    let speed = 180; // px/sec forward speed
    if (type === 'bus_tnstc') speed = 190;
    else if (type === 'auto_rickshaw') speed = 210;
    else if (type === 'traffic_bike') speed = 240;
    else if (type === 'traffic_bicycle') speed = 90;

    const sprite = this.scene.add.sprite(GAME_CONFIG.CENTER_X, GAME_CONFIG.HORIZON_Y, type);
    sprite.setOrigin(0.5, 0.9);
    sprite.setScale(0.18);

    this.vehicles.push({
      type,
      lane,
      startLane: lane,
      targetLane: lane,
      currentLaneFloat: lane,
      isChangingLane: false,
      laneChangeProgress: 0,
      z: 0.05, // Just past horizon
      speed,
      sprite,
      hasCollided: false
    });
  }

  triggerLaneChange(v) {
    const possibleLanes = [];
    if (v.lane > LANES.LEFT) possibleLanes.push(v.lane - 1);
    if (v.lane < LANES.RIGHT) possibleLanes.push(v.lane + 1);

    if (possibleLanes.length > 0) {
      v.targetLane = possibleLanes[Math.floor(Math.random() * possibleLanes.length)];
      v.startLane = v.lane;
      v.isChangingLane = true;
      v.laneChangeProgress = 0;
    }
  }

  weightedChoice(items, weights) {
    const total = weights.reduce((a, b) => a + b, 0);
    let rand = Math.random() * total;
    for (let i = 0; i < items.length; i++) {
      if (rand < weights[i]) return items[i];
      rand -= weights[i];
    }
    return items[0];
  }

  clear() {
    this.vehicles.forEach(v => v.sprite.destroy());
    this.vehicles = [];
  }
}
