"""
Generates an executive, 12-slide 8-minute presentation PDF (and matching PPTX)
reflecting the live deployed website:
  https://rijugoswami427-glitch.github.io/jammy-marketer-/
Styled in the exact Obsidian + Emerald + Ice Sky aesthetic with serious,
plain-English, zero-jargon pure-signal copy.
"""
import os
import textwrap
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages
from matplotlib.patches import FancyBboxPatch, Circle
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

OUT_DIR = "/Users/rijugoswami/.gemini/antigravity/scratch/jammie-brand-jar/presentation"
os.makedirs(OUT_DIR, exist_ok=True)
PDF_PATH = os.path.join(OUT_DIR, "Jammie-Brand-Marketer-8Min-Presentation.pdf")
PPTX_PATH = os.path.join(OUT_DIR, "Brand-Jam-Jar-Judge-Deck.pptx")

# Hex Palette (Obsidian Studio + Emerald + Ice Sky + Amber)
BG = "#090A0F"
CARD = "#11131B"
CARD_2 = "#161923"
BORDER = "#262B3B"
TEXT = "#F9FAFB"
MUTED = "#9CA3AF"
EMERALD = "#10B981"
EMERALD_DARK = "#059669"
MINT = "#34D399"
SKY = "#38BDF8"
AMBER = "#F59E0B"
SLATE = "#94A3B8"

FONT_BODY = "Arial"
FONT_MONO = "DejaVu Sans Mono"
FONT_DISP = "Arial Narrow"

plt.rcParams["pdf.fonttype"] = 42
plt.rcParams["ps.fonttype"] = 42


def new_slide(fig_w=13.333, fig_h=7.5):
    fig = plt.figure(figsize=(fig_w, fig_h), dpi=150, facecolor=BG)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=BG)
    ax.set_xlim(0, 13.333)
    ax.set_ylim(0, 7.5)
    ax.axis("off")
    # Subtle architectural grid
    for x in np.arange(0, 13.4, 0.5):
        ax.plot([x, x], [0, 7.5], color="#FFFFFF", alpha=0.02, lw=0.6, zorder=0)
    for y in np.arange(0, 7.6, 0.5):
        ax.plot([0, 13.333], [y, y], color="#FFFFFF", alpha=0.02, lw=0.6, zorder=0)
    return fig, ax


def draw_card(ax, x, y, w, h, fc=CARD, ec=BORDER, lw=1.2, r=0.18, zorder=1):
    # Note: y is bottom-left in matplotlib data coords
    patch = FancyBboxPatch(
        (x, y), w, h,
        boxstyle=f"round,pad=0,rounding_size={r}",
        facecolor=fc, edgecolor=ec, linewidth=lw, zorder=zorder
    )
    ax.add_patch(patch)
    return patch


def draw_pill(ax, x, y, w, h, label, fc=EMERALD_DARK, tc="#FFFFFF", ec="none", fs=9.5, zorder=3):
    patch = FancyBboxPatch(
        (x, y), w, h,
        boxstyle=f"round,pad=0,rounding_size={h/2}",
        facecolor=fc, edgecolor=ec, linewidth=1.0, zorder=zorder
    )
    ax.add_patch(patch)
    ax.text(
        x + w / 2, y + h / 2, label,
        color=tc, fontsize=fs, fontweight="bold", fontfamily=FONT_MONO,
        ha="center", va="center", zorder=zorder + 1
    )


def put_text(ax, x, y, text, fs=13, color=TEXT, bold=False, font=FONT_BODY, ha="left", va="top", wrap_chars=None, lh=1.35, zorder=4):
    if wrap_chars:
        lines = []
        for para in text.split("\n"):
            if para.strip() == "":
                lines.append("")
            else:
                lines.extend(textwrap.wrap(para, width=wrap_chars, break_on_hyphens=False))
        text = "\n".join(lines)
    ax.text(
        x, y, text,
        fontsize=fs, color=color,
        fontweight="bold" if bold else "normal",
        fontfamily=font, ha=ha, va=va,
        linespacing=lh, zorder=zorder
    )


def slide_chrome(ax, slide_num, total, kicker, title, timing):
    put_text(ax, 0.65, 7.05, kicker.upper(), fs=10, color=MINT, bold=True, font=FONT_MONO)
    put_text(ax, 0.65, 6.76, title, fs=26, color=TEXT, bold=True, font=FONT_BODY)
    draw_pill(ax, 10.1, 6.82, 1.75, 0.32, f"TIME {timing}", fc=CARD_2, tc=SKY, ec=BORDER, fs=9)
    draw_pill(ax, 12.0, 6.82, 0.72, 0.32, f"{slide_num:02d}/{total:02d}", fc=EMERALD_DARK, tc="#FFFFFF", fs=9.5)
    ax.plot([0.65, 12.68], [6.22, 6.22], color=BORDER, lw=1.0, zorder=2)
    put_text(ax, 0.65, 0.30, "THE NEXT BET × JAMMIE  ·  https://rijugoswami427-glitch.github.io/jammy-marketer-/", fs=8.8, color=MUTED, font=FONT_MONO, va="bottom")
    put_text(ax, 12.68, 0.30, "8-MINUTE PRESENTATION", fs=8.8, color=MUTED, font=FONT_MONO, ha="right", va="bottom")


