// DELIVERY DA! - Game Constants & Definitions

export const GAME_CONFIG = {
  WIDTH: 480,
  HEIGHT: 850,
  HORIZON_Y: 250,
  PLAYER_Y: 710,
  ROAD_TOP_WIDTH: 170,
  ROAD_BOTTOM_WIDTH: 460,
  CENTER_X: 240,
  LANE_SPREAD_BOTTOM: 130, // Distance from center lane to outer lanes at player plane
  LANE_SPREAD_TOP: 45,     // Distance from center lane to outer lanes at horizon

  BASE_SPEED: 340,
  MIN_SPEED: 180,
  MAX_SPEED: 620,
  BOOST_SPEED: 780,
  ACCELERATION: 160,
  DECELERATION: 220,

  LANE_CHANGE_TIME: 180, // ms for smooth lane tween
  JUMP_DURATION: 600,    // ms for jumping over potholes/bumps
  JUMP_HEIGHT: 75,       // px upward lift during jump
  INVULNERABILITY_TIME: 1800, // ms after collision

  COIN_VALUE: 10,
  NEAR_MISS_BONUS: 25
};

export const LANES = {
  LEFT: -1,
  CENTER: 0,
  RIGHT: 1
};

export const DELIVERY_STATES = {
  ORDER_RECEIVED: 'ORDER_RECEIVED',
  TRAVELLING_TO_RESTAURANT: 'TRAVELLING_TO_RESTAURANT',
  ARRIVED_AT_RESTAURANT: 'ARRIVED_AT_RESTAURANT',
  PICKUP_AVAILABLE: 'PICKUP_AVAILABLE',
  FOOD_COLLECTED: 'FOOD_COLLECTED',
  TRAVELLING_TO_CUSTOMER: 'TRAVELLING_TO_CUSTOMER',
  ARRIVED_AT_CUSTOMER: 'ARRIVED_AT_CUSTOMER',
  DELIVERY_COMPLETED: 'DELIVERY_COMPLETED',
  ORDER_EXPIRED: 'ORDER_EXPIRED',
  ORDER_FAILED: 'ORDER_FAILED',
  PLAYER_PAUSED: 'PLAYER_PAUSED'
};

export const GAME_MODES = {
  QUICK_DELIVERY: 'QUICK_DELIVERY',
  ENDLESS_RIDE: 'ENDLESS_RIDE',
  TIME_CHALLENGE: 'TIME_CHALLENGE',
  FESTIVAL_RUSH: 'FESTIVAL_RUSH',
  DAILY_DELIVERY: 'DAILY_DELIVERY',
  MULTIPLE_DELIVERY: 'MULTIPLE_DELIVERY'
};

export const WEATHER_TYPES = {
  SUNNY: 'SUNNY',
  CLOUDY: 'CLOUDY',
  RAIN: 'RAIN',
  NIGHT: 'NIGHT'
};

export const FESTIVAL_TYPES = {
  NONE: 'NONE',
  PONGAL: 'PONGAL',
  DIWALI: 'DIWALI',
  TEMPLE: 'TEMPLE',
  NEW_YEAR: 'NEW_YEAR'
};

export const POWER_UP_TYPES = {
  SHIELD: {
    id: 'shield',
    name: 'Helmet Shield',
    name_ta: 'ஹெல்மெட் கவசம்',
    duration: 12000,
    color: '#3498DB',
    icon: '🛡️'
  },
  MAGNET: {
    id: 'magnet',
    name: 'Coin Magnet',
    name_ta: 'நாணய காந்தம்',
    duration: 10000,
    color: '#F39C12',
    icon: '🧲'
  },
  BOOST: {
    id: 'boost',
    name: 'Filter Coffee Turbo',
    name_ta: 'பில்டர் காபி டர்போ',
    duration: 6000,
    color: '#E67E22',
    icon: '☕'
  },
  TIME: {
    id: 'time',
    name: 'Extra Time (+15s)',
    name_ta: 'கூடுதல் நேரம் (+15வி)',
    bonusSeconds: 15,
    color: '#2ECC71',
    icon: '⏱️'
  },
  SCANNER: {
    id: 'scanner',
    name: 'Traffic Scanner',
    name_ta: 'போக்குவரத்து ஸ்கேனர்',
    duration: 9000,
    color: '#9B59B6',
    icon: '📡'
  },
  DOUBLE_COINS: {
    id: 'double_coins',
    name: '2x Double Coins',
    name_ta: '2x இரட்டை நாணயங்கள்',
    duration: 12000,
    color: '#F1C40F',
    icon: '💰'
  }
};

export const COLORS = {
  PURPLE: '#241642',
  ORANGE: '#FF793F',
  YELLOW: '#FFD45C',
  TEAL: '#20B8A5',
  CREAM: '#FFF3D8',
  GREEN: '#5B9E55',
  RED: '#E74C3C',
  DARK_GRAY: '#2C3E50',
  ROAD_GRAY: '#363740',
  ROAD_LINE: '#F5D76E',
  SKY_DAY: '#87CEEB',
  SKY_AFTERNOON: '#FCE77D',
  SKY_EVENING: '#F3722C',
  SKY_NIGHT: '#0D1B2A'
};
