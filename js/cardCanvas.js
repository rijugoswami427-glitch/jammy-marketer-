/**
 * High-resolution 1080x1350 HTML5 Canvas generator for feed-ready Share Cards
 * (LinkedIn, WhatsApp Status, Instagram Stories).
 */

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(/\s+/);
  let line = '';
  const lines = [];
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.forEach((l, idx) => ctx.fillText(l, x, y + idx * lineHeight));
  return lines.length;
}

function drawJammieJar(ctx, cx, cy, flavor, brandName) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.07);

  // Drop shadow
  ctx.fillStyle = 'rgba(30, 20, 18, 0.14)';
  roundRect(ctx, -108, -78, 228, 248, 52);
  ctx.fill();

  // Jar glass body
  ctx.fillStyle = flavor.color;
  ctx.strokeStyle = '#1E1412';
  ctx.lineWidth = 8;
  roundRect(ctx, -114, -84, 228, 240, 52);
  ctx.fill();
  ctx.stroke();

  // Jam depth highlight
  ctx.fillStyle = flavor.dark;
  ctx.beginPath();
  ctx.roundRect(-102, 74, 204, 72, [0, 0, 42, 42]);
  ctx.fill();

  // Glossy streak
  ctx.fillStyle = 'rgba(255, 244, 226, 0.25)';
  roundRect(ctx, -90, -56, 20, 140, 10);
  ctx.fill();

  // Sticker label on jar
  ctx.fillStyle = '#FFF4E2';
  ctx.strokeStyle = '#1E1412';
  ctx.lineWidth = 5;
  roundRect(ctx, -92, -6, 184, 108, 16);
  ctx.fill();
  ctx.stroke();

  // Eyes (Jammie jar personality)
  const drawEye = (ex) => {
    ctx.fillStyle = '#FFF4E2';
    ctx.strokeStyle = '#1E1412';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ex, -40, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1E1412';
    ctx.beginPath();
    ctx.arc(ex + 3, -38, 8.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFF4E2';
    ctx.beginPath();
    ctx.arc(ex + 5.5, -41, 2.5, 0, Math.PI * 2);
    ctx.fill();
  };
  drawEye(-34);
  drawEye(34);

  // Brand name on jar sticker
  ctx.fillStyle = '#1E1412';
  ctx.textAlign = 'center';
  ctx.font = '900 30px "Sofia Sans Extra Condensed", "Arial Narrow", sans-serif';
  const shortBrand = brandName.length > 15 ? `${brandName.slice(0, 14)}…` : brandName;
  ctx.fillText(shortBrand, 0, 34);

  ctx.fillStyle = flavor.color === '#2A1D1B' ? '#10B981' : flavor.dark;
  ctx.font = '700 17px "JetBrains Mono", monospace';
  ctx.fillText(flavor.badge, 0, 62);

  // Small wavy divider
  ctx.fillStyle = '#1E1412';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText('100% PURE CHAOS', 0, 86);

  // Lid
  ctx.save();
  ctx.translate(0, -104);
  ctx.rotate(0.05);
  ctx.fillStyle = flavor.lid;
  ctx.strokeStyle = '#1E1412';
  ctx.lineWidth = 7;
  roundRect(ctx, -96, -24, 192, 46, 18);
  ctx.fill();
  ctx.stroke();

  // Lid grooves
  ctx.strokeStyle = 'rgba(30,20,18,0.45)';
  ctx.lineWidth = 4;
  [-64, -32, 0, 32, 64].forEach((gx) => {
    ctx.beginPath();
    ctx.moveTo(gx, -18);
    ctx.lineTo(gx, 16);
    ctx.stroke();
  });
  ctx.restore();

  ctx.restore();
}

