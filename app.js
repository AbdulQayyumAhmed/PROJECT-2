/**
 * app.js — Main Application Logic
 * DecodeLabS · Project 2 — Data Classification Using AI
 */

'use strict';

/* ---- State ---- */
let state = {
  datasetKey: 'iris',
  dataset: null,
  loaded: false,
  split: null,
  splitRatio: 0.8,
  algoKey: 'knn',
  model: null,
  scaler: null,
  report: null,
  y_pred: null,
  trained: false
};

/* ---- Class Colors ---- */
const CLASS_COLORS = [
  '#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#06b6d4', '#a855f7'
];

/* =================================================================
   HERO CANVAS — Animated scatter plot
   ================================================================= */
(function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const rng = seededRNG(13);

  // Generate fake animated blobs
  const clusters = [
    { cx: 100, cy: 120, color: '#6366f1' },
    { cx: 260, cy: 200, color: '#10b981' },
    { cx: 340, cy: 80,  color: '#f59e0b' }
  ];
  const points = [];
  clusters.forEach(cl => {
    for (let i = 0; i < 40; i++) {
      const angle = rng() * Math.PI * 2;
      const r     = rng() * 55;
      points.push({
        x: cl.cx + Math.cos(angle) * r,
        y: cl.cy + Math.sin(angle) * r,
        vx: (rng()-0.5)*0.4,
        vy: (rng()-0.5)*0.4,
        color: cl.color,
        r: 3 + rng()*3,
        opacity: 0.6 + rng()*0.4
      });
    }
  });

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Background grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

    // Draw decision boundaries (subtle)
    const gradient = ctx.createLinearGradient(0,0,W,H);
    gradient.addColorStop(0,   'rgba(99,102,241,0.03)');
    gradient.addColorStop(0.5, 'rgba(16,185,129,0.03)');
    gradient.addColorStop(1,   'rgba(245,158,11,0.03)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,W,H);

    // Update & draw points
    points.forEach(p => {
      p.x += p.vx + Math.sin(frame * 0.01 + p.y) * 0.1;
      p.y += p.vy + Math.cos(frame * 0.01 + p.x) * 0.1;
      if (p.x < 20 || p.x > W-20) p.vx *= -1;
      if (p.y < 20 || p.y > H-20) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = p.color + Math.floor(p.opacity * 255).toString(16).padStart(2,'0');
      ctx.fill();

      // Glow
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI*2);
      ctx.fillStyle = p.color + '18';
      ctx.fill();
    });

    // Draw animated decision line
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6,4]);
    ctx.beginPath();
    const lineX = 175 + Math.sin(frame * 0.02) * 15;
    ctx.moveTo(lineX, 0); ctx.lineTo(lineX, H);
    ctx.stroke();
    ctx.beginPath();
    const lineY = 145 + Math.cos(frame * 0.015) * 12;
    ctx.moveTo(0, lineY); ctx.lineTo(W, lineY);
    ctx.stroke();
    ctx.restore();

    // Labels
    ['Setosa','Versicolor','Virginica'].forEach((name, i) => {
      ctx.fillStyle = CLASS_COLORS[i] + 'cc';
      ctx.font = '600 12px Inter, sans-serif';
      ctx.fillText(name, [50, 220, 310][i], [40, H-15, 30][i]);
    });

    frame++;
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ---- Generate background particles ---- */
(function spawnParticles() {
  const container = document.getElementById('bgParticles');
  if (!container) return;
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    const size = 1 + Math.random() * 2;
    Object.assign(p.style, {
      position: 'absolute',
      width: size + 'px', height: size + 'px',
      borderRadius: '50%',
      background: Math.random() > 0.5 ? '#6366f1' : '#a855f7',
      opacity: 0.2 + Math.random() * 0.3,
      left: Math.random() * 100 + '%',
      top:  Math.random() * 100 + '%',
      animation: `floatBlob ${15 + Math.random()*15}s ease-in-out infinite`,
      animationDelay: -(Math.random() * 20) + 's'
    });
    container.appendChild(p);
  }
})();

