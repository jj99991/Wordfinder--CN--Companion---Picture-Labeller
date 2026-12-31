<div align="center">

# WordFinder(CN) Companion

**Turn two quick photos into a crystal-clear, interactive Spymaster Matrix — 100% locally in your browser.**

![Static Web App](https://img.shields.io/badge/app-static%20HTML%2FJS-2563eb?style=flat-square)
![Privacy](https://img.shields.io/badge/privacy-100%25%20local%20%7C%20no%20uploads-16a34a?style=flat-square)
![Hosting](https://img.shields.io/badge/hosting-GitHub%20Pages%20ready-181717?style=flat-square)

</div>

---

## See It in Action

### Straight-On Photo Input
<p align="center">
  <a href="https://www.youtube.com/shorts/R4DP8MS0nls">
    <img src="https://img.youtube.com/vi/R4DP8MS0nls/hqdefault.jpg" alt="Watch Straight-On Photo Input Demo on YouTube" width="360" />
  </a>
</p>
<p align="center"><a href="https://www.youtube.com/shorts/R4DP8MS0nls">▶ Watch Straight-On Input on YouTube</a></p>

### Tilted / Angled Photo Input
<p align="center">
  <a href="https://www.youtube.com/shorts/8NhhAgM74AU">
    <img src="https://img.youtube.com/vi/8NhhAgM74AU/hqdefault.jpg" alt="Watch Tilted / Angled Photo Input Demo on YouTube" width="360" />
  </a>
</p>
<p align="center"><a href="https://www.youtube.com/shorts/8NhhAgM74AU">▶ Watch Tilted / Angled Input on YouTube</a></p>

---

## Highlights

| Feature | What It Does |
| :--- | :--- |
| **4-Corner Perspective Grid** | Align both your word grid and key card photos even when shot at an angle. |
| **Draggable Outer & Inner Lines** | Slide outer edges or resize individual rows and columns so every card lines up cleanly. |
| **Photo Snippets** | Crops each word strip directly from your photo for crisp, reliable viewing in both Matrix and Grouped List views. |
| **Live Snippet Edge Adjustment** | Drag the **top, bottom, left, or right** edge right on any card's snippet to fine-tune the captured word. |
| **Auto Key Color Detection** | Samples each key cell and classifies **Red**, **Blue**, **Neutral**, and **Assassin** automatically. |
| **Flexible Grid Sizes** | Supports custom **Rows × Cols** grids (not just `5×5`) and automatically labels the Matrix/List toggle. |
| **Optional Snippet OCR** | Run client-side Tesseract.js OCR on your captured snippets whenever you want text labels. |
| **100% Private** | Zero servers, zero API keys — your photos never leave your device. |

---

## Quick Start Guide

### Step 1 — Upload the Word Grid Photo
1. Click **Tap to upload or drop word grid photo** (or drag and drop your image).
2. Hit **Rotate 90°** if the photo is sideways or upside down.
3. Align the yellow perspective grid:
   - Drag the **4 yellow corners** onto the outer corners of your card grid.
   - Drag any **outer edge** to move both connected corners together.
   - Drag the **inner grid lines** to adjust individual row and column sizes.
4. Click **Capture Snippets** (or continue directly to Step 2).

### Step 2 — Upload the Key Card Photo
1. Click **Tap to upload or drop key card photo** (or drag and drop your image).
2. Adjust **Rows** and **Cols** if your key grid is not `5×5`.
3. Hit **Rotate 90°** if needed.
4. Drag the **4 yellow corners** onto the corners of the colored key grid.
5. Click **Detect Colors** to assign **Red**, **Blue**, **Neutral**, and **Assassin**.

### Step 3 — Generate the Spymaster Matrix
Click **Generate Spymaster Matrix** to jump straight to your merged board.

### Step 4 — Play & Fine-Tune
- **Play Mode:** Tap any card (in Matrix or Grouped List view) to mark it revealed and track remaining counts live.
- **Adjust Any Snippet:** Drag the **top / bottom / left / right edge** directly around a card's snippet image to refine its crop.
- **Edit Mode:** Toggle **Edit Mode** to type custom word labels or click **Color** to cycle `Red → Blue → Neutral → Assassin`.
- **Switch Views:** Toggle between **Grouped List** and your **Matrix** view (labelled with your active grid size, e.g. `5×5 Matrix`).
- **Rotate Board 90°:** Rotate the entire generated board in one click.
- **Read Snippets (OCR):** Optionally extract text labels from the cropped snippets using Tesseract.js.

---

## Tips for Best Results
- **Lighting:** Even, glare-free lighting produces the clearest color detection and word snippets.
- **Angled Shots:** Place the 4 yellow corners on the outer corners of the grid first, then nudge the inner divider lines if cards are unevenly spaced.
- **Try It Instantly:** Click **Load Demo** in the header to explore the board with sample cards, or **Reset** to start fresh.

---

## Host on GitHub Pages
1. Push this folder (`index.html`, `styles.css`, `app.js`, `README.md`, and the `.mp4` videos) to a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` (or `master`) and `/ (root)`.
4. Save — your app will be live at `https://<username>.github.io/<repo-name>/`.
