"""
Generates a boutique, Jammie-branded 9-slide judge presentation deck (.pptx)
for The Next Bet x Jammie.ai hackathon challenge.
"""
import os
from PIL import Image, ImageDraw
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

OUT_DIR = "/Users/rijugoswami/.gemini/antigravity/scratch/jammie-brand-jar/presentation"
os.makedirs(OUT_DIR, exist_ok=True)
PPTX_PATH = os.path.join(OUT_DIR, "Brand-Jam-Jar-Judge-Deck.pptx")

# Brand Palette
CREAM = RGBColor(0xFF, 0xF4, 0xE2)
PAPER_2 = RGBColor(0xF4, 0xE7, 0xD2)
RED = RGBColor(0xD7, 0x19, 0x2F)
RED_DEEP = RGBColor(0xB3, 0x12, 0x2A)
INK = RGBColor(0x1E, 0x14, 0x12)
INK_2 = RGBColor(0x6E, 0x5A, 0x4C)
GOLD = RGBColor(0xF5, 0xA5, 0x4A)
PINK = RGBColor(0xFF, 0xB3, 0xC4)
GREEN = RGBColor(0x1F, 0x7A, 0x3A)
BLUE = RGBColor(0x1D, 0x5F, 0xB0)
PURPLE = RGBColor(0x5A, 0x2A, 0x70)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)

FONT_DISPLAY = "Arial Narrow"
FONT_BODY = "Helvetica Neue"
FONT_MONO = "Menlo"


def render_jar_png(path, jar_hex="#D7192F", lid_hex="#F5A54A"):
    """Renders a crisp transparent PNG of the Jammie Jam Jar mascot."""
    w, h = 440, 500
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Lid
    d.rounded_rectangle([96, 26, 344, 96], radius=28, fill=lid_hex, outline="#1E1412", width=12)
    for gx in [140, 185, 255, 300]:
        d.line([(gx, 38), (gx, 84)], fill="#1E1412", width=6)

    # Body
    d.rounded_rectangle([54, 92, 386, 466], radius=76, fill=jar_hex, outline="#1E1412", width=14)
    # Gloss highlight
    d.rounded_rectangle([84, 134, 114, 340], radius=15, fill=(255, 244, 226, 80))

    # Eyes
    for cx in [162, 278]:
        d.ellipse([cx - 32, 134, cx + 32, 198], fill="#FFF4E2", outline="#1E1412", width=10)
        d.ellipse([cx - 12, 152, cx + 16, 180], fill="#1E1412")
        d.ellipse([cx + 2, 156, cx + 10, 164], fill="#FFF4E2")

    # Sticker label
    d.rounded_rectangle([92, 232, 348, 412], radius=28, fill="#FFF4E2", outline="#1E1412", width=10)
    d.rectangle([120, 276, 320, 290], fill="#1E1412")
    d.rectangle([140, 316, 300, 328], fill=jar_hex)
    d.rectangle([126, 354, 314, 364], fill="#6E5A4C")

    img.save(path)
    return path


def set_bg(slide, color):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_rounded_card(slide, left, top, width, height, fill_color, border_color=INK, border_pt=2.5):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    shape.adjustments[0] = 0.06
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    if border_color:
        shape.line.color.rgb = border_color
        shape.line.width = Pt(border_pt)
    else:
        shape.line.fill.background()
    return shape


def add_pill(slide, left, top, width, height, text, fill_color=INK, text_color=CREAM, font_size=11):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    shape.adjustments[0] = 0.5
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    shape.line.fill.background()
    tf = shape.text_frame
    tf.word_wrap = False
    tf.margin_left = tf.margin_right = Pt(8)
    tf.margin_top = tf.margin_bottom = Pt(2)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = text
    r.font.name = FONT_MONO
    r.font.size = Pt(font_size)
    r.font.bold = True
    r.font.color.rgb = text_color
    return shape


