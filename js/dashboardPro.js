import { buildReportPdfBlob, triggerBlobDownload } from './pdfExport.js';

const SIM_PRESETS = [
  { id: 'seed_d2c', label: 'Seed D2C ($5k/mo)', spend: 5000, aov: 68, cvr: 1.8, repeat: 18 },
  { id: 'scale_ecom', label: 'Scaling Store ($25k/mo)', spend: 25000, aov: 92, cvr: 2.4, repeat: 24 },
  { id: 'b2b_saas', label: 'B2B / SaaS ($15k/mo)', spend: 15000, aov: 240, cvr: 1.4, repeat: 62 },
];

const CRO_ITEMS = [
  { id: 'fold_outcome', group: 'ABOVE-THE-FOLD CLARITY', label: 'Hero <h1> states exact buyer & outcome in <12 words', impact: 14, priority: 'P0', fix: 'Replace abstract brand slogans with who it is for + measurable result.' },
  { id: 'fold_cta', group: 'ABOVE-THE-FOLD CLARITY', label: 'Primary CTA states action outcome (not "Learn More")', impact: 9, priority: 'P1', fix: 'Use specific action labels like "Start 14-Day Trial" or "Scan Your Store".' },
  { id: 'fold_mobile', group: 'ABOVE-THE-FOLD CLARITY', label: 'Mobile viewport configured & headline fits without overflow', impact: 10, priority: 'P0', fix: 'Keep hero H1 under 44px on mobile with CTA visible before first scroll.' },
  { id: 'fold_og', group: 'ABOVE-THE-FOLD CLARITY', label: 'OpenGraph share image (og:image) configured for dark social', impact: 5, priority: 'P2', fix: 'Add a 1200x630 og:image so WhatsApp & LinkedIn links render rich cards.' },

  { id: 'proof_reviews', group: 'PROOF & RISK REVERSAL', label: 'Verified customer reviews / star count visible near CTA', impact: 13, priority: 'P0', fix: 'Surface 3 concise outcome quotes directly below your primary hero button.' },
  { id: 'proof_guarantee', group: 'PROOF & RISK REVERSAL', label: 'Clear guarantee, return policy, or risk-free trial badge', impact: 11, priority: 'P0', fix: 'Add explicit 30-day guarantee or free trial terms adjacent to checkout/CTA.' },
  { id: 'proof_pricing', group: 'PROOF & RISK REVERSAL', label: 'Transparent pricing & shipping expectations upfront', impact: 8, priority: 'P1', fix: 'Eliminate surprise checkout costs by surfacing tier pricing & delivery dates.' },
  { id: 'proof_visual', group: 'PROOF & RISK REVERSAL', label: 'Concrete before/after or product telemetry visible', impact: 7, priority: 'P1', fix: 'Show quantified proof rather than generic lifestyle stock photography.' },

  { id: 'ret_day3', group: 'RETENTION & REPEAT LOOPS', label: 'Day-3 post-purchase onboarding / usage guide automated', impact: 10, priority: 'P1', fix: 'Send Day-3 setup tips so first-time buyers experience value before churn.' },
  { id: 'ret_day14', group: 'RETENTION & REPEAT LOOPS', label: 'Day-14 personalized check-in or replenishment trigger', impact: 11, priority: 'P0', fix: 'Trigger Day-14 follow-ups instead of waiting for discount broadcasts.' },
  { id: 'ret_bundle', group: 'RETENTION & REPEAT LOOPS', label: 'Subscription, refill, or multi-unit bundle offer active', impact: 9, priority: 'P1', fix: 'Pair first-time SKUs with a 30-day refill or curated upgrade path.' },
  { id: 'ret_cadence', group: 'RETENTION & REPEAT LOOPS', label: 'Weekly creative & headline test cadence (>=3 variants/wk)', impact: 8, priority: 'P2', fix: 'Rotate fresh hooks weekly before paid Meta/TikTok CPA fatigues.' },
];

