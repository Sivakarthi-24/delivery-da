// DELIVERY DA! - Randomized Delivery Order Generator

import { RESTAURANTS, FOOD_ITEMS, CUSTOMER_NAMES } from '../config/restaurants.js';
import { REGIONS } from '../config/locations.js';

let orderCounter = 1000;

export function generateOrder(difficulty = 'easy', festival = 'NONE') {
  orderCounter++;
  const orderId = `NX-${Math.floor(1000 + Math.random() * 9000)}`;

  // Pick random restaurant
  const restaurant = RESTAURANTS[Math.floor(Math.random() * RESTAURANTS.length)];
  const regionData = REGIONS[restaurant.region] || REGIONS.chennai;

  // Pick random food item
  const foodItem = FOOD_ITEMS[Math.floor(Math.random() * FOOD_ITEMS.length)];
  const quantity = Math.floor(Math.random() * 2) + 1;

  // Pick customer
  const customer = CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)];

  // Pick customer destination area within the same region or nearby
  const availableAreas = regionData.areas.filter(a => a.name !== restaurant.area);
  const destAreaObj = availableAreas.length > 0 
    ? availableAreas[Math.floor(Math.random() * availableAreas.length)]
    : regionData.areas[0];

  // Route distance and timing based on difficulty
  let pickupDistance = 800;  // meters to restaurant
  let deliveryDistance = 1400; // meters from restaurant to customer
  let timeLimit = 200; // seconds
  let baseReward = 180;

  if (difficulty === 'easy') {
    pickupDistance = 600 + Math.floor(Math.random() * 300);
    deliveryDistance = 1000 + Math.floor(Math.random() * 400);
    timeLimit = 170 + Math.floor(Math.random() * 41);
    baseReward = 150 + Math.floor(Math.random() * 50);
  } else if (difficulty === 'medium') {
    pickupDistance = 900 + Math.floor(Math.random() * 400);
    deliveryDistance = 1600 + Math.floor(Math.random() * 600);
    timeLimit = 240 + Math.floor(Math.random() * 61);
    baseReward = 280 + Math.floor(Math.random() * 80);
  } else {
    // Hard
    pickupDistance = 1200 + Math.floor(Math.random() * 500);
    deliveryDistance = 2200 + Math.floor(Math.random() * 800);
    timeLimit = 330 + Math.floor(Math.random() * 91);
    baseReward = 450 + Math.floor(Math.random() * 120);
  }

  // Bonus for festivals
  if (festival && festival !== 'NONE') {
    baseReward += 100;
  }

  return {
    orderId,
    difficulty,
    festival,
    region: restaurant.region,
    regionName: regionData.name,
    regionNameTa: regionData.name_ta,

    // Pickup Details
    restaurantId: restaurant.id,
    restaurantName: restaurant.name,
    restaurantNameTa: restaurant.name_ta,
    pickupArea: restaurant.area,
    pickupAreaTa: restaurant.area_ta,
    pickupDistance,

    // Food Details
    foodItemId: foodItem.id,
    foodName: `${quantity > 1 ? quantity + 'x ' : ''}${foodItem.name}`,
    foodNameTa: `${quantity > 1 ? quantity + 'x ' : ''}${foodItem.name_ta}`,
    foodEmoji: foodItem.emoji,

    // Customer & Delivery Details
    customerName: customer.name,
    customerNameTa: customer.name_ta,
    customerArea: destAreaObj.name,
    customerAreaTa: destAreaObj.name_ta,
    deliveryDistance,

    // Total metrics
    totalDistance: pickupDistance + deliveryDistance,
    timeLimit, // in seconds
    reward: baseReward,

    // Bonus objectives
    bonusObjective: {
      type: 'speed',
      desc: 'Deliver with > 30s remaining',
      desc_ta: '30 வினாடிக்கு மேல் மீதமிருக்க டெலிவரி செய்க',
      extraCoins: 60
    }
  };
}