/* =================================================================
   STEP 1 — Dataset Selection & Loading
   ================================================================= */
function selectDataset(key) {
  state.datasetKey = key;
  document.querySelectorAll('.dataset-card').forEach(c => c.classList.remove('selected'));
  if (key !== 'custom') {
    document.getElementById('ds-' + key).classList.add('selected');
    previewDataset(key);
  } else {
    document.getElementById('ds-custom').classList.add('selected');
    // For custom, dataset is already stored in DATASETS['custom']
    previewDataset('custom');
  }
}

function handleCSVUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const text = e.target.result;
    const lines = text.split('\n').filter(l => l.trim().length > 0);
    if (lines.length < 2) { toast('⚠ CSV must have a header and data.', 'error'); return; }
    
    // Parse header (assuming last column is Label)
    let headers = lines[0].split(',').map(h => h.trim());
    if (headers.length < 2) { toast('⚠ CSV must have at least 1 feature and 1 label column.', 'error'); return; }
    const featureNames = headers.slice(0, -1);
    
    const X = [];
    const y_raw = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map(p => p.trim());
      if (parts.length === headers.length) {
        const feats = parts.slice(0, -1).map(Number);
        if (feats.some(isNaN)) { toast(`⚠ Invalid number in row ${i+1}`, 'error'); return; }
        X.push(feats);
        y_raw.push(parts[parts.length - 1]);
      }
    }
    
    // Map string labels to integers
    const uniqueLabels = [...new Set(y_raw)].sort();
    const y = y_raw.map(lbl => uniqueLabels.indexOf(lbl));
    
    // Create custom dataset object
    DATASETS['custom'] = {
      name: file.name,
      emoji: '📁',
      featureNames: featureNames,
      classNames: uniqueLabels,
      unit: 'various',
      predDefaults: Array(featureNames.length).fill(0),
      tags: ['Custom', 'Uploaded'],
      X: X,
      y: y
    };
    
    toast(`✅ Loaded ${file.name} (${X.length} rows)`, 'success');
    selectDataset('custom');
  };
  reader.readAsText(file);
}

function previewDataset(key) {
  const ds = DATASETS[key];
  const table = document.getElementById('previewTable');
  const count = document.getElementById('previewCount');
  const n = ds.X.length;
  const showRows = Math.min(8, n);

  count.textContent = `${n} rows × ${ds.featureNames.length + 1} cols`;

  let html = '<thead><tr>';
  html += '<th>#</th>';
  ds.featureNames.forEach(f => html += `<th>${f}</th>`);
  html += '<th>Label</th></tr></thead><tbody>';

  for (let i = 0; i < showRows; i++) {
    html += '<tr>';
    html += `<td>${i+1}</td>`;
    ds.X[i].forEach(v => html += `<td>${v}</td>`);
    html += `<td class="label-cell">${ds.classNames[ds.y[i]]}</td>`;
    html += '</tr>';
  }
  if (n > showRows) {
    html += `<tr><td colspan="${ds.featureNames.length + 2}" style="color:var(--text-muted);text-align:center;padding:8px">… ${n - showRows} more rows</td></tr>`;
  }
  html += '</tbody>';
  table.innerHTML = html;
}

function togglePreview() {
  const wrap = document.getElementById('previewTableWrap');
  const btn  = document.getElementById('previewToggleBtn');
  if (wrap.style.display === 'none') {
    wrap.style.display = '';
    btn.textContent = '▼';
  } else {
    wrap.style.display = 'none';
    btn.textContent = '▶';
  }
}

