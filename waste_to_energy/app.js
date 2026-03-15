// ============================================================
// WASTE CLASSIFICATION MAPPING
// Maps COCO-SSD detected objects → waste categories
// ============================================================
const WASTE_MAP = {
  // Plastic
  'bottle':       { category: 'Plastic',  color: '#42a5f5', energy: 35,  weight: 0.025 },
  'cup':          { category: 'Plastic',  color: '#42a5f5', energy: 32,  weight: 0.01  },
  'bowl':         { category: 'Plastic',  color: '#42a5f5', energy: 32,  weight: 0.03  },
  'frisbee':      { category: 'Plastic',  color: '#42a5f5', energy: 35,  weight: 0.15  },
  'vase':         { category: 'Plastic',  color: '#42a5f5', energy: 32,  weight: 0.1   },
  'toothbrush':   { category: 'Plastic',  color: '#42a5f5', energy: 35,  weight: 0.02  },
  'umbrella':     { category: 'Plastic',  color: '#42a5f5', energy: 30,  weight: 0.3   },
  'handbag':      { category: 'Plastic',  color: '#42a5f5', energy: 28,  weight: 0.4   },
  'backpack':     { category: 'Plastic',  color: '#42a5f5', energy: 28,  weight: 0.5   },
  'suitcase':     { category: 'Plastic',  color: '#42a5f5', energy: 30,  weight: 1.5   },
  // Metal
  'fork':         { category: 'Metal',    color: '#78909c', energy: 0,   weight: 0.04  },
  'knife':        { category: 'Metal',    color: '#78909c', energy: 0,   weight: 0.05  },
  'spoon':        { category: 'Metal',    color: '#78909c', energy: 0,   weight: 0.03  },
  'scissors':     { category: 'Metal',    color: '#78909c', energy: 0,   weight: 0.06  },
  // Organic
  'banana':       { category: 'Organic',  color: '#66bb6a', energy: 4.5, weight: 0.12  },
  'apple':        { category: 'Organic',  color: '#66bb6a', energy: 4.5, weight: 0.18  },
  'orange':       { category: 'Organic',  color: '#66bb6a', energy: 4.5, weight: 0.15  },
  'broccoli':     { category: 'Organic',  color: '#66bb6a', energy: 4.5, weight: 0.3   },
  'carrot':       { category: 'Organic',  color: '#66bb6a', energy: 4.5, weight: 0.08  },
  'sandwich':     { category: 'Organic',  color: '#66bb6a', energy: 5,   weight: 0.2   },
  'pizza':        { category: 'Organic',  color: '#66bb6a', energy: 5,   weight: 0.3   },
  'donut':        { category: 'Organic',  color: '#66bb6a', energy: 5,   weight: 0.08  },
  'cake':         { category: 'Organic',  color: '#66bb6a', energy: 5,   weight: 0.15  },
  'hot dog':      { category: 'Organic',  color: '#66bb6a', energy: 5,   weight: 0.12  },
  'potted plant': { category: 'Organic',  color: '#66bb6a', energy: 4,   weight: 0.5   },
  // Paper
  'book':         { category: 'Paper',    color: '#a1887f', energy: 16,  weight: 0.4   },
  'tie':          { category: 'Paper',    color: '#a1887f', energy: 14,  weight: 0.05  },
  'kite':         { category: 'Paper',    color: '#a1887f', energy: 15,  weight: 0.1   },
  // Glass
  'wine glass':   { category: 'Glass',    color: '#ce93d8', energy: 0,   weight: 0.15  },
  // E-Waste
  'cell phone':   { category: 'E-Waste',  color: '#ffb74d', energy: 0,   weight: 0.17  },
  'laptop':       { category: 'E-Waste',  color: '#ffb74d', energy: 0,   weight: 2.0   },
  'keyboard':     { category: 'E-Waste',  color: '#ffb74d', energy: 0,   weight: 0.8   },
  'mouse':        { category: 'E-Waste',  color: '#ffb74d', energy: 0,   weight: 0.08  },
  'remote':       { category: 'E-Waste',  color: '#ffb74d', energy: 0,   weight: 0.1   },
  'tv':           { category: 'E-Waste',  color: '#ffb74d', energy: 0,   weight: 8.0   },
  'microwave':    { category: 'E-Waste',  color: '#ffb74d', energy: 0,   weight: 12.0  },
  'oven':         { category: 'E-Waste',  color: '#ffb74d', energy: 0,   weight: 30.0  },
  'toaster':      { category: 'E-Waste',  color: '#ffb74d', energy: 0,   weight: 1.5   },
  'refrigerator': { category: 'E-Waste',  color: '#ffb74d', energy: 0,   weight: 50.0  },
  'hair drier':   { category: 'E-Waste',  color: '#ffb74d', energy: 0,   weight: 0.5   },
  'clock':        { category: 'E-Waste',  color: '#ffb74d', energy: 0,   weight: 0.3   },
};

