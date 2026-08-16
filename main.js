
setTimeout(()=>document.getElementById('start-btn').classList.add('show'), 2400);
document.getElementById('start-btn').addEventListener('click', ()=>{
  document.getElementById('start-btn').style.display='none';
  const barWrap = document.getElementById('loading-bar-wrap');
  const bar = document.getElementById('loading-bar');
  barWrap.classList.add('show');
  let p = 0;
  const iv = setInterval(()=>{
    p += Math.random()*18+8;
    if(p>=100){ p=100; clearInterval(iv); launchGame(); }
    bar.style.width = p+'%';
  }, 110);
});
function launchGame(){
  setTimeout(()=>{
    document.getElementById('boot').classList.add('hidden');
    document.getElementById('hud').classList.add('show');
    document.getElementById('compass-wrap').classList.add('show');
    document.getElementById('minimap-wrap').classList.add('show');
    if(window.matchMedia('(hover: none) and (pointer: coarse)').matches){
      document.getElementById('touch-steer').classList.add('show');
      document.getElementById('touch-drive').classList.add('show');
    }
    gameStarted = true;
  }, 300);
}

const bayOrder = ['edu','exp','proj','skill','final'];
const bayLabels = {edu:'EDUCATION', exp:'EXPERIENCE', proj:'PROJECTS', skill:'SKILL TREE', final:'DEPLOY BAY'};
let completedBays = new Set();
let totalXP = 0;
const XP_PER = 100;

function showToast(text){
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = text;
  c.appendChild(t);
  requestAnimationFrame(()=> t.classList.add('show'));
  setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=> t.remove(), 500); }, 3200);
}
function updateHUD(){
  document.getElementById('hud-level').textContent = 'LVL ' + Math.min(completedBays.size+1, 5);
  document.getElementById('hud-xp-text').textContent = totalXP + '/500';
  document.getElementById('hud-xp-fill').style.width = (totalXP/500*100) + '%';
}
const confettiCanvas = document.getElementById('confetti-canvas');
const cctx = confettiCanvas.getContext('2d');
function resizeConfetti(){ confettiCanvas.width = innerWidth; confettiCanvas.height = innerHeight; }
resizeConfetti(); window.addEventListener('resize', resizeConfetti);
let confettiParticles = [];
const confettiColors = ['#4ff0ff','#39ff9c','#ffb454','#ff4fd8','#ffffff'];
function burstConfetti(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for(let i=0;i<140;i++){
    confettiParticles.push({x:innerWidth/2+(Math.random()-0.5)*200,y:innerHeight*0.3,vx:(Math.random()-0.5)*11,vy:Math.random()*-11-3,size:Math.random()*6+3,color:confettiColors[Math.floor(Math.random()*confettiColors.length)],rot:Math.random()*360,vr:(Math.random()-0.5)*10,life:0});
  }
}
function animateConfetti(){
  cctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
  confettiParticles.forEach(p=>{
    p.vy+=0.28; p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr; p.life++;
    cctx.save(); cctx.translate(p.x,p.y); cctx.rotate(p.rot*Math.PI/180);
    cctx.fillStyle=p.color; cctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*0.5); cctx.restore();
  });
  confettiParticles = confettiParticles.filter(p=> p.y < innerHeight+40 && p.life < 400);
  requestAnimationFrame(animateConfetti);
}
animateConfetti();

const modalBackdrop = document.getElementById('modal-backdrop');
const modalCard = document.getElementById('modal-card');
function openModal(key, isReview){
  const tpl = document.getElementById('content-'+key);
  modalCard.innerHTML = '';
  const titleMap={edu:'Education',exp:'Experience',proj:'Projects',skill:'Skill Tree',final:'Deployment'};
  const iconMap={edu:'🎓',exp:'⚡',proj:'⌘',skill:'✦',final:'🚀'};
  const bayNum = bayOrder.indexOf(key)+1;

  const scrollWrap = document.createElement('div');
  scrollWrap.className = 'modal-scroll';
  scrollWrap.style.position = 'relative';

  const hero=document.createElement('div');
  hero.className='mission-hero';
  hero.innerHTML = isReview
    ? `<div class="mission-kicker">REVISITING · BAY ${String(bayNum).padStart(2,'0')}</div>
    <div class="mission-heading"><div class="mission-icon">${iconMap[key]}</div><div><div class="modal-title">${titleMap[key]}</div><div class="modal-sub">Parked again — here's a recap</div></div><div class="mission-status">✓ CLEARED</div></div>
    <div class="mission-meta"><span class="mission-chip">✓ OBJECTIVE CLEARED</span><span class="mission-chip">ROHAN_NAGPURE</span></div>`
    : `<div class="mission-kicker">MISSION COMPLETE · BAY ${String(bayNum).padStart(2,'0')}</div>
    <div class="mission-heading"><div class="mission-icon">${iconMap[key]}</div><div><div class="modal-title">${titleMap[key]}</div><div class="modal-sub">Achievement unlocked — progress saved to portfolio</div></div><div class="mission-status">+100 XP</div></div>
    <div class="mission-meta"><span class="mission-chip">✓ OBJECTIVE CLEARED</span><span class="mission-chip">CITY RUN COMPLETE</span><span class="mission-chip">ROHAN_NAGPURE</span></div>`;
  scrollWrap.appendChild(hero);

  const body=document.createElement('div'); body.className='mission-body';
  body.innerHTML='<div class="mission-progress"><div class="mission-progress-track"><div class="mission-progress-fill"></div></div><div class="mission-progress-label">'+totalXP+' / 500 XP</div></div>';
  body.appendChild(tpl.content.cloneNode(true));
  const footer=document.createElement('div'); footer.className='mission-footer';
  footer.innerHTML='<div class="mission-footer-note">NEXT OBJECTIVE<br><b style="color:var(--text)">Continue exploring the city →</b></div><div class="mission-footer-note">SYSTEM STATUS<br><b style="color:var(--green)">ONLINE</b></div>';
  body.appendChild(footer);
  scrollWrap.appendChild(body);
  modalCard.appendChild(scrollWrap);

  /* pull the Continue button (if present) out of the scrollable area into a
     sticky bar pinned to the bottom, so it never needs scrolling to find */
  const embeddedBtn = scrollWrap.querySelector('#modal-continue');
  if(embeddedBtn){
    embeddedBtn.remove();
    const ctaBar = document.createElement('div');
    ctaBar.className = 'modal-cta-bar';
    ctaBar.appendChild(embeddedBtn);
    modalCard.appendChild(ctaBar);
    embeddedBtn.addEventListener('click', ()=> closeModal());
  }

  modalBackdrop.classList.add('show');
  setTimeout(()=>{
    modalCard.querySelectorAll('.stat-fill').forEach(el=>{ el.style.width = el.dataset.target; });
  }, 200);

  const fadeHint = document.createElement('div');
  fadeHint.className = 'modal-fade';
  scrollWrap.appendChild(fadeHint);
  const fadeTop = document.createElement('div');
  fadeTop.className = 'modal-fade-top';
  scrollWrap.appendChild(fadeTop);
  function updateFade(){
    const scrollable = scrollWrap.scrollHeight - scrollWrap.clientHeight > 8;
    const atBottom = scrollWrap.scrollTop + scrollWrap.clientHeight >= scrollWrap.scrollHeight - 8;
    const atTop = scrollWrap.scrollTop <= 8;
    fadeHint.classList.toggle('hide', !scrollable || atBottom);
    fadeTop.classList.toggle('show', scrollable && !atTop);
  }
  scrollWrap.addEventListener('scroll', updateFade);
  setTimeout(updateFade, 50);
}
function closeModal(){
  modalBackdrop.classList.remove('show');
  if(reviewMode){
    reviewMode = false;
    inputLocked = false;
  } else {
    advanceToNextBay();
  }
}
function reopenBayInfo(key){
  reviewMode = true;
  inputLocked = true;
  showToast('<b>Reviewing</b><br>' + bayLabels[key]);
  openModal(key, true);
}

