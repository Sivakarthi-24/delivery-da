// DELIVERY DA! - Vehicle Garage Specifications & Upgrades

export const VEHICLES = {
  scooter_basic: {
    id: 'scooter_basic',
    name: 'Namma Scooter 110',
    name_ta: 'நம்ம ஸ்கூட்டர் 110',
    desc: 'Classic Tamil Nadu commuter scooter. Highly reliable and easy to balance in narrow market streets.',
    desc_ta: 'எளிய தினசரி பயன்பாட்டு ஸ்கூட்டர். சந்து பொந்துகளில் எளிதாக புகுந்து செல்லும்.',
    type: 'scooter',
    unlockedByDefault: true,
    price: 0,
    baseColor: '#FF793F', // Namma Orange
    availableColors: ['#FF793F', '#F1C40F', '#E74C3C', '#2ECC71', '#34495E', '#ECF0F1'],
    stats: {
      speed: 3,         // Base top speed (out of 10)
      acceleration: 4,  // Pickup rate
      handling: 4,      // Lane switch speed
      protection: 2,    // Bump resilience
      capacity: 1       // Order parcel slots
    },
    enginePitch: 1.0
  },

  scooter_sporty: {
    id: 'scooter_sporty',
    name: 'Super Dio Turbo 125',
    name_ta: 'சூப்பர் டியோ டர்போ 125',
    desc: 'Aerodynamic sharp body with punchy acceleration. Perfect for weaving through city signals.',
    desc_ta: 'மின்னல் போன்ற பிக்-அப் கொண்ட ஸ்போர்ட்டி ஸ்கூட்டர். டிராபிக் நெரிசலில் விரைவாக நகர உதவும்.',
    type: 'scooter',
    unlockedByDefault: false,
    price: 350,
    baseColor: '#E74C3C', // Sport Red
    availableColors: ['#E74C3C', '#9B59B6', '#1ABC9C', '#2C3E50', '#F39C12'],
    stats: {
      speed: 6,
      acceleration: 7,
      handling: 6,
      protection: 2,
      capacity: 1
    },
    enginePitch: 1.25
  },

  scooter_retro: {
    id: 'scooter_retro',
    name: 'Priya Chetak Vintage 150',
    name_ta: 'பிரியா சேத்தக் விண்டேஜ் 150',
    desc: 'Heavy cast-iron legendary scooter with spare tyre on side. Takes bumps and potholes like a tank.',
    desc_ta: 'பாரம்பரிய இரும்பு பாடி வண்டி. ரோட்டு குழிகளையும் மேடுகளையும் கம்பீரமாக கடக்கும்.',
    type: 'scooter',
    unlockedByDefault: false,
    price: 600,
    baseColor: '#3498DB', // Sky Blue Retro
    availableColors: ['#3498DB', '#16A085', '#D35400', '#7F8C8D', '#BDC3C7'],
    stats: {
      speed: 4,
      acceleration: 3,
      handling: 4,
      protection: 8,
      capacity: 2
    },
    enginePitch: 0.85
  },

  scooter_electric: {
    id: 'scooter_electric',
    name: 'Namma EV Volt 450',
    name_ta: 'நம்ம ஈவி வோல்ட் 450',
    desc: 'Ultra-modern silent electric smart scooter. Instant high torque and responsive digital handling.',
    desc_ta: 'நவீன அமைதியான எலக்ட்ரிக் ஸ்கூட்டர். அதிவேக முடுக்கம் மற்றும் டிஜிட்டல் கட்டுப்பாடு.',
    type: 'scooter_ev',
    unlockedByDefault: false,
    price: 900,
    baseColor: '#20B8A5', // Madras Teal
    availableColors: ['#20B8A5', '#2ECC71', '#E67E22', '#F1C40F', '#34495E'],
    stats: {
      speed: 7,
      acceleration: 8,
      handling: 8,
      protection: 3,
      capacity: 2
    },
    enginePitch: 1.5 // High-frequency EV whine
  },

  bike_commuter: {
    id: 'bike_commuter',
    name: 'Namma Splendor 100',
    name_ta: 'நம்ம ஸ்ப்ளெண்டர் 100',
    desc: 'The undisputed king of delivery riders. Huge luggage rack for multiple food parcel boxes.',
    desc_ta: 'டெலிவரி ரைடர்களின் செல்லப்பிள்ளை. அதிக பார்சல்களை சுமந்து செல்லும் வலுவான மோட்டார் பைக்.',
    type: 'motorcycle',
    unlockedByDefault: false,
    price: 1300,
    baseColor: '#2C3E50', // Midnight Black with Purple stripes
    availableColors: ['#2C3E50', '#8E44AD', '#C0392B', '#2980B9'],
    stats: {
      speed: 6,
      acceleration: 5,
      handling: 5,
      protection: 5,
      capacity: 3
    },
    enginePitch: 0.95
  },

  bike_premium: {
    id: 'bike_premium',
    name: 'Royal Bullet 350 Thumper',
    name_ta: 'ராயல் புல்லட் 350',
    desc: 'Heavyweight cruising motorcycle with famous thumping exhaust sound. Maximum road presence and top speed.',
    desc_ta: 'துடிப்பான டும்-டும் ஒலி எழுப்பும் ராஜ மோட்டார் சைக்கிள். ரோட்டில் கம்பீரமும் அதிவேகமும் தரும்.',
    type: 'motorcycle',
    unlockedByDefault: false,
    price: 2000,
    baseColor: '#1A1A1A', // Matte Black with Chrome
    availableColors: ['#1A1A1A', '#5D4037', '#1B4D3E', '#8E1616', '#BDC3C7'],
    stats: {
      speed: 9,
      acceleration: 7,
      handling: 6,
      protection: 7,
      capacity: 2
    },
    enginePitch: 0.65 // Deep bass thump
  }
};

export const UPGRADE_CONFIG = {
  maxLevel: 5,
  costs: [80, 160, 300, 500, 800],
  multipliers: {
    speed: 0.08,        // +8% max speed per level
    acceleration: 0.12, // +12% pickup per level
    handling: 0.10,     // +10% agility per level
    protection: 0.20,   // extra shield hit absorption
    capacity: 1         // extra delivery slot
  }
};
