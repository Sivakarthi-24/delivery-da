// DELIVERY DA! - Boot Scene: Generates Procedural Textures & Initializes Engine

import { AssetGenerator } from '../graphics/AssetGenerator.js';
import { saveManager } from '../data/saveManager.js';
import { VEHICLES } from '../config/vehicles.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    const assetGen = new AssetGenerator(this);

    const charConfig = saveManager.get('character') || {};
    const vehId = saveManager.get('selectedVehicleId') || 'scooter_basic';
    const vehConfig = VEHICLES[vehId] || VEHICLES.scooter_basic;
    const vehColors = saveManager.get('vehicleColors') || {};
    const vehColor = vehColors[vehId] || vehConfig.baseColor;

    assetGen.generateAll(charConfig, vehConfig, vehColor);

    // Transition smoothly to GameScene
    this.scene.start('GameScene');
  }
}