let activeBayIdx = 0;
let gameStarted = false;
let inputLocked = false;
let reviewMode = false;

function completeBay(key){
  if(completedBays.has(key)) return;
  completedBays.add(key);
  totalXP += XP_PER;
  updateHUD();
  document.querySelectorAll('.hud-dot[data-m="'+key+'"]').forEach(el=>{ el.classList.remove('active'); el.classList.add('done'); });
  showToast('<b>Parked</b><br>' + bayLabels[key] + ' unlocked +' + XP_PER + ' XP');
  inputLocked = true;
  openModal(key);
  if(key === 'final'){ setTimeout(burstConfetti, 300); }
}
function advanceToNextBay(){
  activeBayIdx++;
  inputLocked = false;
  if(activeBayIdx < bayOrder.length){
    const nextKey = bayOrder[activeBayIdx];
    document.querySelectorAll('.hud-dot[data-m="'+nextKey+'"]').forEach(el=> el.classList.add('active'));
    document.getElementById('compass-target').textContent = bayLabels[nextKey];
  } else {
    document.getElementById('compass-wrap').style.display = 'none';
  }
}
document.querySelectorAll('.hud-dot[data-m="edu"]').forEach(el=> el.classList.add('active'));

const canvas = document.getElementById('game-canvas');
const isMobile = /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent) || window.matchMedia('(max-width:820px)').matches;
const renderer = new THREE.WebGLRenderer({canvas, antialias:!isMobile, powerPreference:'high-performance'});
renderer.setPixelRatio(isMobile ? Math.min(window.devicePixelRatio,1.5) : Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = !isMobile;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x0b1220, isMobile?32:48, isMobile?100:145);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
const camera = new THREE.PerspectiveCamera(62, window.innerWidth/window.innerHeight, 0.1, isMobile?260:400);

window.addEventListener('resize', ()=>{
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
});

/* ---- stylized dusk skybox ---- */
function makeSkyTexture(){
  const c = document.createElement('canvas'); c.width = 2; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0,0,0,512);
  g.addColorStop(0, '#050914');
  g.addColorStop(0.42, '#0b1836');
  g.addColorStop(0.72, '#2b2450');
  g.addColorStop(0.88, '#7a4166');
  g.addColorStop(1, '#e0955f');
  ctx.fillStyle = g; ctx.fillRect(0,0,2,512);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}
const sky = new THREE.Mesh(new THREE.SphereGeometry(240, isMobile?16:24, isMobile?12:16), new THREE.MeshBasicMaterial({map:makeSkyTexture(), side:THREE.BackSide, fog:false}));
scene.add(sky);

function makeGlowTexture(inner,outer){
  const c = document.createElement('canvas'); c.width=c.height=128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0, inner); g.addColorStop(0.5, outer); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(c);
}
const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({map:makeGlowTexture('rgba(255,236,204,1)','rgba(255,180,120,0.5)'), transparent:true, depthWrite:false, fog:false}));
sunSprite.scale.set(46,46,1);
sunSprite.position.set(60,26,-150);
scene.add(sunSprite);

const cloudTex = makeGlowTexture('rgba(255,255,255,0.9)','rgba(220,210,230,0.25)');
const clouds = [];
const CLOUD_COUNT = isMobile ? 6 : 10;
for(let i=0;i<CLOUD_COUNT;i++){
  const cloud = new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex, transparent:true, opacity:0.5, depthWrite:false, fog:false}));
  const scale = 22+Math.random()*20;
  cloud.scale.set(scale, scale*0.4, 1);
  cloud.position.set((Math.random()-0.5)*220, 26+Math.random()*18, -60-Math.random()*140);
  scene.add(cloud);
  clouds.push({mesh:cloud, speed:0.15+Math.random()*0.2, startX:cloud.position.x});
}

if(!isMobile){
  const starGeo = new THREE.BufferGeometry();
  const starCount = 260;
  const pos = new Float32Array(starCount*3);
  for(let i=0;i<starCount;i++){
    const r=220, theta=Math.random()*Math.PI*2, phi=Math.random()*Math.PI*0.42;
    pos[i*3]=r*Math.sin(phi)*Math.cos(theta);
    pos[i*3+1]=Math.abs(r*Math.cos(phi))*0.85+35;
    pos[i*3+2]=r*Math.sin(phi)*Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(pos,3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({color:0xffffff,size:1.1,transparent:true,opacity:0.75,fog:false})));
}

