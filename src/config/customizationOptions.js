// DELIVERY DA! - Modular Character Customization Configuration

export const CUSTOMIZATION_OPTIONS = {
  genders: [
    { id: 'male', label: 'Male (தம்பி)', bodyShape: 'standard' },
    { id: 'female', label: 'Female (தங்கை)', bodyShape: 'slim' }
  ],

  skinTones: [
    { id: 'fair', label: 'Fair Gold', color: '#F5CBA7' },
    { id: 'wheatish', label: 'Warm Wheat', color: '#D4A373' },
    { id: 'bronze', label: 'Bronze Tan', color: '#A06D44' },
    { id: 'deep', label: 'Deep Cocoa', color: '#68402A' }
  ],

  hairstyles: [
    { id: 'short', label: 'Short Crop', color: '#1A1A1A' },
    { id: 'curly', label: 'Curly Afro', color: '#2C1D11' },
    { id: 'wavy', label: 'Wavy Side-Part', color: '#1F1A17' },
    { id: 'long', label: 'Long Braid / Ponytail', color: '#111111' },
    { id: 'fade', label: 'Modern Fade', color: '#222222' }
  ],

  outfits: [
    {
      id: 'namma_uniform',
      label: 'Namma Express Polo',
      primaryColor: '#FF793F', // Brand Orange
      accentColor: '#241642',
      style: 'polo'
    },
    {
      id: 'casual_shirt',
      label: 'Madras Checks Shirt',
      primaryColor: '#2980B9',
      accentColor: '#F1C40F',
      style: 'check'
    },
    {
      id: 'graphic_tee',
      label: 'Tamil Typography Tee',
      primaryColor: '#27AE60',
      accentColor: '#ECF0F1',
      style: 'tshirt'
    },
    {
      id: 'biker_jacket',
      label: 'Leather Biker Jacket',
      primaryColor: '#2C3E50',
      accentColor: '#E74C3C',
      style: 'jacket'
    },
    {
      id: 'traditional',
      label: 'Traditional Veshti & Shirt / Saree',
      primaryColor: '#FFF8E7', // Cream with Gold Zari border
      accentColor: '#D4AC0D',
      style: 'traditional'
    },
    {
      id: 'festival_kurta',
      label: 'Pongal Festival Kurta',
      primaryColor: '#F39C12',
      accentColor: '#8E44AD',
      style: 'kurta'
    }
  ],

  bottoms: [
    { id: 'jeans_blue', label: 'Classic Blue Jeans', color: '#2C3E50' },
    { id: 'cargo_khaki', label: 'Khaki Cargo Pants', color: '#7D6608' },
    { id: 'dhoti_white', label: 'Traditional White Dhoti', color: '#FDFEFE' },
    { id: 'trousers_black', label: 'Formal Black Trousers', color: '#1B2631' }
  ],

  helmets: [
    { id: 'helmet_orange', label: 'Namma Express Orange', color: '#FF793F', visor: '#34495E' },
    { id: 'helmet_red', label: 'Sport Fire Red', color: '#E74C3C', visor: '#2C3E50' },
    { id: 'helmet_matte_black', label: 'Stealth Matte Black', color: '#17202A', visor: '#566573' },
    { id: 'helmet_neon', label: 'High-Vis Neon Yellow', color: '#F4D03F', visor: '#1B2631' },
    { id: 'none', label: 'No Helmet (Wind in hair)', color: null, visor: null }
  ],

  accessories: [
    { id: 'sunglasses', label: 'Cool Aviator Shades', icon: '🕶️' },
    { id: 'smartwatch', label: 'Delivery Smartwatch', icon: '⌚' },
    { id: 'namma_backpack', label: 'Insulated Hot Food Bag', icon: '🎒' }
  ],

  footwear: [
    { id: 'sneakers', label: 'Sports Running Shoes', color: '#E74C3C' },
    { id: 'boots', label: 'Heavy Leather Boots', color: '#4A235A' },
    { id: 'sandals', label: 'Casual Kolhapuri Sandals', color: '#784212' }
  ]
};

export const DEFAULT_CHARACTER = {
  name: 'Muthu',
  gender: 'male',
  skinTone: 'wheatish',
  hairStyle: 'short',
  outfit: 'namma_uniform',
  bottom: 'jeans_blue',
  helmet: 'helmet_orange',
  accessories: ['namma_backpack', 'smartwatch'],
  footwear: 'sneakers'
};