function loadDataset() {
  const key = state.datasetKey;
  const ds  = DATASETS[key];
  state.dataset = ds;
  state.loaded  = true;

  // Update hero stats
  animateValue('statDataPoints', ds.X.length);
  animateValue('statFeatures',   ds.featureNames.length);
  animateValue('statClasses',    ds.classNames.length);
  document.getElementById('statAccuracy').textContent = '—';

  // Update split counts
  updateSplitCounts();

  // Unlock step 2
  unlockSection('splitSection', 'splitLock');
  markStepDone(1);
  markStepActive(2);

  toast(`✅ Loaded "${ds.name}" — ${ds.X.length} samples`, 'success');
  document.getElementById('splitSection').scrollIntoView({ behavior:'smooth', block:'start' });
}

// Auto-preview on load
previewDataset('iris');

/* =================================================================
   STEP 2 — Train / Test Split
   ================================================================= */
function updateSplit(val) {
  const train = parseInt(val);
  const test  = 100 - train;
  document.getElementById('trainPct').textContent = train + '%';
  document.getElementById('testPct').textContent  = test  + '%';
  document.getElementById('splitTrainBar').style.width  = train + '%';
  document.getElementById('splitTrainBar').textContent  = train + '%';
  document.getElementById('splitTestBar').style.width   = test  + '%';
  document.getElementById('splitTestBar').textContent   = test  + '%';
  state.splitRatio = train / 100;
  updateSplitCounts();
}

function updateSplitCounts() {
  if (!state.dataset) return;
  const n = state.dataset.X.length;
  const trainN = Math.round(n * state.splitRatio);
  const testN  = n - trainN;
  document.getElementById('trainCount').textContent = trainN;
  document.getElementById('testCount').textContent  = testN;
}

function splitData() {
  if (!state.loaded) { toast('⚠ Load a dataset first.', 'error'); return; }
  const ds = state.dataset;
  state.split = trainTestSplit(ds.X, ds.y, 1 - state.splitRatio);

  toast(`✅ Split complete — ${state.split.X_train.length} train, ${state.split.X_test.length} test`, 'success');
  unlockSection('trainSection', 'trainLock');
  markStepDone(2);
  markStepActive(3);
  document.getElementById('trainSection').scrollIntoView({ behavior:'smooth', block:'start' });
}

/* =================================================================
   STEP 3 — Train Model
   ================================================================= */
function selectAlgo(key) {
  state.algoKey = key;
  document.querySelectorAll('.algo-card').forEach(c => c.classList.remove('selected'));
  document.getElementById('algo-' + key).classList.add('selected');
}

async function trainModel() {
  if (!state.split) { toast('⚠ Split data first.', 'error'); return; }

  const progressPanel = document.getElementById('trainProgress');
  progressPanel.style.display = 'block';

  const steps = [
    { msg: '📦 Normalizing features...', pct: 15 },
    { msg: '🔧 Initializing model parameters...', pct: 30 },
    { msg: '🔄 Running training iterations...', pct: 60 },
    { msg: '📊 Computing class probabilities...', pct: 80 },
    { msg: '✅ Model training complete!', pct: 100, ok: true }
  ];

  const logEl = document.getElementById('progressLog');
  logEl.innerHTML = '';

  for (let step of steps) {
    await delay(280 + Math.random() * 200);
    setProgress(step.pct, step.msg);
    const line = document.createElement('div');
    line.className = 'log-line ' + (step.ok ? 'log-ok' : 'log-info');
    line.textContent = `> ${step.msg}`;
    logEl.appendChild(line);
    logEl.scrollTop = logEl.scrollHeight;
  }

  // Normalize
  const { X_train_s, X_test_s, scale } = normalize(
    state.split.X_train, state.split.X_test
  );
  state.scaler = { scale };

  // Build model
  let model;
  const ds = state.dataset;
  switch (state.algoKey) {
    case 'knn': {
      const k = parseInt(document.getElementById('knnK').textContent);
      model = new KNNClassifier(k);
      break;
    }
    case 'dt': {
      const d = parseInt(document.getElementById('dtDepth').textContent);
      model = new DecisionTreeClassifier(d);
      break;
    }
    case 'nb': {
      const s = parseFloat(document.getElementById('nbSmooth').textContent);
      model = new NaiveBayesClassifier(s);
      break;
    }
    case 'lr': {
      const it = parseInt(document.getElementById('lrIter').textContent);
      model = new LogisticRegressionClassifier(it, 0.1);
      break;
    }
  }

  await delay(100);
  model.fit(X_train_s, state.split.y_train);
  state.model = model;

  const y_pred = model.predict(X_test_s);
  state.y_pred = y_pred;

  const report = classificationReport(state.split.y_test, y_pred, ds.classNames.map((_,i)=>i));
  state.report = report;

  const macro = macroAverage(report);
  state.trained = true;

  // Show results
  unlockSection('resultsSection', 'resultsLock');
  markStepDone(3);
  markStepActive(4);
  markStepDone(4);

  showResults(report, macro, y_pred, X_test_s, ds);

  toast(`🎯 Accuracy: ${(report.accuracy * 100).toFixed(1)}%`, 'success');
  document.getElementById('resultsSection').scrollIntoView({ behavior:'smooth', block:'start' });
}