scene.add(new THREE.AmbientLight(0xfff8e7, 1.15));
const dirLight = new THREE.DirectionalLight(0xfff3d6, 1.15);
dirLight.position.set(30, 45, -15);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048,2048);
dirLight.shadow.camera.left = -70; dirLight.shadow.camera.right = 70;
dirLight.shadow.camera.top = 70; dirLight.shadow.camera.bottom = -70;
dirLight.shadow.camera.far = 150;
scene.add(dirLight);
const hemi = new THREE.HemisphereLight(0xbfd6c0, 0x687061, 0.9);
scene.add(hemi);

const BLOCK = 20;
const ROAD_W = 8;
const CITY_HALF = 50;
const streetCoords = [];
for(let c=-CITY_HALF; c<=CITY_HALF; c+=BLOCK) streetCoords.push(c);

function makeGroundTexture(){
  const size = 512;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0b1119'; ctx.fillRect(0,0,size,size);
  ctx.fillStyle = 'rgba(60,90,70,0.35)';
  for(let i=0;i<900;i++){
    const x=Math.random()*size, y=Math.random()*size;
    ctx.fillRect(x,y,2,2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(30,30);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}
const groundGeo = new THREE.PlaneGeometry(260,260);
const groundMat = new THREE.MeshStandardMaterial({map:makeGroundTexture(), color:0x617158, roughness:1});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI/2;
ground.receiveShadow = true;
scene.add(ground);

function makeRoadTexture(vertical){
  const w = 128, h = 512;
  const c = document.createElement('canvas'); c.width=w; c.height=h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4d514d'; ctx.fillRect(0,0,w,h);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for(let i=0;i<300;i++){ ctx.fillRect(Math.random()*w, Math.random()*h, 1,1); }
  ctx.fillStyle = '#ddd8a3';
  const dashH = 26, gap = 20;
  for(let y=8;y<h;y+=dashH+gap){ ctx.fillRect(w/2-2.5, y, 5, dashH); }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(6,0); ctx.lineTo(6,h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w-6,0); ctx.lineTo(w-6,h); ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, (CITY_HALF*2)/16);
  tex.encoding = THREE.sRGBEncoding;
  if(vertical) tex.rotation = 0;
  return tex;
}
const roadTexV = makeRoadTexture(true);
const roadMatV = new THREE.MeshStandardMaterial({map:roadTexV, roughness:0.95});
streetCoords.forEach(x=>{
  const geo = new THREE.PlaneGeometry(ROAD_W, CITY_HALF*2+20);
  const road = new THREE.Mesh(geo, roadMatV);
  road.rotation.x = -Math.PI/2;
  road.position.set(x, 0.01, 0);
  road.receiveShadow = true;
  scene.add(road);
});
const roadTexH = makeRoadTexture(false);
roadTexH.rotation = Math.PI/2;
roadTexH.center.set(0.5,0.5);
const roadMatH = new THREE.MeshStandardMaterial({map:roadTexH, roughness:0.95});
streetCoords.forEach(z=>{
  const geo = new THREE.PlaneGeometry(CITY_HALF*2+20, ROAD_W);
  const road = new THREE.Mesh(geo, roadMatH);
  road.rotation.x = -Math.PI/2;
  road.position.set(0, 0.011, z);
  road.receiveShadow = true;
  scene.add(road);
});

const curbMat = new THREE.MeshStandardMaterial({color:0x3a4552, roughness:0.9});
streetCoords.forEach(x=>{
  [-1,1].forEach(side=>{
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, CITY_HALF*2+20), curbMat);
    curb.position.set(x + side*(ROAD_W/2+0.3), 0.09, 0);
    curb.receiveShadow = true; curb.castShadow = true;
    scene.add(curb);
  });
});
streetCoords.forEach(z=>{
  [-1,1].forEach(side=>{
    const curb = new THREE.Mesh(new THREE.BoxGeometry(CITY_HALF*2+20, 0.18, 0.5), curbMat);
    curb.position.set(0, 0.09, z + side*(ROAD_W/2+0.3));
    curb.receiveShadow = true; curb.castShadow = true;
    scene.add(curb);
  });
});

function isNearRoad(x,z, margin){
  for(const c of streetCoords){
    if(Math.abs(x-c) < ROAD_W/2+margin) return true;
    if(Math.abs(z-c) < ROAD_W/2+margin) return true;
  }
  return false;
}
function windowTexture(seed){
  const w=64,h=128;
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const ctx=c.getContext('2d');
  const rnd = mulberry32(seed);
  const wallTones = ['#8a7a68','#6f736d','#9c6b52','#736658','#7d8478'];
  ctx.fillStyle = wallTones[Math.floor(rnd()*wallTones.length)]; ctx.fillRect(0,0,w,h);
  const cols=5, rows=10;
  for(let r=0;r<rows;r++){
    for(let cIdx=0;cIdx<cols;cIdx++){
      const lit = rnd() > 0.55;
      ctx.fillStyle = lit ? ['#f5d9a2','#d8e2cf','#f3f0d2'][Math.floor(rnd()*3)] : '#3d463f';
      const wx = 4 + cIdx*(w-8)/cols, wy = 5 + r*(h-10)/rows;
      ctx.fillRect(wx, wy, (w-8)/cols-3, (h-10)/rows-3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

const buildingColors = [0xc6bda9,0xb7b1a1,0xd1c8b7,0xa9b3a5,0xc8c0b0,0xa8503e,0x8a4a35,0x6f7d5a,0xb5834f];
let seedCounter = 1;
const buildingColliders = [];
const chimneySmoke = [];

function addChimney(x,z,h){
  const stackMat = new THREE.MeshStandardMaterial({color:0x2c2f33, roughness:0.9});
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.28,1.6,8), stackMat);
  stack.position.set(x,h+0.8,z);
  stack.castShadow = true;
  scene.add(stack);
  for(let i=0;i<3;i++){
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.28,8,8), new THREE.MeshBasicMaterial({color:0x9aa0a6, transparent:true, opacity:0.35}));
    puff.position.set(x,h+1.6+i*0.5,z);
    scene.add(puff);
    chimneySmoke.push({mesh:puff, baseY:h+1.6, offset:i*1.4, x, z});
  }
}

