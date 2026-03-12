/**
 * THE CHRONOS RITUAL v13.1 - FULL INTERFACE
 * [T] Légende Flux incluse | [R] RESET | [S] TATOUAGE | [M] MODE | [H] EXPORT
 * Lien Donation en bas à droite.
 */

const ORBITS = {
  SOL: 365.25, MER: 87.97, VEN: 224.7, TER: 365.25,
  LUN: 27.32, MAR: 686.98, JUP: 4332.59, SAT: 10759.22, 
  URA: 30685.4, NEP: 60189, PLU: 90560
};

let step = 0; 
let userData = { name: "", date: "", hour: "", city: "" };
let inputBuffer = "";
let isManifesting = false;
let planetaryNodes = [];
let connections = [];
let timeOffset = 0; 
let isTimeFlowing = false;
let isGeocentric = false; 
let isTattooMode = false;
let cityTilt = 0;
let currentSeasonColor = [255, 255, 255];
let flashEffect = 0;
let donateBtn;

function setup() {
  createCanvas(windowWidth, windowHeight);
  noCursor();
  textFont('Courier New');
  
  donateBtn = createA('https://larrouturouemmanuel.blogspot.com/p/blog-page_12.html', 'Soutenir le projet', '_blank');
  donateBtn.position(width - 150, height - 35);
  styleDonateButton();
  donateBtn.hide();
}

function styleDonateButton() {
  donateBtn.style('color', 'rgba(255, 255, 255, 0.4)');
  donateBtn.style('text-decoration', 'none');
  donateBtn.style('font-size', '10px');
  donateBtn.style('font-family', 'Courier New');
  donateBtn.style('border', '1px solid rgba(255, 255, 255, 0.2)');
  donateBtn.style('padding', '5px 10px');
  donateBtn.style('border-radius', '3px');
  donateBtn.mouseOver(() => donateBtn.style('color', 'rgba(255, 255, 255, 0.9)'));
  donateBtn.mouseOut(() => donateBtn.style('color', 'rgba(255, 255, 255, 0.4)'));
}

function draw() {
  if (isTattooMode) {
    background(255);
    donateBtn.style('color', 'rgba(0, 0, 0, 0.4)');
    donateBtn.style('border-color', 'rgba(0, 0, 0, 0.2)');
  } else {
    background(5, 5, 12);
    donateBtn.style('color', 'rgba(255, 255, 255, 0.4)');
    donateBtn.style('border-color', 'rgba(255, 255, 255, 0.2)');
  }

  if (!isManifesting) {
    drawOnboarding();
  } else {
    donateBtn.show();
    if (isTimeFlowing) timeOffset += 0.8; 
    let dateInfo = calculateCurrentDate();
    updateSeasonColor(dateInfo.month);
    calculatePositions();
    
    translate(width/2, height/2);
    rotate(cityTilt); 
    
    if (flashEffect > 0) {
      noStroke();
      fill(isTattooMode ? 0 : 255, flashEffect);
      ellipse(0, 0, width * 1.5);
      flashEffect -= 15;
    }

    renderAstroSigil();
    resetMatrix();
    
    // APPEL DE LA LÉGENDE [T]
    drawTimeStatus();
    drawHUD(dateInfo);
  }
}

function drawTimeStatus() {
  push();
  let margin = 40;
  let mainCol = isTattooMode ? 0 : 255;
  textAlign(LEFT, TOP);
  
  // Clignotement si actif
  let alpha = (isTimeFlowing && !isTattooMode) ? map(sin(frameCount * 0.1), -1, 1, 100, 255) : 255;
  
  fill(isTattooMode ? 0 : currentSeasonColor[0], isTattooMode ? 0 : currentSeasonColor[1], isTattooMode ? 0 : currentSeasonColor[2], alpha);
  textSize(14);
  text("[T]", margin, margin);
  
  fill(mainCol, 120);
  textSize(9);
  let modeLabel = isTimeFlowing ? "FLUX TEMPOREL" : "STASE (FIXE)";
  text(modeLabel, margin + 35, margin + 4);
  pop();
}

function calculatePositions() {
  let d = parseInt(userData.date.substring(0, 2)) || 1;
  let m = parseInt(userData.date.substring(2, 4)) || 1;
  let y = parseInt(userData.date.substring(4, 8)) || 2000;
  let baseDays = (y - 2000) * 365.25 + (m * 30.44) + d + timeOffset;
  
  planetaryNodes = [];
  let planets = Object.keys(ORBITS);
  let earthAngle = (baseDays / ORBITS.TER) * TWO_PI;
  let earthDist = map(3, 0, planets.length - 1, 50, min(width, height) * 0.43);
  let earthPos = createVector(cos(earthAngle) * earthDist, sin(earthAngle) * earthDist);

  planets.forEach((p, i) => {
    let angle = (baseDays / ORBITS[p]) * TWO_PI;
    let orbitRadius = map(i, 0, planets.length - 1, 50, min(width, height) * 0.43);
    let pos = createVector(cos(angle) * orbitRadius, sin(angle) * orbitRadius);
    if (isGeocentric) pos.sub(earthPos);
    planetaryNodes.push({ name: p, pos: pos, size: (p === "SOL") ? 15 : (p === "TER") ? 9 : 6 });
  });
}

function updateSeasonColor(m) {
  if (m >= 3 && m <= 5) currentSeasonColor = [160, 255, 190];
  else if (m >= 6 && m <= 8) currentSeasonColor = [255, 210, 80];
  else if (m >= 9 && m <= 11) currentSeasonColor = [255, 120, 60];
  else currentSeasonColor = [160, 220, 255];
}