const CATEGORY_NOTES = {
  'Plastic':  'Incinerable — high calorific value',
  'Metal':    'Recyclable — recover via smelting',
  'Organic':  'Biogas / composting potential',
  'Paper':    'Incinerable — moderate energy',
  'Glass':    'Recyclable — crush & remelt',
  'E-Waste':  'Special processing required',
};


// ============================================================
// APP STATE
// ============================================================
let model       = null;
let video       = null;
let detCanvas   = null;  // overlay canvas (live bounding boxes)
let snapCanvas  = null;  // frozen snapshot background
let detCtx      = null;
let snapCtx     = null;
let isRunning   = false; // live loop running
let isSnapping  = false; // currently processing a snap
let snapMode    = false; // showing frozen snapshot

let frameCount  = 0;
let lastFpsTime = Date.now();


// ============================================================
// INIT
// ============================================================
async function init() {
  const statusEl = document.getElementById('loadingStatus');

  try {
    statusEl.textContent = 'Requesting camera access…';
    video      = document.getElementById('webcam');
    detCanvas  = document.getElementById('detection-canvas');
    snapCanvas = document.getElementById('snapshot-canvas');
    detCtx     = detCanvas.getContext('2d');
    snapCtx    = snapCanvas.getContext('2d');

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 960 } }
    });
    video.srcObject = stream;

    await new Promise(resolve => {
      video.onloadedmetadata = () => { video.play(); resolve(); };
    });

    resizeCanvases();

    statusEl.textContent = 'Loading COCO-SSD model (~5 MB)…';
    model = await cocoSsd.load({ base: 'lite_mobilenet_v2' });

    document.getElementById('loadingScreen').classList.add('hidden');
    isRunning = true;
    detectFrame();

    document.getElementById('captureBtn').addEventListener('click', captureSnapshot);
    document.getElementById('clearBtn').addEventListener('click', returnToLive);

    window.addEventListener('resize', resizeCanvases);

  } catch (err) {
    console.error('Init error:', err);
    document.getElementById('loadingScreen').classList.add('hidden');
    document.getElementById('errorScreen').classList.remove('hidden');
  }
}


// ============================================================
// CANVAS SIZING
// ============================================================
function resizeCanvases() {
  if (!video) return;
  const w = video.videoWidth  || 640;
  const h = video.videoHeight || 480;
  detCanvas.width  = w;
  detCanvas.height = h;
  snapCanvas.width  = w;
  snapCanvas.height = h;
}


// ============================================================
// LIVE DETECTION LOOP
// ============================================================
async function detectFrame() {
  if (!isRunning) return;

  // Skip frame if in snapshot mode or snapping
  if (!snapMode && !isSnapping) {
    const preds = await model.detect(video, 10, 0.35);
    const items = filterAndMap(preds);

    detCtx.clearRect(0, 0, detCanvas.width, detCanvas.height);
    drawBoxes(detCtx, items);
    updateDashboard(items, false);

    frameCount++;
    const now = Date.now();
    if (now - lastFpsTime >= 1000) {
      document.getElementById('fpsCounter').textContent = `${frameCount} FPS`;
      frameCount = 0;
      lastFpsTime = now;
    }
  }

  requestAnimationFrame(detectFrame);
}