function addBuilding(x,z,w,d,h,colorIdx,industrial){
  const tex = windowTexture(seedCounter++);
  tex.repeat.set(Math.max(1,Math.round(w/3)), Math.max(1,Math.round(h/4)));
  const sideMat = new THREE.MeshStandardMaterial({map:tex, color:0xffffff, roughness:0.8, metalness:0.1});
  const roofMat = new THREE.MeshStandardMaterial({color:buildingColors[colorIdx%buildingColors.length], roughness:0.9});
  const mats = [sideMat, sideMat, roofMat, roofMat, sideMat, sideMat];
  const geo = new THREE.BoxGeometry(w,h,d);
  const mesh = new THREE.Mesh(geo, mats);
  mesh.position.set(x, h/2, z);
  mesh.castShadow = true; mesh.receiveShadow = true;
  scene.add(mesh);
  if(industrial){
    addChimney(x + w*0.25, z + d*0.2, h);
  } else {
    addRoofUnit(x,z,w,d,h);
    if(!isMobile && Math.random()<.7) addBalconies(x,z,w,d,h);
  }
  buildingColliders.push({minX:x-w/2-0.20,maxX:x+w/2+0.20,minZ:z-d/2-0.20,maxZ:z+d/2+0.20});
  return mesh;
}

const bayDefs = [
  {key:'edu', x:-20, z:-30, color:0x4ff0ff},
  {key:'exp', x:-30, z:20, color:0xffb454},
  {key:'proj', x:30, z:-20, color:0xff4fd8},
  {key:'skill', x:20, z:30, color:0x39ff9c},
  {key:'final', x:0, z:0, color:0xffffff}
];
function nearAnyBay(x,z,r){
  return bayDefs.some(b=> Math.hypot(b.x-x, b.z-z) < r);
}
function rectOverlapsAny(minX,maxX,minZ,maxZ){
  return buildingColliders.some(b=> minX<b.maxX && maxX>b.minX && minZ<b.maxZ && maxZ>b.minZ);
}
let colorI = 0;
for(let bi=0; bi<streetCoords.length-1; bi++){
  for(let bj=0; bj<streetCoords.length-1; bj++){
    const cx = (streetCoords[bi] + streetCoords[bi+1])/2;
    const cz = (streetCoords[bj] + streetCoords[bj+1])/2;
    if(nearAnyBay(cx,cz,9)) continue;
    const usable = BLOCK - ROAD_W - 3;
    const count = 1 + Math.floor(Math.random()*2);
    for(let n=0;n<count;n++){
      const w = usable*0.4 + Math.random()*usable*0.3;
      const d = usable*0.4 + Math.random()*usable*0.3;
      const h = 4 + Math.random()*16;
      const ox = cx + (Math.random()-0.5)*(usable-w)*0.6;
      const oz = cz + (Math.random()-0.5)*(usable-d)*0.6;
      if(nearAnyBay(ox,oz,7.5)) continue;
      if(rectOverlapsAny(ox-w/2-0.6, ox+w/2+0.6, oz-d/2-0.6, oz+d/2+0.6)) continue;
      const industrial = Math.random() < 0.16 && h > 6;
      addBuilding(ox,oz,w,d,h,colorI++,industrial);
    }
  }
}

const lampPoleMat = new THREE.MeshStandardMaterial({color:0x1c2734, roughness:0.6, metalness:0.6});
const lampGlowMat = new THREE.MeshBasicMaterial({color:0xfff2c4});
function addStreetlight(x,z){
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,4.2,6), lampPoleMat);
  pole.position.y = 2.1;
  g.add(pole);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,1.1,6), lampPoleMat);
  arm.rotation.z = Math.PI/2.4;
  arm.position.set(0.4,4.0,0);
  g.add(arm);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16,6,6), lampGlowMat);
  bulb.position.set(0.85,4.25,0);
  g.add(bulb);
  g.position.set(x,0,z);
  scene.add(g);
}
const streetlightSpacing = isMobile ? 2 : 1;
streetCoords.forEach((x,ix)=>{
  streetCoords.forEach((z,iz)=>{
    if((ix+iz) % streetlightSpacing !== 0) return;
    addStreetlight(x + ROAD_W/2 + 1.1, z + ROAD_W/2 + 1.1);
  });
});

const trunkMat = new THREE.MeshStandardMaterial({color:0x3d2b1f, roughness:0.9});
const leafMat = new THREE.MeshStandardMaterial({color:0x2f6b3f, roughness:0.85});
function addTree(x,z){
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.22,1.7,8), trunkMat);
  trunk.position.y = 0.85; trunk.castShadow = true; g.add(trunk);
  const sizes=[1.05,.82,.62];
  sizes.forEach((r,i)=>{
    const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(r,1), leafMat);
    leaves.position.y = 1.65+i*.38; leaves.position.x=(i-1)*.08; leaves.position.z=(1-i)*.05; leaves.castShadow=true; g.add(leaves);
  });
  g.position.set(x,0,z); scene.add(g);
}
const TREE_COUNT = isMobile ? 45 : 120;
for(let i=0;i<TREE_COUNT;i++){
  const x = (Math.random()-0.5)*CITY_HALF*2;
  const z = (Math.random()-0.5)*CITY_HALF*2;
  if(isNearRoad(x,z,3.2)) continue;
  if(nearAnyBay(x,z,8)) continue;
  addTree(x,z);
}

