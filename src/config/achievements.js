// DELIVERY DA! - Achievements System

export const ACHIEVEMENTS = [
  {
    id: 'first_delivery',
    title: 'First Delivery Da!',
    title_ta: 'முதல் டெலிவரி டா!',
    desc: 'Successfully complete your very first customer food delivery.',
    desc_ta: 'உங்கள் முதல் உணவு டெலிவரியை வெற்றிகரமாக முடிக்கவும்.',
    reward: 50,
    icon: '🛵',
    condition: (stats) => stats.deliveriesCompleted >= 1
  },
  {
    id: 'ten_deliveries',
    title: 'Delivery Pro',
    title_ta: 'டெலிவரி மாஸ்டர்',
    desc: 'Complete 10 successful food orders across Tamil Nadu.',
    desc_ta: '10 உணவு ஆர்டர்களை வெற்றிகரமாக முடிக்கவும்.',
    reward: 200,
    icon: '📦',
    condition: (stats) => stats.deliveriesCompleted >= 10
  },
  {
    id: 'hundred_coins',
    title: 'Pocket Full of Cash',
    title_ta: 'முதல் 100 காசுகள்',
    desc: 'Collect a total of 100 gold coins from deliveries and road runs.',
    desc_ta: 'மொத்தம் 100 தங்க நாணயங்களை சேகரிக்கவும்.',
    reward: 75,
    icon: '💰',
    condition: (stats) => stats.totalCoinsEarned >= 100
  },
  {
    id: 'traffic_master',
    title: 'Traffic King',
    title_ta: 'போக்குவரத்து மன்னன்',
    desc: 'Dodge 25 buses, autos and barricades without crashing.',
    desc_ta: 'விபத்து இல்லாமல் 25 வாகனங்கள் மற்றும் தடைகளை கடக்கவும்.',
    reward: 150,
    icon: '🚦',
    condition: (stats) => stats.nearMisses >= 25
  },
  {
    id: 'festival_champion',
    title: 'Festival Champion',
    title_ta: 'திருவிழா நாயகன்',
    desc: 'Complete a special festival order during Pongal or Diwali Rush.',
    desc_ta: 'பொங்கல் அல்லது தீபாவளி சிறப்பு ஆர்டரை முடிக்கவும்.',
    reward: 250,
    icon: '🪔',
    condition: (stats) => stats.festivalDeliveries >= 1
  },
  {
    id: 'perfect_delivery',
    title: 'Piping Hot & On Time',
    title_ta: 'சுடச்சுட சரியான நேரம்',
    desc: 'Deliver an order with more than 50% remaining on the timer.',
    desc_ta: 'பாதிக்கும் அதிகமான நேரம் மீதம் இருக்கும்போதே டெலிவரி செய்யவும்.',
    reward: 100,
    icon: '⚡',
    condition: (stats) => stats.fastDeliveries >= 1
  },
  {
    id: 'long_distance_rider',
    title: 'Long Distance Hero',
    title_ta: 'நெடுந்தூர வீரன்',
    desc: 'Ride a total combined distance of 10,000 meters.',
    desc_ta: 'மொத்தமாக 10,000 மீட்டர் தூரம் பயணம் செய்யவும்.',
    reward: 300,
    icon: '🛣️',
    condition: (stats) => stats.totalMetersRidden >= 10000
  },
  {
    id: 'filter_coffee_turbo',
    title: 'Filter Coffee Energy',
    title_ta: 'பில்டர் காபி எனர்ஜி',
    desc: 'Collect and trigger 5 Filter Coffee Turbo Boosts.',
    desc_ta: '5 முறை பில்டர் காபி டர்போ பூஸ்ட் பெறவும்.',
    reward: 100,
    icon: '☕',
    condition: (stats) => stats.coffeeBoosts >= 5
  }
];