function calculateCurrentDate() {
  let d = parseInt(userData.date.substring(0, 2)) || 1;
  let m = parseInt(userData.date.substring(2, 4)) || 1;
  let y = parseInt(userData.date.substring(4, 8)) || 2000;
  let dateObj = new Date(y, m - 1, d);
  dateObj.setDate(dateObj.getDate() + floor(timeOffset));
  return {
    day: nf(dateObj.getDate(), 2),
    month: dateObj.getMonth() + 1,
    monthStr: nf(dateObj.getMonth() + 1, 2),
    year: dateObj.getFullYear()
  };
}

function renderAstroSigil() {
  let h = parseInt(userData.hour) || 0;
  let hourRotate = map(h, 0, 23, 0, TWO_PI);
  rotate(hourRotate);
  let strokeCol = isTattooMode ? color(0) : color(currentSeasonColor[0], currentSeasonColor[1], currentSeasonColor[2]);
  let orbitCol = isTattooMode ? color(0, 15) : color(255, 10);
  if (!isGeocentric) {
    stroke(orbitCol); noFill();
    planetaryNodes.forEach(p => ellipse(0, 0, dist(0,0,p.pos.x,p.pos.y)*2));
  }
  stroke(strokeCol); strokeWeight(isTattooMode ? 1.5 : 1.2);
  connections.forEach(c => {
    if(planetaryNodes[c.from] && planetaryNodes[c.to]) {
      line(planetaryNodes[c.from].pos.x, planetaryNodes[c.from].pos.y, 
           planetaryNodes[c.to].pos.x, planetaryNodes[c.to].pos.y);
    }
  });
  planetaryNodes.forEach((p) => {
    push(); translate(p.pos.x, p.pos.y); rotate(-hourRotate - cityTilt);
    if (isTattooMode) { fill(0); noStroke(); ellipse(0, 0, p.size * 0.8); } 
    else {
      if (p.name === "TER") fill(0, 120, 255, 150);
      else if (p.name === "SOL") fill(255, 200, 50, 150);
      else fill(255);
      noStroke(); ellipse(0, 0, p.size);
      fill(255, 150); textSize(8); textAlign(CENTER); text(p.name, 0, p.size + 14);
    }
    pop();
  });
}

function drawOnboarding() {
    textAlign(CENTER, CENTER); fill(255); textSize(20);
    let questions = ["NOM COMPLET ?", "DATE (JJMMAAAA) ?", "HEURE (HH) ?", "VILLE ?"];
    text(questions[step], width/2, height/2 - 20);
    fill(160, 200, 255);
    let displayInput = inputBuffer.toUpperCase();
    if (step === 1 && inputBuffer.length > 2) displayInput = inputBuffer.substring(0,2) + "/" + inputBuffer.substring(2,4) + "/" + inputBuffer.substring(4);
    text(displayInput + (frameCount % 60 < 30 ? "_" : ""), width/2, height/2 + 30);
}

function drawHUD(d) {
  let mainCol = isTattooMode ? 0 : 255;
  textAlign(LEFT, TOP); fill(mainCol, 150); textSize(10);
  text(`PERSPECTIVE: ${isGeocentric ? "GÉO" : "HÉLIO"}`, 40, 70); // Décalé pour laisser place à [T]
  textAlign(CENTER, BOTTOM); fill(mainCol); textSize(14);
  text(`${d.day}/${d.monthStr}/${d.year}`, width/2, height - 70);
  textSize(9); fill(mainCol, 80);
  text("[FLECHES] NAV | [R] RESET | [S] TATOUAGE | [M] MODE | [H] EXPORT", width/2, height - 40);
}

function manifestAstro() {
  let seedVal = 0;
  for(let i=0; i<userData.name.length; i++) seedVal += userData.name.charCodeAt(i);
  randomSeed(seedVal);
  let cityVal = 0;
  for(let i=0; i<userData.city.length; i++) cityVal += userData.city.charCodeAt(i);
  cityTilt = map(cityVal % 100, 0, 100, -QUARTER_PI/2, QUARTER_PI/2);
  connections = [];
  let planetCount = Object.keys(ORBITS).length;
  for(let i = 0; i < userData.name.length + 8; i++) connections.push({from: floor(random(planetCount)), to: floor(random(planetCount))});
  isManifesting = true;
}

function keyPressed() {
  if (keyCode === ENTER) {
    if (step === 3 && inputBuffer.length > 0) { userData.city = inputBuffer; manifestAstro(); step++; }
    else if (step < 3 && inputBuffer.length > 0) { 
        if (step === 0) userData.name = inputBuffer;
        if (step === 1) userData.date = inputBuffer;
        if (step === 2) userData.hour = inputBuffer;
        inputBuffer = ""; step++; 
    }
  } else if (keyCode === BACKSPACE) {
    inputBuffer = inputBuffer.substring(0, inputBuffer.length - 1);
  } else if (isManifesting) {
    if (key === 'r' || key === 'R') { timeOffset = 0; isTimeFlowing = false; flashEffect = 150; }
    if (key === 's' || key === 'S') { isTattooMode = !isTattooMode; isTimeFlowing = false; flashEffect = 200; }
    if (key === 'm' || key === 'M') isGeocentric = !isGeocentric;
    if (key === 't' || key === 'T') isTimeFlowing = !isTimeFlowing;
    if (key === 'h' || key === 'H') saveCanvas(`ARTEFACT_${userData.name}`, 'png');
    if (keyCode === RIGHT_ARROW) { timeOffset += 1; isTimeFlowing = false; }
    if (keyCode === LEFT_ARROW) { timeOffset -= 1; isTimeFlowing = false; }
  } else if (key.length === 1 && step < 4) {
    inputBuffer += key;
  }
}

function windowResized() { 
  resizeCanvas(windowWidth, windowHeight); 
  donateBtn.position(width - 150, height - 35);
}