def add_text(slide, left, top, width, height, text, size=18, bold=False, color=INK, font=FONT_BODY, align=PP_ALIGN.LEFT):
    tb = slide.shapes.add_textbox(left, top, width, height)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)
    p = tf.paragraphs[0]
    p.alignment = align
    r = p.add_run()
    r.text = text
    r.font.name = font
    r.font.size = Pt(size)
    r.font.bold = bold
    r.font.color.rgb = color
    return tb


def add_header(slide, kicker, title, slide_num, dark=False):
    k_color = GOLD if dark else RED
    t_color = CREAM if dark else INK
    add_text(slide, Inches(0.65), Inches(0.42), Inches(8.0), Inches(0.32), kicker.upper(), size=11, bold=True, color=k_color, font=FONT_MONO)
    add_text(slide, Inches(0.65), Inches(0.72), Inches(10.8), Inches(0.72), title, size=36, bold=True, color=t_color, font=FONT_DISPLAY)
    add_pill(slide, Inches(11.9), Inches(0.45), Inches(0.85), Inches(0.34), f"{slide_num:02d}/10", fill_color=PAPER_2 if not dark else RED, text_color=INK if not dark else CREAM, font_size=10)
    # Thin footer
    f_color = RGBColor(0x9A, 0x84, 0x76) if not dark else RGBColor(0xC8, 0xB8, 0xAA)
    add_text(slide, Inches(0.65), Inches(7.05), Inches(6.0), Inches(0.25), "THE NEXT BET × JAMMIE.AI · BRAND JAM JAR + CYBER-AUDIT", size=9.5, bold=True, color=f_color, font=FONT_MONO)