function addWindowGlow(x,y,z,w,d){
  const mat=new THREE.MeshBasicMaterial({color:Math.random()>.35?0xffd98a:0x8fe8ff,transparent:true,opacity:.72});
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);
  pane.position.set(x,y,z);
  scene.add(pane);
  return pane;
}
function addBalconies(x,z,w,d,h){
  const railMat=new THREE.MeshStandardMaterial({color:0x718094,roughness:.7,metalness:.35});
  const levels=Math.max(1,Math.floor(h/4));
  for(let i=0;i<levels;i++){
    const y=2.4+i*3.25;
    const side = (i%2===0 ? -1 : 1);
    const bx=x+side*(w/2+.05);
    const plate=new THREE.Mesh(new THREE.BoxGeometry(.8,d*.45,.10),railMat);
    plate.position.set(bx,y,z);
    plate.castShadow=true; scene.add(plate);
    const rail=new THREE.Mesh(new THREE.BoxGeometry(.8,d*.45,.06),railMat);
    rail.position.set(bx,y+.42,z); rail.castShadow=true; scene.add(rail);
  }
}
function addRoofUnit(x,z,w,d,h){
  if(isMobile || h<8 || Math.random()<.38) return;
  const unitMat=new THREE.MeshStandardMaterial({color:0x5b6674,roughness:.85,metalness:.2});
  const unit=new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.8,w*.25),.65,Math.min(1.3,d*.25)),unitMat);
  unit.position.set(x+(Math.random()-.5)*w*.35,h+.33,z+(Math.random()-.5)*d*.35);
  unit.castShadow=true; scene.add(unit);
}
function addPlanter(x,z){
  const potMat=new THREE.MeshStandardMaterial({color:0x7b5742,roughness:.9});
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(.18,.24,.32,6),potMat); pot.position.set(x,.16,z); scene.add(pot);
  const leaf=new THREE.Mesh(new THREE.SphereGeometry(.32,6,6),new THREE.MeshStandardMaterial({color:0x3d7c4b,roughness:.9})); leaf.position.set(x,.52,z); scene.add(leaf);
}
const PLANTER_COUNT = isMobile ? 12 : 35;
for(let i=0;i<PLANTER_COUNT;i++){
  const x=(Math.random()-.5)*CITY_HALF*2, z=(Math.random()-.5)*CITY_HALF*2;
  if(!isNearRoad(x,z,2.0) && !nearAnyBay(x,z,7)) addPlanter(x,z);
}

const bayLabelsMap = {edu:'EDUCATION', exp:'EXPERIENCE', proj:'PROJECT', skill:'SKILL TREE', final:'DEPLOY BAY'};
const bayMeshes = {};
bayDefs.forEach((b, idx)=>{
  const g = new THREE.Group();
  const ringGeo = new THREE.RingGeometry(2.4, 3.0, 32);
  const ringMat = new THREE.MeshBasicMaterial({color: idx===0?0xffb454:0x555f6e, side:THREE.DoubleSide, transparent:true, opacity:0.85});
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI/2;
  ring.position.y = 0.03;
  g.add(ring);
  const beamGeo = new THREE.CylinderGeometry(0.06,0.06,12,8);
  const beamMat = new THREE.MeshBasicMaterial({color: idx===0?0xffb454:0x555f6e, transparent:true, opacity:0.5});
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.y = 6;
  g.add(beam);
  const padGeo = new THREE.CircleGeometry(2.35, 32);
  const padMat = new THREE.MeshBasicMaterial({color:0x0c131f, transparent:true, opacity:0.85});
  const pad = new THREE.Mesh(padGeo, padMat);
  pad.rotation.x = -Math.PI/2;
  pad.position.y = 0.02;
  g.add(pad);
  const light = new THREE.PointLight(idx===0?0xffb454:0x555f6e, 1.2, 12, 2);
  light.position.y = 3;
  g.add(light);
  g.userData.light = light;
  g.position.set(b.x, 0, b.z);
  scene.add(g);
  bayMeshes[b.key] = {group:g, ring, beam, light};
});

const pathPoints = [new THREE.Vector3(0,0.05,0), ...bayDefs.map(b=> new THREE.Vector3(b.x,0.05,b.z))];
const pathGeo = new THREE.BufferGeometry().setFromPoints(pathPoints);
const pathMat = new THREE.LineDashedMaterial({color:0x2a3a4d, dashSize:1.2, gapSize:0.8});
const pathLine = new THREE.Line(pathGeo, pathMat);
pathLine.computeLineDistances();
scene.add(pathLine);

const decorShapesList = [];