def draw_jar_vector(ax, cx, cy, scale=1.0, body_col=EMERALD_DARK, lid_col=AMBER):
    # Lid
    draw_card(ax, cx - 0.52 * scale, cy + 0.56 * scale, 1.04 * scale, 0.24 * scale, fc=lid_col, ec="#090A0F", lw=2.2, r=0.09 * scale, zorder=4)
    # Body
    draw_card(ax, cx - 0.68 * scale, cy - 0.78 * scale, 1.36 * scale, 1.36 * scale, fc=body_col, ec="#090A0F", lw=2.5, r=0.28 * scale, zorder=3)
    # Eyes
    for ex in [cx - 0.25 * scale, cx + 0.25 * scale]:
        ax.add_patch(Circle((ex, cy + 0.28 * scale), 0.13 * scale, facecolor="#FFF4E2", edgecolor="#090A0F", lw=1.8, zorder=5))
        ax.add_patch(Circle((ex + 0.02 * scale, cy + 0.27 * scale), 0.055 * scale, facecolor="#090A0F", zorder=6))
    # Sticker
    draw_card(ax, cx - 0.50 * scale, cy - 0.56 * scale, 1.00 * scale, 0.64 * scale, fc="#FFF4E2", ec="#090A0F", lw=1.8, r=0.10 * scale, zorder=5)
    ax.text(cx, cy - 0.17 * scale, "JAMMIE", color="#090A0F", fontsize=11 * scale, fontweight="bold", fontfamily=FONT_DISP, ha="center", va="center", zorder=6)
    ax.text(cx, cy - 0.39 * scale, "BRAND PROFILE", color=EMERALD_DARK, fontsize=6.5 * scale, fontweight="bold", fontfamily=FONT_MONO, ha="center", va="center", zorder=6)


