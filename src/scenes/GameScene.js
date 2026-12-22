// DELIVERY DA! - Core 2D Arcade Perspective Runner Scene

import { GAME_CONFIG, LANES, DELIVERY_STATES, WEATHER_TYPES, FESTIVAL_TYPES } from '../config/constants.js';
import { Player } from '../entities/Player.js';
import { TrafficSystem } from '../systems/TrafficSystem.js';
import { ObstacleSystem } from '../systems/ObstacleSystem.js';
import { PowerUpSystem } from '../systems/PowerUpSystem.js';
import { ScenerySystem } from '../systems/ScenerySystem.js';
import { WeatherSystem } from '../systems/WeatherSystem.js';
import { DeliverySystem } from '../systems/DeliverySystem.js';
import { RouteManager } from '../data/routeManager.js';
import { generateOrder } from '../data/orderGenerator.js';
import { soundManager } from '../audio/soundManager.js';
import { saveManager } from '../data/saveManager.js';
import { getLanguage } from '../config/translations.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });

    this.player = null;
    this.traffic = null;
    this.obstacles = null;
    this.powerups = null;
    this.scenery = null;
    this.weather = null;
    this.deliverySystem = null;
    this.routeManager = null;

    // Road scroll state
    this.roadScrollOffset = 0;
    this.roadGraphics = null;
    this.skyGraphics = null;

    // Game loop control
    this.isPlaying = false;
    this.isPaused = false;
    this.currentGameMode = 'QUICK_DELIVERY';
    this.currentFestival = FESTIVAL_TYPES.NONE;
    this.activeOrder = null;

    // Key handlers
    this.cursors = null;
    this.keys = null;
    this.leftPressed = false;
    this.rightPressed = false;
    this.upPressed = false;
    this.quipCooldown = 0;
    this.lowTimeQuipShown = false;
    this.activeQuip = null;
    this.turnCameraAngle = 0;
    this.turnCameraPan = 0;
  }

  create() {
    // Background graphics layers
    this.skyGraphics = this.add.graphics().setDepth(0);
    this.roadGraphics = this.add.graphics().setDepth(10);

    // Systems
    this.weather = new WeatherSystem(this);
    this.weather.init();

    this.scenery = new ScenerySystem(this);
    this.traffic = new TrafficSystem(this);
    this.obstacles = new ObstacleSystem(this);
    this.powerups = new PowerUpSystem(this);
    this.routeManager = new RouteManager();

    // Delivery state machine
    this.deliverySystem = new DeliverySystem(this);
    this.setupDeliveryCallbacks();

    // Player Entity
    this.player = new Player(this, GAME_CONFIG.CENTER_X, GAME_CONFIG.PLAYER_Y);

    // Controls
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE
    });

    // Touch swipe inputs for mobile
    this.setupTouchControls();

    // Emit scene ready to UI
    this.game.events.emit('SCENE_READY', this);
  }

  setupDeliveryCallbacks() {
    this.deliverySystem.onStateChange = (newState, oldState, order) => {
      this.game.events.emit('ORDER_STATE_CHANGED', { state: newState, oldState, order });

      if (newState === DELIVERY_STATES.ARRIVED_AT_RESTAURANT) {
        this.isPlaying = false;
        soundManager.stopEngine();
        this.game.events.emit('SHOW_PICKUP_MODAL', order);
      } else if (newState === DELIVERY_STATES.ARRIVED_AT_CUSTOMER) {
        this.isPlaying = false;
        soundManager.stopEngine();
        this.game.events.emit('SHOW_DELIVERY_MODAL', order);
      }
    };

    this.deliverySystem.onTimerTick = (seconds) => {
      this.game.events.emit('TIMER_TICK', seconds);
    };

    this.deliverySystem.onDeliverySuccess = (results) => {
      this.isPlaying = false;
      soundManager.stopEngine();
      soundManager.stopDialogue?.();
      this.game.events.emit('SHOW_RESULTS_MODAL', { success: true, ...results });
    };

    this.deliverySystem.onDeliveryFailed = (err) => {
      this.isPlaying = false;
      soundManager.stopEngine();
      soundManager.stopDialogue?.();
      this.game.events.emit('SHOW_RESULTS_MODAL', { success: false, ...err });
    };
  }

  setupTouchControls() {
    let startX = 0;
    let startY = 0;

    this.input.on('pointerdown', (pointer) => {
      startX = pointer.x;
      startY = pointer.y;
    });

    this.input.on('pointerup', (pointer) => {
      if (!this.isPlaying || this.isPaused) return;

      const diffX = pointer.x - startX;
      const diffY = pointer.y - startY;

      // Horizontal swipe (lane change)
      if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX > 0) this.player.switchLane(LANES.RIGHT);
        else this.player.switchLane(LANES.LEFT);
      }
      // Vertical swipe up (jump)
      else if (diffY < -40 && Math.abs(diffY) > Math.abs(diffX)) {
        this.player.jump();
      }
      // Short tap (honk horn)
      else if (Math.abs(diffX) < 15 && Math.abs(diffY) < 15) {
        this.player.honk();
      }
    });
  }

  startNewGame(mode = 'QUICK_DELIVERY', festival = FESTIVAL_TYPES.NONE) {
    soundManager.stopDialogue?.();
    this.currentGameMode = mode;
    this.currentFestival = festival;
    this.scenery.setFestival(festival);

    // Clear active traffic and obstacles
    this.traffic.clear();
    this.obstacles.clear();
    this.powerups.clear();
    this.scenery.clear();

    // Reset player position and stats
    this.player.resetForNewGame();
    this.player.applyVehicleStats();
    this.cameras.main.setAngle(0).setScroll(0, 0);
    this.turnCameraAngle = 0;
    this.turnCameraPan = 0;
    this.quipCooldown = 0;
    this.lowTimeQuipShown = false;
    this.activeQuip?.destroy();
    this.activeQuip = null;

    // Keep the monsoon storm consistent in every game mode and festival.
    this.weather.setWeather(WEATHER_TYPES.RAIN);

    // Generate Order
    this.activeOrder = generateOrder('easy', festival);
    this.deliverySystem.startOrder(this.activeOrder);
    this.routeManager.setupRoute(this.activeOrder);

    this.deliverySystem.transitionTo(DELIVERY_STATES.TRAVELLING_TO_RESTAURANT);

    this.isPlaying = true;
    this.isPaused = false;

    // Start authentic scooter engine sound
    soundManager.startEngine(this.player.vehicleConfig);
    if (festival !== FESTIVAL_TYPES.NONE) {
      soundManager.startFestivalMusic();
    } else {
      soundManager.stopFestivalMusic();
    }
  }

  collectFoodAndContinue() {
    if (!this.deliverySystem.collectFoodParcel()) return;
    if (!this.deliverySystem.transitionTo(DELIVERY_STATES.TRAVELLING_TO_CUSTOMER)) return;

    this.routeManager.startDeliveryStage();
    this.isPlaying = true;
    this.showGameQuip('pickup');
    soundManager.startEngine(this.player.vehicleConfig);
  }

  handoverFoodAndFinish() {
    this.deliverySystem.completeDelivery();
  }

  handleCollision(type, entity) {
    const shieldedHit = this.player.hasShield && !this.player.isInvulnerable;
    const crashed = this.player.onCollision(type);
    if (shieldedHit) {
      this.showGameQuip('shield');
      return;
    }

    if (crashed) {
      // Record an actual crash rather than a near miss.
      const stats = saveManager.data;
      stats.crashes = (stats.crashes || 0) + 1;
      saveManager.save();
      this.showGameQuip(this.getAccidentQuip(type, entity));
    }
  }

  getAccidentQuip(type, entity) {
    if (type === 'traffic') {
      const trafficQuips = {
        bus_tnstc: 'bus',
        auto_rickshaw: 'auto',
        traffic_bike: 'bike',
        traffic_bicycle: 'bicycle'
      };
      return trafficQuips[entity?.type] || 'traffic';
    }

    const obstacleQuips = {
      obstacle_pothole: 'pothole',
      obstacle_speed_breaker: 'speedBreaker',
      obstacle_barricade: 'barricade',
      obstacle_cow: 'cow',
      obstacle_puddle: 'puddle'
    };
    return obstacleQuips[entity?.key] || 'obstacle';
  }

  update(time, delta) {
    this.quipCooldown = Math.max(0, this.quipCooldown - delta / 1000);
    this.weather.update(delta / 1000);
    if (!this.isPlaying || this.isPaused) {
      this.renderEnvironment(0);
      return;
    }

    const dt = delta / 1000;

    // Handle Keyboard controls
    this.handleKeyboardInputs();

    // Update Player movement
    this.player.update(time, delta);

    // Update road scroll offset
    this.roadScrollOffset = (this.roadScrollOffset + this.player.speed * dt * 0.005) % 1.0;

    // Render perspective road & environment
    this.renderEnvironment(this.roadScrollOffset);

    // Update Systems
    this.scenery.update(dt, this.player.speed);
    this.traffic.update(dt, this.player.speed, this.player.currentLane, this.player.isJumping);
    this.obstacles.update(dt, this.player.speed, this.player.currentLane, this.player.isJumping);
    this.powerups.update(dt, this.player.speed, this.player.currentLane, this.player);
    this.deliverySystem.update(dt);
    if (
      !this.lowTimeQuipShown &&
      this.deliverySystem.timerSeconds <= 20 &&
      (this.deliverySystem.state === DELIVERY_STATES.TRAVELLING_TO_RESTAURANT ||
        this.deliverySystem.state === DELIVERY_STATES.TRAVELLING_TO_CUSTOMER) &&
      this.showGameQuip('lowTime')
    ) {
      this.lowTimeQuipShown = true;
    }

    // Update Route navigation
    // Speed is displayed as speed * 0.12 km/h; convert that to meters per second.
    const metersAdvanced = (this.player.speed / 30) * dt;
    const navInfo = this.routeManager.updateProgress(metersAdvanced);
    this.updateTurnCamera(navInfo.nextTurn, dt);

    // Track total meters in save stats
    saveManager.data.totalMetersRidden = (saveManager.data.totalMetersRidden || 0) + metersAdvanced;

    // Check Destination arrival
    if (navInfo.isDestinationReached) {
      if (this.deliverySystem.state === DELIVERY_STATES.TRAVELLING_TO_RESTAURANT) {
        this.deliverySystem.transitionTo(DELIVERY_STATES.ARRIVED_AT_RESTAURANT);
      } else if (this.deliverySystem.state === DELIVERY_STATES.TRAVELLING_TO_CUSTOMER) {
        this.deliverySystem.transitionTo(DELIVERY_STATES.ARRIVED_AT_CUSTOMER);
      }
    }

    // Emit HUD telemetry to UI overlay
    this.game.events.emit('HUD_UPDATE', {
      speedKmh: Math.round(this.player.speed * 0.12),
      remainingMeters: navInfo.remainingMeters,
      routeProgress: navInfo.progressRatio,
      nextTurn: navInfo.nextTurn,
      coins: saveManager.get('coins'),
      currentLane: this.player.currentLane,
      deliveryState: this.deliverySystem.state
    });
  }

  handleKeyboardInputs() {
    // Lane switching with Left / Right / A / D
    const leftDown = this.cursors.left.isDown || this.keys.a.isDown;
    const rightDown = this.cursors.right.isDown || this.keys.d.isDown;

    if (leftDown && !this.leftPressed) {
      this.player.switchLane(LANES.LEFT);
      this.leftPressed = true;
    } else if (!leftDown) {
      this.leftPressed = false;
    }

    if (rightDown && !this.rightPressed) {
      this.player.switchLane(LANES.RIGHT);
      this.rightPressed = true;
    } else if (!rightDown) {
      this.rightPressed = false;
    }

    // Jump with Up / W
    const upDown = this.cursors.up.isDown || this.keys.w.isDown;
    if (upDown && !this.upPressed) {
      this.player.jump();
      this.upPressed = true;
    } else if (!upDown) {
      this.upPressed = false;
    }

    // Accelerate / Brake
    this.player.setAccelerating(this.cursors.shift?.isDown || false);
    this.player.setBraking(this.cursors.down.isDown || this.keys.s.isDown);

    // Honk Horn
    if (Phaser.Input.Keyboard.JustDown(this.keys.space)) {
      this.player.honk();
    }
  }

  updateTurnCamera(nextTurn, deltaSeconds) {
    const turningSoon = nextTurn?.distanceLeft <= 180;
    const direction = turningSoon ? nextTurn.direction : 'STRAIGHT';
    const turnAngle = direction === 'LEFT' ? -1.25 : direction === 'RIGHT' ? 1.25 : 0;
    const turnPan = direction === 'LEFT' ? -9 : direction === 'RIGHT' ? 9 : 0;

    // Subway Surfers-style lane-following pan, banking tilt & speed FOV zoom
    const lanePan = (this.player.sprite.x - GAME_CONFIG.CENTER_X) * 0.14;
    const laneAngle = this.player.sprite.angle * 0.12;
    const targetAngle = turnAngle + laneAngle;
    const targetPan = turnPan + lanePan;

    const speedRatio = Math.max(0, Math.min(1, (this.player.speed - GAME_CONFIG.MIN_SPEED) / (GAME_CONFIG.MAX_SPEED - GAME_CONFIG.MIN_SPEED)));
    const targetZoom = 1.0 + speedRatio * 0.045 + (this.player.hasTurbo ? 0.04 : 0);

    const blend = 1 - Math.exp(-deltaSeconds * 5.0);

    this.turnCameraAngle = Phaser.Math.Linear(this.turnCameraAngle, targetAngle, blend);
    this.turnCameraPan = Phaser.Math.Linear(this.turnCameraPan, targetPan, blend);
    const nextZoom = Phaser.Math.Linear(this.cameras.main.zoom, targetZoom, blend);
    this.cameras.main.setAngle(this.turnCameraAngle).setScroll(this.turnCameraPan, 0).setZoom(nextZoom);
  }

  showGameQuip(event) {
    if (this.quipCooldown > 0) return false;

    const quips = {
      bus: [
        ['பஸ்ஸைப் பார்த்ததும் பிரேக் எங்கே போச்சு?', 'Saw the bus and forgot where the brake was?'],
        ['பஸ் பெரியது... நம்ம பிளான் சின்னது!', 'Big bus, tiny escape plan!']
      ],
      auto: [
        ['ஆட்டோவுக்கு வழி கொடுத்தேன்... என் வண்டிக்கும் கொஞ்சம் இடம்!', 'Made room for the auto—forgot to save some for myself!'],
        ['மீட்டர் ஓடல... ஆனா என் இதயம் ஓடுது!', 'The meter is still, but my heart is racing!']
      ],
      bike: [
        ['பைக் வந்த வேகம் வேற... என் கணக்கு வேற!', 'That bike had its own schedule—and I had the wrong math!']
      ],
      bicycle: [
        ['சைக்கிள் மெதுவா வந்தது... என் கவனம் அதைவிட மெதுவா!', 'The bicycle was slow; my attention was slower!']
      ],
      pothole: [
        ['ரோட்டுல குழி இல்லை... திடீர் பள்ளத்தாக்கு!', 'That was no pothole—it was a surprise valley!'],
        ['குழியைத் தவிர்க்க நினைச்சேன்... குழியே என்னைத் தேர்ந்தெடுத்தது!', 'I tried to dodge the pothole; it picked me!']
      ],
      speedBreaker: [
        ['ஸ்பீடு பிரேக்கரா? என் ஸ்பீடே பிரேக் ஆயிடுச்சு!', 'Speed breaker? My speed got broken!']
      ],
      barricade: [
        ['பேரிகேட் நின்னுச்சு... நானும் நின்னிருக்கணும்!', 'The barricade stopped. I should have too!']
      ],
      cow: [
        ['மாடு ரோட்டை கடக்குது... நான் யோசிச்சுக்கிட்டே கடக்கிறேன்!', 'The cow crossed the road; I crossed my fingers!']
      ],
      puddle: [
        ['தண்ணி குட்டைன்னு நினைச்சேன்... முழு மழைக்காலம் போல!', 'Thought it was a puddle—felt like the monsoon!']
      ],
      traffic: [
        ['டிராஃபிக் பார்த்தேன்... பிரேக் பார்க்க மறந்தேன்!', 'Watched the traffic and forgot to watch my brakes!']
      ],
      obstacle: [
        ['அடடா, ரோடு வேற பிளான் போட்டிருக்கு!', 'Oops, the road had a different plan!']
      ],
      shield: [
        ['கவசம் காப்பாத்திடுச்சு... இனிமேல் கண்ணை ரோட்டுல வை!', 'Shield saved the day—eyes on the road now!']
      ],
      pickup: [
        ['சூடான பார்சல் இருக்கு... மெதுவா போ, மச்சி!', 'Hot parcel onboard—easy does it, machi!']
      ],
      lowTime: [
        ['டைம் ஓடுது, டீ குடிக்க நேரமில்லை!', "Clock's running—tea break later!"]
      ],
      powerup: [
        ['காபி ஏறிடுச்சு... காற்றுக்கே டெலிவரி!', "Coffee's kicked in—now delivering to the wind!"]
      ]
    };
    const choices = quips[event];
    if (!choices) return false;

    const [tamil, english] = choices[Math.floor(Math.random() * choices.length)];
    soundManager.speakTamilDialogue?.(tamil);
    const text = this.add.text(GAME_CONFIG.CENTER_X, GAME_CONFIG.PLAYER_Y - 150,
      getLanguage() === 'ta' ? tamil : english, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '19px',
        color: '#fff3d8',
        backgroundColor: 'rgba(24, 12, 38, 0.92)',
        padding: { left: 14, right: 14, top: 9, bottom: 9 },
        align: 'center',
        stroke: '#150a26',
        strokeThickness: 3
      })
      .setOrigin(0.5)
      .setDepth(130)
      .setAlpha(0)
      .setScale(0.92);

    this.activeQuip?.destroy();
    this.activeQuip = text;
    this.quipCooldown = 6;
    this.tweens.add({ targets: text, alpha: 1, scale: 1, duration: 180, ease: 'Back.Out' });
    this.time.delayedCall(2200, () => {
      if (!text.active) return;
      this.tweens.add({
        targets: text,
        alpha: 0,
        duration: 300,
        onComplete: () => {
          text.destroy();
          if (this.activeQuip === text) this.activeQuip = null;
        }
      });
    });
    return true;
  }

  renderEnvironment(scrollOffset) {
    // 1. SKY & DISTANT HORIZON
    this.skyGraphics.clear();

    const isNight = this.weather.currentWeather === WEATHER_TYPES.NIGHT;
    const isRain = this.weather.currentWeather === WEATHER_TYPES.RAIN;

    // Sky gradient fill
    const topSkyColor = isRain ? 0x161d2b : isNight ? 0x0A1128 : 0x2980B9;
    const bottomSkyColor = isRain ? 0x343b49 : isNight ? 0x1C2541 : 0x85C1E9;

    this.skyGraphics.fillGradientStyle(topSkyColor, topSkyColor, bottomSkyColor, bottomSkyColor, 1);
    this.skyGraphics.fillRect(0, 0, GAME_CONFIG.WIDTH, GAME_CONFIG.HORIZON_Y);

    if (isRain) {
      this.skyGraphics.fillStyle(0x151b27, 0.72);
      this.skyGraphics.fillEllipse(68, 34, 190, 62);
      this.skyGraphics.fillEllipse(202, 25, 220, 76);
      this.skyGraphics.fillEllipse(383, 46, 210, 66);
      this.skyGraphics.fillStyle(0x202938, 0.78);
      this.skyGraphics.fillEllipse(126, 62, 250, 58);
      this.skyGraphics.fillEllipse(328, 67, 270, 62);
    }

    // Stars at night
    if (isNight) {
      this.skyGraphics.fillStyle(0xFFFFFF, 0.8);
      for (let i = 0; i < 25; i++) {
        const sx = (i * 47) % GAME_CONFIG.WIDTH;
        const sy = (i * 23) % (GAME_CONFIG.HORIZON_Y - 40);
        this.skyGraphics.fillCircle(sx, sy, 1.5);
      }
    }

    // Distant Temple Gopuram / Marina silhouette on horizon
    this.skyGraphics.fillStyle(isRain ? 0x101722 : isNight ? 0x050C1A : 0x1B4F72, 0.75);
    // Temple Gopuram step pyramid shape
    const cx = GAME_CONFIG.CENTER_X;
    this.skyGraphics.beginPath();
    this.skyGraphics.moveTo(cx - 35, GAME_CONFIG.HORIZON_Y);
    this.skyGraphics.lineTo(cx - 30, GAME_CONFIG.HORIZON_Y - 30);
    this.skyGraphics.lineTo(cx - 15, GAME_CONFIG.HORIZON_Y - 55);
    this.skyGraphics.lineTo(cx + 15, GAME_CONFIG.HORIZON_Y - 55);
    this.skyGraphics.lineTo(cx + 30, GAME_CONFIG.HORIZON_Y - 30);
    this.skyGraphics.lineTo(cx + 35, GAME_CONFIG.HORIZON_Y);
    this.skyGraphics.closePath();
    this.skyGraphics.fill();

    // 2. SCROLLING ROAD & PERSPECTIVE LANES
    this.roadGraphics.clear();

    // Roadside Grass / Ground
    const grassColor = isRain ? 0x1b282b : isNight ? 0x14281D : 0x3E7D32;
    this.roadGraphics.fillStyle(grassColor, 1);
    this.roadGraphics.fillRect(0, GAME_CONFIG.HORIZON_Y, GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT - GAME_CONFIG.HORIZON_Y);

    // Road Asphalt Trapezoid
    const roadColor = isRain ? 0x202731 : 0x343A40;
    this.roadGraphics.fillStyle(roadColor, 1);
    this.roadGraphics.beginPath();
    this.roadGraphics.moveTo(GAME_CONFIG.CENTER_X - GAME_CONFIG.ROAD_TOP_WIDTH / 2, GAME_CONFIG.HORIZON_Y);
    this.roadGraphics.lineTo(GAME_CONFIG.CENTER_X + GAME_CONFIG.ROAD_TOP_WIDTH / 2, GAME_CONFIG.HORIZON_Y);
    this.roadGraphics.lineTo(GAME_CONFIG.CENTER_X + GAME_CONFIG.ROAD_BOTTOM_WIDTH / 2, GAME_CONFIG.HEIGHT);
    this.roadGraphics.lineTo(GAME_CONFIG.CENTER_X - GAME_CONFIG.ROAD_BOTTOM_WIDTH / 2, GAME_CONFIG.HEIGHT);
    this.roadGraphics.closePath();
    this.roadGraphics.fill();

    if (isRain) {
      this.roadGraphics.fillStyle(0x9aa9be, 0.08);
      this.roadGraphics.fillTriangle(
        GAME_CONFIG.CENTER_X - 32, GAME_CONFIG.HORIZON_Y + 70,
        GAME_CONFIG.CENTER_X - 13, GAME_CONFIG.HORIZON_Y + 70,
        GAME_CONFIG.CENTER_X - 72, GAME_CONFIG.HEIGHT - 55
      );
      this.roadGraphics.fillTriangle(
        GAME_CONFIG.CENTER_X + 18, GAME_CONFIG.HORIZON_Y + 100,
        GAME_CONFIG.CENTER_X + 35, GAME_CONFIG.HORIZON_Y + 100,
        GAME_CONFIG.CENTER_X + 85, GAME_CONFIG.HEIGHT - 105
      );
    }

    // Curbs on road edges with alternating Red & White stripes
    const segments = 16;
    for (let s = 0; s < segments; s++) {
      const z1 = ((s / segments) + scrollOffset) % 1.0;
      const z2 = Math.min(1.0, z1 + (1.0 / segments));

      const cz1 = Math.pow(z1, 1.45);
      const cz2 = Math.pow(z2, 1.45);

      const y1 = GAME_CONFIG.HORIZON_Y + (GAME_CONFIG.HEIGHT - GAME_CONFIG.HORIZON_Y) * cz1;
      const y2 = GAME_CONFIG.HORIZON_Y + (GAME_CONFIG.HEIGHT - GAME_CONFIG.HORIZON_Y) * cz2;

      const rw1 = (GAME_CONFIG.ROAD_TOP_WIDTH / 2) + ((GAME_CONFIG.ROAD_BOTTOM_WIDTH - GAME_CONFIG.ROAD_TOP_WIDTH) / 2) * cz1;
      const rw2 = (GAME_CONFIG.ROAD_TOP_WIDTH / 2) + ((GAME_CONFIG.ROAD_BOTTOM_WIDTH - GAME_CONFIG.ROAD_TOP_WIDTH) / 2) * cz2;

      const curbColor = s % 2 === 0 ? 0xC0392B : 0xECF0F1; // Red / White
      this.roadGraphics.fillStyle(curbColor, 1);

      // Left curb
      this.roadGraphics.fillTriangle(
        GAME_CONFIG.CENTER_X - rw1 - 8 * cz1, y1,
        GAME_CONFIG.CENTER_X - rw1, y1,
        GAME_CONFIG.CENTER_X - rw2, y2
      );
      this.roadGraphics.fillTriangle(
        GAME_CONFIG.CENTER_X - rw1 - 8 * cz1, y1,
        GAME_CONFIG.CENTER_X - rw2, y2,
        GAME_CONFIG.CENTER_X - rw2 - 8 * cz2, y2
      );

      // Right curb
      this.roadGraphics.fillTriangle(
        GAME_CONFIG.CENTER_X + rw1, y1,
        GAME_CONFIG.CENTER_X + rw1 + 8 * cz1, y1,
        GAME_CONFIG.CENTER_X + rw2 + 8 * cz2, y2
      );
      this.roadGraphics.fillTriangle(
        GAME_CONFIG.CENTER_X + rw1, y1,
        GAME_CONFIG.CENTER_X + rw2 + 8 * cz2, y2,
        GAME_CONFIG.CENTER_X + rw2, y2
      );

      // Dashed Lane Dividers (White dashed lines dividing into 3 lanes)
      if (s % 2 === 1) {
        this.roadGraphics.fillStyle(0xF1C40F, 0.9); // Yellow road dashed line
        const spread1 = (GAME_CONFIG.LANE_SPREAD_TOP / 2) + (GAME_CONFIG.LANE_SPREAD_BOTTOM - GAME_CONFIG.LANE_SPREAD_TOP) * 0.5 * cz1;
        const spread2 = (GAME_CONFIG.LANE_SPREAD_TOP / 2) + (GAME_CONFIG.LANE_SPREAD_BOTTOM - GAME_CONFIG.LANE_SPREAD_TOP) * 0.5 * cz2;

        const lw1 = Math.max(2, 6 * cz1);
        const lw2 = Math.max(2, 6 * cz2);

        // Left divider line
        this.roadGraphics.fillTriangle(
          GAME_CONFIG.CENTER_X - spread1 - lw1, y1,
          GAME_CONFIG.CENTER_X - spread1 + lw1, y1,
          GAME_CONFIG.CENTER_X - spread2 + lw2, y2
        );
        this.roadGraphics.fillTriangle(
          GAME_CONFIG.CENTER_X - spread1 - lw1, y1,
          GAME_CONFIG.CENTER_X - spread2 + lw2, y2,
          GAME_CONFIG.CENTER_X - spread2 - lw2, y2
        );

        // Right divider line
        this.roadGraphics.fillTriangle(
          GAME_CONFIG.CENTER_X + spread1 - lw1, y1,
          GAME_CONFIG.CENTER_X + spread1 + lw1, y1,
          GAME_CONFIG.CENTER_X + spread2 + lw2, y2
        );
        this.roadGraphics.fillTriangle(
          GAME_CONFIG.CENTER_X + spread1 - lw1, y1,
          GAME_CONFIG.CENTER_X + spread2 + lw2, y2,
          GAME_CONFIG.CENTER_X + spread2 - lw2, y2
        );
      }
    }
  }

  pauseGame() {
    this.isPaused = true;
    soundManager.stopEngine();
    soundManager.stopDialogue?.();
  }

  resumeGame() {
    this.isPaused = false;
    soundManager.startEngine(this.player.vehicleConfig);
  }
}