function buildCar(){
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({color:0xf1f3f5, roughness:0.22, metalness:0.55});
  const accentMat = new THREE.MeshStandardMaterial({color:0x1c5b66, roughness:0.3, metalness:0.5});
  const darkMat = new THREE.MeshStandardMaterial({color:0x0c0f14, roughness:0.25, metalness:0.6});
  const cabinMat = new THREE.MeshStandardMaterial({color:0x0a0e14, roughness:0.1, metalness:0.75});
  const wheelMat = new THREE.MeshStandardMaterial({color:0x0b0d10, roughness:0.9});
  const rimMat = new THREE.MeshStandardMaterial({color:0xb9c4cd, roughness:0.35, metalness:0.85});

  /* low wide chassis */
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.38, 4.2), bodyMat);
  body.position.y = 0.38; body.castShadow = true; body.receiveShadow = true;
  group.add(body);

  /* wedge nose - tapered via scaled box rotated down */
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.9,0.26,1.3), bodyMat);
  nose.position.set(0,0.46,1.95);
  nose.rotation.x = -0.16;
  nose.castShadow = true; group.add(nose);

  /* front splitter */
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.0,0.05,0.35), darkMat);
  splitter.position.set(0,0.16,2.55); group.add(splitter);

  /* low cabin with raked screen */
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.42, 1.7), cabinMat);
  cabin.position.set(0, 0.78, -0.15); cabin.castShadow = true;
  group.add(cabin);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.28,0.4,0.06), cabinMat);
  windshield.position.set(0,0.82,0.72); windshield.rotation.x = -0.62;
  group.add(windshield);

  /* accent racing stripe down the spine */
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.34,0.03,3.6), accentMat);
  stripe.position.set(0,0.63,0.1); group.add(stripe);

  /* rear deck + big wing on struts */
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.85,0.14,1.0), bodyMat);
  deck.position.set(0,0.62,-1.65); deck.castShadow = true; group.add(deck);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.9,0.07,0.5), darkMat);
  wing.position.set(0,1.22,-2.05); wing.castShadow = true; group.add(wing);
  [-0.7,0.7].forEach(px=>{
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.07,0.5,0.09), darkMat);
    strut.position.set(px,0.95,-2.0); group.add(strut);
  });

  /* side skirts + intakes */
  [-1.08,1.08].forEach(px=>{
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.10,0.16,2.9), darkMat);
    skirt.position.set(px,0.28,-0.1); group.add(skirt);
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.14,0.22,0.55), darkMat);
    intake.position.set(px,0.45,0.55); group.add(intake);
  });

  /* wheels - wide low-profile look */
  const wheelGeo = new THREE.CylinderGeometry(0.44,0.44,0.34,20);
  const rimGeo = new THREE.CylinderGeometry(0.22,0.22,0.36,12);
  const wheelPositions = [[-1.08,0.44,1.35],[1.08,0.44,1.35],[-1.08,0.44,-1.35],[1.08,0.44,-1.35]];
  const wheelMeshes = [];
  wheelPositions.forEach(pos=>{
    const wg = new THREE.Group();
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.rotation.z = Math.PI/2;
    wheel.castShadow = true;
    wg.add(wheel);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.z = Math.PI/2;
    wg.add(rim);
    wg.position.set(pos[0],pos[1],pos[2]);
    group.add(wg);
    wheelMeshes.push(wg);
  });

  const headlightMat = new THREE.MeshBasicMaterial({color:0xffffff});
  [[-0.72,0.5,2.55],[0.72,0.5,2.55]].forEach(pos=>{
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.22,0.08,0.1), headlightMat);
    hl.position.set(pos[0],pos[1],pos[2]);
    group.add(hl);
  });
  const taillightMat = new THREE.MeshBasicMaterial({color:0xff3344});
  [[-0.75,0.62,-2.07],[0.75,0.62,-2.07]].forEach(pos=>{
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22,0.08,0.08), taillightMat);
    tl.position.set(pos[0],pos[1],pos[2]);
    group.add(tl);
  });

  if(!isMobile){
    const headBeamL = new THREE.SpotLight(0xdfefff, 1.1, 22, Math.PI/6, 0.5, 1.4);
    headBeamL.position.set(-0.72,0.5,2.6);
    const targetL = new THREE.Object3D(); targetL.position.set(-0.72,0,9); group.add(targetL);
    headBeamL.target = targetL;
    group.add(headBeamL); group.add(headBeamL.target);
    const headBeamR = headBeamL.clone();
    headBeamR.position.set(0.72,0.5,2.6);
    const targetR = new THREE.Object3D(); targetR.position.set(0.72,0,9); group.add(targetR);
    headBeamR.target = targetR;
    group.add(headBeamR); group.add(headBeamR.target);
  }

  group.userData.wheels = wheelMeshes;
  return group;
}
const car = buildCar();
scene.add(car);

const shadowBlobTex = makeGlowTexture('rgba(0,0,0,0.55)','rgba(0,0,0,0.18)');
const shadowBlob = new THREE.Mesh(new THREE.PlaneGeometry(4.6,3.0), new THREE.MeshBasicMaterial({map:shadowBlobTex, transparent:true, depthWrite:false}));
shadowBlob.rotation.x = -Math.PI/2;
shadowBlob.position.y = 0.03;
car.add(shadowBlob);

const minimapCanvas = document.getElementById('minimap');
const mctx = minimapCanvas.getContext('2d');
function resizeMinimap(){ minimapCanvas.width = 120; minimapCanvas.height = 120; }
resizeMinimap();
function drawMinimap(){
  const scale = 120/(CITY_HALF*2+10);
  mctx.clearRect(0,0,120,120);
  mctx.fillStyle = 'rgba(6,10,18,0.4)'; mctx.fillRect(0,0,120,120);
  mctx.strokeStyle = 'rgba(150,170,190,0.35)'; mctx.lineWidth=1;
  streetCoords.forEach(c=>{
    const cx = 60 + c*scale;
    mctx.beginPath(); mctx.moveTo(cx,0); mctx.lineTo(cx,120); mctx.stroke();
    mctx.beginPath(); mctx.moveTo(0,cx); mctx.lineTo(120,cx); mctx.stroke();
  });
  bayDefs.forEach((b, idx)=>{
    const bx = 60 + b.x*scale, bz = 60 + b.z*scale;
    mctx.fillStyle = completedBays.has(b.key) ? '#39ff9c' : (idx===activeBayIdx ? '#ffb454' : '#4d5b70');
    mctx.beginPath(); mctx.arc(bx,bz,4,0,Math.PI*2); mctx.fill();
  });
  const px = 60 + carState.x*scale, pz = 60 + carState.z*scale;
  mctx.save();
  mctx.translate(px,pz); mctx.rotate(carState.heading);
  mctx.fillStyle = '#4ff0ff';
  mctx.beginPath(); mctx.moveTo(0,-5); mctx.lineTo(4,4); mctx.lineTo(-4,4); mctx.closePath(); mctx.fill();
  mctx.restore();
}

let crashCooldown = 0;
let cameraShake = 0;
const crashParticles = [];