const CHANNELS = [
  { id: 'meta', name: 'Paid Social (Meta / TikTok)', deliverables: '6 ad hook variants + 2 static angles/wk', fatigueDays: 14, hoursSaved: 5.5 },
  { id: 'reels', name: 'Short-Form Video Scripts', deliverables: '4 founder/UGC 45s scripts + shot lists/wk', fatigueDays: 10, hoursSaved: 4.0 },
  { id: 'email', name: 'Lifecycle Email & SMS Flows', deliverables: 'Day-3 guide, Day-14 check-in & winback drafts', fatigueDays: 30, hoursSaved: 4.5 },
  { id: 'cro', name: 'Landing Page CRO Tests', deliverables: '2 above-the-fold headline & proof variants/wk', fatigueDays: 21, hoursSaved: 3.0 },
  { id: 'linkedin', name: 'Executive LinkedIn Organic', deliverables: '3 founder tear-downs & data posts/wk', fatigueDays: 18, hoursSaved: 3.5 },
];

const proState = {
  spend: 15000,
  aov: 88,
  cvr: 2.1,
  repeat: 22,
  checked: new Set(['fold_mobile', 'proof_pricing', 'ret_bundle']),
  activeChannels: new Set(['meta', 'email', 'cro']),
  lastBrand: 'Your Brand',
  onTrack: () => {},
  onToast: () => {},
};

function fmtUsd(num) {
  const val = Math.round(Number(num) || 0);
  return `$${val.toLocaleString('en-US')}`;
}