function setProgress(pct, label) {
  document.getElementById('progressBar').style.width = pct + '%';
  document.getElementById('progressPct').textContent = pct + '%';
  document.getElementById('progressLabel').textContent = label;
}

/* =================================================================
   STEP 4 — Results & Visualizations
   ================================================================= */
function showResults(report, macro, y_pred, X_test_s, ds) {
  const acc  = report.accuracy;
  const prec = macro.precision;
  const rec  = macro.recall;
  const f1   = macro.f1;

  // Hero stat
  animateValue('statAccuracy', Math.round(acc*1000)/10, '%');

  // Metric rings
  animateRing('ringAccuracy',  acc,  'accuracyVal',  formatPct(acc));
  animateRing('ringPrecision', prec, 'precisionVal', formatPct(prec));
  animateRing('ringRecall',    rec,  'recallVal',    formatPct(rec));
  animateRing('ringF1',        f1,   'f1Val',        formatPct(f1));

  // Accuracy sub-label
  const correct = y_pred.filter((p,i) => p === state.split.y_test[i]).length;
  document.getElementById('accuracySub').textContent =
    `${correct} / ${y_pred.length} correct`;

  // Confusion matrix
  renderConfusionMatrix(state.split.y_test, y_pred, ds);

  // Scatter plot
  renderScatterPlot(X_test_s, state.split.y_test, y_pred, ds);

  // Classification report table
  renderClassReport(report, ds);

  // Prediction panel
  renderPredictPanel(ds);
}

/* ---- Confusion Matrix ---- */
function renderConfusionMatrix(y_true, y_pred, ds) {
  const n = ds.classNames.length;
  const mat = confusionMatrix(y_true, y_pred, ds.classNames.map((_,i)=>i));
  const maxVal = Math.max(...mat.flat());

  const wrap = document.getElementById('confusionMatrix');

  // Column headers
  let html = `<div style="display:grid;grid-template-columns:60px repeat(${n},1fr);gap:4px;margin-bottom:4px">`;
  html += `<div class="cm-axis-label" style="font-size:0.65rem">Actual →<br>Pred ↓</div>`;
  ds.classNames.forEach((name,j) => {
    html += `<div class="cm-header-cell" style="color:${CLASS_COLORS[j]}">${name.split(' ')[0]}</div>`;
  });
  html += '</div>';

  // Rows
  for (let i = 0; i < n; i++) {
    html += `<div style="display:grid;grid-template-columns:60px repeat(${n},1fr);gap:4px;margin-bottom:4px">`;
    html += `<div class="cm-header-cell" style="color:${CLASS_COLORS[i]};font-size:0.68rem">${ds.classNames[i].split(' ')[0]}</div>`;
    for (let j = 0; j < n; j++) {
      const val = mat[i][j];
      const ratio = maxVal > 0 ? val / maxVal : 0;
      const cls = i === j ? 'cm-correct' : 'cm-wrong';
      const opacity = i === j ? 0.4 + ratio * 0.6 : ratio * 0.5;
      const bg = i === j
        ? `rgba(99,102,241,${opacity})`
        : `rgba(244,63,94,${opacity})`;
      html += `<div class="cm-cell" style="background:${bg}" title="Actual ${ds.classNames[i]}, Predicted ${ds.classNames[j]}: ${val}">${val}</div>`;
    }
    html += '</div>';
  }
  wrap.innerHTML = html;
}