let skidTimer = 0;
const skidMarks = [];
const skidMat = new THREE.MeshBasicMaterial({color:0x0a0a0a, transparent:true, opacity:0.4, depthWrite:false});
const SKID_CAP = isMobile ? 30 : 70;
function spawnSkid(x,z,heading){
  [-1.06,1.06].forEach(lx=>{
    const wx = x + lx*Math.cos(heading) + (-1.3)*Math.sin(heading);
    const wz = z - lx*Math.sin(heading) + (-1.3)*Math.cos(heading);
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.16,0.55), skidMat.clone());
    mark.rotation.x = -Math.PI/2;
    mark.rotation.z = -heading;
    mark.position.set(wx, 0.02, wz);
    scene.add(mark);
    skidMarks.push({mesh:mark, life:0});
  });
  while(skidMarks.length > SKID_CAP){
    const old = skidMarks.shift();
    scene.remove(old.mesh);
    old.mesh.material.dispose();
  }
}
function hitsBuilding(x,z){
  const r = 1.35;
  return buildingColliders.some(b=>{
    const nx = Math.max(b.minX, Math.min(x, b.maxX));
    const nz = Math.max(b.minZ, Math.min(z, b.maxZ));
    const dx = x-nx, dz = z-nz;
    return (dx*dx + dz*dz) < r*r;
  });
}
function spawnCrashFX(x,z){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for(let i=0;i<16;i++){
    const mat=new THREE.MeshBasicMaterial({color:i%2?0xff8c3a:0xffe06a});
    const bit=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.08,0.22),mat);
    bit.position.set(x+(Math.random()-0.5)*1.2,0.35+Math.random()*0.7,z+(Math.random()-0.5)*1.2);
    bit.userData={vx:(Math.random()-0.5)*5,vy:2+Math.random()*3,vz:(Math.random()-0.5)*5,life:0};
    scene.add(bit); crashParticles.push(bit);
  }
  for(let i=0;i<5;i++){
    const smoke=new THREE.Mesh(new THREE.SphereGeometry(0.18+Math.random()*0.16,8,8),new THREE.MeshBasicMaterial({color:0x737b80,transparent:true,opacity:0.32}));
    smoke.position.set(x+(Math.random()-0.5)*0.7,0.4+Math.random()*0.5,z+(Math.random()-0.5)*0.7);
    smoke.userData={vx:(Math.random()-0.5),vy:1+Math.random()*1.3,vz:(Math.random()-0.5),life:0,smoke:true};
    scene.add(smoke); crashParticles.push(smoke);
  }
  cameraShake=0.3;
  showToast('<b>CRASH</b><br>Building impact — car stopped');
}
function resolveBuildingCollision(prevX,prevZ){
  if(hitsBuilding(carState.x,carState.z)){
    carState.x=prevX; carState.z=prevZ;
    carState.speed=-Math.abs(carState.speed)*0.15;
    if(crashCooldown<=0){
      crashCooldown=0.5;
      spawnCrashFX(prevX + Math.sin(carState.heading)*1.2, prevZ + Math.cos(carState.heading)*2.0);
      car.rotation.z=(Math.random()-0.5)*0.07;
    }
    return true;
  }
  return false;
}

const carState = {x:-10, z:-50, heading:0, speed:0};
const keys = {up:false, down:false, left:false, right:false};
const MAXSPEED = 13, REVSPEED = 6, ACCEL = 18, TURN_RATE = 2.5, WORLD_BOUND = CITY_HALF+8;

window.addEventListener('keydown', (e)=>{
  if(['ArrowUp','w','W'].includes(e.key)) keys.up = true;
  if(['ArrowDown','s','S',' ','Spacebar'].includes(e.key)) keys.down = true;
  if(['ArrowLeft','a','A'].includes(e.key)) keys.left = true;
  if(['ArrowRight','d','D'].includes(e.key)) keys.right = true;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Spacebar'].includes(e.key)) e.preventDefault();
});
window.addEventListener('keyup', (e)=>{
  if(['ArrowUp','w','W'].includes(e.key)) keys.up = false;
  if(['ArrowDown','s','S',' ','Spacebar'].includes(e.key)) keys.down = false;
  if(['ArrowLeft','a','A'].includes(e.key)) keys.left = false;
  if(['ArrowRight','d','D'].includes(e.key)) keys.right = false;
});
function bindTouch(id, key){
  const el = document.getElementById(id);
  el.addEventListener('touchstart',(e)=>{ e.preventDefault(); keys[key]=true; },{passive:false});
  el.addEventListener('touchend',(e)=>{ e.preventDefault(); keys[key]=false; },{passive:false});
  el.addEventListener('mousedown',()=> keys[key]=true);
  el.addEventListener('mouseup',()=> keys[key]=false);
  el.addEventListener('mouseleave',()=> keys[key]=false);
}
bindTouch('btn-up','up'); bindTouch('btn-down','down'); bindTouch('btn-left','left'); bindTouch('btn-right','right');

let parkDwell = 0;
let revisitDwell = 0;
let revisitKey = null;
const parkHint = document.getElementById('park-hint');
const hudSpeedEl = document.getElementById('hud-speed');
const speedFxEl = document.getElementById('speed-fx');
const compassArrowEl = document.getElementById('compass-arrow');
const compassDistEl = document.getElementById('compass-dist');