export async function renderShareCardBlob(result, collab = null) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Refined Obsidian Slate Background
  ctx.fillStyle = '#090A0F';
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Outer card frame
  ctx.fillStyle = '#11131B';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2.5;
  roundRect(ctx, 40, 40, W - 80, H - 80, 28);
  ctx.fill();
  ctx.stroke();

  // Top Header Bar
  ctx.fillStyle = '#161923';
  roundRect(ctx, 72, 72, W - 144, 74, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#F9FAFB';
  ctx.font = '900 40px "Sofia Sans Extra Condensed", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('jammie · BRAND JAM JAR', 108, 122);

  ctx.fillStyle = '#7DD3FC';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`BATCH ${result.batchNumber} · ${result.flavor.rarity}`, W - 108, 117);

  // Hero Zone: Jar on Left, Identity on Right
  drawJammieJar(ctx, 255, 345, result.flavor, result.brandName);

  ctx.textAlign = 'left';
  // Category pill
  ctx.fillStyle = result.flavor.color;
  roundRect(ctx, 430, 198, 280, 44, 999);
  ctx.fill();
  ctx.fillStyle = result.flavor.inkOnColor;
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(`${result.cat.label.toUpperCase()}`, 454, 227);

  // Brand name
  ctx.fillStyle = '#00F0FF';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(`${result.brandName}'S OFFICIAL FLAVOR:`, 430, 286);

  // Flavor Title (wrapped)
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 66px "Sofia Sans Extra Condensed", sans-serif';
  const titleLines = wrapText(ctx, result.flavor.name, 430, 355, 560, 64);

  const afterTitleY = 355 + titleLines * 64 + 6;
  ctx.fillStyle = '#B5BED4';
  ctx.font = '600 26px "Hanken Grotesk", sans-serif';
  wrapText(ctx, result.flavor.tagline, 430, afterTitleY, 550, 34);

  // Chaos Meter pill
  const meterY = Math.max(afterTitleY + 74, 510);
  ctx.fillStyle = '#161923';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2;
  roundRect(ctx, 430, meterY, 565, 70, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F3F4F6';
  ctx.font = '700 23px "JetBrains Mono", monospace';
  ctx.fillText(`CHAOS LEVEL: ${result.chaosScore}/100`, 454, meterY + 43);

  // Progress bar inside chaos box
  ctx.fillStyle = '#232838';
  roundRect(ctx, 765, meterY + 22, 204, 26, 999);
  ctx.fill();
  ctx.fillStyle = '#059669';
  roundRect(ctx, 765, meterY + 22, Math.round(204 * (result.chaosScore / 100)), 26, 999);
  ctx.fill();

  // Nutrition Facts Box
  const nutY = 612;
  ctx.fillStyle = '#151822';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2;
  roundRect(ctx, 72, nutY, W - 144, 360, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F9FAFB';
  ctx.font = '900 44px "Sofia Sans Extra Condensed", sans-serif';
  ctx.fillText('MARKETING NUTRITION FACTS', 108, nutY + 52);

  ctx.fillStyle = '#9CA3AF';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('Serving: 1 Unhinged Launch', W - 108, nutY + 48);
  ctx.textAlign = 'left';

  // Thick divider
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fillRect(108, nutY + 68, W - 216, 3);

  let rowY = nutY + 114;
  result.nutrition.forEach((row) => {
    ctx.fillStyle = row.highlight ? '#6EE7B7' : '#E5E7EB';
    ctx.font = '700 25px "Hanken Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(row.label, 108, rowY);

    ctx.fillStyle = row.highlight ? '#6EE7B7' : '#34D399';
    ctx.font = '700 25px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`${row.pct} · ${row.note}`, W - 108, rowY);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(108, rowY + 14, W - 216, 2);
    rowY += 48;
  });

  // Roast Box
  const roastY = 1002;
  ctx.fillStyle = '#161923';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2;
  roundRect(ctx, 72, roastY, W - 144, 186, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#34D399';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    collab ? `⚔️ COLLAB SCORE: ${collab.score}% · ${collab.title}` : 'CREATIVE DIRECTOR ROAST',
    108,
    roastY + 44
  );

  ctx.fillStyle = '#F9FAFB';
  ctx.font = '600 28px "Hanken Grotesk", sans-serif';
  const quote = collab ? `"${collab.pitch}"` : `"${result.flavor.roast}"`;
  wrapText(ctx, quote, 108, roastY + 90, W - 216, 38);

  // Footer Viral Loop Prompt
  ctx.fillStyle = '#059669';
  roundRect(ctx, 72, 1212, W - 144, 66, 16);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 27px "Hanken Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Built with Jammie · Mix your brand jam in 15s & compare →', W / 2, 1255);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
  });
}

/**
 * Renders a Dark Cyberpunk 1080x1350 HUD Retention & Scroll-Stop Share Card.
 */
