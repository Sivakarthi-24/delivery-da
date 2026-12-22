// DELIVERY DA! - HTML/CSS UI Overlay & Game Event Controller

import { t, getLanguage, setLanguage } from '../config/translations.js';
import { saveManager } from '../data/saveManager.js';
import { VEHICLES, UPGRADE_CONFIG } from '../config/vehicles.js';
import { CUSTOMIZATION_OPTIONS } from '../config/customizationOptions.js';
import { ACHIEVEMENTS } from '../config/achievements.js';
import { soundManager } from '../audio/soundManager.js';
import { AssetGenerator } from '../graphics/AssetGenerator.js';
import { FESTIVAL_TYPES } from '../config/constants.js';

export class UIManager {
  constructor(game) {
    this.game = game;
    this.gameScene = null;
    this.selectedGarageVehId = saveManager.get('selectedVehicleId') || 'scooter_basic';
    this.tempCharacter = JSON.parse(JSON.stringify(saveManager.get('character') || {}));

    this.initEventListeners();
    this.updateLanguageUI();
    this.updateCoinDisplay();
  }

  setGameScene(scene) {
    this.gameScene = scene;
  }

  initEventListeners() {
    // 1. Language Toggle
    const langBtn = document.getElementById('btn-lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        soundManager.playClick();
        const nextLang = getLanguage() === 'en' ? 'ta' : 'en';
        setLanguage(nextLang);
        saveManager.set('language', nextLang);
        this.updateLanguageUI();
      });
    }

    // 2. Main Menu Actions
    document.getElementById('btn-play-quick')?.addEventListener('click', () => {
      soundManager.playClick();
      this.hideMainMenu();
      if (this.gameScene) {
        this.gameScene.startNewGame('QUICK_DELIVERY', FESTIVAL_TYPES.NONE);
        this.showGameplayHUD();
      }
    });

    document.getElementById('btn-mode-endless')?.addEventListener('click', () => {
      soundManager.playClick();
      this.hideMainMenu();
      if (this.gameScene) {
        this.gameScene.startNewGame('ENDLESS_RIDE', FESTIVAL_TYPES.NONE);
        this.showGameplayHUD();
      }
    });

    document.getElementById('btn-mode-festival')?.addEventListener('click', () => {
      soundManager.playClick();
      this.hideMainMenu();
      if (this.gameScene) {
        this.gameScene.startNewGame('FESTIVAL_RUSH', FESTIVAL_TYPES.PONGAL);
        this.showGameplayHUD();
      }
    });

    // 3. Navigation Tabs
    document.getElementById('nav-btn-garage')?.addEventListener('click', () => {
      soundManager.playClick();
      this.openGarageModal();
    });

    document.getElementById('nav-btn-customize')?.addEventListener('click', () => {
      soundManager.playClick();
      this.openCustomizeModal();
    });

    document.getElementById('nav-btn-achievements')?.addEventListener('click', () => {
      soundManager.playClick();
      this.openAchievementsModal();
    });

    document.getElementById('nav-btn-settings')?.addEventListener('click', () => {
      soundManager.playClick();
      this.openSettingsModal();
    });

    // 4. Modal Close Buttons
    document.querySelectorAll('.modal-close-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        soundManager.playClick();
        this.closeAllModals();
      });
    });

    // 5. Pickup & Delivery Interactions
    document.getElementById('btn-collect-parcel')?.addEventListener('click', () => {
      this.closeModal('modal-pickup');
      if (this.gameScene) {
        this.gameScene.collectFoodAndContinue();
      }
    });

    document.getElementById('btn-handover-parcel')?.addEventListener('click', () => {
      this.closeModal('modal-delivery');
      if (this.gameScene) {
        this.gameScene.handoverFoodAndFinish();
      }
    });

    // 6. Results Buttons
    document.getElementById('btn-results-next')?.addEventListener('click', () => {
      soundManager.playClick();
      this.closeModal('modal-results');
      if (this.gameScene) {
        this.gameScene.startNewGame('QUICK_DELIVERY', FESTIVAL_TYPES.NONE);
      }
    });

    document.getElementById('btn-results-menu')?.addEventListener('click', () => {
      soundManager.playClick();
      this.closeModal('modal-results');
      this.showMainMenu();
    });

    // 7. Pause Controls
    document.getElementById('btn-pause-game')?.addEventListener('click', () => {
      soundManager.playClick();
      if (this.gameScene) {
        this.gameScene.pauseGame();
        this.openModal('modal-pause');
      }
    });

    document.getElementById('btn-pause-resume')?.addEventListener('click', () => {
      soundManager.playClick();
      this.closeModal('modal-pause');
      if (this.gameScene) this.gameScene.resumeGame();
    });

    document.getElementById('btn-pause-restart')?.addEventListener('click', () => {
      soundManager.playClick();
      this.closeModal('modal-pause');
      if (this.gameScene) this.gameScene.startNewGame('QUICK_DELIVERY', FESTIVAL_TYPES.NONE);
    });

    document.getElementById('btn-pause-menu')?.addEventListener('click', () => {
      soundManager.playClick();
      this.closeModal('modal-pause');
      this.showMainMenu();
    });

    // 8. Mobile On-Screen Controls
    document.getElementById('touch-left')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.gameScene?.player) this.gameScene.player.switchLane(-1);
    });
    document.getElementById('touch-right')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.gameScene?.player) this.gameScene.player.switchLane(1);
    });
    document.getElementById('touch-jump')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.gameScene?.player) this.gameScene.player.jump();
    });
    document.getElementById('touch-horn')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.gameScene?.player) this.gameScene.player.honk();
    });

    // Also support mouse clicks for testing on desktop
    document.getElementById('touch-left')?.addEventListener('click', () => {
      if (this.gameScene?.player) this.gameScene.player.switchLane(-1);
    });
    document.getElementById('touch-right')?.addEventListener('click', () => {
      if (this.gameScene?.player) this.gameScene.player.switchLane(1);
    });
    document.getElementById('touch-jump')?.addEventListener('click', () => {
      if (this.gameScene?.player) this.gameScene.player.jump();
    });
    document.getElementById('touch-horn')?.addEventListener('click', () => {
      if (this.gameScene?.player) this.gameScene.player.honk();
    });

    // 9. Settings Audio checkboxes
    document.getElementById('check-sound-sfx')?.addEventListener('change', (e) => {
      soundManager.setSfxVolume(e.target.checked ? 0.8 : 0);
    });
    document.getElementById('check-sound-engine')?.addEventListener('change', (e) => {
      soundManager.setEngineVolume(e.target.checked ? 0.5 : 0);
    });
    document.getElementById('btn-reset-save')?.addEventListener('click', () => {
      if (confirm(t('clear_data_confirm'))) {
        saveManager.resetProgress();
        location.reload();
      }
    });

    // 10. Subscribe to GameScene Events
    this.game.events.on('HUD_UPDATE', (data) => this.updateHUD(data));
    this.game.events.on('TIMER_TICK', (seconds) => this.updateTimer(seconds));
    this.game.events.on('ORDER_STATE_CHANGED', (data) => this.handleOrderStateChanged(data));
    this.game.events.on('SHOW_PICKUP_MODAL', (order) => this.showPickupModal(order));
    this.game.events.on('SHOW_DELIVERY_MODAL', (order) => this.showDeliveryModal(order));
    this.game.events.on('SHOW_RESULTS_MODAL', (data) => this.showResultsModal(data));
  }

  updateLanguageUI() {
    const isTa = getLanguage() === 'ta';
    const langBtn = document.getElementById('btn-lang-toggle');
    if (langBtn) langBtn.textContent = isTa ? '🌐 EN' : '🌐 TA';

    // Translate all elements with [data-i18n]
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
  }

  updateCoinDisplay() {
    const coinEl = document.getElementById('ui-coin-count');
    if (coinEl) {
      coinEl.textContent = saveManager.get('coins') || 0;
    }
  }

  showCoinPopup(x, y, text) {
    this.updateCoinDisplay();
  }

  updateHUD(data) {
    const speedEl = document.getElementById('hud-speed-val');
    if (speedEl) speedEl.textContent = data.speedKmh;

    const metersEl = document.getElementById('nav-meters');
    if (metersEl) metersEl.textContent = `${data.remainingMeters} m`;

    const progressFill = document.getElementById('route-progress-fill');
    if (progressFill) {
      progressFill.style.width = `${Math.round(data.routeProgress * 100)}%`;
    }

    if (data.nextTurn) {
      const arrowEl = document.getElementById('nav-arrow');
      if (arrowEl) {
        if (data.nextTurn.direction === 'LEFT') arrowEl.textContent = '⬅️';
        else if (data.nextTurn.direction === 'RIGHT') arrowEl.textContent = '➡️';
        else arrowEl.textContent = '⬆️';
      }

      const streetEl = document.getElementById('nav-street');
      if (streetEl) {
        streetEl.textContent = getLanguage() === 'ta' ? data.nextTurn.streetNameTa : data.nextTurn.streetName;
      }
    }
  }

  updateTimer(seconds) {
    const timerEl = document.getElementById('hud-timer');
    if (!timerEl) return;

    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    timerEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

    if (seconds <= 20) {
      timerEl.classList.add('urgent');
    } else {
      timerEl.classList.remove('urgent');
    }
  }

  handleOrderStateChanged({ state, order }) {
    const tagEl = document.getElementById('hud-objective-tag');
    const titleEl = document.getElementById('hud-objective-title');

    if (!tagEl || !titleEl || !order) return;

    const isTa = getLanguage() === 'ta';

    if (state === 'TRAVELLING_TO_RESTAURANT') {
      tagEl.textContent = t('pickup');
      titleEl.textContent = isTa ? order.restaurantNameTa : order.restaurantName;
    } else if (state === 'TRAVELLING_TO_CUSTOMER') {
      tagEl.textContent = t('delivery');
      titleEl.textContent = `${isTa ? order.customerNameTa : order.customerName} (${isTa ? order.customerAreaTa : order.customerArea})`;
    }
  }

  showPickupModal(order) {
    const isTa = getLanguage() === 'ta';
    const nameEl = document.getElementById('pickup-modal-restaurant-name');
    const foodEl = document.getElementById('pickup-modal-food-item');

    if (nameEl) nameEl.textContent = isTa ? order.restaurantNameTa : order.restaurantName;
    if (foodEl) foodEl.textContent = `${order.foodEmoji} ${isTa ? order.foodNameTa : order.foodName}`;

    this.openModal('modal-pickup');
  }

  showDeliveryModal(order) {
    const isTa = getLanguage() === 'ta';
    const custEl = document.getElementById('delivery-modal-customer-name');
    const diagEl = document.getElementById('delivery-customer-dialogue');

    if (custEl) custEl.textContent = isTa ? order.customerNameTa : order.customerName;
    if (diagEl) diagEl.textContent = isTa 
      ? `"ரொம்ப நன்றி பா! ${order.foodNameTa} நல்லா சூடா இருக்கு!"` 
      : `"Nandri pa! Food is piping hot and fresh!"`;

    this.openModal('modal-delivery');
  }

  showResultsModal(data) {
    this.updateCoinDisplay();

    const titleEl = document.getElementById('results-title');
    const baseEl = document.getElementById('results-base-pay');
    const speedEl = document.getElementById('results-speed-bonus');
    const tipEl = document.getElementById('results-tip-bonus');
    const totalEl = document.getElementById('results-total-coins');
    const starsEl = document.getElementById('results-stars');

    if (data.success) {
      if (titleEl) titleEl.textContent = t('delivery_success_title');
      if (baseEl) baseEl.textContent = `+${data.basePay} 💰`;
      if (speedEl) speedEl.textContent = `+${data.speedBonus} 💰`;
      if (tipEl) tipEl.textContent = `+${data.customerTip} 💰`;
      if (totalEl) totalEl.textContent = `+${data.totalEarned} 💰`;
      if (starsEl) starsEl.textContent = '⭐'.repeat(data.ratingStars || 5);
    } else {
      if (titleEl) titleEl.textContent = t('delivery_failed_title');
      if (baseEl) baseEl.textContent = '0';
      if (speedEl) speedEl.textContent = '0';
      if (tipEl) tipEl.textContent = '0';
      if (totalEl) totalEl.textContent = '0 💰';
      if (starsEl) starsEl.textContent = '💥';
    }

    this.openModal('modal-results');
  }

  updatePowerUpHUD(activeMap) {
    // Optional indicator badges
  }

  // ==========================================
  // GARAGE SYSTEM
  // ==========================================
  openGarageModal() {
    this.selectedGarageVehId = saveManager.get('selectedVehicleId') || 'scooter_basic';
    this.renderGarageVehicleList();
    this.renderGarageSelectedDetails();
    this.openModal('modal-garage');
  }

  renderGarageVehicleList() {
    const listEl = document.getElementById('garage-vehicle-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    const isTa = getLanguage() === 'ta';

    for (const [id, veh] of Object.entries(VEHICLES)) {
      const card = document.createElement('div');
      const isUnlocked = saveManager.isVehicleUnlocked(id);
      const isSelected = id === this.selectedGarageVehId;

      card.className = `veh-card ${isSelected ? 'selected' : ''} ${!isUnlocked ? 'locked' : ''}`;
      card.innerHTML = `
        <div style="font-size: 2rem;">🛵</div>
        <div style="font-size: 0.85rem; font-weight: 700;">${isTa ? veh.name_ta : veh.name}</div>
        <div style="font-size: 0.75rem; color: var(--color-yellow);">
          ${isUnlocked ? (isSelected ? '★ SELECTED' : 'UNLOCKED') : `🔒 ${veh.price} 💰`}
        </div>
      `;

      card.addEventListener('click', () => {
        soundManager.playClick();
        this.selectedGarageVehId = id;
        this.renderGarageVehicleList();
        this.renderGarageSelectedDetails();
      });

      listEl.appendChild(card);
    }
  }

  renderGarageSelectedDetails() {
    const veh = VEHICLES[this.selectedGarageVehId];
    if (!veh) return;

    const isTa = getLanguage() === 'ta';
    const isUnlocked = saveManager.isVehicleUnlocked(this.selectedGarageVehId);
    const isSelected = this.selectedGarageVehId === saveManager.get('selectedVehicleId');

    const nameEl = document.getElementById('garage-veh-name');
    const descEl = document.getElementById('garage-veh-desc');
    const badgeEl = document.getElementById('garage-veh-badge');

    if (nameEl) nameEl.textContent = isTa ? veh.name_ta : veh.name;
    if (descEl) descEl.textContent = isTa ? veh.desc_ta : veh.desc;
    if (badgeEl) {
      badgeEl.textContent = isSelected ? t('selected_badge') : (isUnlocked ? 'OWNED' : t('locked_badge'));
      badgeEl.style.color = isSelected ? 'var(--color-yellow)' : '#FFF';
    }

    // Stats
    const upgrades = saveManager.getVehicleUpgrades(this.selectedGarageVehId);
    const speedPercent = Math.min(100, (veh.stats.speed + (upgrades.speed - 1) * 1.5) * 10);
    const accelPercent = Math.min(100, (veh.stats.acceleration + (upgrades.acceleration - 1) * 1.5) * 10);
    const handlingPercent = Math.min(100, (veh.stats.handling + (upgrades.handling - 1) * 1.5) * 10);

    const barSpeed = document.getElementById('stat-bar-speed');
    const barAccel = document.getElementById('stat-bar-accel');
    const barHandling = document.getElementById('stat-bar-handling');

    if (barSpeed) barSpeed.style.width = `${speedPercent}%`;
    if (barAccel) barAccel.style.width = `${accelPercent}%`;
    if (barHandling) barHandling.style.width = `${handlingPercent}%`;

    // Upgrade cost & button listeners
    const speedCost = UPGRADE_CONFIG.costs[upgrades.speed - 1] || 'MAX';
    const accelCost = UPGRADE_CONFIG.costs[upgrades.acceleration - 1] || 'MAX';

    const costSpeedEl = document.getElementById('cost-upgrade-speed');
    const costAccelEl = document.getElementById('cost-upgrade-accel');
    if (costSpeedEl) costSpeedEl.textContent = typeof speedCost === 'number' ? `${speedCost} 💰` : 'MAX';
    if (costAccelEl) costAccelEl.textContent = typeof accelCost === 'number' ? `${accelCost} 💰` : 'MAX';

    const btnSpeed = document.getElementById('btn-upgrade-speed');
    const btnAccel = document.getElementById('btn-upgrade-accel');

    if (btnSpeed) {
      btnSpeed.onclick = () => {
        if (typeof speedCost === 'number' && saveManager.spendCoins(speedCost)) {
          saveManager.upgradeVehicle(this.selectedGarageVehId, 'speed');
          soundManager.playPowerUp();
          this.updateCoinDisplay();
          this.renderGarageSelectedDetails();
        } else {
          alert('Not enough coins!');
        }
      };
    }

    if (btnAccel) {
      btnAccel.onclick = () => {
        if (typeof accelCost === 'number' && saveManager.spendCoins(accelCost)) {
          saveManager.upgradeVehicle(this.selectedGarageVehId, 'acceleration');
          soundManager.playPowerUp();
          this.updateCoinDisplay();
          this.renderGarageSelectedDetails();
        } else {
          alert('Not enough coins!');
        }
      };
    }

    // Color Palette
    const paletteEl = document.getElementById('garage-color-palette');
    if (paletteEl) {
      paletteEl.innerHTML = '';
      const colors = veh.availableColors || ['#FF793F', '#E74C3C', '#2ECC71'];
      const savedColors = saveManager.get('vehicleColors') || {};
      const activeColor = savedColors[this.selectedGarageVehId] || veh.baseColor;

      colors.forEach(col => {
        const circle = document.createElement('div');
        circle.style.width = '28px';
        circle.style.height = '28px';
        circle.style.borderRadius = '50%';
        circle.style.background = col;
        circle.style.cursor = 'pointer';
        circle.style.border = col === activeColor ? '3px solid #FFF' : '2px solid rgba(0,0,0,0.5)';

        circle.addEventListener('click', () => {
          soundManager.playClick();
          savedColors[this.selectedGarageVehId] = col;
          saveManager.set('vehicleColors', savedColors);
          this.rebuildPlayerSprite();
          this.renderGarageSelectedDetails();
        });

        paletteEl.appendChild(circle);
      });
    }

    // Main Action Button (Unlock or Select)
    const actionBtn = document.getElementById('btn-garage-action');
    if (actionBtn) {
      if (!isUnlocked) {
        actionBtn.innerHTML = `<span>🔓</span> <span>${t('unlock_for')} ${veh.price} 💰</span>`;
        actionBtn.onclick = () => {
          if (saveManager.spendCoins(veh.price)) {
            saveManager.unlockVehicle(this.selectedGarageVehId);
            soundManager.playPowerUp();
            this.updateCoinDisplay();
            this.renderGarageVehicleList();
            this.renderGarageSelectedDetails();
          } else {
            alert('Not enough coins to unlock this vehicle!');
          }
        };
      } else if (isSelected) {
        actionBtn.innerHTML = `<span>✓</span> <span>${t('selected_badge')}</span>`;
        actionBtn.onclick = null;
      } else {
        actionBtn.innerHTML = `<span>🛵</span> <span>${t('select_vehicle')}</span>`;
        actionBtn.onclick = () => {
          soundManager.playClick();
          saveManager.set('selectedVehicleId', this.selectedGarageVehId);
          this.rebuildPlayerSprite();
          this.renderGarageVehicleList();
          this.renderGarageSelectedDetails();
        };
      }
    }
  }

  // ==========================================
  // CHARACTER CUSTOMIZATION SYSTEM
  // ==========================================
  openCustomizeModal() {
    this.tempCharacter = JSON.parse(JSON.stringify(saveManager.get('character') || {}));
    this.renderCustomizationOptions();
    this.openModal('modal-customize');
  }

  renderCustomizationOptions() {
    // Rider Name Input
    const nameInput = document.getElementById('input-rider-name');
    if (nameInput) nameInput.value = this.tempCharacter.name || 'Muthu';

    // Gender
    const genderGrid = document.getElementById('custom-gender-grid');
    if (genderGrid) {
      genderGrid.innerHTML = '';
      CUSTOMIZATION_OPTIONS.genders.forEach(g => {
        const chip = document.createElement('div');
        chip.className = `custom-chip ${this.tempCharacter.gender === g.id ? 'active' : ''}`;
        chip.textContent = g.label;
        chip.onclick = () => {
          soundManager.playClick();
          this.tempCharacter.gender = g.id;
          this.renderCustomizationOptions();
        };
        genderGrid.appendChild(chip);
      });
    }

    // Skin Tone
    const skinGrid = document.getElementById('custom-skin-grid');
    if (skinGrid) {
      skinGrid.innerHTML = '';
      CUSTOMIZATION_OPTIONS.skinTones.forEach(s => {
        const chip = document.createElement('div');
        chip.className = `custom-chip ${this.tempCharacter.skinTone === s.id ? 'active' : ''}`;
        chip.innerHTML = `<div style="width: 14px; height: 14px; border-radius: 50%; background: ${s.color}; display: inline-block; margin-right: 4px;"></div>${s.label}`;
        chip.onclick = () => {
          soundManager.playClick();
          this.tempCharacter.skinTone = s.id;
          this.renderCustomizationOptions();
        };
        skinGrid.appendChild(chip);
      });
    }

    // Outfits
    const outfitGrid = document.getElementById('custom-outfit-grid');
    if (outfitGrid) {
      outfitGrid.innerHTML = '';
      CUSTOMIZATION_OPTIONS.outfits.forEach(o => {
        const chip = document.createElement('div');
        chip.className = `custom-chip ${this.tempCharacter.outfit === o.id ? 'active' : ''}`;
        chip.textContent = o.label;
        chip.onclick = () => {
          soundManager.playClick();
          this.tempCharacter.outfit = o.id;
          this.renderCustomizationOptions();
        };
        outfitGrid.appendChild(chip);
      });
    }

    // Helmets
    const helmetGrid = document.getElementById('custom-helmet-grid');
    if (helmetGrid) {
      helmetGrid.innerHTML = '';
      CUSTOMIZATION_OPTIONS.helmets.forEach(h => {
        const chip = document.createElement('div');
        chip.className = `custom-chip ${this.tempCharacter.helmet === h.id ? 'active' : ''}`;
        chip.textContent = h.label;
        chip.onclick = () => {
          soundManager.playClick();
          this.tempCharacter.helmet = h.id;
          this.renderCustomizationOptions();
        };
        helmetGrid.appendChild(chip);
      });
    }

    // Save button
    const saveBtn = document.getElementById('btn-save-customization');
    if (saveBtn) {
      saveBtn.onclick = () => {
        soundManager.playPowerUp();
        if (nameInput) this.tempCharacter.name = nameInput.value;
        saveManager.set('character', this.tempCharacter);
        this.rebuildPlayerSprite();
        this.closeModal('modal-customize');
      };
    }
  }

  rebuildPlayerSprite() {
    if (!this.gameScene) return;

    const charConfig = saveManager.get('character') || {};
    const vehId = saveManager.get('selectedVehicleId') || 'scooter_basic';
    const vehConfig = VEHICLES[vehId] || VEHICLES.scooter_basic;
    const vehColors = saveManager.get('vehicleColors') || {};
    const vehColor = vehColors[vehId] || vehConfig.baseColor;

    const assetGen = new AssetGenerator(this.gameScene);
    assetGen.generatePlayerSprite('player_rider', charConfig, vehConfig, vehColor);

    if (this.gameScene.player) {
      this.gameScene.player.refreshTexture();
    }
  }

  // ==========================================
  // ACHIEVEMENTS MODAL
  // ==========================================
  openAchievementsModal() {
    const listEl = document.getElementById('achievements-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    const isTa = getLanguage() === 'ta';
    const stats = saveManager.data;

    ACHIEVEMENTS.forEach(ach => {
      const isUnlocked = saveManager.hasAchievement(ach.id) || ach.condition(stats);
      if (isUnlocked && !saveManager.hasAchievement(ach.id)) {
        saveManager.unlockAchievement(ach.id);
        saveManager.addCoins(ach.reward);
      }

      const item = document.createElement('div');
      item.className = 'order-detail-card';
      item.style.borderLeft = isUnlocked ? '4px solid var(--color-yellow)' : '4px solid #555';
      item.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 1.5rem;">${ach.icon}</span>
            <div>
              <div style="font-weight: 700; color: ${isUnlocked ? 'var(--color-yellow)' : '#FFF'};">
                ${isTa ? ach.title_ta : ach.title}
              </div>
              <div style="font-size: 0.75rem; color: #BBB;">${isTa ? ach.desc_ta : ach.desc}</div>
            </div>
          </div>
          <div style="font-family: var(--font-num); font-weight: 700; color: ${isUnlocked ? 'var(--color-yellow)' : '#888'};">
            ${isUnlocked ? '✓ CLAIMED' : `+${ach.reward} 💰`}
          </div>
        </div>
      `;
      listEl.appendChild(item);
    });

    this.openModal('modal-achievements');
  }

  // ==========================================
  // SETTINGS MODAL
  // ==========================================
  openSettingsModal() {
    const isTa = getLanguage() === 'ta';
    document.getElementById('btn-set-en').onclick = () => {
      setLanguage('en');
      saveManager.set('language', 'en');
      this.updateLanguageUI();
    };
    document.getElementById('btn-set-ta').onclick = () => {
      setLanguage('ta');
      saveManager.set('language', 'ta');
      this.updateLanguageUI();
    };
    this.openModal('modal-settings');
  }

  // ==========================================
  // MODAL CONTROLLERS
  // ==========================================
  openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
  }

  closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  }

  closeAllModals() {
    document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
  }

  hideMainMenu() {
    const menu = document.getElementById('screen-main-menu');
    if (menu) menu.style.display = 'none';
    const pauseBtn = document.getElementById('btn-pause-game');
    if (pauseBtn) pauseBtn.style.display = 'block';
  }

  showMainMenu() {
    this.closeAllModals();
    const menu = document.getElementById('screen-main-menu');
    if (menu) menu.style.display = 'flex';
    const hud = document.getElementById('screen-gameplay-hud');
    if (hud) hud.style.display = 'none';
    const pauseBtn = document.getElementById('btn-pause-game');
    if (pauseBtn) pauseBtn.style.display = 'none';
    soundManager.stopEngine();
    soundManager.stopFestivalMusic();
  }

  showGameplayHUD() {
    const hud = document.getElementById('screen-gameplay-hud');
    if (hud) hud.style.display = 'flex';
  }
}
