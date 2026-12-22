// DELIVERY DA! - Procedural 2D Vector & Canvas Texture Generator

export class AssetGenerator {
  constructor(scene) {
    this.scene = scene;
  }

  generateAll(characterConfig = {}, vehicleConfig = {}, vehicleColor = '#FF793F') {
    this.generatePlayerSprite('player_rider', characterConfig, vehicleConfig, vehicleColor);
    this.generateGovernmentBus('bus_tnstc');
    this.generateAutoRickshaw('auto_rickshaw');
    this.generateCommuterBike('traffic_bike');
    this.generateBicycle('traffic_bicycle');
    this.generateObstacles();
    this.generateScenery();
    this.generateCollectibles();
    this.generateFestivals();
  }

  // ==========================================
  // 1. DYNAMIC MODULAR PLAYER & SCOOTER
  // ==========================================
  generatePlayerSprite(key, charConfig, vehConfig, vehColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 190;
    const ctx = canvas.getContext('2d');

    const centerX = 80;
    const isSlim = charConfig.gender === 'female';

    // ---- A. SCOOTER CHASSIS & REAR (Behind view) ----
    const bodyColor = vehColor || '#FF793F';

    // Rear Tyre & Mudguard
    ctx.fillStyle = '#1A1A1A';
    ctx.beginPath();
    ctx.roundRect(centerX - 18, 135, 36, 45, 8);
    ctx.fill();

    // Tyre tread pattern
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centerX - 12, 145); ctx.lineTo(centerX + 12, 145);
    ctx.moveTo(centerX - 12, 160); ctx.lineTo(centerX + 12, 160);
    ctx.stroke();

    // Chrome Exhaust Pipe on Right side
    ctx.fillStyle = '#95A5A6';
    ctx.beginPath();
    ctx.roundRect(centerX + 22, 142, 16, 28, 4);
    ctx.fill();
    ctx.fillStyle = '#2C3E50';
    ctx.beginPath();
    ctx.arc(centerX + 30, 166, 5, 0, Math.PI * 2);
    ctx.fill();

    // Main Scooter Rear Body Panel
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(centerX - 42, 110);
    ctx.quadraticCurveTo(centerX - 50, 140, centerX - 25, 150);
    ctx.lineTo(centerX + 25, 150);
    ctx.quadraticCurveTo(centerX + 50, 140, centerX + 42, 110);
    ctx.closePath();
    ctx.fill();