/* ---- Scatter Plot ---- */
function renderScatterPlot(X_test_s, y_test, y_pred, ds) {
  const canvas = document.getElementById('scatterChart');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const PADX = 40, PADY = 30;

  const pts2d = project2D(X_test_s);
  const xs = pts2d.map(p => p[0]);
  const ys = pts2d.map(p => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const rx = (maxX - minX) || 1, ry = (maxY - minY) || 1;

  const toCanvas = (x, y) => [
    PADX + ((x - minX) / rx) * (W - 2*PADX),
    H - PADY - ((y - minY) / ry) * (H - 2*PADY)
  ];

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(5,5,15,0.5)';
  ctx.fillRect(0,0,W,H);

  // Grid
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i=0;i<=5;i++) {
    const gx = PADX + (i/5)*(W-2*PADX);
    ctx.beginPath(); ctx.moveTo(gx,PADY); ctx.lineTo(gx,H-PADY); ctx.stroke();
    const gy = PADY + (i/5)*(H-2*PADY);
    ctx.beginPath(); ctx.moveTo(PADX,gy); ctx.lineTo(W-PADX,gy); ctx.stroke();
  }

  // Draw points
  pts2d.forEach(([x,y], i) => {
    const [cx,cy] = toCanvas(x,y);
    const trueLabel = y_test[i];
    const predLabel = y_pred[i];
    const correct = trueLabel === predLabel;
    const color = CLASS_COLORS[trueLabel] || '#fff';

    // Glow for correct
    if (correct) {
      ctx.beginPath(); ctx.arc(cx,cy,8,0,Math.PI*2);
      ctx.fillStyle = color + '30'; ctx.fill();
    }

    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI*2);
    ctx.fillStyle = color + 'cc';
    ctx.fill();

    if (!correct) {
      // X mark for wrong
      ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx-4,cy-4); ctx.lineTo(cx+4,cy+4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx+4,cy-4); ctx.lineTo(cx-4,cy+4); ctx.stroke();
    }
  });

  // Legend
  ds.classNames.forEach((name, i) => {
    const lx = PADX, ly = PADY + i * 20;
    ctx.beginPath(); ctx.arc(lx+6, ly+4, 5, 0, Math.PI*2);
    ctx.fillStyle = CLASS_COLORS[i] + 'cc'; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '11px Inter, sans-serif';
    ctx.fillText(name.split(' ')[0], lx+16, ly+9);
  });

  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.font = '10px Inter, sans-serif';
  ctx.fillText('● correct  ✗ wrong', W - 120, H - 10);
}

/* ---- Classification Report ---- */
function renderClassReport(report, ds) {
  const el = document.getElementById('classReport');
  let html = '<div class="report-row report-header" style="grid-template-columns:1fr 70px 70px 70px 50px">'
    + '<div>Class</div><div>Prec</div><div>Recall</div><div>F1</div><div>Sup</div></div>';

  report.per_class.forEach((row, i) => {
    const name = ds.classNames[i] || `Class ${i}`;
    html += `<div class="report-row" style="grid-template-columns:1fr 70px 70px 70px 50px;align-items:center">`;
    html += `<div><div class="report-class" style="color:${CLASS_COLORS[i]}">${name}</div>
              <div class="report-bar" style="width:${row.f1*100}%;margin-top:4px"></div></div>`;
    html += `<div class="report-val">${formatPct(row.precision)}</div>`;
    html += `<div class="report-val">${formatPct(row.recall)}</div>`;
    html += `<div class="report-val">${formatPct(row.f1)}</div>`;
    html += `<div class="report-val">${row.support}</div>`;
    html += '</div>';
  });

  const macro = macroAverage(report);
  html += `<div class="report-row" style="grid-template-columns:1fr 70px 70px 70px 50px;border-top:1px solid rgba(99,102,241,0.3);margin-top:6px;padding-top:6px">`;
  html += `<div style="color:var(--text-secondary);font-weight:700">Avg / Total</div>`;
  html += `<div class="report-val">${formatPct(macro.precision)}</div>`;
  html += `<div class="report-val">${formatPct(macro.recall)}</div>`;
  html += `<div class="report-val">${formatPct(macro.f1)}</div>`;
  html += `<div class="report-val">${report.per_class.reduce((s,r)=>s+r.support,0)}</div>`;
  html += '</div>';
  el.innerHTML = html;
}