function escHtml(str = '') {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

function computeUnitEconomics({ spend, aov, cvr, repeat }) {
  // Assume $1.65 avg blended CPC across paid + organic traffic mix
  const avgCpc = 1.65;
  const monthlyClicks = spend / avgCpc;
  const baseOrders = Math.max(1, monthlyClicks * (cvr / 100));
  const baseRevM1 = baseOrders * aov;
  const repeatFrac = repeat / 100;
  // Cumulative 90-day baseline revenue (Month 1 new + M2/M3 repeats + compounding traffic)
  const baseRev90 = baseRevM1 * 3 + baseOrders * aov * (repeatFrac * 1.45);
  const currentCac = spend / baseOrders;
  const grossMarginRate = 0.62;
  const paybackDays = Math.max(12, Math.round((currentCac / (aov * grossMarginRate * (1 + repeatFrac * 0.55))) * 30));

  // Projected lift from Hero Clarity (+22% relative CVR) & Jammie Follow-Ups (+11 pts repeat rate)
  const liftedCvr = Math.min(9.5, cvr * 1.24);
  const liftedRepeat = Math.min(85, repeat + 11);
  const liftedOrders = Math.max(1, monthlyClicks * (liftedCvr / 100));
  const liftedRevM1 = liftedOrders * aov;
  const liftedRev90 = liftedRevM1 * 3 + liftedOrders * aov * ((liftedRepeat / 100) * 1.65);

  const monthlyLift = liftedRevM1 - baseRevM1;
  const net90Impact = liftedRev90 - baseRev90;
  const improvedCac = spend / liftedOrders;
  const improvedPaybackDays = Math.max(7, Math.round((improvedCac / (aov * grossMarginRate * (1 + (liftedRepeat / 100) * 0.6))) * 30));

  return {
    baseOrders: Math.round(baseOrders),
    liftedOrders: Math.round(liftedOrders),
    baseRevM1,
    liftedRevM1,
    baseRev90,
    liftedRev90,
    monthlyLift,
    net90Impact,
    currentCac,
    improvedCac,
    paybackDays,
    improvedPaybackDays,
    liftedCvr: liftedCvr.toFixed(2),
    liftedRepeat,
  };
}

function renderRevenueSvg(econ) {
  const svg = document.getElementById('simProjectionSvg');
  if (!svg) return;
  const w = 560;
  const h = 195;
  const padL = 56;
  const padR = 20;
  const padT = 22;
  const padB = 30;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  const basePts = [
    econ.baseRevM1 * 0.32,
    econ.baseRevM1,
    econ.baseRevM1 * 2.08 + econ.baseOrders * proState.aov * (proState.repeat / 100) * 0.65,
    econ.baseRev90,
  ];
  const optPts = [
    econ.liftedRevM1 * 0.36,
    econ.liftedRevM1,
    econ.liftedRevM1 * 2.15 + econ.liftedOrders * proState.aov * (econ.liftedRepeat / 100) * 0.75,
    econ.liftedRev90,
  ];
  const labels = ['Day 10', 'Day 30', 'Day 60', 'Day 90'];
  const maxY = Math.max(1000, ...optPts) * 1.14;

  const toX = (i) => padL + (i / (labels.length - 1)) * chartW;
  const toY = (v) => padT + chartH - (v / maxY) * chartH;

  const basePath = basePts.map((v, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');
  const optPath = optPts.map((v, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');
  const areaPath = `${optPath} L${toX(3).toFixed(1)},${(padT + chartH).toFixed(1)} L${toX(0).toFixed(1)},${(padT + chartH).toFixed(1)} Z`;

  const gridLines = [0.25, 0.5, 0.75, 1].map((frac) => {
    const gy = padT + chartH * (1 - frac);
    const val = Math.round((maxY * frac) / 1000);
    return `
      <line x1="${padL}" y1="${gy.toFixed(1)}" x2="${w - padR}" y2="${gy.toFixed(1)}" stroke="rgba(255,255,255,0.07)" stroke-dasharray="3,3"/>
      <text x="${padL - 8}" y="${(gy + 3).toFixed(1)}" fill="#6B7280" font-size="9.5" font-family="JetBrains Mono, monospace" text-anchor="end">$${val}k</text>
    `;
  }).join('');

  const xLabels = labels.map((lbl, i) => `
    <text x="${toX(i).toFixed(1)}" y="${h - 8}" fill="#9CA3AF" font-size="10" font-family="JetBrains Mono, monospace" text-anchor="middle">${lbl}</text>
  `).join('');

  const dotsOpt = optPts.map((v, i) => `
    <circle cx="${toX(i).toFixed(1)}" cy="${toY(v).toFixed(1)}" r="4" fill="#10B981" stroke="#090A0F" stroke-width="1.5"/>
  `).join('');

  const dotsBase = basePts.map((v, i) => `
    <circle cx="${toX(i).toFixed(1)}" cy="${toY(v).toFixed(1)}" r="3.5" fill="#94A3B8" stroke="#090A0F" stroke-width="1.2"/>
  `).join('');

  svg.innerHTML = `
    <defs>
      <linearGradient id="simEmeraldFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#10B981" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#10B981" stop-opacity="0.0"/>
      </linearGradient>
    </defs>
    ${gridLines}
    <path d="${areaPath}" fill="url(#simEmeraldFill)"/>
    <path d="${basePath}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="5,4"/>
    <path d="${optPath}" fill="none" stroke="#10B981" stroke-width="2.8"/>
    ${dotsBase}
    ${dotsOpt}
    ${xLabels}
    <text x="${padL + 6}" y="14" fill="#34D399" font-size="9.5" font-family="JetBrains Mono, monospace">■ WITH CLARITY + RETENTION FLOWS</text>
    <text x="${padL + 235}" y="14" fill="#94A3B8" font-size="9.5" font-family="JetBrains Mono, monospace">-- CURRENT BASELINE</text>
  `;
}

function updateCommandBar(econ, scorePct) {
  const elLift = document.getElementById('cmdBarLift');
  const elCro = document.getElementById('cmdBarCro');
  const elChannels = document.getElementById('cmdBarChannels');
  if (elLift) elLift.textContent = `+${fmtUsd(econ.net90Impact)} / 90d`;
  if (elCro) elCro.textContent = `${scorePct}% (${proState.checked.size}/${CRO_ITEMS.length})`;
  if (elChannels) elChannels.textContent = `${proState.activeChannels.size} Active`;
}

function updateSimulatorUI() {
  const spendEl = document.getElementById('simSpendRange');
  const aovEl = document.getElementById('simAovRange');
  const cvrEl = document.getElementById('simCvrRange');
  const repEl = document.getElementById('simRepeatRange');
  if (!spendEl) return;

  proState.spend = Number(spendEl.value);
  proState.aov = Number(aovEl.value);
  proState.cvr = Number(cvrEl.value);
  proState.repeat = Number(repEl.value);

  document.getElementById('simSpendVal').textContent = fmtUsd(proState.spend);
  document.getElementById('simAovVal').textContent = fmtUsd(proState.aov);
  document.getElementById('simCvrVal').textContent = `${proState.cvr.toFixed(1)}%`;
  document.getElementById('simRepeatVal').textContent = `${proState.repeat}%`;

  const econ = computeUnitEconomics(proState);
  document.getElementById('simKpiCac').textContent = fmtUsd(econ.currentCac);
  document.getElementById('simKpiCacSub').textContent = `Projected: ${fmtUsd(econ.improvedCac)} blended CAC`;

  document.getElementById('simKpiPayback').textContent = `${econ.paybackDays}d`;
  document.getElementById('simKpiPaybackSub').textContent = `Drops to ${econ.improvedPaybackDays} days`;

  document.getElementById('simKpiMonthly').textContent = `+${fmtUsd(econ.monthlyLift)}`;
  document.getElementById('simKpiMonthlySub').textContent = `${econ.baseOrders} -> ${econ.liftedOrders} orders/mo`;

  document.getElementById('simKpi90d').textContent = `+${fmtUsd(econ.net90Impact)}`;
  document.getElementById('simKpi90dSub').textContent = `At ${econ.liftedCvr}% CVR & ${econ.liftedRepeat}% repeat`;

  renderRevenueSvg(econ);
  const croScore = computeCroScore();
  updateCommandBar(econ, croScore.pct);
}

function computeCroScore() {
  const totalWeight = CRO_ITEMS.reduce((acc, it) => acc + it.impact, 0);
  const earned = CRO_ITEMS.reduce((acc, it) => acc + (proState.checked.has(it.id) ? it.impact : 0), 0);
  const pct = Math.round((earned / totalWeight) * 100);
  const missing = CRO_ITEMS.filter((it) => !proState.checked.has(it.id)).sort((a, b) => b.impact - a.impact);
  return { pct, missing, earned, totalWeight };
}

function renderCroScorecard() {
  const grid = document.getElementById('croChecklistGrid');
  const queueEl = document.getElementById('croPriorityQueue');
  if (!grid || !queueEl) return;

  const groups = ['ABOVE-THE-FOLD CLARITY', 'PROOF & RISK REVERSAL', 'RETENTION & REPEAT LOOPS'];
  grid.innerHTML = groups.map((grp) => {
    const items = CRO_ITEMS.filter((it) => it.group === grp);
    return `
      <div class="cro-group-col">
        <div class="cro-group-title">${grp}</div>
        ${items.map((it) => {
          const isOn = proState.checked.has(it.id);
          return `
            <label class="cro-check-item ${isOn ? 'checked' : ''}">
              <input type="checkbox" data-cro-id="${it.id}" ${isOn ? 'checked' : ''} />
              <span class="cro-box">${isOn ? '✓' : ''}</span>
              <span class="cro-lbl">${escHtml(it.label)}</span>
              <span class="cro-pts">+${it.impact}pt</span>
            </label>
          `;
        }).join('')}
      </div>
    `;
  }).join('');

  grid.querySelectorAll('input[data-cro-id]').forEach((cb) => {
    cb.addEventListener('change', (e) => {
      const id = e.target.getAttribute('data-cro-id');
      if (e.target.checked) proState.checked.add(id);
      else proState.checked.delete(id);
      renderCroScorecard();
      proState.onTrack('cro_item_toggled', { id, checkedCount: proState.checked.size });
    });
  });

  const { pct, missing } = computeCroScore();
  const scoreBadge = document.getElementById('croReadinessScore');
  const barEl = document.getElementById('croProgressBar');
  const leakEl = document.getElementById('croLeakEstimate');

  if (scoreBadge) scoreBadge.textContent = `${pct}% READY`;
  if (barEl) barEl.style.width = `${pct}%`;

  const econ = computeUnitEconomics(proState);
  const estMonthlyLeak = Math.round(econ.baseRevM1 * ((100 - pct) / 100) * 0.34);
  if (leakEl) leakEl.textContent = `Est. Conversion & Retention Drag: ~${fmtUsd(estMonthlyLeak)} / month`;

  if (!missing.length) {
    queueEl.innerHTML = `<div class="cro-all-pass">All 12 conversion & retention controls active. Ready for aggressive scaling.</div>`;
  } else {
    queueEl.innerHTML = missing.slice(0, 4).map((it) => `
      <div class="cro-fix-row">
        <span class="cro-prio prio-${it.priority.toLowerCase()}">${it.priority}</span>
        <div class="cro-fix-body">
          <strong>${escHtml(it.label)}</strong>
          <p>${escHtml(it.fix)}</p>
        </div>
        <span class="cro-impact">+${it.impact}% weight</span>
      </div>
    `).join('');
  }

  updateCommandBar(econ, pct);
}

function renderChannelPlanner() {
  const listEl = document.getElementById('channelPlannerGrid');
  const summaryEl = document.getElementById('channelCapacitySummary');
  if (!listEl || !summaryEl) return;

  listEl.innerHTML = CHANNELS.map((ch) => {
    const active = proState.activeChannels.has(ch.id);
    return `
      <button type="button" class="ch-toggle-card ${active ? 'active' : ''}" data-ch-id="${ch.id}">
        <div class="ch-top">
          <span class="ch-name">${ch.name}</span>
          <span class="ch-status">${active ? 'ACTIVE' : 'OFF'}</span>
        </div>
        <div class="ch-deliv">${ch.deliverables}</div>
        <div class="ch-meta">Creative Refresh Window: ${ch.fatigueDays}d · Saves ${ch.hoursSaved} hrs/wk</div>
      </button>
    `;
  }).join('');

  listEl.querySelectorAll('[data-ch-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-ch-id');
      if (proState.activeChannels.has(id)) {
        if (proState.activeChannels.size > 1) proState.activeChannels.delete(id);
      } else {
        proState.activeChannels.add(id);
      }
      renderChannelPlanner();
      const econ = computeUnitEconomics(proState);
      updateCommandBar(econ, computeCroScore().pct);
      proState.onTrack('channel_planner_toggled', { active: proState.activeChannels.size });
    });
  });

  const selected = CHANNELS.filter((c) => proState.activeChannels.has(c.id));
  const totalHoursSaved = selected.reduce((sum, c) => sum + c.hoursSaved, 0).toFixed(1);
  const fastestFatigue = Math.min(...selected.map((c) => c.fatigueDays));

  summaryEl.innerHTML = `
    <div class="cap-stat-tile"><span>WEEKLY TEAM HOURS SAVED</span><strong>${totalHoursSaved} hrs / wk</strong></div>
    <div class="cap-stat-tile"><span>SHORTEST CREATIVE WINDOW</span><strong>Every ${fastestFatigue} days</strong></div>
    <div class="cap-stat-tile"><span>WEEKLY APPROVAL QUEUE</span><strong>${selected.length * 3} Ready Drafts</strong></div>
  `;
}

function handleExportExecutivePdf() {
  const econ = computeUnitEconomics(proState);
  const cro = computeCroScore();
  const activeNames = CHANNELS.filter((c) => proState.activeChannels.has(c.id)).map((c) => `${c.name}: ${c.deliverables}`);

  const blob = buildReportPdfBlob({
    meta: 'EXECUTIVE REVENUE, CRO & CHANNEL BRIEF · BUILT WITH JAMMIE',
    title: `${proState.lastBrand} - 90-Day Growth & CRO Brief`,
    subtitle: `CRO Readiness: ${cro.pct}% · Projected 90-Day Lift: +${fmtUsd(econ.net90Impact)}`,
    sections: [
      {
        heading: '90-DAY UNIT ECONOMICS PROJECTION',
        rows: [
          `Inputs: Spend=${fmtUsd(proState.spend)}/mo | AOV=${fmtUsd(proState.aov)} | CVR=${proState.cvr.toFixed(1)}% | 30d Repeat=${proState.repeat}%`,
          `Current Blended CAC: ${fmtUsd(econ.currentCac)} (${econ.paybackDays}-day payback) -> Improved CAC: ${fmtUsd(econ.improvedCac)} (${econ.improvedPaybackDays}-day payback)`,
          `Estimated Monthly Revenue Lift: +${fmtUsd(econ.monthlyLift)} (${econ.baseOrders} -> ${econ.liftedOrders} monthly orders)`,
          `Projected 90-Day Net Revenue Impact: +${fmtUsd(econ.net90Impact)}`,
        ],
      },
      {
        heading: 'PRIORITIZED CONVERSION & RETENTION FIXES',
        rows: cro.missing.length
          ? cro.missing.slice(0, 6).map((m) => `[${m.priority}] ${m.label} (+${m.impact}pt) -> ${m.fix}`)
          : ['All 12 conversion & retention controls marked complete.'],
      },
      {
        heading: 'ACTIVE CHANNEL CADENCE',
        rows: activeNames,
      },
    ],
  });

  const slug = String(proState.lastBrand || 'brand').toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'brand';
  triggerBlobDownload(blob, `${slug}-executive-growth-brief.pdf`);
  proState.onTrack('executive_pdf_downloaded', { croScore: cro.pct });
  proState.onToast('Downloaded Executive Growth Brief (.pdf)');
}

/**
 * Automatically populates the 12-point CRO Scorecard from a real Website Audit.
 */
export function syncChecklistFromAudit(audit) {
  if (!audit) return;
  proState.lastBrand = audit.brandName || 'Your Brand';
  const s = audit.snapshot;
  if (s) {
    const toggle = (id, cond) => (cond ? proState.checked.add(id) : proState.checked.delete(id));
    toggle('proof_reviews', Boolean(s.hasReviews));
    toggle('proof_guarantee', Boolean(s.hasGuarantee));
    toggle('proof_pricing', Boolean(s.hasPricing));
    toggle('ret_bundle', Boolean(s.hasRetentionLoop));
    toggle('fold_og', Boolean(s.hasOgImage));
    toggle('fold_mobile', Boolean(s.hasMobileViewport));
    const h1Words = (s.h1 || '').trim().split(/\s+/).filter(Boolean).length;
    toggle('fold_outcome', h1Words >= 4 && h1Words <= 14 && (audit.math?.hookClarityScore || 0) >= 62);
  }
  renderCroScorecard();
}

export function initDashboardPro({ onTrack, onToast } = {}) {
  if (onTrack) proState.onTrack = onTrack;
  if (onToast) proState.onToast = onToast;

  // Bind preset pills
  const presetRow = document.getElementById('simPresetRow');
  if (presetRow) {
    presetRow.innerHTML = SIM_PRESETS.map((p) => `
      <button type="button" class="preset-btn" data-sim-preset="${p.id}">${p.label}</button>
    `).join('');
    presetRow.querySelectorAll('[data-sim-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = SIM_PRESETS.find((x) => x.id === btn.getAttribute('data-sim-preset'));
        if (!p) return;
        document.getElementById('simSpendRange').value = p.spend;
        document.getElementById('simAovRange').value = p.aov;
        document.getElementById('simCvrRange').value = p.cvr;
        document.getElementById('simRepeatRange').value = p.repeat;
        updateSimulatorUI();
      });
    });
  }

  ['simSpendRange', 'simAovRange', 'simCvrRange', 'simRepeatRange'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', updateSimulatorUI);
  });

  document.getElementById('exportSimPdfBtn')?.addEventListener('click', handleExportExecutivePdf);
  document.getElementById('exportCroPdfBtn')?.addEventListener('click', handleExportExecutivePdf);

  updateSimulatorUI();
  renderCroScorecard();
  renderChannelPlanner();
}
