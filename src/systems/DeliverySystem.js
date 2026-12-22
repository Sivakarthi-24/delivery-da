// DELIVERY DA! - Core Delivery State Machine & Rules Engine

import { DELIVERY_STATES } from '../config/constants.js';
import { saveManager } from '../data/saveManager.js';
import { soundManager } from '../audio/soundManager.js';

export class DeliverySystem {
  constructor(scene) {
    this.scene = scene;
    this.state = DELIVERY_STATES.ORDER_RECEIVED;
    this.activeOrder = null;
    this.timerSeconds = 0;
    this.initialTimeLimit = 0;
    this.hasClaimedReward = false;
    this.deliveredPackagesCount = 0;
    this.parcelCollected = false;

    // Callbacks for UI updates
    this.onStateChange = null;
    this.onTimerTick = null;
    this.onDeliverySuccess = null;
    this.onDeliveryFailed = null;
  }

  startOrder(order) {
    this.activeOrder = order;
    this.hasClaimedReward = false;
    this.parcelCollected = false;
    this.initialTimeLimit = order.timeLimit;
    this.timerSeconds = order.timeLimit;

    this.transitionTo(DELIVERY_STATES.ORDER_RECEIVED);
  }

  transitionTo(newState) {
    // Validate state transitions
    const valid = this.validateTransition(this.state, newState);
    if (!valid) {
      console.warn(`Invalid state transition attempt from ${this.state} to ${newState}`);
      return false;
    }

    const oldState = this.state;
    this.state = newState;

    if (this.onStateChange) {
      this.onStateChange(this.state, oldState, this.activeOrder);
    }
    return true;
  }

  validateTransition(from, to) {
    // Allow pause/resume, failure, expiry from any active riding state
    if (to === DELIVERY_STATES.PLAYER_PAUSED || to === DELIVERY_STATES.ORDER_FAILED || to === DELIVERY_STATES.ORDER_EXPIRED) {
      return true;
    }

    switch (from) {
      case DELIVERY_STATES.PLAYER_PAUSED:
        return true; // Resuming returns to previous state

      case DELIVERY_STATES.ORDER_RECEIVED:
        return to === DELIVERY_STATES.ORDER_RECEIVED || to === DELIVERY_STATES.TRAVELLING_TO_RESTAURANT;

      case DELIVERY_STATES.TRAVELLING_TO_RESTAURANT:
        return to === DELIVERY_STATES.ARRIVED_AT_RESTAURANT;

      case DELIVERY_STATES.ARRIVED_AT_RESTAURANT:
        return to === DELIVERY_STATES.PICKUP_AVAILABLE;

      case DELIVERY_STATES.PICKUP_AVAILABLE:
        return to === DELIVERY_STATES.FOOD_COLLECTED;

      case DELIVERY_STATES.FOOD_COLLECTED:
        return to === DELIVERY_STATES.TRAVELLING_TO_CUSTOMER;

      case DELIVERY_STATES.TRAVELLING_TO_CUSTOMER:
        // NEVER allow delivering before food is collected!
        if (!this.parcelCollected) return false;
        return to === DELIVERY_STATES.ARRIVED_AT_CUSTOMER;

      case DELIVERY_STATES.ARRIVED_AT_CUSTOMER:
        return to === DELIVERY_STATES.DELIVERY_COMPLETED;

      case DELIVERY_STATES.DELIVERY_COMPLETED:
      case DELIVERY_STATES.ORDER_FAILED:
      case DELIVERY_STATES.ORDER_EXPIRED:
        return to === DELIVERY_STATES.ORDER_RECEIVED;

      default:
        return false;
    }
  }