// ============================================================
// SNAPSHOT  —  freeze frame + run detection on still image
// ============================================================
async function captureSnapshot() {
  if (isSnapping || !model) return;

  isSnapping = true;
  const btn      = document.getElementById('captureBtn');
  const labelEl  = document.getElementById('captureBtnLabel');
  btn.classList.add('analyzing');
  labelEl.textContent = 'ANALYZING…';

  // 1. Draw current video frame to snapCanvas (true pixels, no CSS flip)
  snapCtx.drawImage(video, 0, 0, snapCanvas.width, snapCanvas.height);

  // 2. Run detection 2× and merge for better recall on a still image
  const [predsA, predsB] = await Promise.all([
    model.detect(snapCanvas, 12, 0.25),  // lower threshold — catch more
    model.detect(snapCanvas, 12, 0.25),
  ]);

  // Merge: keep highest-score prediction per class+position
  const merged = mergeRuns(predsA, predsB);
  const items  = filterAndMap(merged);

  // 3. Draw snapshot image into snapshot canvas (already there), draw boxes on detCanvas
  detCtx.clearRect(0, 0, detCanvas.width, detCanvas.height);
  drawBoxes(detCtx, items);

  // 4. Show snapshot canvas behind (replaces live video visually)
  snapCanvas.style.display = 'block';
  video.style.opacity = '0';

  // 5. Switch UI to snapshot mode
  snapMode = true;
  document.getElementById('cameraSection').classList.add('snap-active');
  document.getElementById('modeBadge').textContent  = '📸 SNAP';
  document.getElementById('modeBadge').classList.add('snapshot');
  document.getElementById('liveLabel').textContent  = 'SNAP';
  document.getElementById('clearBtn').classList.remove('hidden');
  document.getElementById('snapBanner').classList.remove('hidden');

  updateDashboard(items, true);

  btn.classList.remove('analyzing');
  labelEl.textContent = 'SNAP';
  isSnapping = false;
}


// ============================================================
// RETURN TO LIVE MODE
// ============================================================
function returnToLive() {
  snapMode = false;

  snapCanvas.style.display = 'none';
  video.style.opacity = '1';

  document.getElementById('cameraSection').classList.remove('snap-active');
  document.getElementById('modeBadge').textContent  = '● LIVE';
  document.getElementById('modeBadge').classList.remove('snapshot');
  document.getElementById('liveLabel').textContent  = 'LIVE';
  document.getElementById('clearBtn').classList.add('hidden');
  document.getElementById('snapBanner').classList.add('hidden');

  detCtx.clearRect(0, 0, detCanvas.width, detCanvas.height);
  updateDashboard([], false);
}


// ============================================================
// MERGE DETECTION RUNS (de-duplicate by IoU)
// ============================================================
function mergeRuns(a, b) {
  const all = [...a, ...b];
  const kept = [];

  for (const pred of all) {
    const dup = kept.find(k =>
      k.class === pred.class && iou(k.bbox, pred.bbox) > 0.45
    );
    if (dup) {
      // Keep higher-confidence one
      if (pred.score > dup.score) Object.assign(dup, pred);
    } else {
      kept.push({ ...pred });
    }
  }

  return kept.sort((a, b) => b.score - a.score);
}

function iou(a, b) {
  const [ax, ay, aw, ah] = a;
  const [bx, by, bw, bh] = b;
  const ix = Math.max(ax, bx);
  const iy = Math.max(ay, by);
  const iw = Math.min(ax + aw, bx + bw) - ix;
  const ih = Math.min(ay + ah, by + bh) - iy;
  if (iw <= 0 || ih <= 0) return 0;
  const inter = iw * ih;
  return inter / (aw * ah + bw * bh - inter);
}


// ============================================================
// FILTER PREDICTIONS → WASTE ITEMS
// ============================================================
function filterAndMap(preds) {
  return preds
    .filter(p => WASTE_MAP[p.class])
    .map(p => ({ ...p, waste: WASTE_MAP[p.class] }));
}