/* ---- Prediction Panel ---- */
function renderPredictPanel(ds) {
  const el = document.getElementById('predictPanel');
  let html = '<div class="predict-input-grid">';
  ds.featureNames.forEach((f, i) => {
    const def = ds.predDefaults ? ds.predDefaults[i] : 0;
    html += `<div class="predict-input-item">
      <label>${f}</label>
      <input type="number" id="pred_f${i}" value="${def}" step="0.1"/>
    </div>`;
  });
  html += '</div>';
  html += `<button class="btn-predict" onclick="runPrediction()">🔮 Predict Class</button>`;
  html += `<div id="predictResult"></div>`;
  el.innerHTML = html;
}

function runPrediction() {
  if (!state.model || !state.scaler) return;
  const ds = state.dataset;
  const n = ds.featureNames.length;
  const raw = [];
  for (let i = 0; i < n; i++) {
    const v = parseFloat(document.getElementById('pred_f' + i).value);
    if (isNaN(v)) { toast('⚠ Enter valid numbers.', 'error'); return; }
    raw.push(v);
  }

  // Scale using training data scaler
  const scaled = state.scaler.scale([raw]);
  const probas = state.model.predictProba(scaled)[0];
  const predIdx = probas.indexOf(Math.max(...probas));
  const conf = probas[predIdx];

  const res = document.getElementById('predictResult');
  res.innerHTML = `<div class="predict-result">
    <div class="predict-class" style="color:${CLASS_COLORS[predIdx]}">
      ${ds.emoji || '🔮'} ${ds.classNames[predIdx]}
    </div>
    <div class="predict-conf">Confidence: ${formatPct(conf)}</div>
    <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;justify-content:center">
      ${ds.classNames.map((name,i) => `
        <div style="font-size:0.7rem;color:var(--text-muted)">
          ${name.split(' ')[0]}: <span style="color:${CLASS_COLORS[i]}">${formatPct(probas[i])}</span>
        </div>`).join('')}
    </div>
  </div>`;
}

/* =================================================================
   Utility Functions
   ================================================================= */
function animateRing(ringId, value, valId, displayText) {
  const ring   = document.getElementById(ringId);
  const valEl  = document.getElementById(valId);
  if (!ring || !valEl) return;
  const circumference = 2 * Math.PI * 32; // r=32
  const target = circumference * (1 - value);
  valEl.textContent = displayText;

  let current = circumference;
  const step = (target - current) / 40;
  let frame = 0;
  const anim = () => {
    current += step;
    ring.style.strokeDashoffset = current;
    if (++frame < 40) requestAnimationFrame(anim);
    else ring.style.strokeDashoffset = target;
  };
  requestAnimationFrame(anim);
}

function animateValue(elId, target, suffix = '') {
  const el = document.getElementById(elId);
  if (!el) return;
  let cur = 0;
  const steps = 30;
  const inc = target / steps;
  let i = 0;
  const timer = setInterval(() => {
    cur += inc;
    el.textContent = (typeof target === 'number' && !suffix.includes('.'))
      ? Math.round(cur) + suffix
      : cur.toFixed(1) + suffix;
    if (++i >= steps) {
      clearInterval(timer);
      el.textContent = target + suffix;
    }
  }, 25);
}