def build_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank = prs.slide_layouts[6]

    jar_red = render_jar_png(os.path.join(OUT_DIR, "jar_red.png"), "#D7192F", "#F5A54A")
    jar_purple = render_jar_png(os.path.join(OUT_DIR, "jar_purple.png"), "#5A2A70", "#FFB3C4")
    jar_blue = render_jar_png(os.path.join(OUT_DIR, "jar_blue.png"), "#1D5FB0", "#F5A54A")

    # ---------------- SLIDE 1: COVER ----------------
    s1 = prs.slides.add_slide(blank)
    set_bg(s1, CREAM)
    add_pill(s1, Inches(0.7), Inches(0.65), Inches(3.25), Inches(0.42), "THE NEXT BET × JAMMIE.AI", fill_color=INK, text_color=CREAM, font_size=11)
    add_pill(s1, Inches(4.1), Inches(0.65), Inches(2.4), Inches(0.42), "VIRAL WEB TOY", fill_color=RED, text_color=CREAM, font_size=11)

    add_text(s1, Inches(0.7), Inches(1.45), Inches(7.6), Inches(1.9), "BRAND JAM JAR.", size=78, bold=True, color=INK, font=FONT_DISPLAY)
    add_text(s1, Inches(0.7), Inches(2.5), Inches(7.6), Inches(1.3), "BUILD THE THING THAT MARKETS ITSELF.", size=42, bold=True, color=RED, font=FONT_DISPLAY)
    add_text(
        s1,
        Inches(0.7),
        Inches(3.45),
        Inches(7.3),
        Inches(1.15),
        "A 15-second, zero-signup web toy for brand founders and marketers. Three taps reveal your Brand's Official Jam Flavor, Marketing Nutrition Facts, and a Collab Duel link that turns every player into the next.",
        size=19,
        bold=False,
        color=INK_2,
    )

    # Bottom stat pills
    stats = [
        ("15 SEC", "Time to result"),
        ("0 SIGN-UPS", "Zero email / login"),
        ("12 FLAVORS", "Shareable Nutrition Cards"),
        ("K > 1 LOOP", "Built-in ?vs= Brand Duels"),
    ]
    for i, (big, sub) in enumerate(stats):
        x = Inches(0.7 + i * 1.92)
        add_rounded_card(s1, x, Inches(5.1), Inches(1.78), Inches(1.28), WHITE, INK, 2.2)
        add_text(s1, x + Inches(0.14), Inches(5.24), Inches(1.5), Inches(0.5), big, size=24, bold=True, color=RED, font=FONT_DISPLAY)
        add_text(s1, x + Inches(0.14), Inches(5.78), Inches(1.5), Inches(0.45), sub, size=12, bold=True, color=INK_2)

    # Right hero card with jar
    add_rounded_card(s1, Inches(8.65), Inches(0.85), Inches(4.0), Inches(5.8), INK, INK, 3)
    s1.shapes.add_picture(jar_red, Inches(9.25), Inches(1.25), width=Inches(2.8))
    add_text(s1, Inches(8.95), Inches(4.75), Inches(3.4), Inches(0.65), "MIDNIGHT DELULU RASPBERRY", size=24, bold=True, color=PINK, font=FONT_DISPLAY, align=PP_ALIGN.CENTER)
    add_text(s1, Inches(8.95), Inches(5.32), Inches(3.4), Inches(0.9), '"You have 47 saved reels labeled inspo and zero scheduled posts."', size=13, bold=False, color=CREAM, align=PP_ALIGN.CENTER)

    # ---------------- SLIDE 2: THE INSIGHT ----------------
    s2 = prs.slides.add_slide(blank)
    set_bg(s2, CREAM)
    add_header(s2, "01 · Start From Your People", "Why Founders & Marketers Share This Without Being Asked", 2)

    add_rounded_card(s2, Inches(0.65), Inches(1.65), Inches(5.75), Inches(5.05), WHITE, INK, 2.5)
    add_pill(s2, Inches(0.95), Inches(1.95), Inches(2.6), Inches(0.36), "THE PSYCHOLOGY", fill_color=INK, text_color=CREAM, font_size=10.5)
    insights = [
        ("Self-Deprecation = Status", "Founders won't share an ad—but they love flexing chaotic truths ('11% Actual Strategy', '2AM Canva tweaks') in founder WhatsApp groups & LinkedIn."),
        ("Zero Friction On Mobile", "No email gate, no typing a paragraph. 3 big thumb taps -> juicy jar-pop animation -> instant personal diagnosis."),
        ("December Ritual Timing", "End-of-year Spotify Wrapped energy, tailored specifically to D2C, SaaS, creator, and agency operators."),
    ]
    y = Inches(2.55)
    for title, desc in insights:
        add_text(s2, Inches(0.95), y, Inches(5.15), Inches(0.35), title, size=17, bold=True, color=RED)
        add_text(s2, Inches(0.95), y + Inches(0.34), Inches(5.15), Inches(0.85), desc, size=13.5, color=INK_2)
        y += Inches(1.35)

    # Right: 4 Viral Triggers Combined
    triggers = [
        ("01 · ROAST THEIR WORK", "Creative Director Roast calls out 2AM Canva edits, ₹500 post boosts & hero-copy rewrites.", RED, CREAM),
        ("02 · FAMILIAR FORMAT", "FDA-style Marketing Nutrition Facts inside an iconic Jammie Jar—instantly readable in any feed.", GOLD, INK),
        ("03 · IDENTITY & RARITY", "12 collectible flavor archetypes with rarity badges ('Top 3.8% Unhinged') & Chaos Score (0–100).", INK, CREAM),
        ("04 · GAME / DUEL SCORE", "?vs= challenge links pit two brands head-to-head for a Brand Collab Compatibility Verdict.", BLUE, CREAM),
    ]
    for idx, (t_head, t_body, bg_c, fg_c) in enumerate(triggers):
        row = idx // 2
        col = idx % 2
        cx = Inches(6.72 + col * 3.05)
        cy = Inches(1.65 + row * 2.6)
        add_rounded_card(s2, cx, cy, Inches(2.88), Inches(2.4), bg_c, INK, 2.5)
        add_text(s2, cx + Inches(0.22), cy + Inches(0.25), Inches(2.44), Inches(0.45), t_head, size=20, bold=True, color=fg_c, font=FONT_DISPLAY)
        add_text(s2, cx + Inches(0.22), cy + Inches(0.82), Inches(2.44), Inches(1.35), t_body, size=13.5, color=fg_c)

    # ---------------- SLIDE 3: THE 15-SECOND UX FLOW ----------------
    s3 = prs.slides.add_slide(blank)
    set_bg(s3, CREAM)
    add_header(s3, "02 · Judges Say 'Let Me Try' Within 5 Seconds", "The 15-Second Phone-First Experience", 3)

    steps = [
        ("STEP 1 · 0:00", "Land Straight On Toy", "No homepage, no login, no email. If opened via ?vs=, a Duel Banner challenges them immediately.", PAPER_2, INK),
        ("STEP 2 · 0:05", "3 Tactile Taps", "Optional 1-word brand name (+ dice roller) + 3 thumb-friendly chip groups: Category, 11:47 PM Crime, Secret Fuel.", WHITE, INK),
        ("STEP 3 · 0:12", "Pop Lid & Mix", "0.9s spring animation + Web Audio vacuum jar-pop reveals their Flavor Jar, Nutrition Facts, & Roast.", GOLD, INK),
        ("STEP 4 · 0:15", "1-Tap Feed Share", "Renders 1080×1350 Canvas PNG + pre-filled WhatsApp / LinkedIn deep ?vs= challenge + Jammie waitlist off-ramp.", RED, CREAM),
    ]
    for i, (k, h, b, bg_c, fg_c) in enumerate(stats := steps):
        x = Inches(0.65 + i * 3.05)
        add_rounded_card(s3, x, Inches(1.75), Inches(2.86), Inches(3.55), bg_c, INK, 2.5)
        add_pill(s3, x + Inches(0.2), Inches(2.0), Inches(1.6), Inches(0.32), k, fill_color=INK if bg_c != INK else CREAM, text_color=CREAM if bg_c != INK else INK, font_size=10)
        add_text(s3, x + Inches(0.2), Inches(2.5), Inches(2.46), Inches(0.55), h, size=25, bold=True, color=fg_c, font=FONT_DISPLAY)
        add_text(s3, x + Inches(0.2), Inches(3.15), Inches(2.46), Inches(1.9), b, size=14, color=fg_c)

    # Bottom highlight bar
    add_rounded_card(s3, Inches(0.65), Inches(5.6), Inches(12.03), Inches(1.1), INK, INK, 2.5)
    add_text(s3, Inches(0.95), Inches(5.82), Inches(11.4), Inches(0.65), "BUILT FOR SPEED ON 4G: Zero external frameworks, <30 KB total payload, zero API keys in frontend, <200ms render.", size=18, bold=True, color=CREAM)

    # ---------------- SLIDE 4: VIRAL LOOP ARCHITECTURE ----------------
    s4 = prs.slides.add_slide(blank)
    set_bg(s4, INK)
    add_header(s4, "03 · Engineering K > 1", "How Every Player Brings In The Next Player", 4, dark=True)

    loop_nodes = [
        ("1. PLAY & SCREENSHOT", "Founder gets a funny, hyper-specific Marketing Nutrition Card in 15s.", RED),
        ("2. ONE-TAP SHARE", "Native mobile share sheet (1080×1350 PNG), WhatsApp teaser, or LinkedIn post.", GOLD),
        ("3. SPOILER-FREE CURIOSITY", "Friend sees '88/100 Midnight Delulu' + 'Compare our Collab Score'.", BLUE),
        ("4. DIRECT DUEL LANDING", "Friend taps ?vs= link -> lands straight on the toy with Duel Banner active.", PURPLE),
        ("5. JAMMIE WAITLIST", "Right after seeing '11% Actual Strategy', Jammie offers the AI cure.", GREEN),
    ]
    for i, (nt, nb, nc) in enumerate(loop_nodes):
        x = Inches(0.65 + (i % 3) * 4.1)
        y = Inches(1.7 + (i // 3) * 2.45)
        w = Inches(3.85) if i < 4 else Inches(7.95)
        add_rounded_card(s4, x, y, w, Inches(2.15), CREAM, nc, 3)
        add_pill(s4, x + Inches(0.22), y + Inches(0.22), Inches(2.6), Inches(0.34), nt, fill_color=nc, text_color=WHITE if nc != GOLD else INK, font_size=10)
        add_text(s4, x + Inches(0.22), y + Inches(0.75), w - Inches(0.44), Inches(1.15), nb, size=15.5, bold=True, color=INK)

    # ---------------- SLIDE 5: EXCLUSIVE & UNIQUE DIFFERENTIATORS ----------------
    s5 = prs.slides.add_slide(blank)
    set_bg(s5, CREAM)
    add_header(s5, "04 · Crafted Exclusively For Jammie", "What Makes This Toy Memorable & Unmistakably Jammie", 5)

    diffs = [
        ("Authentic Jammie Design DNA", "Uses Jammie's exact Toast Cream (#FFF4E2), Raspberry Red (#D7192F), Espresso Ink (#1E1412), Jar Mascot geometry, and interactive sound equalizer."),
        ("Client-Side 1080×1350 Card Engine", "HTML5 Canvas renders print-sharp collectible share cards locally in 50ms—supporting mobile Web Share API file attachments."),
        ("Brand-Seeded Deterministic Engine", "216 input combinations × Brand Name hash = unique Batch #, Secret Ingredient, Nutrition Facts %, and 12 distinct collectible Jar Flavors."),
        ("Brand Collab Duel Mechanic (?vs=)", "Encodes the sender's jar in a compact URL token. Receivers get a custom 'Collab Compatibility %' + joint product pitch."),
        ("Tactile Sound & Motion", "Synthesized Web Audio vacuum lid-pop + sparkle chord on mix (with mute toggle)—zero audio asset overhead."),
        ("Daily 5-Second Brand Dare", "Date-seeded actionable micro-challenge at the bottom of every result to spark D+1 retention."),
    ]
    for idx, (dt, db) in enumerate(diffs):
        col = idx % 2
        row = idx // 2
        x = Inches(0.65 + col * 6.15)
        y = Inches(1.68 + row * 1.72)
        add_rounded_card(s5, x, y, Inches(5.88), Inches(1.52), WHITE, INK, 2.2)
        add_text(s5, x + Inches(0.22), y + Inches(0.18), Inches(5.44), Inches(0.38), dt, size=17, bold=True, color=RED)
        add_text(s5, x + Inches(0.22), y + Inches(0.58), Inches(5.44), Inches(0.82), db, size=13, color=INK_2)

    # ---------------- SLIDE 6: DARK CYBERPUNK RETENTION & MATH ENGINE ----------------
    CYBER_BG = RGBColor(0x07, 0x04, 0x05)
    CYBER_PANEL = RGBColor(0x11, 0x0B, 0x10)
    CYBER_CYAN = RGBColor(0x00, 0xF0, 0xFF)
    CYBER_LIME = RGBColor(0xB8, 0xFF, 0x3C)
    CYBER_RED = RGBColor(0xFF, 0x1E, 0x42)

    s_cyber = prs.slides.add_slide(blank)
    set_bg(s_cyber, CYBER_BG)
    add_header(s_cyber, "05 · Dark Cyberpunk Signal Scanner (?mode=cyber)", "Mathematical Brand Retention & Scroll-Stop Engine", 6, dark=True)

    math_cards = [
        ("SHANNON ENTROPY", "H = -Σ pᵢ log₂(pᵢ)", "Scores hook surprise vs generic filler bloat ('premium', 'quality', 'solutions') to calculate Scroll-Stop P(stop).", CYBER_CYAN),
        ("WEIBULL 1.7s DECAY", "S(t) = exp(-(t / λ)^1.35)", "Models exact thumb-scroll survival at 0.8s, 1.7s, 3.0s & 12s to diagnose WHY customers scroll past.", CYBER_RED),
        ("CHURN HAZARD & PATCH", "R(t) = (1-c)e^(-λt) + c", "Projects 90-day customer retention, quantifies coupon dependency, and simulates Jammie Auto-Patch lift (+18–31% D30).", CYBER_LIME),
    ]
    for i, (mt, mf, mb, mc) in enumerate(math_cards):
        cx = Inches(0.65 + i * 4.1)
        add_rounded_card(s_cyber, cx, Inches(1.65), Inches(3.84), Inches(2.55), CYBER_PANEL, mc, 2.2)
        add_pill(s_cyber, cx + Inches(0.2), Inches(1.88), Inches(2.2), Inches(0.32), mt, fill_color=mc, text_color=INK, font_size=9.5)
        add_text(s_cyber, cx + Inches(0.2), Inches(2.34), Inches(3.44), Inches(0.38), mf, size=15, bold=True, color=mc, font=FONT_MONO)
        add_text(s_cyber, cx + Inches(0.2), Inches(2.8), Inches(3.44), Inches(1.25), mb, size=13, color=CREAM)

    # Bottom dual panel: Why Scroll Past vs How Jammie Fixes It
    add_rounded_card(s_cyber, Inches(0.65), Inches(4.45), Inches(5.88), Inches(2.35), CYBER_PANEL, CYBER_RED, 2.2)
    add_text(s_cyber, Inches(0.9), Inches(4.65), Inches(5.4), Inches(0.35), "⚠ WHY CUSTOMERS SCROLL PAST & CHURN", size=14, bold=True, color=CYBER_RED, font=FONT_MONO)
    add_text(s_cyber, Inches(0.9), Inches(5.05), Inches(5.4), Inches(1.6), "• Zero-entropy adjectives spike thumb-scroll hazard before t = 1.7s\n• Missing curiosity-gap numbers or contrast anchors\n• Discount-addiction churn (λ spikes without Day-3 / Day-14 rituals)", size=13.5, color=CREAM)

    add_rounded_card(s_cyber, Inches(6.8), Inches(4.45), Inches(5.88), Inches(2.35), CYBER_PANEL, CYBER_LIME, 2.2)
    add_text(s_cyber, Inches(7.05), Inches(4.65), Inches(5.4), Inches(0.35), "⚡ HOW JAMMIE AUTO-PATCHES RETENTION", size=14, bold=True, color=CYBER_LIME, font=FONT_MONO)
    add_text(s_cyber, Inches(7.05), Inches(5.05), Inches(5.4), Inches(1.6), "• Daily pattern-interrupt ad & reel hooks before creative fatigue hits\n• Klaviyo / Shopify welcome, cart & Day-14 ritual email flows\n• Storefront & bundle fixes + 1080×1350 Dark Cyberpunk share cards", size=13.5, color=CREAM)

    # ---------------- SLIDE 7: TELEMETRY & GUARDRAILS ----------------
    s6 = prs.slides.add_slide(blank)
    set_bg(s6, CREAM)
    add_header(s6, "06 · Hour-One Counting & Safety", "Waitlist Attribution, Live Loop Telemetry & Guardrails", 7)

    # Left card: Funnel & Telemetry
    add_rounded_card(s6, Inches(0.65), Inches(1.68), Inches(6.0), Inches(5.05), WHITE, INK, 2.5)
    add_pill(s6, Inches(0.95), Inches(1.95), Inches(2.9), Inches(0.36), "HOUR-ONE TRACKING", fill_color=INK, text_color=CREAM, font_size=10)
    add_text(s6, Inches(0.95), Inches(2.45), Inches(5.4), Inches(0.8), "Every play, duel landing, share channel, and waitlist click is traced to our team tag.", size=15, bold=True, color=INK)
    bullets_t = [
        "• Team-tagged Waitlist URL: jammie.ai/waitlist?utm_source=thenextbet&utm_medium=webtoy_brandjar&utm_campaign=TEAM_TAG&store=...",
        "• Real-time Event Beacon (/api/track): page_view, vs_landing, jar_mixed, share_whatsapp, share_linkedin, share_native, card_downloaded, waitlist_clicked.",
        "• Built-in Judge Telemetry Drawer (?stats=1): Instant live conversion & share-rate audit without external dashboards.",
    ]
    add_text(s6, Inches(0.95), Inches(3.35), Inches(5.4), Inches(3.1), "\n\n".join(bullets_t), size=13, color=INK_2)

    # Right card: Rule Compliance
    add_rounded_card(s6, Inches(6.95), Inches(1.68), Inches(5.73), Inches(5.05), PAPER_2, INK, 2.5)
    add_pill(s6, Inches(7.25), Inches(1.95), Inches(2.9), Inches(0.36), "100% RULE COMPLIANT", fill_color=GREEN, text_color=CREAM, font_size=10)
    rules = [
        ("✓ Zero Login / Zero Email", "No auth wall or email capture before or after the toy."),
        ("✓ Zero Stored Uploads", "No images or personal files collected or retained."),
        ("✓ Zero Real Brand Logos", "Original vector Jammie jar art & user-typed names only."),
        ("✓ Safe Founder Humor", "Strictly marketing/Canva/ROAS humor—zero sensitive topics."),
        ("✓ Zero Frontend API Keys", "Pure procedural client engine; zero leaked secrets."),
        ("✓ Real Events Only", "Zero synthetic counters or bot traffic."),
    ]
    ry = Inches(2.5)
    for rt, rb in rules:
        add_text(s6, Inches(7.25), ry, Inches(5.15), Inches(0.28), f"{rt} — {rb}", size=12.5, bold=True, color=INK)
        ry += Inches(0.68)

    # ---------------- SLIDE 8: 45-SECOND LAUNCH REEL SCRIPT ----------------
    s7 = prs.slides.add_slide(blank)
    set_bg(s7, CREAM)
    add_header(s7, "07 · The Launch Reel (Ready To Shoot)", "45-Second Reel Script Built For Jammie To Repost", 8)

    reel_beats = [
        ("0:00 – 0:03", "THE HOOK", '"You run a brand—and nobody is posting about it." (Direct to camera, holding coffee)'),
        ("0:03 – 0:10", "THE PAIN", '"No marketing team. Rewriting hero copy at 2 AM. Boosting reels for ₹500 and praying."'),
        ("0:10 – 0:20", "MEET JAMMIE", '"Jammie is the AI teammate that does the boring bits of marketing—you bring the madness."'),
        ("0:20 – 0:35", "THE PROOF (OUR TOY)", 'Phone screen recording: 3 taps -> POP -> "88/100 Midnight Delulu Raspberry, 11% Actual Strategy" + live Duel.'),
        ("0:35 – 0:45", "THE ASK", '"Mix your brand\'s jam free in 15 seconds—and join Jammie\'s waitlist at the link."'),
    ]
    by = Inches(1.68)
    for time_lbl, beat_lbl, script in reel_beats:
        add_rounded_card(s7, Inches(0.65), by, Inches(12.03), Inches(0.92), WHITE, INK, 2)
        add_pill(s7, Inches(0.85), by + Inches(0.26), Inches(1.55), Inches(0.38), time_lbl, fill_color=RED, text_color=CREAM, font_size=10)
        add_text(s7, Inches(2.6), by + Inches(0.25), Inches(2.35), Inches(0.45), beat_lbl, size=20, bold=True, color=INK, font=FONT_DISPLAY)
        add_text(s7, Inches(5.05), by + Inches(0.2), Inches(7.4), Inches(0.58), script, size=13.5, bold=False, color=INK_2)
        by += Inches(1.04)

    # ---------------- SLIDE 9: LAUNCH & DISTRIBUTION PLAYBOOK ----------------
    s8 = prs.slides.add_slide(blank)
    set_bg(s8, CREAM)
    add_header(s8, "08 · Real Launch Execution", "How We Push Real Founders & Marketers Through The Loop", 9)

    channels = [
        ("01 · LINKEDIN FOUNDER SEEDING", "Post our own Brand Jam Nutrition Card with a cheeky 'Comment your Chaos Score' prompt—linking straight to the toy (not a landing page).", BLUE),
        ("02 · D2C & STARTUP WHATSAPP GROUPS", "Drop a live ?vs= duel link ('Bet your brand beats 84/100 Midnight Delulu') inside founder communities where peers love playful status battles.", GREEN),
        ("03 · 45-SECOND REEL + TAG @JAMMIE", "Publish the creator reel tagging Jammie; drive viewers straight from bio link -> 15s play -> WhatsApp/LinkedIn share -> Jammie waitlist.", RED),
    ]
    for i, (ct, cb, cc) in enumerate(channels):
        x = Inches(0.65 + i * 4.1)
        add_rounded_card(s8, x, Inches(1.75), Inches(3.83), Inches(3.55), WHITE, INK, 2.5)
        add_pill(s8, x + Inches(0.22), Inches(2.0), Inches(3.38), Inches(0.38), ct, fill_color=cc, text_color=CREAM, font_size=9.5)
        add_text(s8, x + Inches(0.22), Inches(2.62), Inches(3.38), Inches(2.3), cb, size=14.5, color=INK_2)

    s8.shapes.add_picture(jar_purple, Inches(0.85), Inches(5.45), width=Inches(1.15))
    s8.shapes.add_picture(jar_blue, Inches(2.15), Inches(5.45), width=Inches(1.15))
    add_rounded_card(s8, Inches(3.6), Inches(5.55), Inches(9.08), Inches(1.2), PAPER_2, INK, 2.2)
    add_text(s8, Inches(3.85), Inches(5.78), Inches(8.6), Inches(0.75), "DEPLOYED IN 30 SECONDS: Static HTML/CSS/JS + Vercel /api/track serverless beacon. Update TEAM_TAG in js/config.js and go live immediately.", size=14.5, bold=True, color=INK)

    # ---------------- SLIDE 10: CLOSING / LIVE DEMO ----------------
    s9 = prs.slides.add_slide(blank)
    set_bg(s9, RED)
    add_pill(s9, Inches(0.75), Inches(0.75), Inches(3.2), Inches(0.42), "LIVE DEMO TIME · 10/10", fill_color=INK, text_color=CREAM, font_size=11)
    add_text(s9, Inches(0.75), Inches(1.65), Inches(8.0), Inches(2.4), "GROWTH ISN'T SOMETHING YOU POST.\nIT'S SOMETHING YOU ENGINEER.", size=54, bold=True, color=CREAM, font=FONT_DISPLAY)
    add_text(s9, Inches(0.75), Inches(4.3), Inches(7.5), Inches(1.0), "Open Brand Jam Jar on your phone right now.\n3 taps. 15 seconds. See what flavor your brand really is.", size=22, bold=True, color=PINK)
    add_rounded_card(s9, Inches(0.75), Inches(5.65), Inches(6.9), Inches(0.95), CREAM, INK, 3)
    add_text(s9, Inches(1.0), Inches(5.9), Inches(6.4), Inches(0.5), "Built with Jammie · Team-tagged waitlist & live telemetry ready", size=17, bold=True, color=INK)
    s9.shapes.add_picture(jar_red, Inches(9.1), Inches(1.55), width=Inches(3.3))

    prs.save(PPTX_PATH)
    print("Saved PPTX:", PPTX_PATH)


if __name__ == "__main__":
    build_deck()