const clock = new THREE.Clock();
let frameCount = 0;
function animate(){
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  frameCount++;

  if(gameStarted && !inputLocked){
    let accel = 0;
    if(keys.up) accel = ACCEL;
    else if(keys.down) accel = -ACCEL*0.7;
    else accel = -Math.sign(carState.speed) * ACCEL * 0.6;

    carState.speed += accel*dt;
    carState.speed = Math.max(-REVSPEED, Math.min(MAXSPEED, carState.speed));
    if(!keys.up && !keys.down && Math.abs(carState.speed) < 0.3) carState.speed = 0;

    const turnFactor = Math.min(Math.abs(carState.speed)/4, 1);
    if(keys.left) carState.heading += TURN_RATE*dt*turnFactor*(carState.speed>=0?1:-1);
    if(keys.right) carState.heading -= TURN_RATE*dt*turnFactor*(carState.speed>=0?1:-1);

    if((keys.left||keys.right) && Math.abs(carState.speed) > 6.5){
      skidTimer -= dt;
      if(skidTimer <= 0){
        skidTimer = isMobile ? 0.09 : 0.05;
        spawnSkid(carState.x, carState.z, carState.heading);
      }
    }

    const fwd = new THREE.Vector3(Math.sin(carState.heading), 0, Math.cos(carState.heading));
    const prevX = carState.x, prevZ = carState.z;
    carState.x += fwd.x * carState.speed * dt;
    carState.z += fwd.z * carState.speed * dt;
    carState.x = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, carState.x));
    carState.z = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, carState.z));
    resolveBuildingCollision(prevX,prevZ);

    car.position.set(carState.x, 0, carState.z);
    car.rotation.y = carState.heading;

    car.userData.wheels.forEach(w=>{ w.children[0].rotation.x += carState.speed*dt*2.2; w.children[1].rotation.x += carState.speed*dt*2.2; });

    hudSpeedEl.textContent = Math.round(Math.abs(carState.speed)*11) + ' km/h';
    speedFxEl.style.opacity = Math.max(0, (Math.abs(carState.speed) - MAXSPEED*0.55) / (MAXSPEED*0.45));

    const camDist = 8, camHeight = 4.2;
    const desired = new THREE.Vector3(
      carState.x - fwd.x*camDist,
      camHeight,
      carState.z - fwd.z*camDist
    );
    camera.position.lerp(desired, 1 - Math.pow(0.001, dt));
    const lookTarget = new THREE.Vector3(carState.x + fwd.x*3, 0.8, carState.z + fwd.z*3);
    camera.lookAt(lookTarget);

    if(activeBayIdx < bayOrder.length){
      const key = bayOrder[activeBayIdx];
      const def = bayDefs.find(b=> b.key===key);
      const dx = def.x - carState.x, dz = def.z - carState.z;
      const dist = Math.sqrt(dx*dx+dz*dz);
      const targetAngle = Math.atan2(dx,dz);
      let rel = targetAngle - carState.heading;
      rel = Math.atan2(Math.sin(rel), Math.cos(rel));
      compassArrowEl.style.transform = 'rotate(' + (rel*180/Math.PI) + 'deg)';
      compassDistEl.textContent = Math.round(dist) + 'm away';

      if(dist < 3.2 && Math.abs(carState.speed) < 1.3){
        parkDwell += dt;
        parkHint.textContent = 'HOLD STILL TO PARK…';
        parkHint.classList.add('show');
        if(parkDwell > 0.55){
          parkDwell = 0;
          parkHint.classList.remove('show');
          completeBay(key);
        }
      } else {
        parkDwell = 0;
        parkHint.classList.remove('show');
      }
    }

    /* revisit a completed bay by parking near it again */
    let nearCompletedKey = null;
    for(const b of bayDefs){
      if(!completedBays.has(b.key)) continue;
      const rdx = b.x - carState.x, rdz = b.z - carState.z;
      if(Math.sqrt(rdx*rdx + rdz*rdz) < 3.2){ nearCompletedKey = b.key; break; }
    }
    if(nearCompletedKey && Math.abs(carState.speed) < 1.3){
      if(revisitKey !== nearCompletedKey){ revisitKey = nearCompletedKey; revisitDwell = 0; }
      revisitDwell += dt;
      parkHint.textContent = 'HOLD STILL TO REVISIT…';
      parkHint.classList.add('show');
      if(revisitDwell > 2.2){
        revisitDwell = 0;
        revisitKey = null;
        parkHint.classList.remove('show');
        parkHint.textContent = 'HOLD STILL TO PARK…';
        reopenBayInfo(nearCompletedKey);
      }
    } else {
      revisitDwell = 0;
      revisitKey = null;
      parkHint.classList.remove('show');
    }
  }

  bayDefs.forEach((b, idx)=>{
    const m = bayMeshes[b.key];
    const isActive = idx === activeBayIdx;
    const isDone = completedBays.has(b.key);
    const t = clock.elapsedTime;
    let color = 0x555f6e, opacity = 0.5;
    if(isDone){ color = 0x39ff9c; opacity = 0.9; }
    else if(isActive){ color = 0xffb454; opacity = 0.55 + Math.sin(t*4)*0.25; }
    m.ring.material.color.setHex(color);
    m.beam.material.color.setHex(color);
    m.ring.material.opacity = opacity;
    m.ring.scale.setScalar(isActive ? 1 + Math.sin(t*4)*0.08 : 1);
    m.light.color.setHex(color);
    m.light.intensity = isDone ? 1.0 : (isActive ? 1.0+Math.sin(t*4)*0.4 : 0.3);
  });

  clouds.forEach(c=>{
    c.mesh.position.x = c.startX + Math.sin(clock.elapsedTime*0.05*c.speed*10)*40;
  });

  decorShapesList.forEach(s=>{
    s.rotation.y += s.userData.spin;
    s.rotation.x += s.userData.spin*0.6;
    s.position.y = s.userData.baseY + Math.sin(clock.elapsedTime*s.userData.floatSpeed + s.userData.floatOffset)*0.6;
  });

  chimneySmoke.forEach(p=>{
    const t = (clock.elapsedTime*0.4 + p.offset) % 3;
    p.mesh.position.y = p.baseY + t*1.3;
    p.mesh.position.x = p.x + Math.sin(clock.elapsedTime*0.6 + p.offset)*0.15;
    p.mesh.scale.setScalar(1 + t*0.6);
    p.mesh.material.opacity = Math.max(0, 0.35 - t*0.11);
  });

  if(!gameStarted){
    camera.position.set(0, 7, 16);
    camera.lookAt(0,0,0);
  }

  crashCooldown=Math.max(0,crashCooldown-dt);
  for(let i=crashParticles.length-1;i>=0;i--){
    const q=crashParticles[i]; q.userData.life+=dt;
    q.position.x+=q.userData.vx*dt; q.position.y+=q.userData.vy*dt; q.position.z+=q.userData.vz*dt;
    q.userData.vy-=5.5*dt;
    if(q.userData.smoke){ q.scale.multiplyScalar(1+0.9*dt); q.material.opacity=Math.max(0,0.32-q.userData.life*0.3); }
    else { q.rotation.x+=dt*5; q.rotation.z+=dt*6; q.material.opacity=Math.max(0,1-q.userData.life*2.2); }
    if(q.userData.life>0.9){scene.remove(q); crashParticles.splice(i,1);}
  }
  if(cameraShake>0){
    cameraShake=Math.max(0,cameraShake-dt);
    camera.position.x+=(Math.random()-0.5)*cameraShake*0.18;
    camera.position.y+=(Math.random()-0.5)*cameraShake*0.10;
  }

  for(let i=skidMarks.length-1;i>=0;i--){
    const s = skidMarks[i]; s.life += dt;
    if(s.life > 1.2) s.mesh.material.opacity = Math.max(0, 0.4 - (s.life-1.2)*0.15);
    if(s.life > 4.0){ scene.remove(s.mesh); s.mesh.material.dispose(); skidMarks.splice(i,1); }
  }

  if(!isMobile || frameCount % 3 === 0){
    drawMinimap();
  }
  renderer.render(scene, camera);
}
animate();
 