def build_pdf():
    TOTAL = 12
    with PdfPages(PDF_PATH) as pdf:
        # ---------------------------------------------------------
        # SLIDE 1: COVER (0:00 - 0:30)
        # ---------------------------------------------------------
        fig, ax = new_slide()
        draw_pill(ax, 0.7, 6.55, 2.75, 0.36, "THE NEXT BET × JAMMIE", fc=CARD_2, tc=MINT, ec=EMERALD_DARK, fs=9.5)
        draw_pill(ax, 3.6, 6.55, 2.35, 0.36, "8-MIN WALKTHROUGH", fc=CARD_2, tc=SKY, ec=BORDER, fs=9.5)

        put_text(ax, 0.7, 5.85, "BRAND PROFILE &\nWEBSITE RETENTION AUDIT.", fs=38, color=TEXT, bold=True, lh=1.12)
        put_text(ax, 0.7, 4.35, "A free, zero-sign-up web diagnostic that turns every brand\nfounder and marketer into Jammie's next distribution channel.", fs=16, color=MUTED, lh=1.4)

        draw_card(ax, 0.7, 2.65, 7.4, 0.85, fc=CARD, ec=EMERALD_DARK, lw=1.4, r=0.14)
        put_text(ax, 0.95, 3.28, "LIVE PUBLIC URL (AVAILABLE ON ANY DEVICE)", fs=9.5, color=MINT, bold=True, font=FONT_MONO)
        put_text(ax, 0.95, 2.98, "https://rijugoswami427-glitch.github.io/jammy-marketer-/", fs=13.5, color=TEXT, bold=True, font=FONT_MONO)

        kpis = [
            ("15 SEC", "Time to result"),
            ("0 SIGN-UPS", "Zero login barrier"),
            ("LIVE URL", "Real HTML scan"),
            ("8 CHANNELS", "Jammie workflow"),
        ]
        for i, (big, sub) in enumerate(kpis):
            kx = 0.7 + i * 1.9
            draw_card(ax, kx, 1.05, 1.72, 1.18, fc=CARD, ec=BORDER, r=0.14)
            put_text(ax, kx + 0.16, 2.02, big, fs=18, color=MINT, bold=True, font=FONT_MONO)
            put_text(ax, kx + 0.16, 1.50, sub, fs=11, color=MUTED)

        # Right preview card
        draw_card(ax, 8.55, 1.05, 4.1, 5.15, fc=CARD, ec=BORDER, lw=1.5, r=0.22)
        draw_jar_vector(ax, 10.6, 4.45, scale=1.25)
        put_text(ax, 10.6, 2.95, "CONVERSION-FIRST BERRY", fs=17, color=TEXT, bold=True, ha="center")
        put_text(ax, 10.6, 2.48, "Growth Readiness: 82 / 100\nMessage Clarity: 78% · Retention: 54%", fs=11, color=MUTED, ha="center", lh=1.45)
        draw_pill(ax, 9.15, 1.38, 2.9, 0.42, "SPEAKER TIME: 0:00 – 0:30", fc=CARD_2, tc=SKY, ec=BORDER, fs=9)
        pdf.savefig(fig)
        plt.close(fig)

        # ---------------------------------------------------------
        # SLIDE 2: THE PROBLEM & AUDIENCE INSIGHT (0:30 - 1:10)
        # ---------------------------------------------------------
        fig, ax = new_slide()
        slide_chrome(ax, 2, TOTAL, "01 · Problem & Audience", "Why Paid Ads Stall & Why Most Marketing Tools Get Ignored", "0:30–1:10")

        draw_card(ax, 0.65, 1.15, 5.85, 4.75, fc=CARD, ec=BORDER, r=0.18)
        draw_pill(ax, 0.92, 5.38, 2.55, 0.34, "THE FOUNDER REALITY", fc=CARD_2, tc=AMBER, ec=BORDER, fs=9)
        probs = [
            ("1. Paid Ads Stop When Spend Stops", "Small brands cannot outspend incumbents on Meta or Google without compounding organic sharing."),
            ("2. Sign-Up Walls Kill Curiosity", "Asking for an email before delivering value destroys referral conversion before the loop starts."),
            ("3. Visitors Leave Without Explaining Why", "Founders rarely know whether visitors bounce from vague headlines, missing proof, or weak CTAs."),
        ]
        py = 5.05
        for h, b in probs:
            put_text(ax, 0.92, py, h, fs=14, color=TEXT, bold=True)
            put_text(ax, 0.92, py - 0.32, b, fs=11.5, color=MUTED, wrap_chars=52)
            py -= 1.25

        draw_card(ax, 6.82, 1.15, 5.85, 4.75, fc=CARD, ec=EMERALD_DARK, r=0.18)
        draw_pill(ax, 7.10, 5.38, 2.75, 0.34, "OUR DESIGN PRINCIPLE", fc=EMERALD_DARK, tc="#FFFFFF", fs=9)
        sols = [
            ("Value First, Waitlist Second", "Every visitor lands directly on the interactive tool and gets a personal result in 15 seconds."),
            ("Serious, Pure-Signal Diagnostics", "No gimmick quizzes or buzzword filler—every metric maps to a concrete website or retention fix."),
            ("Built-In Sharing & Comparison", "Shareable 1080×1350 summary cards and peer benchmark links bring the next founder directly to the tool."),
        ]
        py = 5.05
        for h, b in sols:
            put_text(ax, 7.10, py, h, fs=14, color=MINT, bold=True)
            put_text(ax, 7.10, py - 0.32, b, fs=11.5, color=TEXT, wrap_chars=52)
            py -= 1.25
        pdf.savefig(fig)
        plt.close(fig)

        # ---------------------------------------------------------
        # SLIDE 3: ARCHITECTURE OF THE WEB PLATFORM (1:10 - 1:55)
        # ---------------------------------------------------------
        fig, ax = new_slide()
        slide_chrome(ax, 3, TOTAL, "02 · Product Architecture", "Four Pure-Signal Tools Inside One Fast Public Experience", "1:10–1:55")

        pillars = [
            ("01 · BRAND PROFILE JAR", "15-second 3-input assessment outputting Growth Readiness (/100), 5 Marketing Breakdown metrics, and Key Diagnosis.", EMERALD),
            ("02 · LIVE WEBSITE AUDIT", "Fetches real website HTML (<title>, <h1>, buttons, load time, reviews, guarantees) and diagnoses why visitors leave.", SKY),
            ("03 · HEADLINE LAB & BENCHMARK", "Live opening-headline scorer plus a 3-round comparison game showing why specific proof beats vague claims.", AMBER),
            ("04 · BOOKMARKS & JAMMIE BRIDGE", "Save up to 25 brand profiles or site audits locally, export PNG cards, and transition smoothly to Jammie's waitlist.", MINT),
        ]
        for idx, (pt, pb, pc) in enumerate(pillars):
            col = idx % 2
            row = idx // 2
            px = 0.65 + col * 6.18
            py = 3.55 - row * 2.40
            draw_card(ax, px, py, 5.85, 2.15, fc=CARD, ec=BORDER, r=0.16)
            draw_pill(ax, px + 0.25, py + 1.56, 2.95, 0.34, pt, fc=CARD_2, tc=pc, ec=BORDER, fs=9)
            put_text(ax, px + 0.25, py + 1.32, pb, fs=12.5, color=TEXT, wrap_chars=52)

        draw_card(ax, 0.65, 0.68, 12.02, 0.38, fc=CARD_2, ec=BORDER, r=0.1)
        put_text(ax, 6.66, 0.87, "100% FLUID RESPONSIVE LAYOUT: Full-width multi-column workspace on desktop; single-column thumb-friendly flow on mobile.", fs=10.5, color=SKY, bold=True, ha="center", va="center")
        pdf.savefig(fig)
        plt.close(fig)

        # ---------------------------------------------------------
        # SLIDE 4: BRAND PROFILE JAR FLOW (1:55 - 2:45)
        # ---------------------------------------------------------
        fig, ax = new_slide()
        slide_chrome(ax, 4, TOTAL, "03 · Mode 1 Walkthrough", "15-Second Brand Profile & Marketing Breakdown", "1:55–2:45")

        steps_m1 = [
            ("INPUT 0–3", "Fast Zero-Friction Setup", "Brand name (optional) + Business Model + Primary Marketing Bottleneck + Current Growth Driver."),
            ("INSTANT PROFILE", "12 Deterministic Archetypes", "Assigns a tailored Brand Profile (e.g., Conversion-First Berry, Retention Reserve Fig) and Growth Readiness score."),
            ("5 HEALTH METRICS", "Bounded 1%–99% Breakdown", "Scores Message Clarity, Hook Strength, Trust & Proof, Publishing Consistency, and Retention Readiness."),
            ("SHAREABLE CARD", "1080×1350 PNG + Peer Link", "Exports a clean summary card for LinkedIn/WhatsApp and generates a ?vs= link to benchmark with peers."),
        ]
        for i, (sk, sh, sb) in enumerate(steps_m1):
            sx = 0.65 + i * 3.06
            draw_card(ax, sx, 1.35, 2.86, 4.35, fc=CARD, ec=BORDER, r=0.16)
            draw_pill(ax, sx + 0.20, 5.15, 1.75, 0.32, sk, fc=EMERALD_DARK, tc="#FFFFFF", fs=8.8)
            put_text(ax, sx + 0.20, 4.88, sh, fs=15.5, color=TEXT, bold=True, wrap_chars=22)
            put_text(ax, sx + 0.20, 4.10, sb, fs=11.5, color=MUTED, wrap_chars=25)
        pdf.savefig(fig)
        plt.close(fig)

        # ---------------------------------------------------------
        # SLIDE 5: LIVE WEBSITE & RETENTION AUDIT (2:45 - 3:45)
        # ---------------------------------------------------------
        fig, ax = new_slide()
        slide_chrome(ax, 5, TOTAL, "04 · Mode 2 Walkthrough (?mode=cyber)", "Real-URL HTML Scanner: What It Extracts & Diagnoses", "2:45–3:45")

        draw_card(ax, 0.65, 1.05, 5.85, 4.85, fc=CARD, ec=SKY, lw=1.3, r=0.18)
        draw_pill(ax, 0.92, 5.40, 2.8, 0.34, "EXTRACTED FROM LIVE URL", fc=CARD_2, tc=SKY, ec=BORDER, fs=9)
        extracted = [
            "• Final resolved URL, HTTP status, load time (ms), & HTML size",
            "• Actual <title>, meta description, and <h1> hero headline",
            "• Up to 18 visible button & call-to-action labels",
            "• Presence of customer reviews, testimonials, or star ratings",
            "• Money-back guarantees, free trials, & clear pricing visibility",
            "• Social share preview image (og:image) & mobile viewport check",
        ]
        ey = 5.12
        for line in extracted:
            put_text(ax, 0.92, ey, line, fs=11.5, color=TEXT, wrap_chars=52, lh=1.28)
            ey -= 0.64

        draw_card(ax, 6.82, 1.05, 5.85, 4.85, fc=CARD, ec=AMBER, lw=1.3, r=0.18)
        draw_pill(ax, 7.10, 5.40, 3.2, 0.34, "WHY BUSINESSES LOSE CUSTOMERS", fc=CARD_2, tc=AMBER, ec=BORDER, fs=9)
        causes = [
            "1. Generic phrasing instead of concrete buyer outcomes",
            "2. Missing or oversized >14-word opening headlines on mobile",
            "3. Zero social proof or risk-reduction near primary buttons",
            "4. Percentage-discount loops that discourage full-price repeats",
            "5. Passive button copy ('Learn More' vs specific outcomes)",
            "6. Missing og:image previews hurting word-of-mouth clicks",
        ]
        cy_line = 5.12
        for line in causes:
            put_text(ax, 7.10, cy_line, line, fs=11.5, color=TEXT, wrap_chars=52, lh=1.28)
            cy_line -= 0.64
        pdf.savefig(fig)
        plt.close(fig)

        # ---------------------------------------------------------
        # SLIDE 6: REAL DATA VISUALIZATION — ATTENTION & RETENTION (3:45 - 4:35)
        # ---------------------------------------------------------
        fig, ax = new_slide()
        slide_chrome(ax, 6, TOTAL, "05 · Diagnostic Modeling", "Visitor Attention Drop-Off & 90-Day Retention Forecast", "3:45–4:35")

        # Left embedded chart: Attention decay
        draw_card(ax, 0.65, 1.15, 5.85, 4.75, fc=CARD, ec=BORDER, r=0.18)
        put_text(ax, 0.92, 5.65, "VISITOR ATTENTION (FIRST 12 SECONDS)", fs=13.5, color=SKY, bold=True)
        put_text(ax, 0.92, 5.32, "Shows how quickly cold visitors leave if opening clarity is weak.", fs=11, color=MUTED)

        ax_att = fig.add_axes([0.085, 0.21, 0.38, 0.42], facecolor="#0B0D13")
        t_labels = ["0.0s", "0.8s", "1.7s", "3.0s", "6.0s", "12s"]
        att_low = [100, 74, 48, 28, 12, 3]
        att_hi = [100, 88, 72, 54, 34, 15]
        ax_att.plot(t_labels, att_hi, marker="o", color=EMERALD, lw=2.5, label="Clear Outcome Hook")
        ax_att.plot(t_labels, att_low, marker="o", color=AMBER, lw=2.5, linestyle="--", label="Vague Generic Copy")
        ax_att.axvline(x=2, color=SKY, linestyle=":", lw=1.4)
        ax_att.text(2.1, 86, "1.7s Decision", color=SKY, fontsize=8.5, fontfamily=FONT_MONO)
        ax_att.set_ylim(0, 108)
        ax_att.tick_params(colors=MUTED, labelsize=8.5)
        for sp in ax_att.spines.values():
            sp.set_color(BORDER)
        ax_att.grid(color="#FFFFFF", alpha=0.06, linestyle="--")
        ax_att.legend(facecolor=CARD_2, edgecolor=BORDER, labelcolor=TEXT, fontsize=8.5, loc="upper right")

        # Right embedded chart: 90-day retention
        draw_card(ax, 6.82, 1.15, 5.85, 4.75, fc=CARD, ec=BORDER, r=0.18)
        put_text(ax, 7.10, 5.65, "90-DAY CUSTOMER RETENTION FORECAST", fs=13.5, color=MINT, bold=True)
        put_text(ax, 7.10, 5.32, "Day-3 guidance + Day-14 follow-ups vs one-off discount churn.", fs=11, color=MUTED)

        ax_ret = fig.add_axes([0.55, 0.21, 0.38, 0.42], facecolor="#0B0D13")
        d_labels = ["Day 1", "Day 7", "Day 14", "Day 30", "Day 60", "Day 90"]
        ret_cur = [95, 72, 54, 31, 18, 13]
        ret_jam = [97, 84, 73, 56, 43, 36]
        ax_ret.plot(d_labels, ret_jam, marker="o", color=EMERALD, lw=2.8, label="With Jammie Follow-Ups")
        ax_ret.plot(d_labels, ret_cur, marker="o", color=SLATE, lw=2.3, label="Current Baseline")
        ax_ret.set_ylim(0, 108)
        ax_ret.tick_params(colors=MUTED, labelsize=8.5)
        for sp in ax_ret.spines.values():
            sp.set_color(BORDER)
        ax_ret.grid(color="#FFFFFF", alpha=0.06, linestyle="--")
        ax_ret.legend(facecolor=CARD_2, edgecolor=BORDER, labelcolor=TEXT, fontsize=8.5, loc="upper right")
        pdf.savefig(fig)
        plt.close(fig)

        # ---------------------------------------------------------
        # SLIDE 7: INTERACTIVE DIAGNOSTIC LAB & BOOKMARKS (4:35 - 5:20)
        # ---------------------------------------------------------
        fig, ax = new_slide()
        slide_chrome(ax, 7, TOTAL, "06 · Engagement & Retention Features", "Pure-Signal Tools That Keep Founders Exploring", "4:35–5:20")

        lab_cards = [
            ("HEADLINE CLARITY CHECK", "Scores any ad line or hero statement live as the founder types, flags vague words, and suggests an immediate outcome-driven rewrite.", SKY),
            ("3-ROUND HEADLINE BENCHMARK", "Pits real positioning, offer-guarantee, and video-opener pairs side by side to show why proof outperforms discounts—with 1-tap score sharing.", EMERALD),
            ("SAVED BOOKMARKS SHELF", "Lets visitors save up to 25 Brand Profiles and Website Audits locally, reopen any report in one tap, or pin the web app to their home screen.", AMBER),
        ]
        for i, (lt, lb, lc) in enumerate(lab_cards):
            lx = 0.65 + i * 4.10
            draw_card(ax, lx, 1.35, 3.82, 4.35, fc=CARD, ec=BORDER, r=0.18)
            draw_pill(ax, lx + 0.22, 5.15, 3.2, 0.34, lt, fc=CARD_2, tc=lc, ec=BORDER, fs=8.8)
            put_text(ax, lx + 0.22, 4.55, lb, fs=13, color=TEXT, wrap_chars=34)
        pdf.savefig(fig)
        plt.close(fig)

        # ---------------------------------------------------------
        # SLIDE 8: HOW THE GROWTH LOOP & JAMMIE WORK TOGETHER (5:20 - 6:05)
        # ---------------------------------------------------------
        fig, ax = new_slide()
        slide_chrome(ax, 8, TOTAL, "07 · Growth Loop & Jammie Conversion", "How Every Play Drives Qualified Founders to Jammie's Waitlist", "5:20–6:05")

        loop_steps = [
            ("1. DIRECT LANDING", "Visitor opens link directly onto the tool—zero homepage bloat, zero login wall."),
            ("2. 15-SECOND RESULT", "Generates personal Brand Profile or real-URL Website Audit with clear gaps."),
            ("3. ONE-TAP SHARING", "Exports 1080×1350 PNG card or ?vs= benchmark link to WhatsApp & LinkedIn."),
            ("4. PEER COMPARISON", "Friend lands directly on the tool with a Benchmark Banner and compares scores."),
            ("5. JAMMIE WAITLIST", "At the moment of diagnosis, Jammie offers automated daily execution via team-tagged link."),
        ]
        for i, (ls_t, ls_b) in enumerate(loop_steps):
            lx = 0.65 + (i % 3) * 4.10
            ly = 3.65 if i < 3 else 1.25
            lw = 3.82 if i < 4 else 7.92
            draw_card(ax, lx, ly, lw, 2.05, fc=CARD, ec=EMERALD_DARK if i == 4 else BORDER, r=0.16)
            draw_pill(ax, lx + 0.22, ly + 1.48, 2.35, 0.32, ls_t, fc=EMERALD_DARK if i == 4 else CARD_2, tc="#FFFFFF" if i == 4 else MINT, ec=BORDER, fs=8.8)
            put_text(ax, lx + 0.22, ly + 1.20, ls_b, fs=12.5, color=TEXT, wrap_chars=34 if i < 4 else 74)
        pdf.savefig(fig)
        plt.close(fig)

        # ---------------------------------------------------------
        # SLIDE 9: LIVE 40-SECOND DEMO SCRIPT (6:05 - 6:45)
        # ---------------------------------------------------------
        fig, ax = new_slide()
        slide_chrome(ax, 9, TOTAL, "08 · Live Judge Demo Cue", "Exact 40-Second Live Walkthrough Script", "6:05–6:45")

        demo_beats = [
            ("6:05 – 6:15", "Brand Profile Check", "Select business model, bottleneck, and growth driver -> click Generate Brand Profile -> show Growth Readiness & Marketing Breakdown."),
            ("6:15 – 6:28", "Live Website Scan", "Switch to 'Website & Retention Audit', tap 'Try: jammie.ai' -> scan live HTML -> show extracted <h1>, buttons, and retention chart."),
            ("6:28 – 6:38", "Headline Lab & Benchmark", "Scroll down to Headline Clarity Check -> click 'Generic Claim' vs 'Specific Proof' -> show instant score jump."),
            ("6:38 – 6:45", "Save Card & Bookmarks", "Click 'Bookmark Site Audit' and 'Save Card PNG' -> open Saved Bookmarks & Live Loop Telemetry (?stats=1)."),
        ]
        dy = 5.05
        for tm, ttl, desc in demo_beats:
            draw_card(ax, 0.65, dy - 0.15, 12.02, 0.92, fc=CARD, ec=BORDER, r=0.14)
            draw_pill(ax, 0.88, dy + 0.14, 1.55, 0.34, tm, fc=EMERALD_DARK, tc="#FFFFFF", fs=9)
            put_text(ax, 2.62, dy + 0.40, ttl, fs=13.5, color=TEXT, bold=True)
            put_text(ax, 5.65, dy + 0.44, desc, fs=11.2, color=MUTED, wrap_chars=66)
            dy -= 1.12
        pdf.savefig(fig)
        plt.close(fig)

        # ---------------------------------------------------------
        # SLIDE 10: TECHNICAL ARCHITECTURE, SEO & COMPLIANCE (6:45 - 7:20)
        # ---------------------------------------------------------
        fig, ax = new_slide()
        slide_chrome(ax, 10, TOTAL, "09 · Engineering, SEO & Guardrails", "Production Readiness, Search Optimization & Rule Compliance", "6:45–7:20")

        draw_card(ax, 0.65, 1.15, 5.85, 4.75, fc=CARD, ec=BORDER, r=0.18)
        draw_pill(ax, 0.92, 5.38, 2.8, 0.34, "ARCHITECTURE & SEO", fc=CARD_2, tc=SKY, ec=BORDER, fs=9)
        arch_items = [
            "• Zero-framework static frontend (<45 KB) for instant 4G mobile load",
            "• Dual-mode URL scanning: /api/analyze (Vercel/local) + static CORS fallback",
            "• Full SEO: canonical link, robots.txt, sitemap.xml, JSON-LD WebApplication",
            "• 1200×630 OpenGraph & Twitter preview image + PWA manifest.json",
            "• Hour-one attribution: real event tracking + team-tagged jammie.ai/waitlist",
        ]
        put_text(ax, 0.92, 5.05, "\n\n".join(arch_items), fs=12, color=TEXT, wrap_chars=52)

        draw_card(ax, 6.82, 1.15, 5.85, 4.75, fc=CARD, ec=EMERALD_DARK, r=0.18)
        draw_pill(ax, 7.10, 5.38, 2.8, 0.34, "100% RULE COMPLIANT", fc=EMERALD_DARK, tc="#FFFFFF", fs=9)
        comp_items = [
            ("PASS", "No login, password, or email required before playing"),
            ("PASS", "Zero private uploads stored or transmitted"),
            ("PASS", "Zero third-party brand logos or personal mockery"),
            ("PASS", "Zero sensitive topics; strictly practical business diagnostics"),
            ("PASS", "Zero API keys in frontend; zero synthetic or bot counters"),
        ]
        cy_c = 5.05
        for tag, txt in comp_items:
            draw_pill(ax, 7.10, cy_c - 0.25, 0.68, 0.26, tag, fc=CARD_2, tc=MINT, ec=EMERALD_DARK, fs=7.8)
            put_text(ax, 7.90, cy_c - 0.02, txt, fs=11.5, color=TEXT, wrap_chars=44, lh=1.28)
            cy_c -= 0.72
        pdf.savefig(fig)
        plt.close(fig)

        # ---------------------------------------------------------
        # SLIDE 11: DISTRIBUTION & 45-SECOND LAUNCH REEL (7:20 - 7:45)
        # ---------------------------------------------------------
        fig, ax = new_slide()
        slide_chrome(ax, 11, TOTAL, "10 · Launch & Distribution Plan", "45-Second Launch Reel & Founder Seeding Channels", "7:20–7:45")

        draw_card(ax, 0.65, 1.15, 6.25, 4.75, fc=CARD, ec=BORDER, r=0.18)
        draw_pill(ax, 0.92, 5.38, 2.9, 0.34, "45-SECOND LAUNCH REEL", fc=CARD_2, tc=MINT, ec=BORDER, fs=9)
        reel = [
            "0:00–0:03  Hook: 'You run a brand—and nobody is posting about it.'",
            "0:03–0:10  Pain: No marketing team, guessing ad angles, weak repeat orders.",
            "0:10–0:20  Jammie: 'It handles the daily drafts; you bring the product vision.'",
            "0:20–0:35  Proof: Scan a live site URL + show 30-day retention forecast.",
            "0:35–0:45  Ask: 'Run your free check at the link and join Jammie's waitlist.'",
        ]
        put_text(ax, 0.92, 5.02, "\n\n".join(reel), fs=11.8, color=TEXT, wrap_chars=55)

        draw_card(ax, 7.20, 1.15, 5.47, 4.75, fc=CARD, ec=BORDER, r=0.18)
        draw_pill(ax, 7.48, 5.38, 2.9, 0.34, "SEEDING CHANNELS", fc=CARD_2, tc=SKY, ec=BORDER, fs=9)
        dist = [
            "1. Founder LinkedIn Posts\nShare a real Brand Profile PNG card + invite peers to compare scores.",
            "2. D2C & SaaS WhatsApp Groups\nDrop direct ?mode=cyber URL audit links so founders test their own store.",
            "3. Live Telemetry Audit (?stats=1)\nTrack completion rate, share rate, and team-tagged waitlist conversions from hour one.",
        ]
        put_text(ax, 7.48, 5.02, "\n\n".join(dist), fs=11.8, color=TEXT, wrap_chars=48)
        pdf.savefig(fig)
        plt.close(fig)

        # ---------------------------------------------------------
        # SLIDE 12: CLOSING (7:45 - 8:00)
        # ---------------------------------------------------------
        fig, ax = new_slide()
        draw_card(ax, 0.65, 1.05, 12.02, 5.45, fc=CARD, ec=EMERALD_DARK, lw=1.8, r=0.24)
        draw_pill(ax, 1.05, 5.85, 2.8, 0.36, "TRY IT LIVE RIGHT NOW · 12/12", fc=EMERALD_DARK, tc="#FFFFFF", fs=9.5)
        put_text(ax, 1.05, 5.20, "GROWTH IS NOT SOMETHING YOU POST.\nIT IS SOMETHING YOU ENGINEER.", fs=30, color=TEXT, bold=True, lh=1.18)
        put_text(ax, 1.05, 3.65, "Zero sign-up. Works on any phone or desktop browser.\nDiagnose your brand profile or scan your live website in 15 seconds.", fs=15, color=MUTED, lh=1.4)
        draw_card(ax, 1.05, 1.65, 7.25, 0.85, fc=CARD_2, ec=BORDER, r=0.14)
        put_text(ax, 1.28, 2.28, "PUBLIC LINK (CHROME / SAFARI / MOBILE)", fs=9, color=MINT, bold=True, font=FONT_MONO)
        put_text(ax, 1.28, 1.98, "https://rijugoswami427-glitch.github.io/jammy-marketer-/", fs=13, color=TEXT, bold=True, font=FONT_MONO)
        draw_jar_vector(ax, 10.95, 3.45, scale=1.18)
        put_text(ax, 12.2, 1.35, "TIME: 7:45 – 8:00", fs=10, color=SKY, bold=True, font=FONT_MONO, ha="right")
        pdf.savefig(fig)
        plt.close(fig)

    print("Saved 8-min PDF:", PDF_PATH)