// ============================================================
// DRAW BOUNDING BOXES ON CANVAS
// ============================================================
function drawBoxes(ctx, items) {
  items.forEach(item => {
    const [x, y, w, h] = item.bbox;
    const color = item.waste.color;
    const conf  = item.score;

    // Dim fill
    ctx.fillStyle = hexToRgba(color, 0.07);
    ctx.fillRect(x, y, w, h);

    // Dashed border
    ctx.strokeStyle = color;
    ctx.lineWidth   = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);

    // Corner accents
    const c = 16;
    ctx.strokeStyle = color;
    ctx.lineWidth   = 2.5;
    [
      [[x, y + c], [x, y], [x + c, y]],
      [[x + w - c, y], [x + w, y], [x + w, y + c]],
      [[x, y + h - c], [x, y + h], [x + c, y + h]],
      [[x + w - c, y + h], [x + w, y + h], [x + w, y + h - c]],
    ].forEach(pts => {
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      ctx.lineTo(...pts[1]);
      ctx.lineTo(...pts[2]);
      ctx.stroke();
    });

    // Confidence bar (thin strip above box)
    const barW = w * conf;
    ctx.fillStyle = hexToRgba(color, 0.5);
    ctx.fillRect(x, y - 3, barW, 2);

    // Label pill
    const label   = `${item.waste.category} · ${Math.round(conf * 100)}%`;
    ctx.font      = 'bold 11px "Syne Mono", monospace';
    const tw      = ctx.measureText(label).width + 14;
    const labelY  = y > 26 ? y - 8 : y + h + 20;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, labelY - 16, tw, 21, 5);
    ctx.fill();

    ctx.fillStyle = '#050e07';
    ctx.fillText(label, x + 7, labelY - 2);
  });
}


// ============================================================
// DASHBOARD UPDATE
// ============================================================
function updateDashboard(items, isSnapshot) {
  const counts = { Plastic: 0, Metal: 0, Organic: 0, Paper: 0, Glass: 0, 'E-Waste': 0 };
  let totalEnergy = 0;

  items.forEach(item => {
    counts[item.waste.category]++;
    totalEnergy += item.waste.energy * item.waste.weight;
  });

  // Update counts + highlight active tiles
  const catMap = {
    Plastic: 'countPlastic', Metal: 'countMetal', Organic: 'countOrganic',
    Paper: 'countPaper', Glass: 'countGlass', 'E-Waste': 'countEwaste'
  };
  document.querySelectorAll('.cat-tile').forEach(tile => {
    const cat   = tile.dataset.cat;
    const count = counts[cat] || 0;
    document.getElementById(catMap[cat]).textContent = count;
    tile.classList.toggle('active', count > 0);
  });

  // Energy
  animateValue('totalEnergy', totalEnergy.toFixed(2), val => `${val} <sub>MJ</sub>`);
  document.getElementById('equivHours').textContent = Math.floor(totalEnergy / 0.04);

  // Detection list
  const list = document.getElementById('detectionsList');

  if (items.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📷</div>
        <p>Point camera at waste items,<br>then tap <strong>SNAP</strong> for a precise analysis.</p>
      </div>`;
    return;
  }

  list.innerHTML = items.map((item, i) => {
    const energy = item.waste.energy * item.waste.weight;
    const energyStr = item.waste.energy > 0 ? `${energy.toFixed(3)} MJ` : '♻️ Recycle';
    const confPct   = Math.round(item.score * 100);
    const confClass = confPct >= 75 ? 'high' : '';

    return `
      <div class="det-card" style="--cat-color:${item.waste.color}; animation-delay:${i * 45}ms">
        <div class="det-dot" style="background:${item.waste.color}"></div>
        <div class="det-info">
          <div class="det-name">${capitalize(item.class)}</div>
          <div class="det-meta">${item.waste.category} · ${CATEGORY_NOTES[item.waste.category]}</div>
        </div>
        <div class="det-conf mono ${confClass}">${confPct}%</div>
        <div class="det-energy mono">${energyStr}</div>
      </div>`;
  }).join('');
}


// ============================================================
// UTILITIES
// ============================================================
function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function animateValue(id, newVal, render) {
  const el = document.getElementById(id);
  el.innerHTML = render(newVal);
}


// ============================================================
// START
// ============================================================
window.addEventListener('load', init);