function formatPct(v) { return (v * 100).toFixed(1) + '%'; }

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

function unlockSection(sectionId, lockId) {
  const section = document.getElementById(sectionId);
  const lock    = document.getElementById(lockId);
  section.classList.remove('locked');
  section.classList.add('unlocked');
  if (lock) lock.style.display = 'none';
}

function markStepDone(n) {
  const card = document.getElementById('step' + n + 'Card');
  if (card) { card.classList.remove('active'); card.classList.add('done'); }
}
function markStepActive(n) {
  const card = document.getElementById('step' + n + 'Card');
  if (card) card.classList.add('active');
}

function toast(msg, type = '') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.className = 'toast' + (type ? ' toast-' + type : '');
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

/* ---- Reset ---- */
function resetAll() {
  state = { datasetKey:'iris', dataset:null, loaded:false, split:null,
    splitRatio:0.8, algoKey:'knn', model:null, scaler:null,
    report:null, y_pred:null, trained:false };

  ['splitSection','trainSection','resultsSection'].forEach(id => {
    const el = document.getElementById(id);
    el.classList.add('locked'); el.classList.remove('unlocked');
  });
  ['splitLock','trainLock','resultsLock'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = '';
  });
  [1,2,3,4].forEach(n => {
    const card = document.getElementById('step' + n + 'Card');
    if (card) { card.classList.remove('done','active'); }
  });
  document.getElementById('step1Card').classList.add('active');
  document.getElementById('statAccuracy').textContent = '—';
  document.getElementById('statDataPoints').textContent = '—';
  document.getElementById('statFeatures').textContent = '—';
  document.getElementById('statClasses').textContent = '—';
  document.getElementById('trainProgress').style.display = 'none';
  selectDataset('iris');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  toast('🔄 Reset complete', '');
}

/* ---- Download Report ---- */
function downloadReport() {
  if (!state.report) { toast('⚠ Train a model first.', 'error'); return; }
  const ds = state.dataset;
  const macro = macroAverage(state.report);
  const algoNames = { knn:'K-Nearest Neighbors', dt:'Decision Tree', nb:'Naïve Bayes', lr:'Logistic Regression' };

  let txt = `====================================================\n`;
  txt += `  DecodeLabS — Project 2: Data Classification\n`;
  txt += `====================================================\n\n`;
  txt += `Dataset   : ${ds.name} (${ds.emoji})\n`;
  txt += `Samples   : ${ds.X.length}\n`;
  txt += `Features  : ${ds.featureNames.join(', ')}\n`;
  txt += `Classes   : ${ds.classNames.join(', ')}\n`;
  txt += `Algorithm : ${algoNames[state.algoKey]}\n`;
  txt += `Train/Test: ${Math.round(state.splitRatio*100)}% / ${100-Math.round(state.splitRatio*100)}%\n\n`;
  txt += `── RESULTS ─────────────────────────────────────────\n`;
  txt += `Accuracy  : ${formatPct(state.report.accuracy)}\n`;
  txt += `Precision : ${formatPct(macro.precision)}\n`;
  txt += `Recall    : ${formatPct(macro.recall)}\n`;
  txt += `F1 Score  : ${formatPct(macro.f1)}\n\n`;
  txt += `── PER-CLASS REPORT ─────────────────────────────────\n`;
  state.report.per_class.forEach((row, i) => {
    txt += `${ds.classNames[i].padEnd(20)} Prec:${formatPct(row.precision).padStart(7)}  Recall:${formatPct(row.recall).padStart(7)}  F1:${formatPct(row.f1).padStart(7)}  Support:${row.support}\n`;
  });
  txt += `\nGenerated: ${new Date().toLocaleString()}\n`;

  const blob = new Blob([txt], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `classification_report_${state.datasetKey}_${state.algoKey}.txt`;
  a.click();
  toast('⬇ Report downloaded!', 'success');
}
