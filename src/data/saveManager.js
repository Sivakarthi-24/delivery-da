// DELIVERY DA! - LocalStorage Save & Progress Management

import { DEFAULT_CHARACTER } from '../config/customizationOptions.js';

const SAVE_KEY = 'delivery_da_save_v1';
const CURRENT_VERSION = 1;

const DEFAULT_SAVE_DATA = {
  version: CURRENT_VERSION,
  playerName: 'Muthu',
  coins: 150, // Starting bonus
  totalCoinsEarned: 150,
  highScore: 0,
  deliveriesCompleted: 0,
  fastDeliveries: 0,
  festivalDeliveries: 0,
  nearMisses: 0,
  crashes: 0,
  coffeeBoosts: 0,
  totalMetersRidden: 0,

  // Selected vehicle & customization
  selectedVehicleId: 'scooter_basic',
  vehicleColors: {
    scooter_basic: '#FF793F',
    scooter_sporty: '#E74C3C',
    scooter_retro: '#3498DB',
    scooter_electric: '#20B8A5',
    bike_commuter: '#2C3E50',
    bike_premium: '#1A1A1A'
  },
  unlockedVehicles: ['scooter_basic'],
  vehicleUpgrades: {
    scooter_basic: { speed: 1, acceleration: 1, handling: 1, protection: 1, capacity: 1 },
    scooter_sporty: { speed: 1, acceleration: 1, handling: 1, protection: 1, capacity: 1 },
    scooter_retro: { speed: 1, acceleration: 1, handling: 1, protection: 1, capacity: 1 },
    scooter_electric: { speed: 1, acceleration: 1, handling: 1, protection: 1, capacity: 1 },
    bike_commuter: { speed: 1, acceleration: 1, handling: 1, protection: 1, capacity: 1 },
    bike_premium: { speed: 1, acceleration: 1, handling: 1, protection: 1, capacity: 1 }
  },

  // Character style
  character: { ...DEFAULT_CHARACTER },
  unlockedOutfits: ['namma_uniform', 'casual_shirt'],

  // Achievements unlocked array: ['first_delivery', ...]
  unlockedAchievements: [],

  // Settings
  language: 'en',
  soundMuted: false,
  sfxVolume: 0.8,
  engineVolume: 0.5,
  musicVolume: 0.4
};

class SaveManager {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_SAVE_DATA));

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return JSON.parse(JSON.stringify(DEFAULT_SAVE_DATA));
      }

      // Merge defaults for any missing keys from updates
      return {
        ...DEFAULT_SAVE_DATA,
        ...parsed,
        character: {
          ...DEFAULT_SAVE_DATA.character,
          ...(parsed.character || {})
        },
        vehicleUpgrades: {
          ...DEFAULT_SAVE_DATA.vehicleUpgrades,
          ...(parsed.vehicleUpgrades || {})
        },
        vehicleColors: {
          ...DEFAULT_SAVE_DATA.vehicleColors,
          ...(parsed.vehicleColors || {})
        }
      };
    } catch (e) {
      console.warn('Failed to load save data, resetting to defaults:', e);
      return JSON.parse(JSON.stringify(DEFAULT_SAVE_DATA));
    }
  }

  save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error('LocalStorage save failed:', e);
    }
  }

  get(key) {
    return this.data[key];
  }

  set(key, value) {
    this.data[key] = value;
    this.save();
  }

  addCoins(amount) {
    const val = Math.max(0, Math.floor(amount));
    this.data.coins += val;
    this.data.totalCoinsEarned += val;
    this.save();
    return this.data.coins;
  }

  spendCoins(amount) {
    if (this.data.coins >= amount) {
      this.data.coins -= amount;
      this.save();
      return true;
    }
    return false;
  }

  unlockVehicle(vehicleId) {
    if (!this.data.unlockedVehicles.includes(vehicleId)) {
      this.data.unlockedVehicles.push(vehicleId);
      this.save();
    }
  }

  isVehicleUnlocked(vehicleId) {
    return this.data.unlockedVehicles.includes(vehicleId);
  }

  upgradeVehicle(vehicleId, statKey) {
    if (!this.data.vehicleUpgrades[vehicleId]) {
      this.data.vehicleUpgrades[vehicleId] = { speed: 1, acceleration: 1, handling: 1, protection: 1, capacity: 1 };
    }
    const currentLvl = this.data.vehicleUpgrades[vehicleId][statKey] || 1;
    if (currentLvl < 5) {
      this.data.vehicleUpgrades[vehicleId][statKey] = currentLvl + 1;
      this.save();
      return currentLvl + 1;
    }
    return currentLvl;
  }

  getVehicleUpgrades(vehicleId) {
    return this.data.vehicleUpgrades[vehicleId] || { speed: 1, acceleration: 1, handling: 1, protection: 1, capacity: 1 };
  }

  unlockAchievement(achId) {
    if (!this.data.unlockedAchievements.includes(achId)) {
      this.data.unlockedAchievements.push(achId);
      this.save();
      return true;
    }
    return false;
  }

  hasAchievement(achId) {
    return this.data.unlockedAchievements.includes(achId);
  }

  resetProgress() {
    this.data = JSON.parse(JSON.stringify(DEFAULT_SAVE_DATA));
    this.save();
  }
}

export const saveManager = new SaveManager();