  collectFoodParcel() {
    if (
      this.state === DELIVERY_STATES.ARRIVED_AT_RESTAURANT &&
      !this.transitionTo(DELIVERY_STATES.PICKUP_AVAILABLE)
    ) {
      return false;
    }

    if (this.state !== DELIVERY_STATES.PICKUP_AVAILABLE) return false;

    this.parcelCollected = true;
    if (!this.transitionTo(DELIVERY_STATES.FOOD_COLLECTED)) {
      this.parcelCollected = false;
      return false;
    }

    soundManager.playParcelPickup();
    return true;
  }

  completeDelivery() {
    if (this.state !== DELIVERY_STATES.ARRIVED_AT_CUSTOMER) {
      return false;
    }

    if (!this.parcelCollected) {
      console.error('Cannot complete delivery: parcel was never collected!');
      return false;
    }

    if (this.hasClaimedReward) {
      console.warn('Prevented duplicate delivery reward claim!');
      return false;
    }

    this.hasClaimedReward = true;
    this.deliveredPackagesCount++;
    this.transitionTo(DELIVERY_STATES.DELIVERY_COMPLETED);

    // Calculate rewards
    const timeRemaining = Math.max(0, this.timerSeconds);
    const speedRatio = timeRemaining / this.initialTimeLimit;
    const speedBonus = Math.floor(this.activeOrder.reward * speedRatio * 0.4);
    const customerTip = Math.floor(Math.random() * 35) + 15;
    const totalCoins = this.activeOrder.reward + speedBonus + customerTip;

    // Persist stats in saveManager
    saveManager.addCoins(totalCoins);
    const stats = saveManager.data;
    stats.deliveriesCompleted = (stats.deliveriesCompleted || 0) + 1;
    if (speedRatio >= 0.5) {
      stats.fastDeliveries = (stats.fastDeliveries || 0) + 1;
    }
    if (this.activeOrder.festival && this.activeOrder.festival !== 'NONE') {
      stats.festivalDeliveries = (stats.festivalDeliveries || 0) + 1;
    }
    saveManager.save();

    soundManager.playDeliverySuccess();

    // Star rating tiers based on remaining time ratio:
    // 5★ Pro (>= 62% time left), 4★ Above Medium (>= 38%), 3★ Medium (>= 15%), 2★ Easy (< 15%)
    const ratingStars =
      speedRatio >= 0.62 ? 5 :
      speedRatio >= 0.38 ? 4 :
      speedRatio >= 0.15 ? 3 : 2;

    if (this.onDeliverySuccess) {
      this.onDeliverySuccess({
        order: this.activeOrder,
        basePay: this.activeOrder.reward,
        speedBonus,
        customerTip,
        totalEarned: totalCoins,
        timeRemaining,
        ratingStars
      });
    }

    return true;
  }

  failDelivery(reason = 'COLLISION') {
    if (this.state === DELIVERY_STATES.DELIVERY_COMPLETED) return;
    this.transitionTo(DELIVERY_STATES.ORDER_FAILED);
    if (this.onDeliveryFailed) {
      this.onDeliveryFailed({ reason, order: this.activeOrder });
    }
  }

  expireOrder() {
    if (this.state === DELIVERY_STATES.DELIVERY_COMPLETED) return;
    this.transitionTo(DELIVERY_STATES.ORDER_EXPIRED);
    if (this.onDeliveryFailed) {
      this.onDeliveryFailed({ reason: 'TIME_EXPIRED', order: this.activeOrder });
    }
  }

  update(deltaSeconds) {
    if (
      this.state === DELIVERY_STATES.TRAVELLING_TO_RESTAURANT ||
      this.state === DELIVERY_STATES.TRAVELLING_TO_CUSTOMER
    ) {
      this.timerSeconds -= deltaSeconds;
      if (this.onTimerTick) {
        this.onTimerTick(Math.max(0, Math.ceil(this.timerSeconds)));
      }

      if (this.timerSeconds <= 0) {
        this.expireOrder();
      }
    }
  }

  addExtraTime(seconds) {
    this.timerSeconds += seconds;
    soundManager.playPowerUp();
  }
}
