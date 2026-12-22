// DELIVERY DA! - Fictional In-Game Route Graph & Navigation System

import { REGIONS } from '../config/locations.js';

export class RouteManager {
  constructor() {
    this.currentOrder = null;
    this.stage = 'PICKUP'; // 'PICKUP' or 'DELIVERY'
    this.totalStageDistance = 1000;
    this.distanceTraveledInStage = 0;

    // Route segments & turns
    this.waypoints = [];
    this.currentWaypointIndex = 0;
    this.nextTurn = null; // { direction: 'LEFT'|'RIGHT'|'STRAIGHT', distanceLeft: 150, streetName: '...' }

    // Reroute state
    this.isRerouting = false;
    this.rerouteTimer = 0;
  }

  setupRoute(order) {
    this.currentOrder = order;
    this.stage = 'PICKUP';
    this.distanceTraveledInStage = 0;
    this.totalStageDistance = order.pickupDistance;
    this.generateWaypoints(order.region, 'PICKUP');
  }

  startDeliveryStage() {
    this.stage = 'DELIVERY';
    this.distanceTraveledInStage = 0;
    this.totalStageDistance = this.currentOrder.deliveryDistance;
    this.generateWaypoints(this.currentOrder.region, 'DELIVERY');
  }

  generateWaypoints(regionKey, stageName) {
    const region = REGIONS[regionKey] || REGIONS.chennai;
    const streets = region.streets;
    const count = Math.max(3, Math.floor(this.totalStageDistance / 350));
    
    this.waypoints = [];
    let accumulatedDist = 0;
    const directions = ['LEFT', 'STRAIGHT', 'RIGHT', 'STRAIGHT'];

    for (let i = 0; i < count; i++) {
      const dist = Math.floor(this.totalStageDistance * ((i + 1) / (count + 1)));
      const street = streets[i % streets.length];
      const dir = directions[Math.floor(Math.random() * directions.length)];

      this.waypoints.push({
        distanceMark: dist,
        direction: dir,
        streetName: street.name,
        streetNameTa: street.name_ta,
        passed: false
      });
    }

    this.currentWaypointIndex = 0;
    this.updateNextTurn();
  }

  updateProgress(deltaMeters) {
    if (this.isRerouting) {
      this.rerouteTimer -= deltaMeters;
      if (this.rerouteTimer <= 0) {
        this.isRerouting = false;
      }
    }

    this.distanceTraveledInStage += deltaMeters;
    this.updateNextTurn();

    const remaining = Math.max(0, this.totalStageDistance - this.distanceTraveledInStage);
    const progress = Math.min(1.0, this.distanceTraveledInStage / this.totalStageDistance);

    return {
      remainingMeters: Math.round(remaining),
      progressRatio: progress,
      isDestinationReached: remaining <= 0,
      nextTurn: this.nextTurn,
      isRerouting: this.isRerouting
    };
  }

  updateNextTurn() {
    const nextWp = this.waypoints.find(wp => wp.distanceMark > this.distanceTraveledInStage);
    if (nextWp) {
      const distToTurn = Math.round(nextWp.distanceMark - this.distanceTraveledInStage);
      this.nextTurn = {
        direction: nextWp.direction,
        distanceLeft: distToTurn,
        streetName: nextWp.streetName,
        streetNameTa: nextWp.streetNameTa,
        isImminent: distToTurn <= 80
      };
    } else {
      this.nextTurn = {
        direction: 'STRAIGHT',
        distanceLeft: Math.round(Math.max(0, this.totalStageDistance - this.distanceTraveledInStage)),
        streetName: this.stage === 'PICKUP' ? this.currentOrder.restaurantName : this.currentOrder.customerArea,
        streetNameTa: this.stage === 'PICKUP' ? this.currentOrder.restaurantNameTa : this.currentOrder.customerAreaTa,
        isImminent: true
      };
    }
  }

  // Graceful recovery if player misses turn
  triggerReroute() {
    this.isRerouting = true;
    this.rerouteTimer = 60; // 60 meters to recalculate
  }
}