    // Body Highlight / Shadow
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.ellipse(centerX, 120, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rear Tail Light
    ctx.fillStyle = '#E74C3C';
    ctx.beginPath();
    ctx.roundRect(centerX - 24, 115, 48, 14, 6);
    ctx.fill();
    ctx.fillStyle = '#FF7675';
    ctx.fillRect(centerX - 16, 118, 32, 6);

    // Turn Indicators
    ctx.fillStyle = '#F39C12';
    ctx.fillRect(centerX - 38, 118, 10, 8);
    ctx.fillRect(centerX + 28, 118, 10, 8);

    // Number Plate: TN 07 NX 2026
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(centerX - 28, 133, 56, 12);
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TN 07 NX 26', centerX, 142);

    // Scooter Mirrors & Handlebars
    ctx.strokeStyle = '#2C3E50';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(centerX - 55, 60); ctx.lineTo(centerX - 30, 80);
    ctx.moveTo(centerX + 55, 60); ctx.lineTo(centerX + 30, 80);
    ctx.stroke();

    // Mirror heads
    ctx.fillStyle = '#34495E';
    ctx.beginPath();
    ctx.ellipse(centerX - 55, 58, 8, 5, -0.2, 0, Math.PI * 2);
    ctx.ellipse(centerX + 55, 58, 8, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#74B9FF';
    ctx.beginPath();
    ctx.ellipse(centerX - 55, 58, 5, 3, -0.2, 0, Math.PI * 2);
    ctx.ellipse(centerX + 55, 58, 5, 3, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // ---- B. RIDER BODY & LEGS ----
    const skinColor = this.getSkinToneHex(charConfig.skinTone);
    const outfitColor = this.getOutfitColor(charConfig.outfit);
    const bottomColor = this.getBottomColor(charConfig.bottom);

    // Pants / Dhoti (Lower Torso)
    ctx.fillStyle = bottomColor;
    ctx.beginPath();
    ctx.roundRect(centerX - (isSlim ? 24 : 28), 92, (isSlim ? 48 : 56), 28, 8);
    ctx.fill();

    // Torso / Shirt
    ctx.fillStyle = outfitColor.primary;
    ctx.beginPath();
    ctx.roundRect(centerX - (isSlim ? 22 : 26), 55, (isSlim ? 44 : 52), 42, 10);
    ctx.fill();

    // Shirt Collar / Detail
    ctx.fillStyle = outfitColor.accent;
    ctx.beginPath();
    ctx.moveTo(centerX - 10, 55);
    ctx.lineTo(centerX, 68);
    ctx.lineTo(centerX + 10, 55);
    ctx.closePath();
    ctx.fill();

    // Insulated Delivery Bag on Back (NAMMA EXPRESS)
    ctx.fillStyle = '#241642'; // Dark purple bag
    ctx.beginPath();
    ctx.roundRect(centerX - 24, 62, 48, 38, 6);
    ctx.fill();
    ctx.fillStyle = '#FF793F'; // Orange trim
    ctx.fillRect(centerX - 24, 76, 48, 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 7px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NAMMA', centerX, 82);

    // Arms holding handlebars
    ctx.fillStyle = outfitColor.primary;
    ctx.beginPath();
    // Left arm
    ctx.moveTo(centerX - 22, 62); ctx.lineTo(centerX - 42, 78); ctx.lineTo(centerX - 32, 85); ctx.lineTo(centerX - 18, 70);
    // Right arm
    ctx.moveTo(centerX + 22, 62); ctx.lineTo(centerX + 42, 78); ctx.lineTo(centerX + 32, 85); ctx.lineTo(centerX + 18, 70);
    ctx.fill();

    // Hands on Grips
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(centerX - 35, 82, 6, 0, Math.PI * 2);
    ctx.arc(centerX + 35, 82, 6, 0, Math.PI * 2);
    ctx.fill();

    // ---- C. HEAD, HAIR & HELMET ----
    // Neck
    ctx.fillStyle = skinColor;
    ctx.fillRect(centerX - 7, 44, 14, 14);

    // Head / Face (Back View)
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(centerX, 36, 17, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    const hairColor = '#1A1A1A';
    ctx.fillStyle = hairColor;
    if (charConfig.hairStyle === 'long') {
      ctx.beginPath();
      ctx.arc(centerX, 32, 19, Math.PI, 0, false);
      ctx.roundRect(centerX - 8, 42, 16, 26, 6); // Braid down back
      ctx.fill();
    } else if (charConfig.hairStyle === 'curly') {
      ctx.beginPath();
      for (let angle = 0; angle < Math.PI * 2; angle += 0.5) {
        const x = centerX + Math.cos(angle) * 16;
        const y = 34 + Math.sin(angle) * 16;
        ctx.arc(x, y, 6, 0, Math.PI * 2);
      }
      ctx.fill();
    } else {
      // Short / Fade
      ctx.beginPath();
      ctx.arc(centerX, 32, 18, Math.PI * 0.9, Math.PI * 2.1, false);
      ctx.fill();
    }

    // Safety Helmet
    if (charConfig.helmet && charConfig.helmet !== 'none') {
      const helmetColor = this.getHelmetColor(charConfig.helmet);
      ctx.fillStyle = helmetColor.color;
      ctx.beginPath();
      ctx.arc(centerX, 33, 21, Math.PI, 0, false);
      ctx.lineTo(centerX + 20, 42);
      ctx.lineTo(centerX - 20, 42);
      ctx.closePath();
      ctx.fill();

      // Helmet visor band & reflective stripe
      ctx.fillStyle = helmetColor.visor || '#2C3E50';
      ctx.fillRect(centerX - 18, 30, 36, 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fillRect(centerX - 14, 20, 28, 4);
    }

    if (this.scene.textures.exists(key)) {
      this.scene.textures.remove(key);
    }
    this.scene.textures.addCanvas(key, canvas);
  }

  // ==========================================
  // 2. TAMIL NADU GOVERNMENT BUS (TNSTC)
  // ==========================================
  generateGovernmentBus(key) {
    const canvas = document.createElement('canvas');
    canvas.width = 170;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');
    const cx = 85;

    // Bus Tyres
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(cx - 68, 145, 26, 45);
    ctx.fillRect(cx + 42, 145, 26, 45);

    // Bus Body (Green & White Iconic TNSTC colors)
    ctx.fillStyle = '#27AE60'; // Vibrant State Transport Green
    ctx.beginPath();
    ctx.roundRect(cx - 75, 20, 150, 145, [14, 14, 6, 6]);
    ctx.fill();

    // White Center Panel Stripe
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - 75, 75, 150, 45);

    // Rear Windshield Glass
    ctx.fillStyle = '#2C3E50';
    ctx.beginPath();
    ctx.roundRect(cx - 62, 32, 124, 38, 6);
    ctx.fill();
    // Glass reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(cx - 50, 34); ctx.lineTo(cx - 30, 34); ctx.lineTo(cx - 45, 68); ctx.lineTo(cx - 65, 68);
    ctx.fill();

    // Passenger Silhouettes in window
    ctx.fillStyle = '#1A252F';
    for (let x = cx - 45; x <= cx + 45; x += 22) {
      ctx.beginPath();
      ctx.arc(x, 50, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tamil Board Sign: 18A சென்னை - தாம்பரம்
    ctx.fillStyle = '#F1C40F';
    ctx.fillRect(cx - 54, 78, 108, 18);
    ctx.fillStyle = '#C0392B';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('18A CHENNAI - TAMBARAM', cx, 90);

    // Tamil State Emblem / Text
    ctx.fillStyle = '#27AE60';
    ctx.font = 'bold 8px sans-serif';
    ctx.fillText('அரசுப் போக்குவரத்து', cx, 108);

    // Number plate
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - 30, 128, 60, 13);
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('TN 01 N 9842', cx, 138);

    // Dual Taillights
    ctx.fillStyle = '#E74C3C';
    ctx.fillRect(cx - 68, 124, 14, 18);
    ctx.fillRect(cx + 54, 124, 14, 18);
    // Amber indicators
    ctx.fillStyle = '#F39C12';
    ctx.fillRect(cx - 68, 115, 14, 8);
    ctx.fillRect(cx + 54, 115, 14, 8);

    // Mudflaps with Tamil Slogan
    ctx.fillStyle = '#111111';
    ctx.fillRect(cx - 68, 172, 28, 14);
    ctx.fillRect(cx + 40, 172, 28, 14);

    this.scene.textures.addCanvas(key, canvas);
  }

  // ==========================================
  // 3. NAMMA AUTO RICKSHAW
  // ==========================================
  generateAutoRickshaw(key) {
    const canvas = document.createElement('canvas');
    canvas.width = 140;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    const cx = 70;

    // Tyres
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(cx - 48, 105, 18, 38);
    ctx.fillRect(cx + 30, 105, 18, 38);

    // Black Canvas Top Canopy
    ctx.fillStyle = '#1E1E1E';
    ctx.beginPath();
    ctx.roundRect(cx - 46, 15, 92, 48, [18, 18, 4, 4]);
    ctx.fill();

    // Yellow Lower Body
    ctx.fillStyle = '#F1C40F';
    ctx.beginPath();
    ctx.roundRect(cx - 48, 60, 96, 55, [6, 6, 8, 8]);
    ctx.fill();

    // Rear Window Cutout in Canopy
    ctx.fillStyle = '#2C3E50';
    ctx.beginPath();
    ctx.roundRect(cx - 32, 26, 64, 26, 6);
    ctx.fill();

    // Driver Silhouette with Khaki Shirt
    ctx.fillStyle = '#9A7D0A';
    ctx.beginPath();
    ctx.roundRect(cx - 16, 34, 32, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#784212';
    ctx.beginPath();
    ctx.arc(cx, 28, 8, 0, Math.PI * 2);
    ctx.fill();

    // Spare Wheel on Back
    ctx.fillStyle = '#2C3E50';
    ctx.beginPath();
    ctx.arc(cx, 82, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#BDC3C7';
    ctx.beginPath();
    ctx.arc(cx, 82, 8, 0, Math.PI * 2);
    ctx.fill();

    // Humorous Tamil Auto Quote on bumper
    ctx.fillStyle = '#C0392B';
    ctx.fillRect(cx - 40, 102, 80, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 7px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('தாய்ப்பால் / NAMMA AUTO', cx, 111);

    // Taillights
    ctx.fillStyle = '#E74C3C';
    ctx.fillRect(cx - 44, 82, 8, 12);
    ctx.fillRect(cx + 36, 82, 8, 12);

    this.scene.textures.addCanvas(key, canvas);
  }

  // ==========================================
  // 4. COMMUTER MOTORCYCLE & BICYCLE
  // ==========================================
  generateCommuterBike(key) {
    const canvas = document.createElement('canvas');
    canvas.width = 110;
    canvas.height = 150;
    const ctx = canvas.getContext('2d');
    const cx = 55;

    // Tyre
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(cx - 10, 100, 20, 42);

    // Mudguard & License Plate
    ctx.fillStyle = '#2C3E50';
    ctx.fillRect(cx - 16, 85, 32, 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - 14, 95, 28, 8);

    // Taillight
    ctx.fillStyle = '#E74C3C';
    ctx.beginPath();
    ctx.roundRect(cx - 14, 75, 28, 10, 3);
    ctx.fill();

    // Rider
    ctx.fillStyle = '#2980B9'; // Blue shirt
    ctx.beginPath();
    ctx.roundRect(cx - 20, 30, 40, 42, 6);
    ctx.fill();

    // Helmet
    ctx.fillStyle = '#E67E22';
    ctx.beginPath();
    ctx.arc(cx, 18, 14, 0, Math.PI * 2);
    ctx.fill();

    this.scene.textures.addCanvas(key, canvas);
  }

  generateBicycle(key) {
    const canvas = document.createElement('canvas');
    canvas.width = 90;
    canvas.height = 140;
    const ctx = canvas.getContext('2d');
    const cx = 45;

    // Thin Tyre
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(cx - 4, 85, 8, 48);

    // Silver Milk Cans hanging on both sides
    ctx.fillStyle = '#BDC3C7';
    ctx.beginPath();
    ctx.roundRect(cx - 28, 65, 18, 30, 4);
    ctx.roundRect(cx + 10, 65, 18, 30, 4);
    ctx.fill();

    // Milk Can lids
    ctx.fillStyle = '#7F8C8D';
    ctx.fillRect(cx - 26, 61, 14, 4);
    ctx.fillRect(cx + 12, 61, 14, 4);

    // Cyclist
    ctx.fillStyle = '#27AE60'; // Green shirt
    ctx.fillRect(cx - 14, 25, 28, 35);
    // Head with Traditional Thalaipagai / Towel
    ctx.fillStyle = '#E74C3C';
    ctx.beginPath();
    ctx.arc(cx, 16, 12, 0, Math.PI * 2);
    ctx.fill();

    this.scene.textures.addCanvas(key, canvas);
  }

  // ==========================================
  // 5. OBSTACLES: POTHOLE, BARRICADE, COW, ETC.
  // ==========================================
  generateObstacles() {
    // A. Pothole ("ரோட்டு குழி")
    const potholeCanvas = document.createElement('canvas');
    potholeCanvas.width = 110;
    potholeCanvas.height = 65;
    const pCtx = potholeCanvas.getContext('2d');
    pCtx.fillStyle = '#1E1E24';
    pCtx.beginPath();
    pCtx.ellipse(55, 32, 48, 22, 0, 0, Math.PI * 2);
    pCtx.fill();
    // Cracks & water inside
    pCtx.fillStyle = '#111116';
    pCtx.beginPath();
    pCtx.ellipse(55, 33, 36, 14, 0, 0, Math.PI * 2);
    pCtx.fill();
    pCtx.fillStyle = 'rgba(52, 152, 219, 0.4)';
    pCtx.beginPath();
    pCtx.ellipse(53, 34, 24, 8, 0, 0, Math.PI * 2);
    pCtx.fill();
    this.scene.textures.addCanvas('obstacle_pothole', potholeCanvas);

    // B. Speed Breaker ("வேகத்தடை")
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 130;
    bumpCanvas.height = 35;
    const bCtx = bumpCanvas.getContext('2d');
    bCtx.fillStyle = '#2C3E50';
    bCtx.beginPath();
    bCtx.roundRect(5, 5, 120, 25, 10);
    bCtx.fill();
    // Yellow hazard diagonal stripes
    bCtx.fillStyle = '#F1C40F';
    for (let x = 12; x < 115; x += 20) {
      bCtx.beginPath();
      bCtx.moveTo(x, 5); bCtx.lineTo(x + 10, 5); bCtx.lineTo(x, 30); bCtx.lineTo(x - 10, 30);
      bCtx.fill();
    }
    this.scene.textures.addCanvas('obstacle_speed_breaker', bumpCanvas);

    // C. Police Barricade
    const barCanvas = document.createElement('canvas');
    barCanvas.width = 130;
    barCanvas.height = 80;
    const barCtx = barCanvas.getContext('2d');
    // Legs
    barCtx.fillStyle = '#7F8C8D';
    barCtx.fillRect(15, 30, 8, 48);
    barCtx.fillRect(107, 30, 8, 48);
    barCtx.fillRect(5, 74, 28, 6);
    barCtx.fillRect(97, 74, 28, 6);
    // Main Panel (Yellow & Red)
    barCtx.fillStyle = '#C0392B';
    barCtx.fillRect(10, 10, 110, 36);
    barCtx.fillStyle = '#F1C40F';
    for (let x = 15; x < 115; x += 22) {
      barCtx.beginPath();
      barCtx.moveTo(x, 10); barCtx.lineTo(x + 10, 10); barCtx.lineTo(x - 2, 46); barCtx.lineTo(x - 12, 46);
      barCtx.fill();
    }
    // "TN POLICE" Banner
    barCtx.fillStyle = '#FFFFFF';
    barCtx.fillRect(25, 20, 80, 16);
    barCtx.fillStyle = '#C0392B';
    barCtx.font = 'bold 9px sans-serif';
    barCtx.textAlign = 'center';
    barCtx.fillText('TN POLICE', 65, 32);
    this.scene.textures.addCanvas('obstacle_barricade', barCanvas);

    // D. Cow crossing ("நாட்டு மாடு")
    const cowCanvas = document.createElement('canvas');
    cowCanvas.width = 120;
    cowCanvas.height = 85;
    const cCtx = cowCanvas.getContext('2d');
    // White / Cream Body
    cCtx.fillStyle = '#F5F5DC';
    cCtx.beginPath();
    cCtx.ellipse(60, 48, 42, 26, 0, 0, Math.PI * 2);
    cCtx.fill();
    // Head with ears & horns
    cCtx.beginPath();
    cCtx.arc(30, 32, 16, 0, Math.PI * 2);
    cCtx.fill();
    // Horns (Sharp grey curves)
    cCtx.strokeStyle = '#555555';
    cCtx.lineWidth = 4;
    cCtx.beginPath();
    cCtx.moveTo(25, 22); cCtx.quadraticCurveTo(15, 5, 24, 2);
    cCtx.moveTo(35, 22); cCtx.quadraticCurveTo(45, 5, 36, 2);
    cCtx.stroke();
    // Bell on red collar
    cCtx.fillStyle = '#E74C3C';
    cCtx.fillRect(24, 42, 12, 5);
    cCtx.fillStyle = '#F1C40F';
    cCtx.beginPath();
    cCtx.arc(30, 48, 5, 0, Math.PI * 2);
    cCtx.fill();
    this.scene.textures.addCanvas('obstacle_cow', cowCanvas);

    // E. Street Dog ("தெரு நாய்")
    const dogCanvas = document.createElement('canvas');
    dogCanvas.width = 80;
    dogCanvas.height = 60;
    const dCtx = dogCanvas.getContext('2d');
    dCtx.fillStyle = '#B9770E'; // Indie brown
    dCtx.beginPath();
    dCtx.ellipse(40, 36, 24, 14, 0, 0, Math.PI * 2);
    dCtx.fill();
    // Head & perky ears
    dCtx.beginPath();
    dCtx.arc(22, 24, 11, 0, Math.PI * 2);
    dCtx.fill();
    // Pointy ears
    dCtx.beginPath();
    dCtx.moveTo(16, 16); dCtx.lineTo(20, 6); dCtx.lineTo(25, 16);
    dCtx.fill();
    this.scene.textures.addCanvas('obstacle_dog', dogCanvas);

    // F. Water Puddle ("தண்ணீர் தேக்கம்")
    const puddleCanvas = document.createElement('canvas');
    puddleCanvas.width = 110;
    puddleCanvas.height = 55;
    const pudCtx = puddleCanvas.getContext('2d');
    pudCtx.fillStyle = 'rgba(41, 128, 185, 0.65)';
    pudCtx.beginPath();
    pudCtx.ellipse(55, 28, 48, 20, 0, 0, Math.PI * 2);
    pudCtx.fill();
    pudCtx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    pudCtx.lineWidth = 2;
    pudCtx.beginPath();
    pudCtx.ellipse(55, 28, 32, 12, 0, 0, Math.PI * 2);
    pudCtx.stroke();
    this.scene.textures.addCanvas('obstacle_puddle', puddleCanvas);
  }

  // ==========================================
  // 6. ROADSIDE SCENERY & TAMIL SHOPS
  // ==========================================
  generateScenery() {
    // A. Palm Tree (Coconut tree)
    const palmCanvas = document.createElement('canvas');
    palmCanvas.width = 100;
    palmCanvas.height = 180;
    const pCtx = palmCanvas.getContext('2d');
    // Curved trunk
    pCtx.strokeStyle = '#795548';
    pCtx.lineWidth = 14;
    pCtx.beginPath();
    pCtx.moveTo(50, 180);
    pCtx.quadraticCurveTo(42, 90, 50, 45);
    pCtx.stroke();
    // Coconut Fronds
    pCtx.fillStyle = '#27AE60';
    for (let angle = -Math.PI; angle <= 0; angle += 0.45) {
      pCtx.save();
      pCtx.translate(50, 45);
      pCtx.rotate(angle);
      pCtx.beginPath();
      pCtx.ellipse(28, 0, 32, 8, 0, 0, Math.PI * 2);
      pCtx.fill();
      pCtx.restore();
    }
    // Coconuts
    pCtx.fillStyle = '#5D4037';
    pCtx.beginPath();
    pCtx.arc(46, 52, 6, 0, Math.PI * 2);
    pCtx.arc(54, 52, 6, 0, Math.PI * 2);
    pCtx.fill();
    this.scene.textures.addCanvas('scenery_palm', palmCanvas);

    // B. Streetlight Post
    const lightCanvas = document.createElement('canvas');
    lightCanvas.width = 60;
    lightCanvas.height = 170;
    const lCtx = lightCanvas.getContext('2d');
    lCtx.strokeStyle = '#34495E';
    lCtx.lineWidth = 5;
    lCtx.beginPath();
    lCtx.moveTo(20, 170); lCtx.lineTo(20, 25);
    lCtx.quadraticCurveTo(20, 10, 45, 10);
    lCtx.stroke();
    // Lamp housing & glow
    lCtx.fillStyle = '#F1C40F';
    lCtx.beginPath();
    lCtx.ellipse(45, 14, 10, 6, 0, 0, Math.PI * 2);
    lCtx.fill();
    this.scene.textures.addCanvas('scenery_lamp', lightCanvas);

    // C. Tamil Shop Stalls
    const shops = [
      { id: 'shop_tea', title: 'அண்ணாச்சி டீ கடை', sub: 'Hot Tea & Vada', bg: '#D35400' },
      { id: 'shop_meals', title: 'சரவணா பவன்', sub: 'Traditional Meals', bg: '#27AE60' },
      { id: 'shop_jigarthanda', title: 'பேமஸ் ஜிகர்தண்டா', sub: 'Famous Jigarthanda', bg: '#8E44AD' },
      { id: 'shop_maligai', title: 'ராஜன் மளிகை கடை', sub: 'Provisions & Rice', bg: '#2980B9' }
    ];

    shops.forEach(s => {
      const sCanvas = document.createElement('canvas');
      sCanvas.width = 130;
      sCanvas.height = 120;
      const ctx = sCanvas.getContext('2d');

      // Shop Wall
      ctx.fillStyle = '#F5EEF8';
      ctx.fillRect(10, 30, 110, 90);

      // Striped Awning Canopy
      ctx.fillStyle = s.bg;
      ctx.fillRect(5, 20, 120, 22);
      ctx.fillStyle = '#FFFFFF';
      for (let x = 12; x < 120; x += 24) {
        ctx.fillRect(x, 20, 12, 22);
      }

      // Shop Signboard
      ctx.fillStyle = s.bg;
      ctx.beginPath();
      ctx.roundRect(12, 48, 106, 32, 4);
      ctx.fill();

      // Signboard Text in Tamil
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.title, 65, 62);
      ctx.font = '7px sans-serif';
      ctx.fillText(s.sub, 65, 74);

      // Shop counter
      ctx.fillStyle = '#795548';
      ctx.fillRect(20, 92, 90, 28);

      this.scene.textures.addCanvas(s.id, sCanvas);
    });
  }

  // ==========================================
  // 7. COLLECTIBLES & POWER-UPS
  // ==========================================
  generateCollectibles() {
    // Gold Coin
    const coinCanvas = document.createElement('canvas');
    coinCanvas.width = 44;
    coinCanvas.height = 44;
    const cCtx = coinCanvas.getContext('2d');
    cCtx.fillStyle = '#F1C40F';
    cCtx.beginPath();
    cCtx.arc(22, 22, 18, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.strokeStyle = '#D68910';
    cCtx.lineWidth = 3;
    cCtx.stroke();
    // Inner Rupee Symbol
    cCtx.fillStyle = '#7D6608';
    cCtx.font = 'bold 16px sans-serif';
    cCtx.textAlign = 'center';
    cCtx.textBaseline = 'middle';
    cCtx.fillText('₹', 22, 23);
    this.scene.textures.addCanvas('collectible_coin', coinCanvas);

    // Power-up Orbs: Shield, Magnet, Boost, Time, Scanner, Double
    const pUps = [
      { id: 'powerup_shield', icon: '🛡️', color: '#3498DB' },
      { id: 'powerup_magnet', icon: '🧲', color: '#F39C12' },
      { id: 'powerup_boost', icon: '☕', color: '#E67E22' },
      { id: 'powerup_time', icon: '⏱️', color: '#2ECC71' },
      { id: 'powerup_scanner', icon: '📡', color: '#9B59B6' },
      { id: 'powerup_double_coins', icon: '💰', color: '#F1C40F' }
    ];

    pUps.forEach(p => {
      const pCanvas = document.createElement('canvas');
      pCanvas.width = 54;
      pCanvas.height = 54;
      const ctx = pCanvas.getContext('2d');
      // Outer Glowing Ring
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(27, 27, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(27, 27, 19, 0, Math.PI * 2);
      ctx.fill();
      // Icon
      ctx.font = '22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.icon, 27, 29);
      this.scene.textures.addCanvas(p.id, pCanvas);
    });

    // Food Parcel Box
    const parcelCanvas = document.createElement('canvas');
    parcelCanvas.width = 60;
    parcelCanvas.height = 60;
    const parCtx = parcelCanvas.getContext('2d');
    parCtx.fillStyle = '#E67E22'; // Warm brown parcel
    parCtx.beginPath();
    parCtx.roundRect(10, 15, 40, 36, 6);
    parCtx.fill();
    // Red Ribbon Cross
    parCtx.fillStyle = '#C0392B';
    parCtx.fillRect(27, 15, 6, 36);
    parCtx.fillRect(10, 30, 40, 6);
    // Ribbon Bow on top
    parCtx.beginPath();
    parCtx.arc(30, 15, 6, 0, Math.PI * 2);
    parCtx.fill();
    this.scene.textures.addCanvas('parcel_box', parcelCanvas);
  }

  // ==========================================
  // 8. FESTIVAL ASSETS: PONGAL, DIWALI, TEMPLE
  // ==========================================
  generateFestivals() {
    // Pongal Pot with overflowing milk
    const potCanvas = document.createElement('canvas');
    potCanvas.width = 80;
    potCanvas.height = 100;
    const pCtx = potCanvas.getContext('2d');
    // Brass Earthen Pot
    pCtx.fillStyle = '#D4AC0D';
    pCtx.beginPath();
    pCtx.arc(40, 60, 28, 0, Math.PI * 2);
    pCtx.fill();
    // Turmeric tied leaf around neck
    pCtx.fillStyle = '#27AE60';
    pCtx.fillRect(25, 40, 30, 6);
    // Overflowing white frothy milk
    pCtx.fillStyle = '#FFFFFF';
    pCtx.beginPath();
    pCtx.ellipse(40, 35, 20, 10, 0, 0, Math.PI * 2);
    pCtx.fill();
    this.scene.textures.addCanvas('fest_pongal_pot', potCanvas);

    // Sugarcane stalk
    const caneCanvas = document.createElement('canvas');
    caneCanvas.width = 40;
    caneCanvas.height = 140;
    const cCtx = caneCanvas.getContext('2d');
    cCtx.strokeStyle = '#6C3483'; // Purple sugarcane stalk
    cCtx.lineWidth = 10;
    cCtx.beginPath();
    cCtx.moveTo(20, 140); cCtx.lineTo(20, 20);
    cCtx.stroke();
    // Cane joints
    cCtx.fillStyle = '#F4D03F';
    for (let y = 30; y < 140; y += 22) {
      cCtx.fillRect(14, y, 12, 3);
    }
    // Green leaves on top
    cCtx.fillStyle = '#27AE60';
    cCtx.beginPath();
    cCtx.ellipse(20, 15, 14, 5, -0.4, 0, Math.PI * 2);
    cCtx.ellipse(20, 15, 14, 5, 0.4, 0, Math.PI * 2);
    cCtx.fill();
    this.scene.textures.addCanvas('fest_sugarcane', caneCanvas);
  }

  // Helper lookups
  getSkinToneHex(toneId) {
    const map = { fair: '#F5CBA7', wheatish: '#D4A373', bronze: '#A06D44', deep: '#68402A' };
    return map[toneId] || '#D4A373';
  }

  getOutfitColor(outfitId) {
    const map = {
      namma_uniform: { primary: '#FF793F', accent: '#241642' },
      casual_shirt: { primary: '#2980B9', accent: '#F1C40F' },
      graphic_tee: { primary: '#27AE60', accent: '#ECF0F1' },
      biker_jacket: { primary: '#2C3E50', accent: '#E74C3C' },
      traditional: { primary: '#FFF8E7', accent: '#D4AC0D' },
      festival_kurta: { primary: '#F39C12', accent: '#8E44AD' }
    };
    return map[outfitId] || map.namma_uniform;
  }

  getBottomColor(bottomId) {
    const map = { jeans_blue: '#2C3E50', cargo_khaki: '#7D6608', dhoti_white: '#FDFEFE', trousers_black: '#1B2631' };
    return map[bottomId] || '#2C3E50';
  }

  getHelmetColor(helmetId) {
    const map = {
      helmet_orange: { color: '#FF793F', visor: '#2C3E50' },
      helmet_red: { color: '#E74C3C', visor: '#1B2631' },
      helmet_matte_black: { color: '#17202A', visor: '#566573' },
      helmet_neon: { color: '#F4D03F', visor: '#1B2631' }
    };
    return map[helmetId] || map.helmet_orange;
  }
}