export async function renderCyberCardBlob(audit) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Obsidian slate background
  ctx.fillStyle = '#090A0F';
  ctx.fillRect(0, 0, W, H);

  // Subtle grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Outer HUD border
  ctx.fillStyle = '#11131B';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2.5;
  roundRect(ctx, 40, 40, W - 80, H - 80, 28);
  ctx.fill();
  ctx.stroke();

  // Top Header Strip
  ctx.fillStyle = '#161923';
  roundRect(ctx, 68, 68, W - 136, 74, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#7DD3FC';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('JAMMIE // BRAND SIGNAL AUDIT', 96, 113);

  ctx.fillStyle = '#FCD34D';
  ctx.textAlign = 'right';
  ctx.fillText(audit.grade, W - 96, 113);

  // Brand Title
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(`SIGNAL DIAGNOSTIC // ${audit.channel.label.toUpperCase()}`, 72, 198);

  ctx.fillStyle = '#F9FAFB';
  ctx.font = '900 72px "Sofia Sans Extra Condensed", sans-serif';
  ctx.fillText(audit.brandName, 72, 272);

  // 3 Telemetry KPI Boxes
  const kpis = [
    { label: 'SCROLL-STOP P(stop)', val: `${audit.math.scrollStopPct}%`, sub: `1.7s survival: ${audit.math.t17SurvivalPct}%`, col: '#38BDF8' },
    { label: '30D RETENTION R(30)', val: `${audit.math.r30}%`, sub: `Patched: ${audit.math.patchedR30}% (+${audit.math.r30Lift}%)`, col: '#34D399' },
    { label: 'VIRAL K-FACTOR', val: `${audit.math.kCurrent}`, sub: `5-cycle reach: ${audit.math.reachCurrent}x → ${audit.math.reachTarget}x`, col: '#6EE7B7' },
  ];
  kpis.forEach((k, i) => {
    const kx = 72 + i * 316;
    ctx.fillStyle = '#161923';
    roundRect(ctx, kx, 304, 298, 148, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#9CA3AF';
    ctx.font = '700 17px "JetBrains Mono", monospace';
    ctx.fillText(k.label, kx + 20, 340);

    ctx.fillStyle = k.col;
    ctx.font = '900 54px "Sofia Sans Extra Condensed", sans-serif';
    ctx.fillText(k.val, kx + 20, 400);

    ctx.fillStyle = '#D1D5DB';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText(k.sub, kx + 20, 432);
  });

  // Retention Decay vs Jammie Patch Chart Box
  const cx = 72;
  const cy = 480;
  const cw = W - 144;
  const ch = 260;
  ctx.fillStyle = '#151822';
  roundRect(ctx, cx, cy, cw, ch, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#F9FAFB';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('RETENTION CURVE: R(t) = (1-c)*exp(-λt) + c', cx + 24, cy + 38);

  ctx.fillStyle = '#94A3B8';
  ctx.fillText('■ CURRENT', cx + 615, cy + 38);
  ctx.fillStyle = '#34D399';
  ctx.fillText('■ JAMMIE PATCH', cx + 755, cy + 38);

  // Plot curves
  const gx0 = cx + 46;
  const gy0 = cy + 215;
  const gw = cw - 92;
  const gh = 140;

  const drawCurve = (pts, strokeCol) => {
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 5;
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      const px = gx0 + (idx / (pts.length - 1)) * gw;
      const py = gy0 - (pt.pct / 100) * gh;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    pts.forEach((pt, idx) => {
      const px = gx0 + (idx / (pts.length - 1)) * gw;
      const py = gy0 - (pt.pct / 100) * gh;
      ctx.fillStyle = strokeCol;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
    });
  };
  drawCurve(audit.retentionCurve, '#94A3B8');
  drawCurve(audit.patchedCurve, '#34D399');

  // X-axis labels
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  audit.retentionCurve.forEach((pt, idx) => {
    const px = gx0 + (idx / (audit.retentionCurve.length - 1)) * gw;
    ctx.fillText(`${pt.label} (${pt.pct}%)`, px, cy + 242);
  });
  ctx.textAlign = 'left';

  // Why Customers Scroll Past Box
  const wy = 768;
  ctx.fillStyle = '#18151E';
  roundRect(ctx, 72, wy, W - 144, 195, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#FBBF24';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('WHY CUSTOMERS LEAVE & BUSINESS RISK', 98, wy + 40);

  const topReason = audit.scrollPastReasons[0];
  ctx.fillStyle = '#F9FAFB';
  ctx.font = '800 28px "Hanken Grotesk", sans-serif';
  ctx.fillText(`${topReason.title} (${topReason.metric})`, 98, wy + 84);

  ctx.fillStyle = '#9CA3AF';
  ctx.font = '500 23px "Hanken Grotesk", sans-serif';
  wrapText(ctx, topReason.detail, 98, wy + 124, W - 196, 31);

  // How Jammie Fixes This Box
  const jy = 988;
  ctx.fillStyle = '#121A1D';
  roundRect(ctx, 72, jy, W - 144, 198, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#34D399';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('WHAT TO FIX + HOW JAMMIE SOLVES IT', 98, jy + 40);

  const topFix = audit.retentionFixes[0];
  ctx.fillStyle = '#F9FAFB';
  ctx.font = '800 27px "Hanken Grotesk", sans-serif';
  ctx.fillText(`${topFix.lift}: ${topFix.action}`, 98, jy + 84);

  ctx.fillStyle = '#D1D5DB';
  ctx.font = '600 22px "Hanken Grotesk", sans-serif';
  wrapText(ctx, topFix.jammieFix, 98, jy + 124, W - 196, 30);

  // Footer Bar
  ctx.fillStyle = '#059669';
  roundRect(ctx, 72, 1214, W - 144, 66, 16);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RUN YOUR BRAND CYBER-AUDIT IN 15s · BUILT WITH JAMMIE →', W / 2, 1256);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
  });
}
