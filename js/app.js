import { CONFIG, buildWaitlistUrl } from './config.js';
import {
  CATEGORIES,
  CRIMES,
  FUELS,
  FLAVORS,
  SAMPLE_BRANDS,
  generateBrandJam,
  decodeVsToken,
  computeCollabVerdict,
} from './flavors.js';
import { playTap, playJarPop, setSoundEnabled, isSoundEnabled } from './sound.js';
import { trackEvent, getTelemetrySummary } from './analytics.js';
import { renderShareCardBlob, renderCyberCardBlob } from './cardCanvas.js';
import { buildReportPdfBlob, triggerBlobDownload, downloadHostedPdf } from './pdfExport.js';
import { initDashboardPro, syncChecklistFromAudit } from './dashboardPro.js';
import {
  CYBER_PRESETS,
  CADENCE_OPTIONS,
  OFFER_MODELS,
  CHANNEL_MODES,
  runCyberBrandAudit,
} from './cyberMath.js';

const state = {
  mode: 'jam',
  catId: CATEGORIES[0].id,
  crimeId: CRIMES[0].id,
  fuelId: FUELS[0].id,
  brandName: '',
  rival: null,
  result: null,
  collab: null,
  cyber: {
    channelId: CHANNEL_MODES[0].id,
    offerId: OFFER_MODELS[0].id,
    cadenceId: CADENCE_OPTIONS[1].id,
    audit: null,
  },
};

const els = {
  brandNameInput: document.getElementById('brandNameInput'),
  diceBtn: document.getElementById('diceBtn'),
  catGrid: document.getElementById('catGrid'),
  crimeGrid: document.getElementById('crimeGrid'),
  fuelGrid: document.getElementById('fuelGrid'),
  mixBtn: document.getElementById('mixBtn'),
  builderView: document.getElementById('builderView'),
  heroSection: document.getElementById('heroSection'),
  mixingView: document.getElementById('mixingView'),
  mixingStatus: document.getElementById('mixingStatus'),
  resultView: document.getElementById('resultView'),
  duelBanner: document.getElementById('duelBanner'),
  duelText: document.getElementById('duelText'),
  soundToggle: document.getElementById('soundToggle'),
  topWaitlistBtn: document.getElementById('topWaitlistBtn'),
  resultWaitlistBtn: document.getElementById('resultWaitlistBtn'),
  resBatch: document.getElementById('resBatch'),
  resRarity: document.getElementById('resRarity'),
  resJarMount: document.getElementById('resJarMount'),
  resKicker: document.getElementById('resKicker'),
  resFlavorName: document.getElementById('resFlavorName'),
  resTagline: document.getElementById('resTagline'),
  resChaosVal: document.getElementById('resChaosVal'),
  resChaosBar: document.getElementById('resChaosBar'),
  collabBox: document.getElementById('collabBox'),
  collabBadge: document.getElementById('collabBadge'),
  collabScore: document.getElementById('collabScore'),
  collabPitch: document.getElementById('collabPitch'),
  nutritionRows: document.getElementById('nutritionRows'),
  resRoast: document.getElementById('resRoast'),
  resMeta: document.getElementById('resMeta'),
  waitlistCopy: document.getElementById('waitlistCopy'),
  dailyDareText: document.getElementById('dailyDareText'),
  shareWaBtn: document.getElementById('shareWaBtn'),
  shareLiBtn: document.getElementById('shareLiBtn'),
  downloadCardBtn: document.getElementById('downloadCardBtn'),
  downloadPdfBtn: document.getElementById('downloadPdfBtn'),
  copyLinkBtn: document.getElementById('copyLinkBtn'),
  topDownloadDeckBtn: document.getElementById('topDownloadDeckBtn'),
  heroDownloadDeckBtn: document.getElementById('heroDownloadDeckBtn'),
  footerDownloadDeckBtn: document.getElementById('footerDownloadDeckBtn'),
  remixBtn: document.getElementById('remixBtn'),
  toast: document.getElementById('toast'),
  openStatsBtn: document.getElementById('openStatsBtn'),
  statsModal: document.getElementById('statsModal'),
  closeStatsBtn: document.getElementById('closeStatsBtn'),
  statsTag: document.getElementById('statsTag'),
  kpiGrid: document.getElementById('kpiGrid'),
  recentEventsList: document.getElementById('recentEventsList'),
  // Mode & Cyber-Audit elements
  modeJamBtn: document.getElementById('modeJamBtn'),
  modeCyberBtn: document.getElementById('modeCyberBtn'),
  editionTag: document.getElementById('editionTag'),
  heroTitle: document.getElementById('heroTitle'),
  heroSub: document.getElementById('heroSub'),
  cyberBuilderView: document.getElementById('cyberBuilderView'),
  cyberResultView: document.getElementById('cyberResultView'),
  cyberUrlInput: document.getElementById('cyberUrlInput'),
  cyberBrandInput: document.getElementById('cyberBrandInput'),
  cyberHookInput: document.getElementById('cyberHookInput'),
  cyberPresetRow: document.getElementById('cyberPresetRow'),
  cyberChannelGrid: document.getElementById('cyberChannelGrid'),
  cyberOfferGrid: document.getElementById('cyberOfferGrid'),
  cyberCadenceGrid: document.getElementById('cyberCadenceGrid'),
  cyberRunBtn: document.getElementById('cyberRunBtn'),
  cyberScanStatus: document.getElementById('cyberScanStatus'),
  cyberResBrand: document.getElementById('cyberResBrand'),
  cyberResGrade: document.getElementById('cyberResGrade'),
  siteSnapshotBox: document.getElementById('siteSnapshotBox'),
  snapshotMetaPill: document.getElementById('snapshotMetaPill'),
  snapshotContent: document.getElementById('snapshotContent'),
  cyberKpiGrid: document.getElementById('cyberKpiGrid'),
  attentionChartSvg: document.getElementById('attentionChartSvg'),
  retentionChartSvg: document.getElementById('retentionChartSvg'),
  cyberEntropyTag: document.getElementById('cyberEntropyTag'),
  cyberReasonsList: document.getElementById('cyberReasonsList'),
  cyberPatchesList: document.getElementById('cyberPatchesList'),
  cyberWaBtn: document.getElementById('cyberWaBtn'),
  cyberLiBtn: document.getElementById('cyberLiBtn'),
  cyberDlBtn: document.getElementById('cyberDlBtn'),
  cyberPdfBtn: document.getElementById('cyberPdfBtn'),
  cyberCopyBtn: document.getElementById('cyberCopyBtn'),
  cyberWaitlistBtn: document.getElementById('cyberWaitlistBtn'),
  cyberWaitlistCopy: document.getElementById('cyberWaitlistCopy'),
  cyberRemixBtn: document.getElementById('cyberRemixBtn'),
  // Bookmarks
  openBookmarksBtn: document.getElementById('openBookmarksBtn'),
  footerBookmarksBtn: document.getElementById('footerBookmarksBtn'),
  bookmarksCount: document.getElementById('bookmarksCount'),
  bookmarksModal: document.getElementById('bookmarksModal'),
  closeBookmarksBtn: document.getElementById('closeBookmarksBtn'),
  bookmarksList: document.getElementById('bookmarksList'),
  bmShortcutHint: document.getElementById('bmShortcutHint'),
  copyPublicSiteBtn: document.getElementById('copyPublicSiteBtn'),
  bookmarkJamBtn: document.getElementById('bookmarkJamBtn'),
  bookmarkCyberBtn: document.getElementById('bookmarkCyberBtn'),
};

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2600);
}

function renderChipGroup(container, items, selectedKey, onSelect, showEmoji = false) {
  container.innerHTML = '';
  items.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `choice-chip${item.id === state[selectedKey] ? ' active' : ''}`;
    btn.dataset.id = item.id;
    btn.innerHTML = showEmoji && item.emoji
      ? `<span class="c-emoji">${item.emoji}</span><span>${item.label}</span>`
      : `<span>${item.label}</span>`;
    btn.addEventListener('click', () => {
      playTap();
      state[selectedKey] = item.id;
      onSelect(item.id);
    });
    container.appendChild(btn);
  });
}

