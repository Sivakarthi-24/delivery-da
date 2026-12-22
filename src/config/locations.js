// DELIVERY DA! - Tamil Nadu Regions, Streets & Roadside Landmarks

export const REGIONS = {
  chennai: {
    id: 'chennai',
    name: 'Chennai',
    name_ta: 'சென்னை',
    theme: {
      roadColor: 0x363740,
      curbColor1: 0xE74C3C,
      curbColor2: 0xECF0F1,
      skyGradient: ['#1A365D', '#63B3ED'],
      skyGradientSunset: ['#4A154B', '#FF793F', '#FCE77D'],
      skyGradientNight: ['#0A1128', '#1C2541'],
      landmark: 'marina_lighthouse'
    },
    areas: [
      { id: 'tnagar', name: 'T. Nagar', name_ta: 'தி. நகர்', busy: true },
      { id: 'annanagar', name: 'Anna Nagar', name_ta: 'அண்ணா நகர்', busy: false },
      { id: 'mylapore', name: 'Mylapore', name_ta: 'மயிலாப்பூர்', busy: true },
      { id: 'adyar', name: 'Adyar', name_ta: 'அடையாறு', busy: false },
      { id: 'tambaram', name: 'Tambaram', name_ta: 'தாம்பரம்', busy: true },
      { id: 'velachery', name: 'Velachery', name_ta: 'வேளச்சேரி', busy: true },
      { id: 'guindy', name: 'Guindy', name_ta: 'கிண்டி', busy: true },
      { id: 'marina', name: 'Marina Beach', name_ta: 'மெரினா கடற்கரை', busy: false }
    ],
    streets: [
      { name: 'Usman Road Flyover', name_ta: 'உஸ்மான் சாலை மேம்பாலம்' },
      { name: 'Pondy Bazaar Stretch', name_ta: 'பாண்டி பஜார் சாலை' },
      { name: '2nd Avenue Roundabout', name_ta: '2வது அவென்யூ ரவுண்டானா' },
      { name: 'North Mada Street', name_ta: 'வடக்கு மாட வீதி' },
      { name: 'Kutchery Road', name_ta: 'கச்சேரி சாலை' },
      { name: 'LB Road Crossing', name_ta: 'எல்.பி. சாலை சந்திப்பு' },
      { name: 'GST Road Highway', name_ta: 'ஜி.எஸ்.டி. நெடுஞ்சாலை' },
      { name: '100 Feet Bypass Road', name_ta: '100 அடி பைபாஸ் சாலை' }
    ],
    shops: [
      { title: 'அண்ணாச்சி மளிகை', sub: 'Annachi Groceries', color: '#27AE60' },
      { title: 'மயிலாப்பூர் பில்டர் காபி', sub: 'Filter Coffee', color: '#8E44AD' },
      { title: 'சென்னை சில்க்ஸ்', sub: 'Chennai Silks', color: '#C0392B' },
      { title: 'சரவணா பவன்', sub: 'Saravana Bhavan', color: '#D35400' },
      { title: 'டீ டைம் & சமோசா', sub: 'Tea Time Stall', color: '#F39C12' }
    ]
  },

  madurai: {
    id: 'madurai',
    name: 'Madurai',
    name_ta: 'மதுரை',
    theme: {
      roadColor: 0x3D3530,
      curbColor1: 0xF39C12,
      curbColor2: 0x2C3E50,
      landmark: 'temple_gopuram'
    },
    areas: [
      { id: 'goripalayam', name: 'Goripalayam', name_ta: 'கோரிப்பாளையம்', busy: true },
      { id: 'mattuthavani', name: 'Mattuthavani', name_ta: 'மாட்டுத்தாவணி', busy: true },
      { id: 'teppakulam', name: 'Vandiyur Teppakulam', name_ta: 'தெப்பக்குளம்', busy: false },
      { id: 'simmakkal', name: 'Simmakkal', name_ta: 'சிம்மக்கல்', busy: true },
      { id: 'vilakkuthoon', name: 'Vilakkuthoon', name_ta: 'விளக்குத்தூண்', busy: true }
    ],
    streets: [
      { name: 'West Veli Street', name_ta: 'மேல வெளி வீதி' },
      { name: 'South Chitrai Street', name_ta: 'தெற்கு சித்திரை வீதி' },
      { name: 'Kamarajar Salai', name_ta: 'காமராஜர் சாலை' },
      { name: 'Vaigai Riverbank Road', name_ta: 'வைகை ஆற்றங்கரை சாலை' }
    ],
    shops: [
      { title: 'பேமஸ் ஜிகர்தண்டா', sub: 'Famous Jigarthanda', color: '#E91E63' },
      { title: 'அம்மா மெஸ்', sub: 'Amma Mess Madurai', color: '#8E44AD' },
      { title: 'முனியாண்டி விலாஸ்', sub: 'Muniandi Vilas', color: '#D35400' },
      { title: 'மதுரை மல்லி கடை', sub: 'Madurai Jasmine', color: '#16A085' }
    ]
  },

  coimbatore: {
    id: 'coimbatore',
    name: 'Coimbatore',
    name_ta: 'கோயம்புத்தூர்',
    theme: {
      roadColor: 0x353A40,
      curbColor1: 0x27AE60,
      curbColor2: 0xECF0F1,
      landmark: 'western_ghats'
    },
    areas: [
      { id: 'rspuram', name: 'R.S. Puram', name_ta: 'ஆர்.எஸ். புரம்', busy: false },
      { id: 'gandhipuram', name: 'Gandhipuram', name_ta: 'காந்திபுரம்', busy: true },
      { id: 'peelamedu', name: 'Peelamedu', name_ta: 'பீளமேடு', busy: true },
      { id: 'townhall', name: 'Town Hall', name_ta: 'டவுன் ஹால்', busy: true }
    ],
    streets: [
      { name: 'DB Road Cross', name_ta: 'டி.பி. சாலை' },
      { name: 'Cross Cut Road', name_ta: 'கிராஸ் கட் ரோடு' },
      { name: 'Avinashi Road Express', name_ta: 'அவிநாசி சாலை' }
    ],
    shops: [
      { title: 'ஸ்ரீ கிருஷ்ணா ஸ்வீட்ஸ்', sub: 'Krishna Sweets Mysorepa', color: '#F1C40F' },
      { title: 'கொங்கு பிரியாணி', sub: 'Kongu Biryani Spot', color: '#E67E22' },
      { title: 'கோவை பேக்கரி', sub: 'Coimbatore Bakery', color: '#2980B9' }
    ]
  },

  thanjavur: {
    id: 'thanjavur',
    name: 'Thanjavur',
    name_ta: 'தஞ்சாவூர்',
    theme: {
      roadColor: 0x42382E,
      curbColor1: 0xD35400,
      curbColor2: 0xF5B041,
      landmark: 'big_temple'
    },
    areas: [
      { id: 'oldbusstand', name: 'Old Bus Stand', name_ta: 'பழைய பேருந்து நிலையம்', busy: true },
      { id: 'palaceroad', name: 'Palace Road', name_ta: 'அரண்மனை சாலை', busy: false },
      { id: 'karanthattankudi', name: 'Karanthattankudi', name_ta: 'கரந்தட்டாங்குடி', busy: false }
    ],
    streets: [
      { name: 'South Rampart Road', name_ta: 'தெற்கு அலங்கம் சாலை' },
      { name: 'Brihadeeswarar Ring Road', name_ta: 'பெரிய கோவில் சுற்றுச்சாலை' },
      { name: 'Paddy Field Lane', name_ta: 'நெல் வயல் கிராமத்து ரோடு' }
    ],
    shops: [
      { title: 'தஞ்சாவூர் தட்டு கடை', sub: 'Thanjavur Art Plates', color: '#B7950B' },
      { title: 'பாரம்பரிய பில்டர் காபி', sub: 'Traditional Kaapi', color: '#795548' },
      { title: 'சுடச்சுட இட்லி கடை', sub: 'Hot Idli Kadai', color: '#27AE60' }
    ]
  },

  trichy: {
    id: 'trichy',
    name: 'Tiruchirappalli',
    name_ta: 'திருச்சிராப்பள்ளி',
    theme: {
      roadColor: 0x363842,
      curbColor1: 0x8E44AD,
      curbColor2: 0xF1C40F,
      landmark: 'rockfort'
    },
    areas: [
      { id: 'rockfort', name: 'Rockfort Gate', name_ta: 'மலைக்கோட்டை வாசல்', busy: true },
      { id: 'thillainagar', name: 'Thillai Nagar', name_ta: 'தில்லை நகர்', busy: false },
      { id: 'srirangam', name: 'Srirangam Rajagopuram', name_ta: 'ஸ்ரீரங்கம் ராஜகோபுரம்', busy: true }
    ],
    streets: [
      { name: 'NSB Road Bazaar', name_ta: 'என்.எஸ்.பி. சாலை பஜார்' },
      { name: 'Salai Road Cross', name_ta: 'சாலை ரோடு' },
      { name: 'Cauvery River Bridge', name_ta: 'காவிரி பாலம்' }
    ],
    shops: [
      { title: 'மலைக்கோட்டை பிரசாதம்', sub: 'Temple Prasadam', color: '#E74C3C' },
      { title: 'திருச்சி மணப்பாறை முறுக்கு', sub: 'Manapparai Murukku', color: '#F39C12' }
    ]
  },

  tirunelveli: {
    id: 'tirunelveli',
    name: 'Tirunelveli',
    name_ta: 'திருநெல்வேலி',
    theme: {
      roadColor: 0x3A3632,
      curbColor1: 0xC0392B,
      curbColor2: 0xF39C12,
      landmark: 'nellaiappar_temple'
    },
    areas: [
      { id: 'nellaitown', name: 'Nellai Town', name_ta: 'நெல்லை டவுன்', busy: true },
      { id: 'palayamkottai', name: 'Palayamkottai', name_ta: 'பாளையங்கோட்டை', busy: false },
      { id: 'junction', name: 'Tirunelveli Junction', name_ta: 'திருநெல்வேலி சந்திப்பு', busy: true }
    ],
    streets: [
      { name: 'Car Street Nellaiappar', name_ta: 'தேரடி ரத வீதி' },
      { name: 'Thamirabarani River Road', name_ta: 'தாமிரபரணி நதிக்கரை சாலை' }
    ],
    shops: [
      { title: 'இருட்டுக்கடை அல்வா', sub: 'Original Ghee Halwa', color: '#795548' },
      { title: 'நெல்லை சொதி & சாதம்', sub: 'Nellai Sodhi Meals', color: '#27AE60' }
    ]
  }
};