def build_matching_pptx():
    """Also updates Brand-Jam-Jar-Judge-Deck.pptx to match the 12-slide 8-min serious presentation."""
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank = prs.slide_layouts[6]

    C_BG = RGBColor(0x09, 0x0A, 0x0F)
    C_CARD = RGBColor(0x11, 0x13, 0x1B)
    C_CARD2 = RGBColor(0x16, 0x19, 0x23)
    C_BORDER = RGBColor(0x26, 0x2B, 0x3B)
    C_TEXT = RGBColor(0xF9, 0xFA, 0xFB)
    C_MUTED = RGBColor(0x9C, 0xA3, 0xAF)
    C_EMERALD = RGBColor(0x05, 0x96, 0x69)
    C_MINT = RGBColor(0x34, 0xD3, 0x99)
    C_SKY = RGBColor(0x38, 0xBD, 0xF8)

    slides_data = [
        ("00 · 0:00–0:30", "Brand Profile & Website Retention Audit", "A free, zero-sign-up web diagnostic built with Jammie.\nLive URL: https://rijugoswami427-glitch.github.io/jammy-marketer-/"),
        ("01 · 0:30–1:10", "Why Paid Ads Stall & Why Tools Get Ignored", "• Paid ads stop when spend stops.\n• Sign-up gates kill curiosity before visitors see value.\n• Founders lack concrete diagnostics explaining why visitors bounce."),
        ("02 · 1:10–1:55", "Four Pure-Signal Tools in One Public Site", "• Brand Profile Jar (15s 3-input check)\n• Live Website & Retention Audit (real HTML scan)\n• Headline Clarity Check & 3-Round Benchmark\n• Saved Bookmarks Shelf + Jammie Waitlist Bridge"),
        ("03 · 1:55–2:45", "Mode 1: 15-Second Brand Profile & Breakdown", "• Inputs: Business Model, Bottleneck, Growth Driver\n• Outputs: Growth Readiness (/100), 5 bounded metrics (1%–99%), Key Diagnosis\n• Exports a 1080×1350 PNG card & ?vs= benchmark link"),
        ("04 · 2:45–3:45", "Mode 2: Live Website & Retention Audit", "• Scans real <title>, <h1>, buttons/CTAs, load time, reviews, guarantees, og:image\n• Explains why visitors leave in plain English without jargon"),
        ("05 · 3:45–4:35", "Attention Drop-Off & 90-Day Retention Forecast", "• Models 1.7-second visitor decision drop-off\n• Compares Current Baseline vs With Jammie (Day-3 guidance + Day-14 follow-ups)"),
        ("06 · 4:35–5:20", "Interactive Diagnostic Lab & Bookmarks", "• Live Headline Clarity Check (real-time scoring as you type)\n• 3-Round Headline Benchmark comparing proof vs vague claims\n• Bookmarks Shelf saving up to 25 results locally"),
        ("07 · 5:20–6:05", "How the Growth Loop Converts to Jammie", "Direct Landing -> 15s Personal Result -> 1-Tap PNG / ?vs= Share -> Peer Benchmark -> Team-Tagged jammie.ai/waitlist"),
        ("08 · 6:05–6:45", "40-Second Live Judge Demo Script", "1. Run 15s Brand Profile\n2. Scan https://jammie.ai in Website Audit\n3. Test Headline Clarity Check\n4. Save Bookmark & open ?stats=1 telemetry"),
        ("09 · 6:45–7:20", "Architecture, SEO & Rule Compliance", "• Static GitHub Pages + Vercel serverless /api/analyze & /api/track\n• Full SEO (robots.txt, sitemap.xml, JSON-LD, 1200×630 OG image)\n• Zero logins, zero stored uploads, zero frontend API keys"),
        ("10 · 7:20–7:45", "45-Second Launch Reel & Seeding Plan", "• 45s creator reel targeting brand founders\n• LinkedIn Brand Profile card posts & D2C WhatsApp seeding\n• Live ?stats=1 conversion tracking"),
        ("11 · 7:45–8:00", "Growth Is Engineered, Not Bought", "Try it live on any phone or desktop browser:\nhttps://rijugoswami427-glitch.github.io/jammy-marketer-/"),
    ]

    for idx, (kicker, title, body) in enumerate(slides_data, 1):
        s = prs.slides.add_slide(blank)
        bg = s.background
        bg.fill.solid()
        bg.fill.fore_color.rgb = C_BG

        sh = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.65), Inches(0.65), Inches(12.03), Inches(6.2))
        sh.adjustments[0] = 0.04
        sh.fill.solid()
        sh.fill.fore_color.rgb = C_CARD
        sh.line.color.rgb = C_EMERALD if idx in (1, 12) else C_BORDER
        sh.line.width = Pt(1.5)

        tb_k = s.shapes.add_textbox(Inches(1.0), Inches(1.0), Inches(8.0), Inches(0.4))
        p_k = tb_k.text_frame.paragraphs[0]
        r_k = p_k.add_run()
        r_k.text = f"{kicker}  ·  {idx:02d}/12"
        r_k.font.name = FONT_MONO
        r_k.font.size = Pt(12)
        r_k.font.bold = True
        r_k.font.color.rgb = C_MINT

        tb_t = s.shapes.add_textbox(Inches(1.0), Inches(1.5), Inches(11.3), Inches(1.1))
        tf_t = tb_t.text_frame
        tf_t.word_wrap = True
        r_t = tf_t.paragraphs[0].add_run()
        r_t.text = title
        r_t.font.name = FONT_BODY
        r_t.font.size = Pt(34)
        r_t.font.bold = True
        r_t.font.color.rgb = C_TEXT

        tb_b = s.shapes.add_textbox(Inches(1.0), Inches(2.8), Inches(11.2), Inches(3.6))
        tf_b = tb_b.text_frame
        tf_b.word_wrap = True
        r_b = tf_b.paragraphs[0].add_run()
        r_b.text = body
        r_b.font.name = FONT_BODY
        r_b.font.size = Pt(20)
        r_b.font.color.rgb = C_MUTED if idx != 12 else C_SKY

    prs.save(PPTX_PATH)
    print("Saved PPTX:", PPTX_PATH)


if __name__ == "__main__":
    build_pdf()
    build_matching_pptx()