function syncActiveChips() {
  [
    [els.catGrid, state.catId],
    [els.crimeGrid, state.crimeId],
    [els.fuelGrid, state.fuelId],
  ].forEach(([grid, activeId]) => {
    grid.querySelectorAll('.choice-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.id === activeId);
    });
  });
}

function buildJarSvg(flavor, brandName) {
  const shortBrand = brandName.length > 14 ? `${brandName.slice(0, 13)}…` : brandName;
  const safeBrand = shortBrand.replace(/[<>&"]/g, '');
  return `
    <svg viewBox="0 0 140 162" aria-label="${safeBrand} ${flavor.name} jar">
      <g transform="rotate(-4 70 86)">
        <!-- lid -->
        <g transform="rotate(3 70 22)">
          <rect x="28" y="8" width="84" height="22" rx="10" fill="${flavor.lid}" stroke="#1E1412" stroke-width="4.5"/>
          <path d="M42 11v16M56 10v18M84 10v18M98 11v16" stroke="#1E1412" stroke-width="2.5" opacity="0.45" stroke-linecap="round"/>
        </g>
        <!-- body -->
        <rect x="16" y="30" width="108" height="122" rx="28" fill="${flavor.color}" stroke="#1E1412" stroke-width="4.8"/>
        <path d="M22 114 h96 v14 a22 22 0 0 1 -22 22 h-52 a22 22 0 0 1 -22 -22 z" fill="${flavor.dark}" opacity="0.55"/>
        <rect x="26" y="42" width="10" height="72" rx="5" fill="#FFF4E2" opacity="0.28"/>
        <!-- eyes -->
        <circle cx="52" cy="54" r="10" fill="#FFF4E2" stroke="#1E1412" stroke-width="3.2"/>
        <circle cx="53.5" cy="54.5" r="4.5" fill="#1E1412"/>
        <circle cx="55" cy="52.5" r="1.4" fill="#FFF4E2"/>
        <circle cx="88" cy="54" r="10" fill="#FFF4E2" stroke="#1E1412" stroke-width="3.2"/>
        <circle cx="89.5" cy="54.5" r="4.5" fill="#1E1412"/>
        <circle cx="91" cy="52.5" r="1.4" fill="#FFF4E2"/>
        <!-- sticker -->
        <rect x="26" y="72" width="88" height="62" rx="11" fill="#FFF4E2" stroke="#1E1412" stroke-width="3.2"/>
        <text x="70" y="96" text-anchor="middle" font-family="Sofia Sans Extra Condensed, Arial Narrow, sans-serif" font-weight="900" font-size="18" fill="#1E1412">${safeBrand}</text>
        <text x="70" y="113" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="8.2" fill="${flavor.color === '#2A1D1B' ? '#10B981' : flavor.dark}">${flavor.badge}</text>
        <text x="70" y="126" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="700" font-size="7.5" fill="#1E1412">BRAND PROFILE</text>
      </g>
    </svg>
  `;
}

function getShareUrl() {
  const url = new URL(window.location.href.split('?')[0]);
  const params = new URLSearchParams(window.location.search);
  const tag = params.get('tag') || CONFIG.TEAM_TAG;
  if (state.result) {
    url.searchParams.set('vs', state.result.shareToken);
  }
  url.searchParams.set('ref', tag);
  return url.toString();
}

function renderResult(result) {
  state.result = result;
  state.collab = state.rival ? computeCollabVerdict(result, state.rival) : null;

  els.resBatch.textContent = `PROFILE ${result.batchNumber}`;
  els.resRarity.textContent = result.flavor.rarity;
  els.resJarMount.innerHTML = buildJarSvg(result.flavor, result.brandName);
  els.resKicker.textContent = `${result.brandName} · ${result.cat.label.toUpperCase()}`;
  els.resFlavorName.textContent = result.flavor.name;
  els.resTagline.textContent = result.flavor.tagline;
  els.resChaosVal.textContent = `${result.chaosScore} / 100`;

  // Trigger animated meter fill
  els.resChaosBar.style.width = '0%';
  requestAnimationFrame(() => {
    setTimeout(() => {
      els.resChaosBar.style.width = `${result.chaosScore}%`;
    }, 60);
  });

  if (state.collab && state.rival) {
    els.collabBox.classList.remove('hidden');
    els.collabBadge.textContent = `${result.brandName} × ${state.rival.brandName}`;
    els.collabScore.textContent = `${state.collab.score}% · ${state.collab.title}`;
    els.collabPitch.textContent = state.collab.pitch;
  } else {
    els.collabBox.classList.add('hidden');
  }

  els.nutritionRows.innerHTML = result.nutrition
    .map(
      (row) => `
      <div class="nut-row${row.highlight ? ' highlight' : ''}">
        <span>${row.label}</span>
        <span class="nut-val">${row.pct} · ${row.note}</span>
      </div>`
    )
    .join('');

  els.resRoast.textContent = `"${result.flavor.roast}"`;
  els.resMeta.innerHTML = `<strong>Primary lever:</strong> ${result.secretIngredient} · <strong>Recommended next step:</strong> ${result.flavor.pairing}`;
  els.dailyDareText.textContent = result.dailyDare;

  // Update Jammie waitlist link with brand & profile tracking
  const waitlistUrl = buildWaitlistUrl({
    brandName: result.rawBrandName,
    flavorId: result.flavor.id,
    refCode: state.rival ? 'benchmark' : 'direct',
  });
  els.resultWaitlistBtn.href = waitlistUrl;
  els.topWaitlistBtn.href = waitlistUrl;

  const actualStat = result.nutrition.find((n) => n.highlight);
  els.waitlistCopy.textContent = `With Retention Readiness at ${actualStat ? actualStat.pct : '45%'}, Jammie connects to your store and prepares daily ad angles, follow-up emails, and landing-page fixes for approval.`;
}

function startMixingFlow() {
  playJarPop();
  const inputBrand = els.brandNameInput.value.trim();
  const effectiveBrand = inputBrand || els.brandNameInput.placeholder.replace(/^e\.g\.\s*/i, '') || 'Northstar Goods';

  els.builderView.classList.add('hidden');
  els.heroSection.classList.add('hidden');
  els.duelBanner.classList.add('hidden');
  els.resultView.classList.add('hidden');
  els.mixingView.classList.remove('hidden');

  const steps = [
    'Evaluating message clarity...',
    'Assessing acquisition and retention gaps...',
    'Preparing your brand summary...',
  ];
  let idx = 0;
  els.mixingStatus.textContent = steps[0];
  const interval = setInterval(() => {
    idx += 1;
    if (steps[idx]) els.mixingStatus.textContent = steps[idx];
  }, 300);

  setTimeout(() => {
    clearInterval(interval);
    const result = generateBrandJam({
      brandName: effectiveBrand,
      catId: state.catId,
      crimeId: state.crimeId,
      fuelId: state.fuelId,
    });
    renderResult(result);
    els.mixingView.classList.add('hidden');
    els.resultView.classList.remove('hidden');
    trackEvent('jar_mixed', {
      flavor: result.flavor.id,
      chaos: result.chaosScore,
      hasRival: Boolean(state.rival),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 920);
}

function getWhatsAppShareText() {
  const r = state.result;
  const link = getShareUrl();
  return `${r.brandName} Brand Profile: ${r.flavor.name} (${r.chaosScore}/100 Growth Readiness).\n\nKey Diagnosis: "${r.flavor.roast}"\n\nGenerate your brand profile in 15 seconds and compare:\n${link}`;
}

function getLinkedInPostText() {
  const r = state.result;
  const retentionStat = r.nutrition.find((n) => n.highlight)?.pct || '45%';
  const link = getShareUrl();
  return `Ran a quick 15-second Brand Profile diagnostic for ${r.brandName} (built with Jammie):\n\n• Profile: ${r.flavor.name}\n• Growth Readiness: ${r.chaosScore}/100\n• Retention Readiness: ${retentionStat}\n\nKey finding: "${r.flavor.roast}"\n\nRun a check on your brand here: ${link}`;
}

async function handleDownloadCard() {
  if (!state.result) return;
  showToast('Rendering high-res share card...');
  try {
    const blob = await renderShareCardBlob(state.result, state.collab);
    if (!blob) throw new Error('Canvas blob failed');

    const fileName = `${state.result.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-jam-jar.png`;
    const file = new File([blob], fileName, { type: 'image/png' });

    // Use native share sheet on mobile if supported with files
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: `${state.result.brandName} · ${state.result.flavor.name}`,
          text: `Mix your brand's jam in 15s: ${getShareUrl()}`,
        });
        trackEvent('share_native', { flavor: state.result.flavor.id });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    trackEvent('card_downloaded', { flavor: state.result.flavor.id });
    showToast('Share card saved! Ready for LinkedIn or Stories.');
  } catch {
    showToast('Could not export card in this browser.');
  }
}

function toSafeFileSlug(name = 'brand') {
  return String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'brand';
}

function handleDownloadBrandPdf() {
  const r = state.result;
  if (!r) return;
  const blob = buildReportPdfBlob({
    meta: 'BRAND PROFILE DIAGNOSTIC · BUILT WITH JAMMIE',
    title: `${r.brandName} - ${r.flavor.name}`,
    subtitle: `Growth Readiness: ${r.chaosScore} / 100 · ${r.flavor.rarity}`,
    sections: [
      {
        heading: 'MARKETING BREAKDOWN',
        rows: r.nutrition.map((n) => `${n.label}: ${n.pct} (${n.note})`),
      },
      {
        heading: 'KEY DIAGNOSIS & NEXT STEP',
        rows: [
          `Diagnosis: "${r.flavor.roast}"`,
          `Primary Lever: ${r.secretIngredient}`,
          `Recommended Next Step: ${r.flavor.pairing}`,
          `Immediate Action: ${r.dailyDare}`,
        ],
      },
      {
        heading: 'BENCHMARK LINK',
        rows: [getShareUrl()],
      },
    ],
  });
  triggerBlobDownload(blob, `${toSafeFileSlug(r.brandName)}-brand-profile.pdf`);
  trackEvent('pdf_downloaded', { mode: 'jam', flavor: r.flavor.id });
  showToast('Downloaded Brand Profile (.pdf)');
}

function handleDownloadCyberPdf() {
  const a = state.cyber.audit;
  if (!a) return;
  const sections = [];
  if (a.snapshot) {
    const s = a.snapshot;
    sections.push({
      heading: 'LIVE WEBSITE SNAPSHOT',
      rows: [
        `URL: ${s.finalUrl}`,
        `Page Title: ${s.title}`,
        `Opening Headline (<h1>): "${s.h1}"`,
        `Page Speed & Size: ${s.loadMs}ms | ${s.htmlSizeKb} KB HTML`,
        `Trust Checks: Reviews=${s.hasReviews ? 'Yes' : 'No'} | Guarantee=${s.hasGuarantee ? 'Yes' : 'No'} | Pricing=${s.hasPricing ? 'Yes' : 'No'} | Repeat Loop=${s.hasRetentionLoop ? 'Yes' : 'No'}`,
      ],
    });
  }
  sections.push({
    heading: 'KEY METRICS',
    rows: [
      `Opening Attention: ${a.math.scrollStopPct}% (Stay past 1.7s: ${a.math.t17SurvivalPct}%)`,
      `30-Day Customer Retention: ${a.math.r30}% (Estimated with Jammie: ${a.math.patchedR30}%, +${a.math.r30Lift}%)`,
      `Referral Multiplier: ${a.math.kCurrent}x (Organic Reach: ${a.math.reachCurrent}x -> ${a.math.reachTarget}x)`,
    ],
  });
  sections.push({
    heading: 'WHY VISITORS LEAVE & CUSTOMERS DO NOT RETURN',
    rows: a.scrollPastReasons.map((r, i) => `${i + 1}. ${r.title} (${r.metric}) - ${r.detail}`),
  });
  sections.push({
    heading: 'RECOMMENDED FIXES & HOW JAMMIE HELPS',
    rows: a.retentionFixes.map((p, i) => `${i + 1}. ${p.action} [${p.lift}] -> ${p.rewrite} | Jammie: ${p.jammieFix}`),
  });
  sections.push({
    heading: 'SHAREABLE AUDIT LINK',
    rows: [getCyberShareUrl()],
  });

  const blob = buildReportPdfBlob({
    meta: 'LIVE WEBSITE & RETENTION AUDIT · BUILT WITH JAMMIE',
    title: `${a.brandName} - Website Audit`,
    subtitle: `Status: ${a.grade}`,
    sections,
  });
  triggerBlobDownload(blob, `${toSafeFileSlug(a.brandName)}-website-audit.pdf`);
  trackEvent('pdf_downloaded', { mode: 'cyber', grade: a.grade });
  showToast('Downloaded Website Audit (.pdf)');
}

async function handleDownloadPresentationPdf() {
  playTap();
  showToast('Downloading 8-Minute Presentation (.pdf)...');
  await downloadHostedPdf(
    './presentation/Jammie-Brand-Marketer-8Min-Presentation.pdf',
    'Jammie-Brand-Marketer-8Min-Presentation.pdf'
  );
  trackEvent('presentation_pdf_downloaded', {});
}

function openStatsModal() {
  const summary = getTelemetrySummary();
  els.statsTag.textContent = summary.teamTag;
  const c = summary.counts;
  const kpis = [
    { label: 'PAGE OPENS', val: c.page_view || 0 },
    { label: 'JARS MIXED', val: c.jar_mixed || 0 },
    { label: 'CYBER AUDITS', val: c.cyber_audit_run || 0 },
    { label: 'TOTAL SHARES', val: summary.totalShares },
    { label: 'WAITLIST CLICKS', val: c.waitlist_clicked || 0 },
    { label: 'SHARE RATE', val: `${summary.shareRatePct}%` },
  ];
  els.kpiGrid.innerHTML = kpis
    .map(
      (k) => `<div class="kpi-tile"><div class="k-label">${k.label}</div><div class="k-val">${k.val}</div></div>`
    )
    .join('');

  if (summary.recentEvents.length === 0) {
    els.recentEventsList.textContent = 'No events recorded yet.';
  } else {
    els.recentEventsList.innerHTML = summary.recentEvents
      .map((ev) => `<div>• <strong>${ev.event}</strong> — ${new Date(ev.ts).toLocaleTimeString()}</div>`)
      .join('');
  }
  els.statsModal.classList.remove('hidden');
}

function init() {
  // Check ?vs= duel parameter
  const params = new URLSearchParams(window.location.search);
  const vsParam = params.get('vs');
  if (vsParam) {
    const rival = decodeVsToken(vsParam);
    if (rival) {
      state.rival = rival;
      els.duelBanner.classList.remove('hidden');
      els.duelText.innerHTML = `<strong>${rival.brandName}</strong> is <strong>${rival.chaosScore}/100 ${rival.flavor.name}</strong>. Mix yours in 15s to unlock your Collab Verdict!`;
      trackEvent('vs_landing', { rivalFlavor: rival.flavor.id });
    }
  }

  trackEvent('page_view', { hasVs: Boolean(state.rival) });

  // Render 3-tap grids
  renderChipGroup(els.catGrid, CATEGORIES, 'catId', syncActiveChips, true);
  renderChipGroup(els.crimeGrid, CRIMES, 'crimeId', syncActiveChips, false);
  renderChipGroup(els.fuelGrid, FUELS, 'fuelId', syncActiveChips, false);

  // Set initial waitlist URL
  const initialWaitlist = buildWaitlistUrl();
  els.topWaitlistBtn.href = initialWaitlist;
  els.resultWaitlistBtn.href = initialWaitlist;

  // Dice button for fun brand names
  els.diceBtn.addEventListener('click', () => {
    playTap();
    const pick = SAMPLE_BRANDS[Math.floor(Math.random() * SAMPLE_BRANDS.length)];
    els.brandNameInput.value = pick;
  });

  // Sound toggle
  els.soundToggle.addEventListener('click', () => {
    const next = !isSoundEnabled();
    setSoundEnabled(next);
    els.soundToggle.classList.toggle('on', next);
    if (next) playTap();
  });

  // Mix button
  els.mixBtn.addEventListener('click', startMixingFlow);

  // Share actions
  els.shareWaBtn.addEventListener('click', () => {
    trackEvent('share_whatsapp', { flavor: state.result?.flavor.id });
    const waUrl = `https://wa.me/?text=${encodeURIComponent(getWhatsAppShareText())}`;
    window.open(waUrl, '_blank', 'noopener');
  });

  els.shareLiBtn.addEventListener('click', async () => {
    trackEvent('share_linkedin', { flavor: state.result?.flavor.id });
    const postText = getLinkedInPostText();
    try {
      await navigator.clipboard.writeText(postText);
      showToast('LinkedIn caption copied! Paste it into your post.');
    } catch {
      showToast('Opening LinkedIn share...');
    }
    const liUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(getShareUrl())}`;
    window.open(liUrl, '_blank', 'noopener');
  });

  els.downloadCardBtn.addEventListener('click', handleDownloadCard);
  els.downloadPdfBtn?.addEventListener('click', handleDownloadBrandPdf);
  [els.topDownloadDeckBtn, els.heroDownloadDeckBtn, els.footerDownloadDeckBtn].forEach((link) => {
    link?.addEventListener('click', (e) => {
      e.preventDefault();
      handleDownloadPresentationPdf();
    });
  });

  els.copyLinkBtn.addEventListener('click', async () => {
    trackEvent('link_copied', { flavor: state.result?.flavor.id });
    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      showToast('Challenge link copied! Send it to a founder.');
    } catch {
      prompt('Copy your challenge link:', url);
    }
  });

  // Waitlist attribution tracking
  [els.topWaitlistBtn, els.resultWaitlistBtn].forEach((link) => {
    link.addEventListener('click', () => {
      trackEvent('waitlist_clicked', {
        source: link.id,
        flavor: state.result?.flavor.id || 'pre_mix',
      });
    });
  });

  // Remix
  els.remixBtn.addEventListener('click', () => {
    playTap();
    els.resultView.classList.add('hidden');
    els.heroSection.classList.remove('hidden');
    els.builderView.classList.remove('hidden');
    if (state.rival) els.duelBanner.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Stats modal
  els.openStatsBtn.addEventListener('click', openStatsModal);
  els.closeStatsBtn.addEventListener('click', () => els.statsModal.classList.add('hidden'));
  els.statsModal.addEventListener('click', (e) => {
    if (e.target === els.statsModal) els.statsModal.classList.add('hidden');
  });

  if (params.get('stats') === '1') {
    openStatsModal();
  }

  initCyberAudit(params);
}

/* =========================================================
   DARK CYBERPUNK MATHEMATICAL RETENTION AUDIT CONTROLLER
   ========================================================= */
function setMode(nextMode) {
  state.mode = nextMode;
  const isCyber = nextMode === 'cyber';
  document.body.classList.add('cyber-mode');
  els.modeJamBtn.classList.toggle('active', !isCyber);
  els.modeCyberBtn.classList.toggle('active', isCyber);

  els.mixingView.classList.add('hidden');
  els.resultView.classList.add('hidden');
  els.cyberResultView.classList.add('hidden');

  if (isCyber) {
    els.builderView.classList.add('hidden');
    els.duelBanner.classList.add('hidden');
    els.heroSection.classList.remove('hidden');
    els.cyberBuilderView.classList.remove('hidden');
    els.editionTag.textContent = 'LIVE WEBSITE SCAN · NO SIGN-UP REQUIRED';
    els.heroTitle.innerHTML = 'DIAGNOSE WHY VISITORS <span class="accent">LEAVE YOUR SITE.</span>';
    els.heroSub.textContent =
      'Enter your website URL to audit opening clarity, trust signals, and 90-day customer retention—with practical fixes.';
  } else {
    els.cyberBuilderView.classList.add('hidden');
    els.heroSection.classList.remove('hidden');
    els.builderView.classList.remove('hidden');
    if (state.rival) els.duelBanner.classList.remove('hidden');
    els.editionTag.textContent = 'NO SIGN-UP · 15-SECOND DIAGNOSTIC';
    els.heroTitle.innerHTML = 'DIAGNOSE YOUR <span class="accent">BRAND PROFILE.</span>';
    els.heroSub.textContent =
      'Three quick inputs, zero sign-up. Get your Brand Profile Jar, Marketing Breakdown, and primary growth recommendation.';
  }
}

function renderCyberChipGroup(container, items, key) {
  container.innerHTML = '';
  items.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cyber-chip${item.id === state.cyber[key] ? ' active' : ''}`;
    btn.dataset.id = item.id;
    btn.textContent = item.label;
    btn.addEventListener('click', () => {
      playTap();
      state.cyber[key] = item.id;
      container.querySelectorAll('.cyber-chip').forEach((b) => {
        b.classList.toggle('active', b.dataset.id === item.id);
      });
    });
    container.appendChild(btn);
  });
}

function buildSvgLineChart(svgEl, seriesList, xLabels, opts = {}) {
  const W = 560;
  const H = opts.height || 175;
  const padL = 38;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toXY = (idx, pct, count) => {
    const x = padL + (idx / Math.max(1, count - 1)) * plotW;
    const y = padT + plotH - (pct / 100) * plotH;
    return [x, y];
  };

  let grid = '';
  [0, 50, 100].forEach((val) => {
    const y = padT + plotH - (val / 100) * plotH;
    grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(255,255,255,0.1)" stroke-dasharray="4 4"/>`;
    grid += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10" fill="#8D96AD">${val}%</text>`;
  });

  if (opts.highlightIdx !== undefined) {
    const [hx] = toXY(opts.highlightIdx, 0, xLabels.length);
    grid += `<line x1="${hx}" y1="${padT}" x2="${hx}" y2="${padT + plotH}" stroke="rgba(245,158,11,0.5)" stroke-dasharray="3 3"/>`;
    grid += `<text x="${hx}" y="${padT + 10}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#FBBF24">1.7s DECISION POINT</text>`;
  }

  let paths = '';
  seriesList.forEach((series) => {
    const pts = series.data.map((pt, idx) => toXY(idx, pt.pct, series.data.length));
    const poly = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    paths += `<polyline fill="none" stroke="${series.color}" stroke-width="3" points="${poly}" stroke-linecap="round" stroke-linejoin="round"/>`;
    pts.forEach(([x, y], idx) => {
      paths += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${series.color}" stroke="#070405" stroke-width="1.5"/>`;
      if (series.showValues) {
        paths += `<text x="${x.toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="${series.color}">${series.data[idx].pct}%</text>`;
      }
    });
  });

  let labels = '';
  xLabels.forEach((lbl, idx) => {
    const [x] = toXY(idx, 0, xLabels.length);
    labels += `<text x="${x.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#B5BED4">${lbl}</text>`;
  });

  let legend = '';
  if (seriesList.length > 1) {
    seriesList.forEach((s, i) => {
      const lx = padL + i * 175;
      legend += `<rect x="${lx}" y="4" width="10" height="10" rx="2" fill="${s.color}"/>`;
      legend += `<text x="${lx + 15}" y="13" font-family="JetBrains Mono, monospace" font-size="10" fill="#E6ECFA">${s.label}</text>`;
    });
  }

  svgEl.innerHTML = `${grid}${paths}${labels}${legend}`;
}

function escapeHtml(str = '') {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

function renderCyberAudit(audit) {
  state.cyber.audit = audit;
  els.cyberResBrand.textContent = audit.isLiveScan
    ? `LIVE AUDIT // ${audit.brandName}`
    : `AUDIT // ${audit.brandName}`;
  els.cyberResGrade.textContent = audit.grade;
  els.cyberResGrade.classList.toggle('good', audit.grade === 'STRONG FOUNDATION');

  if (audit.snapshot) {
    const s = audit.snapshot;
    els.siteSnapshotBox.classList.remove('hidden');
    els.snapshotMetaPill.textContent = `${s.loadMs}ms · ${s.htmlSizeKb} KB HTML`;
    const checks = [
      { ok: s.hasReviews, label: s.hasReviews ? '✓ Reviews / Proof' : '✕ No Reviews Found' },
      { ok: s.hasGuarantee, label: s.hasGuarantee ? '✓ Guarantee / Returns' : '✕ No Guarantee Found' },
      { ok: s.hasPricing, label: s.hasPricing ? '✓ Pricing Visible' : '✕ Pricing Unclear' },
      { ok: s.hasRetentionLoop, label: s.hasRetentionLoop ? '✓ Repeat Loop' : '✕ No Repeat Loop' },
      { ok: s.hasOgImage, label: s.hasOgImage ? '✓ Share Preview Image' : '✕ Missing og:image' },
      { ok: s.hasMobileViewport, label: s.hasMobileViewport ? '✓ Mobile Ready' : '✕ No Mobile Viewport' },
    ];
    els.snapshotContent.innerHTML = `
      <div class="snap-line"><strong>SCANNED URL</strong>${escapeHtml(s.finalUrl)}</div>
      <div class="snap-line"><strong>PAGE TITLE &amp; HERO HEADLINE (&lt;h1&gt;)</strong><div>${escapeHtml(s.title)}</div><div style="color:#F9FAFB;font-weight:700;margin-top:3px;">"${escapeHtml(s.h1)}"</div></div>
      ${s.topCtas.length ? `<div class="snap-line"><strong>DETECTED BUTTONS / CTAs</strong>${s.topCtas.map((c) => `"${escapeHtml(c)}"`).join(' · ')}</div>` : ''}
      <div class="snap-pills">
        ${checks.map((c) => `<span class="snap-pill ${c.ok ? 'pass' : 'miss'}">${c.label}</span>`).join('')}
      </div>
    `;
  } else {
    els.siteSnapshotBox.classList.add('hidden');
  }

  const kpis = [
    {
      cls: 'cyan',
      lbl: 'OPENING ATTENTION',
      val: `${audit.math.scrollStopPct}%`,
      sub: `Stay past 1.7s: ${audit.math.t17SurvivalPct}%`,
    },
    {
      cls: 'lime',
      lbl: '30-DAY RETENTION',
      val: `${audit.math.r30}%`,
      sub: `With Jammie: ${audit.math.patchedR30}% (+${audit.math.r30Lift}%)`,
    },
    {
      cls: 'crimson',
      lbl: 'REFERRAL MULTIPLIER',
      val: `${audit.math.kCurrent}x`,
      sub: `Organic reach: ${audit.math.reachCurrent}x → ${audit.math.reachTarget}x`,
    },
  ];
  els.cyberKpiGrid.innerHTML = kpis
    .map(
      (k) => `
      <div class="cyber-kpi ${k.cls}">
        <div class="ck-lbl">${k.lbl}</div>
        <div class="ck-val">${k.val}</div>
        <div class="ck-sub">${k.sub}</div>
      </div>`
    )
    .join('');

  buildSvgLineChart(
    els.attentionChartSvg,
    [{ label: 'Attention Survival', data: audit.attentionCurve, color: '#38BDF8', showValues: true }],
    audit.attentionCurve.map((d) => d.t),
    { height: 175, highlightIdx: 2 }
  );

  buildSvgLineChart(
    els.retentionChartSvg,
    [
      { label: 'CURRENT RETENTION', data: audit.retentionCurve, color: '#94A3B8', showValues: false },
      { label: 'WITH JAMMIE', data: audit.patchedCurve, color: '#10B981', showValues: true },
    ],
    audit.retentionCurve.map((d) => d.label),
    { height: 185 }
  );

  els.cyberEntropyTag.textContent = `${audit.scrollPastReasons.length} KEY RISKS FOUND`;
  els.cyberReasonsList.innerHTML = audit.scrollPastReasons
    .map(
      (r) => `
      <div class="reason-item">
        <div class="reason-head">
          <span>${escapeHtml(r.title)}</span>
          <span class="reason-metric">${escapeHtml(r.metric)}</span>
        </div>
        <p>${escapeHtml(r.detail)}</p>
      </div>`
    )
    .join('');

  els.cyberPatchesList.innerHTML = audit.retentionFixes
    .map(
      (p) => `
      <div class="patch-item">
        <div class="patch-head">
          <span class="patch-action">${escapeHtml(p.action)}</span>
          <span class="patch-lift">${escapeHtml(p.lift)}</span>
        </div>
        <div class="patch-rewrite">↳ ${escapeHtml(p.rewrite)}</div>
        <p class="patch-jammie"><strong>How Jammie fixes it:</strong> ${escapeHtml(p.jammieFix)}</p>
      </div>`
    )
    .join('');

  const wUrl = buildWaitlistUrl({
    brandName: audit.rawBrandName,
    flavorId: `cyber_${audit.grade.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
    refCode: 'cyber_audit',
  });
  els.cyberWaitlistBtn.href = wUrl;
  els.topWaitlistBtn.href = wUrl;
  els.cyberWaitlistCopy.textContent = `${audit.brandName} loses ~${audit.math.scrollPastPct}% of cold visitors before reading, and only ~${audit.math.r30}% stay by Day 30. Jammie can lift projected retention to ${audit.math.patchedR30}% by automating daily fresh ad hooks & post-purchase follow-ups.`;
  syncChecklistFromAudit(audit);
}

function getCyberShareUrl() {
  const url = new URL(window.location.href.split('?')[0]);
  const params = new URLSearchParams(window.location.search);
  url.searchParams.set('mode', 'cyber');
  url.searchParams.set('ref', params.get('tag') || CONFIG.TEAM_TAG);
  return url.toString();
}

function parseHtmlSignalsClient(rawHtml, finalUrl, loadMs) {
  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  const title = (doc.querySelector('title')?.textContent || '').trim();
  const description = (doc.querySelector('meta[name="description"]')?.getAttribute('content') || '').trim();
  const ogTitle = (doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '').trim();
  const hasOgImage = Boolean((doc.querySelector('meta[property="og:image"]')?.getAttribute('content') || '').trim());
  const hasMobileViewport = Boolean(doc.querySelector('meta[name="viewport"]'));
  const h1s = [...doc.querySelectorAll('h1')].map((el) => el.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 3);
  const h2s = [...doc.querySelectorAll('h2')].map((el) => el.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 5);
  const ctas = [...doc.querySelectorAll('a, button')]
    .map((el) => el.textContent.replace(/\s+/g, ' ').trim())
    .filter((t) => t.length >= 2 && t.length <= 36)
    .slice(0, 18);
  doc.querySelectorAll('script, style, noscript').forEach((n) => n.remove());
  const visibleText = (doc.body?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 14000);
  return {
    ok: true,
    finalUrl,
    statusCode: 200,
    loadMs,
    htmlSizeKb: Math.round(rawHtml.length / 1024),
    title,
    ogTitle,
    description,
    hasOgImage,
    hasMobileViewport,
    h1s,
    h2s,
    ctas,
    visibleText,
  };
}

async function fetchLiveUrlSignals(targetUrl) {
  const normalized = targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`;
  // 1. Try built-in serverless / local /api/analyze endpoint first
  try {
    const resp = await fetch(`/api/analyze?url=${encodeURIComponent(normalized)}`);
    const ctype = resp.headers.get('content-type') || '';
    if (resp.ok && ctype.includes('application/json')) {
      return await resp.json();
    }
  } catch {
    // static host fallback below
  }

  // 2. Static host fallback (e.g., GitHub Pages) via CORS-enabled HTML reader
  const t0 = performance.now();
  const proxyResp = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(normalized)}`);
  if (!proxyResp.ok) throw new Error('Static fetch unavailable');
  const proxyJson = await proxyResp.json();
  if (!proxyJson || !proxyJson.contents) throw new Error('Empty HTML');
  const loadMs = Math.round(performance.now() - t0);
  return parseHtmlSignalsClient(proxyJson.contents, normalized, loadMs);
}

function initCyberAudit(params) {
  // Preset pills
  els.cyberPresetRow.innerHTML = '';
  CYBER_PRESETS.forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-pill';
    btn.textContent = `Try: ${p.label}`;
    btn.addEventListener('click', () => {
      playTap();
      els.cyberUrlInput.value = p.url;
      els.cyberBrandInput.value = p.brand;
      els.cyberHookInput.value = '';
      state.cyber.channelId = p.channel;
      state.cyber.offerId = p.offerModel;
      state.cyber.cadenceId = p.cadence;
      renderCyberChipGroup(els.cyberChannelGrid, CHANNEL_MODES, 'channelId');
      renderCyberChipGroup(els.cyberOfferGrid, OFFER_MODELS, 'offerId');
      renderCyberChipGroup(els.cyberCadenceGrid, CADENCE_OPTIONS, 'cadenceId');
    });
    els.cyberPresetRow.appendChild(btn);
  });

  renderCyberChipGroup(els.cyberChannelGrid, CHANNEL_MODES, 'channelId');
  renderCyberChipGroup(els.cyberOfferGrid, OFFER_MODELS, 'offerId');
  renderCyberChipGroup(els.cyberCadenceGrid, CADENCE_OPTIONS, 'cadenceId');

  els.modeJamBtn.addEventListener('click', () => {
    playTap();
    setMode('jam');
  });
  els.modeCyberBtn.addEventListener('click', () => {
    playTap();
    setMode('cyber');
  });

  els.cyberRunBtn.addEventListener('click', async () => {
    playTap();
    const targetUrl = els.cyberUrlInput.value.trim();
    const typedHook = els.cyberHookInput.value.trim();
    let siteData = null;

    if (targetUrl) {
      els.cyberRunBtn.disabled = true;
      els.cyberRunBtn.textContent = 'SCANNING LIVE URL...';
      els.cyberScanStatus.textContent = `Fetching live HTML from ${targetUrl}...`;
      try {
        const data = await fetchLiveUrlSignals(targetUrl);
        if (data && data.ok) {
          siteData = data;
          if (!els.cyberBrandInput.value.trim() && data.title) {
            els.cyberBrandInput.placeholder = data.title.split(/[·|\-–:]/)[0].trim().slice(0, 24);
          }
          showToast('Live website scanned!');
        } else if (data && data.error) {
          showToast(data.error);
          els.cyberScanStatus.textContent = data.error;
        }
      } catch {
        showToast('Could not fetch live URL—analyzing typed headline instead.');
      } finally {
        els.cyberRunBtn.disabled = false;
        els.cyberRunBtn.textContent = 'SCAN URL & DIAGNOSE BUSINESS →';
      }
    }

    if (!siteData && !typedHook && !targetUrl) {
      showToast('Enter a website URL or paste a headline first!');
      els.cyberUrlInput.focus();
      return;
    }

    playJarPop();
    const audit = runCyberBrandAudit({
      url: targetUrl,
      brandName: els.cyberBrandInput.value,
      hookText: typedHook,
      cadenceId: state.cyber.cadenceId,
      offerId: state.cyber.offerId,
      channelId: state.cyber.channelId,
      siteData,
    });
    renderCyberAudit(audit);
    els.cyberBuilderView.classList.add('hidden');
    els.heroSection.classList.add('hidden');
    els.cyberResultView.classList.remove('hidden');
    trackEvent('cyber_audit_run', {
      grade: audit.grade,
      liveUrl: Boolean(siteData),
      scrollStop: audit.math.scrollStopPct,
      r30: audit.math.r30,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  els.cyberRemixBtn.addEventListener('click', () => {
    playTap();
    els.cyberResultView.classList.add('hidden');
    els.heroSection.classList.remove('hidden');
    els.cyberBuilderView.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  els.cyberWaBtn.addEventListener('click', () => {
    const a = state.cyber.audit;
    if (!a) return;
    trackEvent('share_whatsapp', { mode: 'cyber', grade: a.grade });
    const text = `Website & Retention Audit for ${a.brandName}:\n• Opening Attention: ${a.math.scrollStopPct}% (${a.math.t17SurvivalPct}% stay past 1.7s)\n• 30-Day Retention: ${a.math.r30}% (estimated ${a.math.patchedR30}% with Jammie)\n\nRun an audit on your website:\n${getCyberShareUrl()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });

  els.cyberLiBtn.addEventListener('click', async () => {
    const a = state.cyber.audit;
    if (!a) return;
    trackEvent('share_linkedin', { mode: 'cyber', grade: a.grade });
    const caption = `Website & Retention Audit for ${a.brandName} (built with Jammie):\n\n• Opening Attention: ${a.math.scrollStopPct}%\n• Stay past 1.7s: ${a.math.t17SurvivalPct}%\n• 30-Day Retention: ${a.math.r30}% (projected ${a.math.patchedR30}% with follow-ups)\n• Primary Gap: ${a.scrollPastReasons[0].title}\n\nEvaluate your site here: ${getCyberShareUrl()}`;
    try {
      await navigator.clipboard.writeText(caption);
      showToast('LinkedIn summary copied.');
    } catch {
      showToast('Opening LinkedIn share...');
    }
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(getCyberShareUrl())}`, '_blank', 'noopener');
  });

  els.cyberCopyBtn.addEventListener('click', async () => {
    trackEvent('link_copied', { mode: 'cyber' });
    const url = getCyberShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      showToast('Audit link copied.');
    } catch {
      prompt('Copy link:', url);
    }
  });

  els.cyberDlBtn.addEventListener('click', async () => {
    const a = state.cyber.audit;
    if (!a) return;
    showToast('Generating summary card PNG...');
    const blob = await renderCyberCardBlob(a);
    if (!blob) return;
    const fileName = `${a.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-website-audit.png`;
    const file = new File([blob], fileName, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: `${a.brandName} Cyber-Audit`, url: getCyberShareUrl() });
        trackEvent('share_native', { mode: 'cyber' });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    trackEvent('card_downloaded', { mode: 'cyber' });
    showToast('Website Audit PNG saved!');
  });

  els.cyberPdfBtn?.addEventListener('click', handleDownloadCyberPdf);

  els.cyberWaitlistBtn.addEventListener('click', () => {
    trackEvent('waitlist_clicked', { source: 'cyberWaitlistBtn', mode: 'cyber' });
  });

  if (params.get('mode') === 'cyber') {
    setMode('cyber');
  }

  initBookmarks();
}

/* =========================================================
   BOOKMARKS / SAVED BRAND JARS & AUDITS SHELF
   ========================================================= */
function readBookmarks() {
  try {
    const raw = localStorage.getItem(CONFIG.COLLECTION_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeBookmarks(list) {
  try {
    localStorage.setItem(CONFIG.COLLECTION_KEY, JSON.stringify(list.slice(0, 25)));
  } catch {
    // ignore storage errors
  }
  updateBookmarksBadge();
}

function updateBookmarksBadge() {
  const count = readBookmarks().length;
  if (els.bookmarksCount) {
    els.bookmarksCount.textContent = String(count);
  }
}

function saveCurrentBookmark(kind) {
  const list = readBookmarks();
  if (kind === 'jam' && state.result) {
    const r = state.result;
    const id = `jam_${r.brandName}_${r.flavor.id}`;
    const entry = {
      id,
      kind: 'jam',
      title: r.brandName,
      subtitle: `${r.flavor.name} · ${r.chaosScore}/100 Chaos`,
      shareUrl: getShareUrl(),
      savedAt: new Date().toLocaleDateString(),
      payload: r,
    };
    const filtered = list.filter((item) => item.id !== id);
    filtered.unshift(entry);
    writeBookmarks(filtered);
    trackEvent('bookmark_saved', { kind: 'jam', flavor: r.flavor.id });
    showToast(`Bookmarked ${r.brandName} Jam Jar!`);
  } else if (kind === 'cyber' && state.cyber.audit) {
    const a = state.cyber.audit;
    const id = `cyber_${a.brandName}_${a.math.scrollStopPct}`;
    const entry = {
      id,
      kind: 'cyber',
      title: a.brandName,
      subtitle: `${a.grade} · ${a.math.scrollStopPct}% Stop / ${a.math.r30}% D30`,
      shareUrl: getCyberShareUrl(),
      savedAt: new Date().toLocaleDateString(),
      payload: a,
    };
    const filtered = list.filter((item) => item.id !== id);
    filtered.unshift(entry);
    writeBookmarks(filtered);
    trackEvent('bookmark_saved', { kind: 'cyber', grade: a.grade });
    showToast(`Bookmarked ${a.brandName} Audit!`);
  }
}

function renderBookmarksModal() {
  const list = readBookmarks();
  if (list.length === 0) {
    els.bookmarksList.innerHTML =
      '<div class="bm-empty">No saved brands yet. Mix a Brand Jam Jar or scan a URL, then click <strong>📌 Bookmark</strong> to save it here.</div>';
    return;
  }
  els.bookmarksList.innerHTML = '';
  list.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'bm-item';

    const info = document.createElement('div');
    info.className = 'bm-item-info';
    info.innerHTML = `
      <div class="bm-item-kind">${item.kind === 'cyber' ? '⚡ URL AUDIT' : '🍓 JAM JAR'} · ${escapeHtml(item.savedAt)}</div>
      <div class="bm-item-title">${escapeHtml(item.title)}</div>
      <div class="bm-item-sub">${escapeHtml(item.subtitle)}</div>
    `;

    const actions = document.createElement('div');
    actions.className = 'bm-item-actions';

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'bm-mini-btn';
    openBtn.textContent = 'Open';
    openBtn.addEventListener('click', () => {
      els.bookmarksModal.classList.add('hidden');
      if (item.kind === 'cyber') {
        setMode('cyber');
        renderCyberAudit(item.payload);
        els.cyberBuilderView.classList.add('hidden');
        els.heroSection.classList.add('hidden');
        els.cyberResultView.classList.remove('hidden');
      } else {
        setMode('jam');
        renderResult(item.payload);
        els.builderView.classList.add('hidden');
        els.heroSection.classList.add('hidden');
        els.resultView.classList.remove('hidden');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'bm-mini-btn';
    copyBtn.textContent = 'Link';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(item.shareUrl);
        showToast('Saved bookmark link copied!');
      } catch {
        prompt('Copy link:', item.shareUrl);
      }
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'bm-mini-btn';
    delBtn.textContent = '✕';
    delBtn.title = 'Remove bookmark';
    delBtn.addEventListener('click', () => {
      const next = readBookmarks().filter((b) => b.id !== item.id);
      writeBookmarks(next);
      renderBookmarksModal();
    });

    actions.append(openBtn, copyBtn, delBtn);
    row.append(info, actions);
    els.bookmarksList.appendChild(row);
  });
}

function initBookmarks() {
  updateBookmarksBadge();
  const isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');
  if (els.bmShortcutHint) {
    els.bmShortcutHint.textContent = isMac
      ? 'Press Cmd + D on Mac (or Share -> Add to Home Screen on phone) to bookmark this tool.'
      : 'Press Ctrl + D in your browser (or Menu -> Add to Home Screen on mobile) to bookmark this tool.';
  }

  const openFn = () => {
    playTap();
    renderBookmarksModal();
    els.bookmarksModal.classList.remove('hidden');
  };

  els.openBookmarksBtn?.addEventListener('click', openFn);
  els.footerBookmarksBtn?.addEventListener('click', openFn);
  els.closeBookmarksBtn?.addEventListener('click', () => els.bookmarksModal.classList.add('hidden'));
  els.bookmarksModal?.addEventListener('click', (e) => {
    if (e.target === els.bookmarksModal) els.bookmarksModal.classList.add('hidden');
  });

  els.bookmarkJamBtn?.addEventListener('click', () => saveCurrentBookmark('jam'));
  els.bookmarkCyberBtn?.addEventListener('click', () => saveCurrentBookmark('cyber'));

  els.copyPublicSiteBtn?.addEventListener('click', async () => {
    const publicUrl = window.location.href.split('?')[0];
    try {
      await navigator.clipboard.writeText(publicUrl);
      showToast('Public website URL copied!');
    } catch {
      prompt('Copy website URL:', publicUrl);
    }
  });
}

/* =========================================================
   SIGNAL-ONLY INTERACTIVE HUB (HOOK LAB, A/B GAME, JAMMIE MATRIX)
   ========================================================= */
const HOOK_TESTER_SAMPLES = [
  { label: 'Generic Claim', text: 'Quality skincare solutions designed to elevate your daily routine' },
  { label: 'Specific Proof', text: 'Why 73% of sunscreens pill under makeup and our 1-step fix' },
  { label: 'Concrete Story', text: 'Why we redesigned our shipping box after 200 customer interviews' },
  { label: 'Discount Promo', text: '20% OFF EVERYTHING — LIMITED TIME FLASH SALE' },
];

const AB_ROUNDS = [
  {
    round: 'COMPARISON 01 · PRODUCT POSITIONING',
    a: 'Luxury sustainable skincare crafted for modern lifestyles',
    b: 'Why 73% of barrier creams pill under sunscreen (fixed in 14 days)',
    winner: 'b',
    why: 'Option B states a concrete problem, supporting figure (73%), and timeframe (14 days). Option A relies on broad adjectives.',
  },
  {
    round: 'COMPARISON 02 · OFFER STRUCTURE',
    a: '20% OFF FLASH SALE — SHOP NOW BEFORE IT ENDS',
    b: 'Try the 14-day starter kit. Full refund if your skin is not calmer.',
    winner: 'b',
    why: 'A clear guarantee reduces buyer hesitation without conditioning customers to wait for discount codes.',
  },
  {
    round: 'COMPARISON 03 · VIDEO OPENER',
    a: 'Quick update from our founder on our new product launch today',
    b: 'Three packaging mistakes that cost us 18% of repeat orders last quarter',
    winner: 'b',
    why: 'Leading with a specific operational takeaway gives viewers an immediate reason to keep watching.',
  },
];

const JAMMIE_CAPABILITIES = [
  {
    num: '01',
    name: 'Ads',
    kicker: 'FRESH CREATIVES BEFORE PERFORMANCE DROPS',
    desc: 'Reviews your active and fatigued ads, then drafts new angles each morning before click costs rise.',
    exampleTitle: 'EXAMPLE DRAFT · PAID SOCIAL HEADLINE',
    example: '"Switch from harsh foaming cleansers to a 2-ingredient oat gel formulated for sensitive barriers."',
  },
  {
    num: '02',
    name: 'Social',
    kicker: 'SCRIPTS & POSTS PREPARED DAILY',
    desc: 'Turns product benefits and buyer questions into concise video scripts and post outlines.',
    exampleTitle: 'EXAMPLE DRAFT · 15S PRODUCT VIDEO',
    example: '"Opening line: Why most landing pages lose half their visitors in the first 3 seconds—and how to fix it."',
  },
  {
    num: '03',
    name: 'Storefront',
    kicker: 'ALIGN LANDING PAGES WITH AD PROMISES',
    desc: 'Identifies mismatches between ad hooks and landing pages, then suggests bundle and hero updates.',
    exampleTitle: 'EXAMPLE RECOMMENDATION · HERO CTA',
    example: 'Replace "Explore Collection" with "Build Your 3-Step Starter Kit (30-Day Return Guarantee)".',
  },
  {
    num: '04',
    name: 'Emails',
    kicker: 'ONBOARDING, CART & RETENTION FLOWS',
    desc: 'Reduces one-time buyer drop-off with structured Day-3 usage guides and Day-14 replenishment prompts.',
    exampleTitle: 'EXAMPLE FLOW · DAY-3 ONBOARDING',
    example: '"Subject: How to get the best results from your kit in the first 7 days."',
  },
  {
    num: '05',
    name: 'Customers',
    kicker: 'EXTRACT REAL LANGUAGE FROM REVIEWS',
    desc: 'Analyzes verified customer reviews and surveys to surface exact buyer phrasing for your headlines.',
    exampleTitle: 'REVIEW PATTERN · 48 MENTIONS',
    example: 'Buyers consistently highlight "stopped dryness within 4 days"—use that exact outcome in your main heading.',
  },
  {
    num: '06',
    name: 'Creators',
    kicker: 'CLEAR BRIEFS & SHOT LISTS',
    desc: 'Generates structured 1-page creator briefs and deliverables ready to send to partner creators.',
    exampleTitle: 'CREATOR BRIEF · DELIVERABLES',
    example: 'Three tested opening hooks, product demonstration checklist, and clear usage rights summary.',
  },
  {
    num: '07',
    name: 'AI Answers',
    kicker: 'IMPROVE VISIBILITY IN AI RECOMMENDATIONS',
    desc: 'Evaluates how AI assistants describe your brand and recommends structured comparison pages.',
    exampleTitle: 'DISCOVERABILITY FIX',
    example: 'Publish a clear ingredient comparison table and FAQ so AI tools cite your brand accurately.',
  },
  {
    num: '08',
    name: "Let's Jam",
    kicker: 'HUMAN STRATEGIST SUPPORT',
    desc: 'Escalate larger campaigns from AI drafts to experienced brand strategists—nothing publishes without approval.',
    exampleTitle: 'APPROVAL WORKFLOW',
    example: 'Review morning drafts in Slack or Claude, edit inline, or hand off execution with one click.',
  },
];

function initHookTester() {
  const input = document.getElementById('liveHookInput');
  const presets = document.getElementById('hookTesterPresets');
  const scoreEl = document.getElementById('liveHookScore');
  const survEl = document.getElementById('liveHookSurvival');
  const fluffEl = document.getElementById('liveHookFluff');
  const badgeEl = document.getElementById('liveHookBadge');
  const verdictEl = document.getElementById('liveHookVerdict');
  if (!input || !presets) return;

  const evaluate = () => {
    const text = input.value.trim();
    const audit = runCyberBrandAudit({ hookText: text || 'Quality brand solutions' });
    const stop = audit.math.scrollStopPct;
    const surv = audit.math.t17SurvivalPct;
    const filler = audit.math.fillerPct;

    scoreEl.textContent = `${stop} / 100`;
    scoreEl.className = `hs-val ${stop >= 68 ? 'good' : 'warn'}`;
    survEl.textContent = `${surv}%`;
    survEl.className = 'hs-val sky';
    fluffEl.textContent = `${filler}% vague`;
    fluffEl.className = `hs-val ${filler <= 12 ? 'good' : 'warn'}`;
    badgeEl.textContent = stop >= 70 ? 'CLEAR & SPECIFIC' : stop >= 52 ? 'MODERATE CLARITY' : 'LOW CLARITY';

    const reason = audit.scrollPastReasons[0];
    const fix = audit.retentionFixes[0];
    verdictEl.innerHTML = `<strong>Finding:</strong> ${escapeHtml(reason.title)} — ${escapeHtml(reason.detail)}<br/><strong>Recommendation:</strong> ${escapeHtml(fix.rewrite)}`;
  };

  presets.innerHTML = '';
  HOOK_TESTER_SAMPLES.forEach((s) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-pill';
    btn.textContent = s.label;
    btn.addEventListener('click', () => {
      playTap();
      input.value = s.text;
      evaluate();
      trackEvent('hook_tester_used', { sample: s.label });
    });
    presets.appendChild(btn);
  });

  input.addEventListener('input', evaluate);
  evaluate();
}

function initAbGame() {
  const mount = document.getElementById('abGameMount');
  const scorePill = document.getElementById('abScorePill');
  const finalBar = document.getElementById('abFinalBar');
  const finalText = document.getElementById('abFinalText');
  const resetBtn = document.getElementById('abResetBtn');
  const shareBtn = document.getElementById('abShareBtn');
  if (!mount) return;

  let picks = {};

  const render = () => {
    const answered = Object.keys(picks).length;
    const score = AB_ROUNDS.reduce((acc, r, idx) => acc + (picks[idx] === r.winner ? 1 : 0), 0);
    scorePill.textContent = `SCORE: ${score} / ${AB_ROUNDS.length}`;

    mount.innerHTML = '';
    AB_ROUNDS.forEach((r, idx) => {
      const card = document.createElement('div');
      card.className = 'ab-round';
      const chosen = picks[idx];
      card.innerHTML = `<div class="ab-round-lbl"><span>${r.round}</span><span>${chosen ? (chosen === r.winner ? '✓ STRONGER HEADLINE' : '✕ WEAKER HEADLINE') : 'SELECT STRONGER OPTION'}</span></div>`;

      const pair = document.createElement('div');
      pair.className = 'ab-pair';
      ['a', 'b'].forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ab-opt';
        btn.textContent = `${opt.toUpperCase()}: "${r[opt]}"`;
        if (chosen) {
          btn.disabled = true;
          if (opt === r.winner) btn.classList.add('winner');
          else if (opt === chosen) btn.classList.add('loser');
        }
        btn.addEventListener('click', () => {
          playTap();
          picks[idx] = opt;
          if (Object.keys(picks).length === AB_ROUNDS.length) {
            playJarPop();
            trackEvent('ab_game_completed', {
              score: AB_ROUNDS.reduce((a, rd, i) => a + (picks[i] === rd.winner ? 1 : 0), 0),
            });
          }
          render();
        });
        pair.appendChild(btn);
      });
      card.appendChild(pair);

      if (chosen) {
        const exp = document.createElement('div');
        exp.className = 'ab-explain';
        exp.textContent = r.why;
        card.appendChild(exp);
      }
      mount.appendChild(card);
    });

    if (answered === AB_ROUNDS.length) {
      finalBar.classList.remove('hidden');
      finalText.textContent =
        score === 3
          ? '3/3 — Strong instinct for specific, outcome-driven copy.'
          : `${score}/3 — Watch for vague claims that lower visitor attention.`;
    } else {
      finalBar.classList.add('hidden');
    }
  };

  resetBtn?.addEventListener('click', () => {
    playTap();
    picks = {};
    render();
  });

  shareBtn?.addEventListener('click', async () => {
    const score = AB_ROUNDS.reduce((acc, r, idx) => acc + (picks[idx] === r.winner ? 1 : 0), 0);
    const link = window.location.href.split('?')[0];
    const msg = `I scored ${score}/3 on the 1.7s Scroll-Winner Marketer Duel. Can you spot which brand hooks actually convert? → ${link}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Scroll-Winner Duel · Jammie', text: msg, url: link });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(msg);
      showToast(`Copied your ${score}/3 score to share!`);
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    }
  });

  render();
}

function initJammieMatrix() {
  const tabsEl = document.getElementById('jammieCapTabs');
  const previewEl = document.getElementById('jammieCapPreview');
  const showcaseEl = document.getElementById('flavorShowcaseGrid');
  const jumpBtn = document.getElementById('jumpToTopBtn');
  if (!tabsEl || !previewEl) return;

  let activeIdx = 0;

  const renderPreview = () => {
    const cap = JAMMIE_CAPABILITIES[activeIdx];
    tabsEl.querySelectorAll('.cap-tab').forEach((b, i) => b.classList.toggle('active', i === activeIdx));
    previewEl.innerHTML = `
      <div>
        <div class="cap-preview-kicker">${cap.num} · ${cap.kicker}</div>
        <h3 class="cap-preview-title">${cap.name}</h3>
        <p class="cap-preview-desc">${cap.desc}</p>
        <div class="cap-example-card">
          <strong>${cap.exampleTitle}</strong>
          ${escapeHtml(cap.example)}
        </div>
      </div>
      <a class="waitlist-cta" href="${buildWaitlistUrl({ refCode: `cap_${cap.name.toLowerCase()}` })}" target="_blank" rel="noopener">
        <span>Get ${cap.name} drafts with Jammie</span>
        <span>→</span>
      </a>
    `;
  };

  tabsEl.innerHTML = '';
  JAMMIE_CAPABILITIES.forEach((cap, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cap-tab${idx === 0 ? ' active' : ''}`;
    btn.innerHTML = `<span class="cap-num">${cap.num}</span><span class="cap-name">${cap.name}</span>`;
    btn.addEventListener('click', () => {
      playTap();
      activeIdx = idx;
      renderPreview();
    });
    tabsEl.appendChild(btn);
  });
  renderPreview();

  if (showcaseEl) {
    const featured = [FLAVORS[0], FLAVORS[1], FLAVORS[3], FLAVORS[7]];
    showcaseEl.innerHTML = featured
      .map(
        (f) => `
      <div class="flavor-mini-card">
        <div class="fmc-top">
          <span class="fmc-swatch" style="background:${f.color}"></span>
          <span class="fmc-rarity">${f.rarity}</span>
        </div>
        <div class="fmc-name">${f.name}</div>
        <p class="fmc-roast">"${f.roast}"</p>
      </div>`
      )
      .join('');
  }

  jumpBtn?.addEventListener('click', () => {
    playTap();
    setMode('jam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function initEngagementHub() {
  initHookTester();
  initAbGame();
  initJammieMatrix();
  initDashboardPro({ onTrack: trackEvent, onToast: showToast });
}

init();
initEngagementHub();
