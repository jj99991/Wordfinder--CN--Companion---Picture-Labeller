(() => {
  "use strict";

  const ROLES = ["red", "blue", "neutral", "assassin"];
  const ROLE_LABEL = {
    red: "RED",
    blue: "BLUE",
    neutral: "NEU",
    assassin: "☠"
  };

  const DEMO_WORDS = [
    "ANCHOR", "APPLE", "BALLOON", "BRIDGE", "CACTUS",
    "CASTLE", "COMET", "COMPASS", "DRAGON", "EAGLE",
    "FOREST", "GLACIER", "HARBOR", "JUNGLE", "LANTERN",
    "MARBLE", "MIRROR", "OCEAN", "PIRATE", "PLANET",
    "PUZZLE", "ROCKET", "SHADOW", "TEMPLE", "VOLCANO"
  ];

  const DEMO_ROLES = [
    "red", "blue", "neutral", "red", "blue",
    "neutral", "red", "assassin", "blue", "red",
    "blue", "neutral", "red", "neutral", "blue",
    "red", "blue", "neutral", "red", "blue",
    "neutral", "blue", "red", "neutral", "red"
  ];

  const DEFAULT_SNIPPET_CROP = { x: 0.08, y: 0.48, w: 0.84, h: 0.40 };

  const state = {
    cells: createEmptyCells(),
    editMode: false,
    showGrouped: false,
    showSnippets: true,
    overlayOpacity: 0.42,
    wordsImg: null,
    wordsRotation: 0,
    wordsCorners: [
      { x: 0.05, y: 0.05 }, // TL
      { x: 0.95, y: 0.05 }, // TR
      { x: 0.95, y: 0.95 }, // BR
      { x: 0.05, y: 0.95 }  // BL
    ],
    wordsColSplits: [0.2, 0.4, 0.6, 0.8],
    wordsRowSplits: [0.2, 0.4, 0.6, 0.8],
    wordsCardMode: "grid", // "grid" | "cards"
    wordsCardQuads: [],
    selectedCardIdx: -1,
    keyImg: null,
    keyRotation: 0,
    keyRows: 5,
    keyCols: 5,
    keyCorners: [
      { x: 0.18, y: 0.15 }, // TL
      { x: 0.82, y: 0.15 }, // TR
      { x: 0.82, y: 0.85 }, // BR
      { x: 0.18, y: 0.85 }  // BL
    ],
    keyCellMode: "grid", // "grid" | "cells"
    keyCellQuads: [],
    selectedKeyCellIdx: -1,
    keyCroppedToGrid: false
  };

  function createEmptyCells() {
    return Array.from({ length: 25 }, (_, i) => ({
      word: `WORD ${i + 1}`,
      role: "neutral",
      revealed: false,
      snippet: null,
      cardBox: null,
      snippetCrop: { ...DEFAULT_SNIPPET_CROP }
    }));
  }

  // DOM refs
  const wordsInput = document.getElementById("wordsInput");
  const wordsDropzone = document.getElementById("wordsDropzone");
  const wordsEditor = document.getElementById("wordsEditor");
  const wordsCanvas = document.getElementById("wordsCanvas");
  const wordsStage = document.getElementById("wordsStage");
  const wordsQuadSvg = document.getElementById("wordsQuadSvg");
  const wordsQuadPoly = document.getElementById("wordsQuadPoly");
  const wordsQuadGrid = document.getElementById("wordsQuadGrid");
  const wordsCardsSvg = document.getElementById("wordsCardsSvg");
  const wordsCardsHandles = document.getElementById("wordsCardsHandles");
  const wordsCornerEls = [0, 1, 2, 3].map((i) => document.getElementById(`wordsCorner${i}`));
  const wordsRowsInput = document.getElementById("wordsRowsInput");
  const wordsColsInput = document.getElementById("wordsColsInput");
  const autoDetectCardsBtn = document.getElementById("autoDetectCardsBtn");
  const resetWordsToGridBtn = document.getElementById("resetWordsToGridBtn");
  const wordsDetectStatus = document.getElementById("wordsDetectStatus");
  const wordsRotateBtn = document.getElementById("wordsRotateBtn");
  const captureSnippetsBtn = document.getElementById("captureSnippetsBtn");

  const keyInput = document.getElementById("keyInput");
  const keyDropzone = document.getElementById("keyDropzone");
  const keyEditor = document.getElementById("keyEditor");
  const keyCanvas = document.getElementById("keyCanvas");
  const keyStage = document.getElementById("keyStage");
  const keyQuadSvg = document.getElementById("keyQuadSvg");
  const keyQuadPoly = document.getElementById("keyQuadPoly");
  const keyQuadGrid = document.getElementById("keyQuadGrid");
  const keyCellsSvg = document.getElementById("keyCellsSvg");
  const keyCellsHandles = document.getElementById("keyCellsHandles");
  const keyCornerEls = [0, 1, 2, 3].map((i) => document.getElementById(`keyCorner${i}`));
  const autoDetectKeyBtn = document.getElementById("autoDetectKeyBtn");
  const splitKeyCellsBtn = document.getElementById("splitKeyCellsBtn");
  const resetKeyToGridBtn = document.getElementById("resetKeyToGridBtn");
  const restoreKeyImageBtn = document.getElementById("restoreKeyImageBtn");
  const keyDetectStatus = document.getElementById("keyDetectStatus");
  const keyRowsInput = document.getElementById("keyRowsInput");
  const keyColsInput = document.getElementById("keyColsInput");
  const keyRotateBtn = document.getElementById("keyRotateBtn");
  const detectColorsBtn = document.getElementById("detectColorsBtn");

  const generateBtn = document.getElementById("generateBtn");
  const demoBtn = document.getElementById("demoBtn");
  const resetBtn = document.getElementById("resetBtn");

  const labeledImageView = document.getElementById("labeledImageView");
  const labeledStage = document.getElementById("labeledStage");
  const labeledCanvas = document.getElementById("labeledCanvas");
  const labeledOverlaySvg = document.getElementById("labeledOverlaySvg");
  const labeledEmpty = document.getElementById("labeledEmpty");
  const overlayOpacityInput = document.getElementById("overlayOpacityInput");
  const matrixView = document.getElementById("matrixView");
  const listView = document.getElementById("listView");
  const editToggleBtn = document.getElementById("editToggleBtn");
  const viewToggleBtn = document.getElementById("viewToggleBtn");
  const rotateBoardBtn = document.getElementById("rotateBoardBtn");
  const snippetsToggleBtn = document.getElementById("snippetsToggleBtn");
  const readSnippetsOcrBtn = document.getElementById("readSnippetsOcrBtn");
  const ocrProgressWrap = document.getElementById("ocrProgressWrap");
  const ocrProgressFill = document.getElementById("ocrProgressFill");
  const ocrProgressLabel = document.getElementById("ocrProgressLabel");
  const boardInstructions = document.getElementById("boardInstructions");

  const countRed = document.getElementById("countRed");
  const countBlue = document.getElementById("countBlue");
  const countNeutral = document.getElementById("countNeutral");
  const countAssassin = document.getElementById("countAssassin");
  const starterBadge = document.getElementById("starterBadge");

  // Init
  loadFromStorage();
  renderAll();
  bindEvents();

  function bindEvents() {
    setupUpload(wordsInput, wordsDropzone, (img) => {
      state.wordsImg = img;
      state.wordsRotation = 0;
      wordsEditor.classList.remove("hidden");
      state.wordsCorners = [
        { x: 0.05, y: 0.05 },
        { x: 0.95, y: 0.05 },
        { x: 0.95, y: 0.95 },
        { x: 0.05, y: 0.95 }
      ];
      state.wordsColSplits = Array.from({ length: (state.keyCols || 5) - 1 }, (_, i) => (i + 1) / (state.keyCols || 5));
      state.wordsRowSplits = Array.from({ length: (state.keyRows || 5) - 1 }, (_, i) => (i + 1) / (state.keyRows || 5));
      setWordsCardMode("grid");
      drawWordsCanvas();
      renderWordsQuad();
    });

    setupUpload(keyInput, keyDropzone, (img) => {
      state.keyImg = img;
      state.keyRotation = 0;
      keyEditor.classList.remove("hidden");
      state.keyCorners = [
        { x: 0.18, y: 0.15 },
        { x: 0.82, y: 0.15 },
        { x: 0.82, y: 0.85 },
        { x: 0.18, y: 0.85 }
      ];
      drawKeyCanvas();
      renderKeyQuad();
      detectKeyColors();
    });

    setupWordsQuadDrag();
    setupKeyQuadDrag();

    const applyGridSize = (sourceRowsEl, sourceColsEl) => {
      const r = Math.max(2, Math.min(8, Number(sourceRowsEl?.value) || 5));
      const c = Math.max(2, Math.min(8, Number(sourceColsEl?.value) || 5));
      state.keyRows = r;
      state.keyCols = c;
      if (keyRowsInput) keyRowsInput.value = r;
      if (keyColsInput) keyColsInput.value = c;
      if (wordsRowsInput) wordsRowsInput.value = r;
      if (wordsColsInput) wordsColsInput.value = c;
      const needed = r * c;
      while (state.cells.length < needed) {
        state.cells.push({
          word: `WORD ${state.cells.length + 1}`,
          role: "neutral",
          revealed: false,
          snippet: null
        });
      }
      if (state.cells.length > needed) state.cells.length = needed;
      state.wordsColSplits = Array.from({ length: c - 1 }, (_, i) => (i + 1) / c);
      state.wordsRowSplits = Array.from({ length: r - 1 }, (_, i) => (i + 1) / r);
      setWordsCardMode("grid");
      setKeyCellMode("grid");
      renderWordsQuad();
      renderKeyQuad();
      updateViewToggleLabel();
      if (state.keyImg) detectKeyColors();
      renderAll();
    };
    if (keyRowsInput) keyRowsInput.addEventListener("change", () => applyGridSize(keyRowsInput, keyColsInput));
    if (keyColsInput) keyColsInput.addEventListener("change", () => applyGridSize(keyRowsInput, keyColsInput));
    if (wordsRowsInput) wordsRowsInput.addEventListener("change", () => applyGridSize(wordsRowsInput, wordsColsInput));
    if (wordsColsInput) wordsColsInput.addEventListener("change", () => applyGridSize(wordsRowsInput, wordsColsInput));

    wordsRotateBtn.addEventListener("click", () => {
      if (!state.wordsImg) return;
      state.wordsRotation = (state.wordsRotation + 90) % 360;
      setWordsCardMode("grid");
      drawWordsCanvas();
      renderWordsQuad();
    });

    if (autoDetectCardsBtn) {
      autoDetectCardsBtn.addEventListener("click", () => {
        if (!state.wordsImg) return;
        autoDetectIndividualCards();
      });
    }

    if (resetWordsToGridBtn) {
      resetWordsToGridBtn.addEventListener("click", () => {
        setWordsCardMode("grid");
        renderWordsQuad();
      });
    }

    keyRotateBtn.addEventListener("click", () => {
      if (!state.keyImg) return;
      state.keyRotation = (state.keyRotation + 90) % 360;
      state.keyCroppedToGrid = false;
      if (restoreKeyImageBtn) restoreKeyImageBtn.classList.add("hidden");
      setKeyCellMode("grid");
      drawKeyCanvas();
      autoDetectKeyQuad();
      renderKeyQuad();
      detectKeyColors();
    });

    if (restoreKeyImageBtn) {
      restoreKeyImageBtn.addEventListener("click", () => {
        if (!state.keyImg) return;
        state.keyCroppedToGrid = false;
        restoreKeyImageBtn.classList.add("hidden");
        setKeyCellMode("grid");
        drawKeyCanvas();
        renderKeyQuad();
        detectKeyColors();
        renderAll();
      });
    }

    if (autoDetectKeyBtn) {
      autoDetectKeyBtn.addEventListener("click", () => {
        if (!state.keyImg) return;
        state.keyCroppedToGrid = false;
        if (restoreKeyImageBtn) restoreKeyImageBtn.classList.add("hidden");
        setKeyCellMode("grid");
        drawKeyCanvas();
        const found = autoDetectKeyQuad();
        renderKeyQuad();
        detectKeyColors();
        renderAll();
        if (keyDetectStatus) {
          keyDetectStatus.innerHTML = found
            ? 'Auto-detected key grid! Drag corners to fine-tune, or click <strong>Detect Colors</strong>.'
            : 'Could not auto-detect key frame — drag the 4 yellow corners onto the grid manually.';
        }
      });
    }

    if (splitKeyCellsBtn) {
      splitKeyCellsBtn.addEventListener("click", () => {
        if (!state.keyImg) return;
        state.keyCellQuads = buildKeyCellQuads();
        state.selectedKeyCellIdx = 0;
        setKeyCellMode("cells");
        renderKeyCellQuads();
        detectKeyColors();
        renderAll();
      });
    }

    if (resetKeyToGridBtn) {
      resetKeyToGridBtn.addEventListener("click", () => {
        setKeyCellMode("grid");
        renderKeyQuad();
        if (state.keyImg) {
          detectKeyColors();
          renderAll();
        }
      });
    }

    captureSnippetsBtn.addEventListener("click", () => {
      if (!state.wordsImg) return;
      captureWordSnippets();
      renderAll();
    });
    detectColorsBtn.addEventListener("click", () => {
      detectKeyColors();
      cropKeyCanvasToBounds();
      renderAll();
    });

    generateBtn.addEventListener("click", () => {
      if (state.keyImg) detectKeyColors();
      if (state.wordsImg) captureWordSnippets();
      saveToStorage();
      renderAll();
      document.getElementById("boardSection").scrollIntoView({ behavior: "smooth" });
    });

    demoBtn.addEventListener("click", () => {
      state.cells = DEMO_WORDS.map((word, i) => ({
        word,
        role: DEMO_ROLES[i],
        revealed: false,
        snippet: null
      }));
      saveToStorage();
      renderAll();
      document.getElementById("boardSection").scrollIntoView({ behavior: "smooth" });
    });

    resetBtn.addEventListener("click", () => {
      state.cells = createEmptyCells();
      state.wordsImg = null;
      state.keyImg = null;
      state.wordsRotation = 0;
      state.keyRotation = 0;
      wordsEditor.classList.add("hidden");
      keyEditor.classList.add("hidden");
      wordsInput.value = "";
      keyInput.value = "";
      localStorage.removeItem("wordFinderCNCompanionState");
      renderAll();
    });

    editToggleBtn.addEventListener("click", () => {
      state.editMode = !state.editMode;
      editToggleBtn.classList.toggle("active", state.editMode);
      editToggleBtn.textContent = state.editMode ? "Edit Mode: On" : "Edit Mode: Off";
      boardInstructions.innerHTML = state.editMode
        ? "<strong>Edit Mode:</strong> Type to label any word or click the color badge to cycle Red → Blue → Neutral → Assassin."
        : "<strong>Play Mode:</strong> Tap a card to mark it as guessed/revealed. Toggle <em>Edit Mode</em> to label any word or change its color.";
      renderAll();
    });

    viewToggleBtn.addEventListener("click", () => {
      state.showGrouped = !state.showGrouped;
      viewToggleBtn.classList.toggle("active", state.showGrouped);
      updateViewToggleLabel();
      renderAll();
    });

    rotateBoardBtn.addEventListener("click", () => {
      const next = new Array(25);
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          next[c * 5 + (4 - r)] = state.cells[r * 5 + c];
        }
      }
      state.cells = next;
      saveToStorage();
      renderAll();
    });

    snippetsToggleBtn.addEventListener("click", () => {
      state.showSnippets = !state.showSnippets;
      snippetsToggleBtn.classList.toggle("active", state.showSnippets);
      snippetsToggleBtn.textContent = state.showSnippets ? "Hide Photo Snippets" : "Show Photo Snippets";
      renderAll();
    });

    if (readSnippetsOcrBtn) {
      readSnippetsOcrBtn.addEventListener("click", () => runSnippetOcr());
    }

    if (overlayOpacityInput) {
      overlayOpacityInput.addEventListener("input", (e) => {
        state.overlayOpacity = Math.max(0.05, Math.min(0.95, Number(e.target.value) || 0.42));
        renderLabeledImage();
      });
    }
  }

  function setupUpload(input, dropzone, onLoad) {
    input.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) {
        loadImageFile(file, onLoad);
        input.value = "";
      }
    });

    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("dragover");
    });

    dropzone.addEventListener("dragleave", () => {
      dropzone.classList.remove("dragover");
    });

    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith("image/")) {
        loadImageFile(file, onLoad);
      }
    });
  }

  function loadImageFile(file, onLoad) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => onLoad(img);
      img.onerror = () => alert(`Could not load image "${file.name}". Please try a PNG, JPG, or WEBP file.`);
      img.src = reader.result;
    };
    reader.onerror = () => alert(`Could not read file "${file.name}".`);
    reader.readAsDataURL(file);
  }

  function drawEditor(canvas, overlay, img, rotation, sliders) {
    const maxDim = 900;
    const isRotated = rotation === 90 || rotation === 270;
    const srcW = img.naturalWidth;
    const srcH = img.naturalHeight;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const drawW = Math.round(srcW * scale);
    const drawH = Math.round(srcH * scale);

    canvas.width = isRotated ? drawH : drawW;
    canvas.height = isRotated ? drawW : drawH;

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    updateOverlay(overlay, sliders);
  }

  function updateOverlay(overlay, sliders) {
    const left = Number(sliders.left.value);
    const right = Number(sliders.right.value);
    const top = Number(sliders.top.value);
    const bottom = Number(sliders.bottom.value);

    overlay.style.left = `${left}%`;
    overlay.style.top = `${top}%`;
    overlay.style.width = `${Math.max(10, 100 - left - right)}%`;
    overlay.style.height = `${Math.max(10, 100 - top - bottom)}%`;
  }

  function setupOverlayDrag(overlay, sliders, onEnd) {
    let mode = null; // "move" | "nw" | "ne" | "sw" | "se"
    let startX = 0;
    let startY = 0;
    let startVals = null;
    let stageRect = null;

    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

    overlay.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".grid-line")) return;
      const stage = overlay.parentElement;
      if (!stage) return;
      stageRect = stage.getBoundingClientRect();
      if (stageRect.width === 0 || stageRect.height === 0) return;

      const handleEl = e.target.closest("[data-handle]");
      mode = handleEl ? handleEl.dataset.handle : "move";
      startX = e.clientX;
      startY = e.clientY;
      startVals = {
        left: Number(sliders.left.value),
        right: Number(sliders.right.value),
        top: Number(sliders.top.value),
        bottom: Number(sliders.bottom.value)
      };

      overlay.setPointerCapture(e.pointerId);
      e.preventDefault();
    });

    overlay.addEventListener("pointermove", (e) => {
      if (!mode || !startVals || !stageRect) return;
      const dxPct = ((e.clientX - startX) / stageRect.width) * 100;
      const dyPct = ((e.clientY - startY) / stageRect.height) * 100;

      let { left, right, top, bottom } = startVals;
      const minSize = 15;

      if (mode === "move") {
        const w = 100 - left - right;
        const h = 100 - top - bottom;
        left = clamp(left + dxPct, 0, 100 - w);
        right = 100 - left - w;
        top = clamp(top + dyPct, 0, 100 - h);
        bottom = 100 - top - h;
      } else {
        if (mode.includes("w")) left = clamp(left + dxPct, 0, 100 - right - minSize);
        if (mode.includes("e")) right = clamp(right - dxPct, 0, 100 - left - minSize);
        if (mode.includes("n")) top = clamp(top + dyPct, 0, 100 - bottom - minSize);
        if (mode.includes("s")) bottom = clamp(bottom - dyPct, 0, 100 - top - minSize);
      }

      sliders.left.value = Math.round(left);
      sliders.right.value = Math.round(right);
      sliders.top.value = Math.round(top);
      sliders.bottom.value = Math.round(bottom);
      updateOverlay(overlay, sliders);
      e.preventDefault();
    });

    const endDrag = (e) => {
      if (!mode) return;
      mode = null;
      if (e.pointerId != null && overlay.hasPointerCapture?.(e.pointerId)) {
        overlay.releasePointerCapture(e.pointerId);
      }
      if (onEnd) onEnd();
    };

    overlay.addEventListener("pointerup", endDrag);
    overlay.addEventListener("pointercancel", endDrag);
  }

  function renderWordsGridLines() {
    if (!wordsGridLines) return;
    wordsGridLines.innerHTML = "";

    const attachLineDrag = (el, axis, idx) => {
      let dragging = false;
      el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        dragging = true;
        el.setPointerCapture(e.pointerId);
        e.preventDefault();
      });

      el.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const rect = wordsOverlay.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const arr = axis === "col" ? state.wordsCols : state.wordsRows;
        const minGap = 0.06;
        const lower = idx === 0 ? minGap : arr[idx - 1] + minGap;
        const upper = idx === arr.length - 1 ? 1 - minGap : arr[idx + 1] - minGap;

        const raw = axis === "col"
          ? (e.clientX - rect.left) / rect.width
          : (e.clientY - rect.top) / rect.height;
        const val = Math.max(lower, Math.min(upper, raw));
        arr[idx] = val;

        if (axis === "col") el.style.left = `${val * 100}%`;
        else el.style.top = `${val * 100}%`;
        e.preventDefault();
      });

      const stop = (e) => {
        if (!dragging) return;
        dragging = false;
        if (e.pointerId != null && el.hasPointerCapture?.(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }
      };
      el.addEventListener("pointerup", stop);
      el.addEventListener("pointercancel", stop);
    };

    state.wordsCols.forEach((pos, idx) => {
      const line = document.createElement("div");
      line.className = "grid-line vertical";
      line.style.left = `${pos * 100}%`;
      attachLineDrag(line, "col", idx);
      wordsGridLines.appendChild(line);
    });

    state.wordsRows.forEach((pos, idx) => {
      const line = document.createElement("div");
      line.className = "grid-line horizontal";
      line.style.top = `${pos * 100}%`;
      attachLineDrag(line, "row", idx);
      wordsGridLines.appendChild(line);
    });
  }

  function getCropRect(canvas, sliders) {
    const left = Number(sliders.left.value) / 100;
    const right = Number(sliders.right.value) / 100;
    const top = Number(sliders.top.value) / 100;
    const bottom = Number(sliders.bottom.value) / 100;
    const x = Math.round(canvas.width * left);
    const y = Math.round(canvas.height * top);
    const w = Math.round(canvas.width * Math.max(0.1, 1 - left - right));
    const h = Math.round(canvas.height * Math.max(0.1, 1 - top - bottom));
    return { x, y, w, h };
  }

  function drawWordsCanvas() {
    if (!state.wordsImg) return;
    const img = state.wordsImg;
    const rotation = state.wordsRotation;
    const maxDim = 900;
    const isRotated = rotation === 90 || rotation === 270;
    const srcW = img.naturalWidth;
    const srcH = img.naturalHeight;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const drawW = Math.round(srcW * scale);
    const drawH = Math.round(srcH * scale);

    wordsCanvas.width = isRotated ? drawH : drawW;
    wordsCanvas.height = isRotated ? drawW : drawH;

    const ctx = wordsCanvas.getContext("2d");
    ctx.clearRect(0, 0, wordsCanvas.width, wordsCanvas.height);
    ctx.save();
    ctx.translate(wordsCanvas.width / 2, wordsCanvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  function renderWordsQuad() {
    if (!wordsQuadPoly || !wordsQuadGrid) return;
    const corners = state.wordsCorners;
    const rows = state.keyRows || 5;
    const cols = state.keyCols || 5;

    if (state.wordsColSplits.length !== cols - 1) {
      state.wordsColSplits = Array.from({ length: cols - 1 }, (_, i) => (i + 1) / cols);
    }
    if (state.wordsRowSplits.length !== rows - 1) {
      state.wordsRowSplits = Array.from({ length: rows - 1 }, (_, i) => (i + 1) / rows);
    }

    corners.forEach((pt, i) => {
      const el = wordsCornerEls[i];
      if (!el) return;
      el.style.left = `${pt.x * 100}%`;
      el.style.top = `${pt.y * 100}%`;
    });

    const ptsStr = corners.map((p) => `${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`).join(" ");
    wordsQuadPoly.setAttribute("points", ptsStr);

    wordsQuadGrid.innerHTML = "";
    const ns = "http://www.w3.org/2000/svg";

    const addDivider = (axis, idx, val) => {
      const p0 = axis === "col" ? quadPoint(corners, val, 0) : quadPoint(corners, 0, val);
      const p1 = axis === "col" ? quadPoint(corners, val, 1) : quadPoint(corners, 1, val);

      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", p0.x * 100);
      line.setAttribute("y1", p0.y * 100);
      line.setAttribute("x2", p1.x * 100);
      line.setAttribute("y2", p1.y * 100);
      wordsQuadGrid.appendChild(line);

      const hit = document.createElementNS(ns, "line");
      hit.setAttribute("class", `quad-divider-hit ${axis}`);
      hit.setAttribute("x1", p0.x * 100);
      hit.setAttribute("y1", p0.y * 100);
      hit.setAttribute("x2", p1.x * 100);
      hit.setAttribute("y2", p1.y * 100);

      let dragging = false;
      hit.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        dragging = true;
        hit.setPointerCapture(e.pointerId);
        e.preventDefault();
      });

      hit.addEventListener("pointermove", (e) => {
        if (!dragging || !wordsStage) return;
        const rect = wordsStage.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        const [tl, tr, br, bl] = corners;

        // Project pointer onto average horizontal/vertical axis of the quad
        const raw = axis === "col"
          ? ((px - (tl.x + bl.x) / 2) / Math.max(0.01, (tr.x + br.x - tl.x - bl.x) / 2))
          : ((py - (tl.y + tr.y) / 2) / Math.max(0.01, (bl.y + br.y - tl.y - tr.y) / 2));

        const arr = axis === "col" ? state.wordsColSplits : state.wordsRowSplits;
        const minGap = 0.05;
        const lo = idx === 0 ? minGap : arr[idx - 1] + minGap;
        const hi = idx === arr.length - 1 ? 1 - minGap : arr[idx + 1] - minGap;
        arr[idx] = Math.max(lo, Math.min(hi, raw));

        const np0 = axis === "col" ? quadPoint(corners, arr[idx], 0) : quadPoint(corners, 0, arr[idx]);
        const np1 = axis === "col" ? quadPoint(corners, arr[idx], 1) : quadPoint(corners, 1, arr[idx]);
        for (const el of [line, hit]) {
          el.setAttribute("x1", np0.x * 100);
          el.setAttribute("y1", np0.y * 100);
          el.setAttribute("x2", np1.x * 100);
          el.setAttribute("y2", np1.y * 100);
        }
        e.preventDefault();
      });

      const stop = (e) => {
        if (!dragging) return;
        dragging = false;
        if (e.pointerId != null && hit.hasPointerCapture?.(e.pointerId)) {
          hit.releasePointerCapture(e.pointerId);
        }
      };
      hit.addEventListener("pointerup", stop);
      hit.addEventListener("pointercancel", stop);

      wordsQuadGrid.appendChild(hit);
    };

    state.wordsColSplits.forEach((u, idx) => addDivider("col", idx, u));
    state.wordsRowSplits.forEach((v, idx) => addDivider("row", idx, v));

    // Draggable outer edges: moves both corner points of that edge together
    const edges = [
      [0, 1], // top
      [1, 2], // right
      [2, 3], // bottom
      [3, 0]  // left
    ];
    edges.forEach(([i0, i1]) => {
      const p0 = corners[i0];
      const p1 = corners[i1];
      const edgeHit = document.createElementNS(ns, "line");
      edgeHit.setAttribute("class", "quad-edge-hit");
      edgeHit.setAttribute("x1", p0.x * 100);
      edgeHit.setAttribute("y1", p0.y * 100);
      edgeHit.setAttribute("x2", p1.x * 100);
      edgeHit.setAttribute("y2", p1.y * 100);

      let dragging = false;
      let startX = 0, startY = 0;
      let startP0 = null, startP1 = null;

      edgeHit.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        startP0 = { ...state.wordsCorners[i0] };
        startP1 = { ...state.wordsCorners[i1] };
        edgeHit.setPointerCapture(e.pointerId);
        e.preventDefault();
      });

      edgeHit.addEventListener("pointermove", (e) => {
        if (!dragging || !wordsStage) return;
        const rect = wordsStage.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const dx = (e.clientX - startX) / rect.width;
        const dy = (e.clientY - startY) / rect.height;
        state.wordsCorners[i0] = {
          x: Math.max(0, Math.min(1, startP0.x + dx)),
          y: Math.max(0, Math.min(1, startP0.y + dy))
        };
        state.wordsCorners[i1] = {
          x: Math.max(0, Math.min(1, startP1.x + dx)),
          y: Math.max(0, Math.min(1, startP1.y + dy))
        };
        renderWordsQuad();
        e.preventDefault();
      });

      const stop = (e) => {
        if (!dragging) return;
        dragging = false;
        if (e.pointerId != null && edgeHit.hasPointerCapture?.(e.pointerId)) {
          edgeHit.releasePointerCapture(e.pointerId);
        }
      };
      edgeHit.addEventListener("pointerup", stop);
      edgeHit.addEventListener("pointercancel", stop);

      wordsQuadGrid.appendChild(edgeHit);
    });
  }

  function setupWordsQuadDrag() {
    wordsCornerEls.forEach((el, idx) => {
      if (!el) return;
      let dragging = false;

      el.addEventListener("pointerdown", (e) => {
        dragging = true;
        el.setPointerCapture(e.pointerId);
        e.preventDefault();
      });

      el.addEventListener("pointermove", (e) => {
        if (!dragging || !wordsStage) return;
        const rect = wordsStage.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        state.wordsCorners[idx] = { x: nx, y: ny };
        renderWordsQuad();
        e.preventDefault();
      });

      const stop = (e) => {
        if (!dragging) return;
        dragging = false;
        if (e.pointerId != null && el.hasPointerCapture?.(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }
      };

      el.addEventListener("pointerup", stop);
      el.addEventListener("pointercancel", stop);
    });
  }

  function drawKeyCanvas() {
    if (!state.keyImg) return;
    const img = state.keyImg;
    const rotation = state.keyRotation;
    const maxDim = 900;
    const isRotated = rotation === 90 || rotation === 270;
    const srcW = img.naturalWidth;
    const srcH = img.naturalHeight;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const drawW = Math.round(srcW * scale);
    const drawH = Math.round(srcH * scale);

    keyCanvas.width = isRotated ? drawH : drawW;
    keyCanvas.height = isRotated ? drawW : drawH;

    const ctx = keyCanvas.getContext("2d");
    ctx.clearRect(0, 0, keyCanvas.width, keyCanvas.height);
    ctx.save();
    ctx.translate(keyCanvas.width / 2, keyCanvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  function cropKeyCanvasToBounds() {
    if (!state.keyImg || !keyCanvas.width || !keyCanvas.height) return;
    const useCells = state.keyCellMode === "cells" && state.keyCellQuads.length > 0;
    const allPts = useCells
      ? state.keyCellQuads.flatMap((q) => q.corners)
      : state.keyCorners;

    const rawMinX = Math.min(...allPts.map((p) => p.x));
    const rawMaxX = Math.max(...allPts.map((p) => p.x));
    const rawMinY = Math.min(...allPts.map((p) => p.y));
    const rawMaxY = Math.max(...allPts.map((p) => p.y));

    // Add a small breathing margin around the perimeter
    const padX = (rawMaxX - rawMinX) * 0.04;
    const padY = (rawMaxY - rawMinY) * 0.04;
    const minX = Math.max(0, rawMinX - padX);
    const maxX = Math.min(1, rawMaxX + padX);
    const minY = Math.max(0, rawMinY - padY);
    const maxY = Math.min(1, rawMaxY + padY);

    const w = keyCanvas.width;
    const h = keyCanvas.height;
    const sx = Math.round(minX * w);
    const sy = Math.round(minY * h);
    const sw = Math.max(40, Math.round((maxX - minX) * w));
    const sh = Math.max(40, Math.round((maxY - minY) * h));

    // Copy the cropped region from the current canvas
    const temp = document.createElement("canvas");
    temp.width = sw;
    temp.height = sh;
    temp.getContext("2d").drawImage(keyCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

    keyCanvas.width = sw;
    keyCanvas.height = sh;
    keyCanvas.getContext("2d").drawImage(temp, 0, 0);

    const remap = (p) => ({
      x: Math.max(0, Math.min(1, (p.x - minX) / Math.max(0.001, maxX - minX))),
      y: Math.max(0, Math.min(1, (p.y - minY) / Math.max(0.001, maxY - minY)))
    });

    state.keyCorners = state.keyCorners.map(remap);
    state.keyCellQuads = state.keyCellQuads.map((q) => ({
      ...q,
      corners: q.corners.map(remap)
    }));

    state.keyCroppedToGrid = true;
    if (restoreKeyImageBtn) restoreKeyImageBtn.classList.remove("hidden");

    if (useCells) {
      renderKeyCellQuads();
    } else {
      renderKeyQuad();
    }
  }

  // Auto-detects the 4-corner perspective quad of the dark rounded-square key card grid
  function autoDetectKeyQuad() {
    if (!state.keyImg || !keyCanvas.width || !keyCanvas.height) return false;
    const maxDim = 320;
    const scale = Math.min(1, maxDim / Math.max(keyCanvas.width, keyCanvas.height));
    const sw = Math.max(40, Math.round(keyCanvas.width * scale));
    const sh = Math.max(40, Math.round(keyCanvas.height * scale));

    const off = document.createElement("canvas");
    off.width = sw;
    off.height = sh;
    const oCtx = off.getContext("2d", { willReadFrequently: true });
    oCtx.drawImage(keyCanvas, 0, 0, sw, sh);
    const data = oCtx.getImageData(0, 0, sw, sh).data;
    const n = sw * sh;

    // Step 1: Identify dark frame pixels (low luminance, low saturation)
    const isDark = new Uint8Array(n);
    const isTileColor = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const p = i * 4;
      const r = data[p], g = data[p + 1], b = data[p + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const delta = max - min;
      const sat = max === 0 ? 0 : delta / max;

      if (lum < 72 && delta < 48) {
        isDark[i] = 1;
      }

      // Red, blue, or cream/tan neutral tile pixels
      let h = 0;
      if (delta > 0.0001) {
        if (max === r) h = ((g - b) / delta) % 6;
        else if (max === g) h = (b - r) / delta + 2;
        else h = (r - g) / delta + 4;
        h *= 60;
        if (h < 0) h += 360;
      }
      const isRed = sat > 0.35 && (h <= 25 || h >= 330) && r > g + 35 && r > b + 35;
      const isBlue = sat > 0.30 && h >= 175 && h <= 245 && b > r + 25;
      const isTan = lum > 145 && sat > 0.10 && sat < 0.48 && r > b + 15 && g > b + 8;
      if (isRed || isBlue || isTan) {
        isTileColor[i] = 1;
      }
    }

    // Step 2: Find the dark connected component whose bounding box contains the most tile-color pixels
    const visited = new Uint8Array(n);
    const queue = new Int32Array(n);
    const minCompArea = n * 0.015;
    let bestBox = null;
    let bestScore = 0;

    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const start = y * sw + x;
        if (!isDark[start] || visited[start]) continue;

        let head = 0, tail = 0;
        queue[tail++] = start;
        visited[start] = 1;
        let minX = x, maxX = x, minY = y, maxY = y, area = 0;

        while (head < tail) {
          const idx = queue[head++];
          const cy = Math.floor(idx / sw);
          const cx = idx - cy * sw;
          area++;
          if (cx < minX) minX = cx;
          if (cx > maxX) maxX = cx;
          if (cy < minY) minY = cy;
          if (cy > maxY) maxY = cy;

          if (cx > 0 && isDark[idx - 1] && !visited[idx - 1]) { visited[idx - 1] = 1; queue[tail++] = idx - 1; }
          if (cx < sw - 1 && isDark[idx + 1] && !visited[idx + 1]) { visited[idx + 1] = 1; queue[tail++] = idx + 1; }
          if (cy > 0 && isDark[idx - sw] && !visited[idx - sw]) { visited[idx - sw] = 1; queue[tail++] = idx - sw; }
          if (cy < sh - 1 && isDark[idx + sw] && !visited[idx + sw]) { visited[idx + sw] = 1; queue[tail++] = idx + sw; }
        }

        if (area < minCompArea) continue;
        const bw = maxX - minX + 1;
        const bh = maxY - minY + 1;
        const aspect = bw / Math.max(1, bh);
        if (aspect < 0.55 || aspect > 1.85) continue;

        // Count tile-color pixels strictly inside this dark component's bounding box
        let tileHits = 0;
        const boxArea = bw * bh;
        for (let py = minY; py <= maxY; py += 2) {
          const rowOff = py * sw;
          for (let px = minX; px <= maxX; px += 2) {
            if (isTileColor[rowOff + px]) tileHits++;
          }
        }
        const density = (tileHits * 4) / Math.max(1, boxArea);
        if (density > 0.25 && tileHits > bestScore) {
          bestScore = tileHits;
          bestBox = { minX, maxX, minY, maxY };
        }
      }
    }

    if (!bestBox) return false;

    // Step 3: Find the 4 extreme corners of the colored tiles strictly inside the dark frame
    // Inset slightly so any border LED glow can't leak in
    const padX = Math.max(1, Math.round((bestBox.maxX - bestBox.minX) * 0.02));
    const padY = Math.max(1, Math.round((bestBox.maxY - bestBox.minY) * 0.02));
    const x0 = bestBox.minX + padX;
    const x1 = bestBox.maxX - padX;
    const y0 = bestBox.minY + padY;
    const y1 = bestBox.maxY - padY;

    let tl = null, tr = null, br = null, bl = null;
    let minSum = Infinity, maxSum = -Infinity, minDiff = Infinity, maxDiff = -Infinity;

    for (let py = y0; py <= y1; py++) {
      const rowOff = py * sw;
      for (let px = x0; px <= x1; px++) {
        if (!isTileColor[rowOff + px]) continue;
        const sum = px + py;
        const diff = px - py;
        if (sum < minSum) { minSum = sum; tl = { x: px, y: py }; }
        if (sum > maxSum) { maxSum = sum; br = { x: px, y: py }; }
        if (diff > maxDiff) { maxDiff = diff; tr = { x: px, y: py }; }
        if (diff < minDiff) { minDiff = diff; bl = { x: px, y: py }; }
      }
    }

    if (!tl || !tr || !br || !bl) return false;

    state.keyCorners = [
      { x: Math.max(0, Math.min(1, tl.x / sw)), y: Math.max(0, Math.min(1, tl.y / sh)) },
      { x: Math.max(0, Math.min(1, tr.x / sw)), y: Math.max(0, Math.min(1, tr.y / sh)) },
      { x: Math.max(0, Math.min(1, br.x / sw)), y: Math.max(0, Math.min(1, br.y / sh)) },
      { x: Math.max(0, Math.min(1, bl.x / sw)), y: Math.max(0, Math.min(1, bl.y / sh)) }
    ];
    return true;
  }

  function quadPoint(corners, u, v) {
    const [tl, tr, br, bl] = corners;
    const topX = tl.x + (tr.x - tl.x) * u;
    const topY = tl.y + (tr.y - tl.y) * u;
    const botX = bl.x + (br.x - bl.x) * u;
    const botY = bl.y + (br.y - bl.y) * u;
    return { x: topX + (botX - topX) * v, y: topY + (botY - topY) * v };
  }

  function renderKeyQuad() {
    if (!keyQuadPoly || !keyQuadGrid) return;
    const corners = state.keyCorners;
    const rows = state.keyRows || 5;
    const cols = state.keyCols || 5;

    // Position the 4 draggable corner handles
    corners.forEach((pt, i) => {
      const el = keyCornerEls[i];
      if (!el) return;
      el.style.left = `${pt.x * 100}%`;
      el.style.top = `${pt.y * 100}%`;
    });

    // Polygon outline
    const ptsStr = corners.map((p) => `${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`).join(" ");
    keyQuadPoly.setAttribute("points", ptsStr);

    // Internal perspective grid lines
    const lines = [];
    for (let c = 1; c < cols; c++) {
      const u = c / cols;
      const p0 = quadPoint(corners, u, 0);
      const p1 = quadPoint(corners, u, 1);
      lines.push(`<line x1="${p0.x * 100}" y1="${p0.y * 100}" x2="${p1.x * 100}" y2="${p1.y * 100}" />`);
    }
    for (let r = 1; r < rows; r++) {
      const v = r / rows;
      const p0 = quadPoint(corners, 0, v);
      const p1 = quadPoint(corners, 1, v);
      lines.push(`<line x1="${p0.x * 100}" y1="${p0.y * 100}" x2="${p1.x * 100}" y2="${p1.y * 100}" />`);
    }
    keyQuadGrid.innerHTML = lines.join("");
  }

  function setupKeyQuadDrag() {
    if (keyQuadPoly) {
      let draggingPoly = false;
      let startX = 0, startY = 0;
      let startCorners = null;

      keyQuadPoly.addEventListener("pointerdown", (e) => {
        draggingPoly = true;
        startX = e.clientX;
        startY = e.clientY;
        startCorners = state.keyCorners.map((p) => ({ ...p }));
        keyQuadPoly.setPointerCapture(e.pointerId);
        e.preventDefault();
      });

      keyQuadPoly.addEventListener("pointermove", (e) => {
        if (!draggingPoly || !keyStage) return;
        const rect = keyStage.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        let dx = (e.clientX - startX) / rect.width;
        let dy = (e.clientY - startY) / rect.height;

        // Clamp translation so the entire quad stays inside [0, 1] without distorting perspective
        const minX = Math.min(...startCorners.map((p) => p.x));
        const maxX = Math.max(...startCorners.map((p) => p.x));
        const minY = Math.min(...startCorners.map((p) => p.y));
        const maxY = Math.max(...startCorners.map((p) => p.y));
        dx = Math.max(-minX, Math.min(1 - maxX, dx));
        dy = Math.max(-minY, Math.min(1 - maxY, dy));

        state.keyCorners = startCorners.map((p) => ({ x: p.x + dx, y: p.y + dy }));
        renderKeyQuad();
        e.preventDefault();
      });

      const stopPoly = (e) => {
        if (!draggingPoly) return;
        draggingPoly = false;
        if (e.pointerId != null && keyQuadPoly.hasPointerCapture?.(e.pointerId)) {
          keyQuadPoly.releasePointerCapture(e.pointerId);
        }
        if (state.keyImg) {
          detectKeyColors();
          renderAll();
        }
      };

      keyQuadPoly.addEventListener("pointerup", stopPoly);
      keyQuadPoly.addEventListener("pointercancel", stopPoly);
    }

    keyCornerEls.forEach((el, idx) => {
      if (!el) return;
      let dragging = false;

      el.addEventListener("pointerdown", (e) => {
        dragging = true;
        el.setPointerCapture(e.pointerId);
        e.preventDefault();
      });

      el.addEventListener("pointermove", (e) => {
        if (!dragging || !keyStage) return;
        const rect = keyStage.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        state.keyCorners[idx] = { x: nx, y: ny };
        renderKeyQuad();
        e.preventDefault();
      });

      const stop = (e) => {
        if (!dragging) return;
        dragging = false;
        if (e.pointerId != null && el.hasPointerCapture?.(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }
        if (state.keyImg) {
          detectKeyColors();
          renderAll();
        }
      };

      el.addEventListener("pointerup", stop);
      el.addEventListener("pointercancel", stop);
    });
  }

  function setKeyCellMode(mode) {
    state.keyCellMode = mode;
    const isCells = mode === "cells";
    if (keyQuadSvg) keyQuadSvg.classList.toggle("hidden", isCells);
    keyCornerEls.forEach((el) => el && el.classList.toggle("hidden", isCells));
    if (keyCellsSvg) keyCellsSvg.classList.toggle("hidden", !isCells);
    if (keyCellsHandles) keyCellsHandles.classList.toggle("hidden", !isCells);
    if (resetKeyToGridBtn) resetKeyToGridBtn.classList.toggle("hidden", !isCells);
    if (!isCells) {
      state.selectedKeyCellIdx = -1;
      if (keyDetectStatus) {
        keyDetectStatus.innerHTML = 'Drag the 4 yellow corners onto the key grid, then click <strong>Split into Squares</strong> to adjust each square individually.';
      }
    } else if (keyDetectStatus) {
      const total = state.keyCellQuads.length;
      keyDetectStatus.innerHTML = `<strong>${total}</strong> individual key squares active. Drag any square to move it, or click it to adjust its 4 corners.`;
    }
  }

  function buildKeyCellQuads() {
    const rows = state.keyRows || 5;
    const cols = state.keyCols || 5;
    const corners = state.keyCorners;
    const quads = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u0 = c / cols;
        const u1 = (c + 1) / cols;
        const v0 = r / rows;
        const v1 = (r + 1) / rows;
        quads.push({
          corners: [
            quadPoint(corners, u0, v0),
            quadPoint(corners, u1, v0),
            quadPoint(corners, u1, v1),
            quadPoint(corners, u0, v1)
          ]
        });
      }
    }
    return quads;
  }

  function renderKeyCellQuads() {
    if (!keyCellsSvg || !keyCellsHandles) return;
    const ns = "http://www.w3.org/2000/svg";
    keyCellsSvg.innerHTML = "";
    keyCellsHandles.innerHTML = "";

    state.keyCellQuads.forEach((cellQuad, idx) => {
      const pts = cellQuad.corners;
      const poly = document.createElementNS(ns, "polygon");
      const ptsStr = pts.map((p) => `${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`).join(" ");
      poly.setAttribute("points", ptsStr);
      poly.setAttribute("class", idx === state.selectedKeyCellIdx ? "card-quad-poly selected" : "card-quad-poly");

      let dragging = false;
      let startX = 0, startY = 0;
      let startPts = null;

      poly.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        state.selectedKeyCellIdx = idx;
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        startPts = pts.map((p) => ({ ...p }));
        poly.setPointerCapture(e.pointerId);
        renderKeyCellHandles();
        keyCellsSvg.querySelectorAll(".card-quad-poly").forEach((el, i) => {
          el.classList.toggle("selected", i === idx);
        });
        e.preventDefault();
      });

      poly.addEventListener("pointermove", (e) => {
        if (!dragging || !keyStage) return;
        const rect = keyStage.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const dx = (e.clientX - startX) / rect.width;
        const dy = (e.clientY - startY) / rect.height;
        cellQuad.corners = startPts.map((p) => ({
          x: Math.max(0, Math.min(1, p.x + dx)),
          y: Math.max(0, Math.min(1, p.y + dy))
        }));
        const newPtsStr = cellQuad.corners.map((p) => `${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`).join(" ");
        poly.setAttribute("points", newPtsStr);
        const label = keyCellsSvg.querySelector(`[data-key-label="${idx}"]`);
        if (label) {
          const cx = cellQuad.corners.reduce((s, p) => s + p.x, 0) / 4;
          const cy = cellQuad.corners.reduce((s, p) => s + p.y, 0) / 4;
          label.setAttribute("x", (cx * 100).toFixed(2));
          label.setAttribute("y", (cy * 100).toFixed(2));
        }
        renderKeyCellHandles();
        e.preventDefault();
      });

      const stop = (e) => {
        if (!dragging) return;
        dragging = false;
        if (e.pointerId != null && poly.hasPointerCapture?.(e.pointerId)) {
          poly.releasePointerCapture(e.pointerId);
        }
        if (state.keyImg) {
          detectKeyColors();
          renderAll();
        }
      };
      poly.addEventListener("pointerup", stop);
      poly.addEventListener("pointercancel", stop);

      keyCellsSvg.appendChild(poly);

      const cx = pts.reduce((s, p) => s + p.x, 0) / 4;
      const cy = pts.reduce((s, p) => s + p.y, 0) / 4;
      const label = document.createElementNS(ns, "text");
      label.setAttribute("class", "card-quad-label");
      label.setAttribute("data-key-label", String(idx));
      label.setAttribute("x", (cx * 100).toFixed(2));
      label.setAttribute("y", (cy * 100).toFixed(2));
      label.textContent = String(idx + 1);
      keyCellsSvg.appendChild(label);
    });

    renderKeyCellHandles();
  }

  function renderKeyCellHandles() {
    if (!keyCellsHandles) return;
    keyCellsHandles.innerHTML = "";
    const idx = state.selectedKeyCellIdx;
    const cellQuad = state.keyCellQuads[idx];
    if (!cellQuad) return;

    const cornerNames = ["Top-Left", "Top-Right", "Bottom-Right", "Bottom-Left"];
    cellQuad.corners.forEach((pt, cIdx) => {
      const handle = document.createElement("span");
      handle.className = "card-corner-handle";
      handle.title = `Key ${idx + 1} ${cornerNames[cIdx]}`;
      handle.style.left = `${pt.x * 100}%`;
      handle.style.top = `${pt.y * 100}%`;

      let dragging = false;
      handle.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        dragging = true;
        handle.setPointerCapture(e.pointerId);
        e.preventDefault();
      });

      handle.addEventListener("pointermove", (e) => {
        if (!dragging || !keyStage) return;
        const rect = keyStage.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        cellQuad.corners[cIdx] = { x: nx, y: ny };
        handle.style.left = `${nx * 100}%`;
        handle.style.top = `${ny * 100}%`;

        const poly = keyCellsSvg.querySelectorAll(".card-quad-poly")[idx];
        if (poly) {
          const ptsStr = cellQuad.corners.map((p) => `${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`).join(" ");
          poly.setAttribute("points", ptsStr);
        }
        const label = keyCellsSvg.querySelector(`[data-key-label="${idx}"]`);
        if (label) {
          const cx = cellQuad.corners.reduce((s, p) => s + p.x, 0) / 4;
          const cy = cellQuad.corners.reduce((s, p) => s + p.y, 0) / 4;
          label.setAttribute("x", (cx * 100).toFixed(2));
          label.setAttribute("y", (cy * 100).toFixed(2));
        }
        e.preventDefault();
      });

      const stop = (e) => {
        if (!dragging) return;
        dragging = false;
        if (e.pointerId != null && handle.hasPointerCapture?.(e.pointerId)) {
          handle.releasePointerCapture(e.pointerId);
        }
        if (state.keyImg) {
          detectKeyColors();
          renderAll();
        }
      };
      handle.addEventListener("pointerup", stop);
      handle.addEventListener("pointercancel", stop);

      keyCellsHandles.appendChild(handle);
    });
  }

  function detectKeyColors() {
    if (!state.keyImg) return;
    const ctx = keyCanvas.getContext("2d", { willReadFrequently: true });
    const rows = state.keyRows || 5;
    const cols = state.keyCols || 5;
    const corners = state.keyCorners;

    const useIndividual = state.keyCellMode === "cells" && state.keyCellQuads.length === rows * cols;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        let sumR = 0, sumG = 0, sumB = 0, count = 0;

        if (useIndividual) {
          const cellCorners = state.keyCellQuads[idx].corners;
          for (let sr = 0; sr < 5; sr++) {
            for (let sc = 0; sc < 5; sc++) {
              const u = 0.22 + (sc / 4) * 0.56;
              const v = 0.22 + (sr / 4) * 0.56;
              const pt = quadPoint(cellCorners, u, v);
              const px = Math.max(0, Math.min(keyCanvas.width - 1, Math.round(pt.x * keyCanvas.width)));
              const py = Math.max(0, Math.min(keyCanvas.height - 1, Math.round(pt.y * keyCanvas.height)));
              const d = ctx.getImageData(px, py, 1, 1).data;
              sumR += d[0];
              sumG += d[1];
              sumB += d[2];
              count++;
            }
          }
        } else {
          // Sample a 5x5 grid of points inside the inner 56% of each perspective-projected cell
          for (let sr = 0; sr < 5; sr++) {
            for (let sc = 0; sc < 5; sc++) {
              const u = (c + 0.22 + (sc / 4) * 0.56) / cols;
              const v = (r + 0.22 + (sr / 4) * 0.56) / rows;
              const pt = quadPoint(corners, u, v);
              const px = Math.max(0, Math.min(keyCanvas.width - 1, Math.round(pt.x * keyCanvas.width)));
              const py = Math.max(0, Math.min(keyCanvas.height - 1, Math.round(pt.y * keyCanvas.height)));
              const d = ctx.getImageData(px, py, 1, 1).data;
              sumR += d[0];
              sumG += d[1];
              sumB += d[2];
              count++;
            }
          }
        }

        const avgR = sumR / count;
        const avgG = sumG / count;
        const avgB = sumB / count;
        state.cells[idx].role = classifyRgb(avgR, avgG, avgB);
      }
    }
    saveToStorage();
  }

  function classifyRgb(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const delta = max - min;
    const brightness = (0.299 * r + 0.587 * g + 0.114 * b);

    // Assassin / Black
    if (brightness < 72 && delta < 0.28) {
      return "assassin";
    }

    // Hue calculation
    let h = 0;
    if (delta > 0.0001) {
      if (max === rn) h = ((gn - bn) / delta) % 6;
      else if (max === gn) h = (bn - rn) / delta + 2;
      else h = (rn - gn) / delta + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    const s = max === 0 ? 0 : delta / max;

    // Red team (strong red/orange-red saturation)
    if (s > 0.30 && (h <= 28 || h >= 325) && r > g + 25 && r > b + 25) {
      return "red";
    }

    // Blue team (cyan/blue/indigo)
    if (s > 0.25 && h >= 175 && h <= 265 && b > r + 20) {
      return "blue";
    }

    // Fallback for neutral beige/tan/cream
    return "neutral";
  }

  function setWordsCardMode(mode) {
    state.wordsCardMode = mode;
    const isCards = mode === "cards";
    if (wordsQuadSvg) wordsQuadSvg.classList.toggle("hidden", isCards);
    wordsCornerEls.forEach((el) => el && el.classList.toggle("hidden", isCards));
    if (wordsCardsSvg) wordsCardsSvg.classList.toggle("hidden", !isCards);
    if (wordsCardsHandles) wordsCardsHandles.classList.toggle("hidden", !isCards);
    if (resetWordsToGridBtn) resetWordsToGridBtn.classList.toggle("hidden", !isCards);
    if (!isCards) {
      state.selectedCardIdx = -1;
      if (wordsDetectStatus) {
        wordsDetectStatus.innerHTML = 'Drag the 4 yellow corners onto the grid, or click <strong>Auto-Detect Cards</strong> for individual per-card bounds.';
      }
    }
  }

  function buildGridCardQuads() {
    const rows = state.keyRows || 5;
    const cols = state.keyCols || 5;
    const corners = state.wordsCorners;
    const colBounds = [0, ...state.wordsColSplits, 1];
    const rowBounds = [0, ...state.wordsRowSplits, 1];
    const quads = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        quads.push({
          corners: [
            quadPoint(corners, colBounds[c], rowBounds[r]),
            quadPoint(corners, colBounds[c + 1], rowBounds[r]),
            quadPoint(corners, colBounds[c + 1], rowBounds[r + 1]),
            quadPoint(corners, colBounds[c], rowBounds[r + 1])
          ],
          interpolated: true
        });
      }
    }
    return quads;
  }

  function boxToNormalizedQuad(box) {
    const w = wordsCanvas.width || 1;
    const h = wordsCanvas.height || 1;
    const x0 = Math.max(0, Math.min(1, box.x / w));
    const y0 = Math.max(0, Math.min(1, box.y / h));
    const x1 = Math.max(0, Math.min(1, (box.x + box.w) / w));
    const y1 = Math.max(0, Math.min(1, (box.y + box.h) / h));
    return [
      { x: x0, y: y0 },
      { x: x1, y: y0 },
      { x: x1, y: y1 },
      { x: x0, y: y1 }
    ];
  }

  function autoDetectIndividualCards() {
    if (!state.wordsImg || !wordsCanvas.width) return;
    const rows = state.keyRows || 5;
    const cols = state.keyCols || 5;
    const expected = rows * cols;
    const fullCrop = { x: 0, y: 0, w: wordsCanvas.width, h: wordsCanvas.height };

    const detectedBoxes = detectCardBoxes(wordsCanvas, fullCrop, expected);
    const gridFallback = buildGridCardQuads();

    if (detectedBoxes.length === 0) {
      state.wordsCardQuads = gridFallback;
      state.selectedCardIdx = 0;
      setWordsCardMode("cards");
      renderWordsCardQuads();
      if (wordsDetectStatus) {
        wordsDetectStatus.innerHTML = `No distinct cards auto-detected — initialized ${expected} individual boxes from the grid. Click any card to drag its 4 corners.`;
      }
      return;
    }

    // Assign detected boxes into the R×C grid using row/col quantiles with fallback interpolation
    const slots = Array(expected).fill(null);
    const w = wordsCanvas.width;
    const h = wordsCanvas.height;

    const minX = Math.min(...detectedBoxes.map((b) => b.x));
    const maxX = Math.max(...detectedBoxes.map((b) => b.x + b.w));
    const minY = Math.min(...detectedBoxes.map((b) => b.y));
    const maxY = Math.max(...detectedBoxes.map((b) => b.y + b.h));
    const spanW = Math.max(1, maxX - minX);
    const spanH = Math.max(1, maxY - minY);

    // If we got an exact match, sort cleanly row-by-row
    if (detectedBoxes.length === expected) {
      const sorted = sortBoxesIntoGrid(detectedBoxes, rows, cols);
      sorted.forEach((box, idx) => {
        slots[idx] = { corners: boxToNormalizedQuad(box), interpolated: false };
      });
    } else {
      // Partial match: map each box center to nearest (r, c) slot
      const candidates = detectedBoxes.map((b) => ({
        box: b,
        cx: b.x + b.w / 2,
        cy: b.y + b.h / 2
      }));
      candidates.sort((a, b) => a.cy - b.cy || a.cx - b.cx);

      candidates.forEach(({ box, cx, cy }) => {
        const r = Math.max(0, Math.min(rows - 1, Math.floor(((cy - minY) / spanH) * rows)));
        const c = Math.max(0, Math.min(cols - 1, Math.floor(((cx - minX) / spanW) * cols)));
        const idx = r * cols + c;
        if (!slots[idx]) {
          slots[idx] = { corners: boxToNormalizedQuad(box), interpolated: false };
        } else {
          // Find nearest empty slot
          let bestIdx = -1;
          let bestDist = Infinity;
          for (let i = 0; i < expected; i++) {
            if (slots[i]) continue;
            const sr = Math.floor(i / cols);
            const sc = i % cols;
            const d = Math.hypot(sr - r, sc - c);
            if (d < bestDist) {
              bestDist = d;
              bestIdx = i;
            }
          }
          if (bestIdx >= 0) {
            slots[bestIdx] = { corners: boxToNormalizedQuad(box), interpolated: false };
          }
        }
      });
    }

    // Fill any missing slots by interpolating inside the detected bounding region (or fallback grid)
    let detectedCount = 0;
    let interpolatedCount = 0;
    const avgBoxW = detectedBoxes.reduce((s, b) => s + b.w, 0) / detectedBoxes.length / w;
    const avgBoxH = detectedBoxes.reduce((s, b) => s + b.h, 0) / detectedBoxes.length / h;

    for (let i = 0; i < expected; i++) {
      if (slots[i]) {
        detectedCount++;
      } else {
        interpolatedCount++;
        const r = Math.floor(i / cols);
        const c = i % cols;
        const cx = (minX + ((c + 0.5) / cols) * spanW) / w;
        const cy = (minY + ((r + 0.5) / rows) * spanH) / h;
        const x0 = Math.max(0, Math.min(1, cx - avgBoxW / 2));
        const y0 = Math.max(0, Math.min(1, cy - avgBoxH / 2));
        const x1 = Math.max(0, Math.min(1, cx + avgBoxW / 2));
        const y1 = Math.max(0, Math.min(1, cy + avgBoxH / 2));
        slots[i] = {
          corners: [
            { x: x0, y: y0 },
            { x: x1, y: y0 },
            { x: x1, y: y1 },
            { x: x0, y: y1 }
          ],
          interpolated: true
        };
      }
    }

    state.wordsCardQuads = slots;
    state.selectedCardIdx = interpolatedCount > 0 ? slots.findIndex((s) => s.interpolated) : 0;
    setWordsCardMode("cards");
    renderWordsCardQuads();

    if (wordsDetectStatus) {
      wordsDetectStatus.innerHTML =
        interpolatedCount === 0
          ? `Detected <strong>${detectedCount}/${expected}</strong> cards. Drag any card to move it, or click a card to adjust its 4 corners.`
          : `Detected <strong>${detectedCount}/${expected}</strong> cards (orange dashed = ${interpolatedCount} estimated). Click any card to adjust its 4 corners.`;
    }
  }

  function renderWordsCardQuads() {
    if (!wordsCardsSvg || !wordsCardsHandles) return;
    const ns = "http://www.w3.org/2000/svg";
    wordsCardsSvg.innerHTML = "";
    wordsCardsHandles.innerHTML = "";

    state.wordsCardQuads.forEach((card, idx) => {
      const pts = card.corners;
      const poly = document.createElementNS(ns, "polygon");
      const ptsStr = pts.map((p) => `${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`).join(" ");
      poly.setAttribute("points", ptsStr);
      const cls = ["card-quad-poly"];
      if (card.interpolated) cls.push("interpolated");
      if (idx === state.selectedCardIdx) cls.push("selected");
      poly.setAttribute("class", cls.join(" "));

      // Dragging the polygon moves the whole card (all 4 corners together)
      let dragging = false;
      let startX = 0, startY = 0;
      let startPts = null;

      poly.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        state.selectedCardIdx = idx;
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        startPts = pts.map((p) => ({ ...p }));
        poly.setPointerCapture(e.pointerId);
        renderWordsCardHandles();
        // Update selected highlight without rebuilding polygons mid-drag
        wordsCardsSvg.querySelectorAll(".card-quad-poly").forEach((el, i) => {
          el.classList.toggle("selected", i === idx);
        });
        e.preventDefault();
      });

      poly.addEventListener("pointermove", (e) => {
        if (!dragging || !wordsStage) return;
        const rect = wordsStage.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const dx = (e.clientX - startX) / rect.width;
        const dy = (e.clientY - startY) / rect.height;
        card.corners = startPts.map((p) => ({
          x: Math.max(0, Math.min(1, p.x + dx)),
          y: Math.max(0, Math.min(1, p.y + dy))
        }));
        card.interpolated = false;
        const newPtsStr = card.corners.map((p) => `${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`).join(" ");
        poly.setAttribute("points", newPtsStr);
        poly.classList.remove("interpolated");
        const label = wordsCardsSvg.querySelector(`[data-card-label="${idx}"]`);
        if (label) {
          const cx = card.corners.reduce((s, p) => s + p.x, 0) / 4;
          const cy = card.corners.reduce((s, p) => s + p.y, 0) / 4;
          label.setAttribute("x", (cx * 100).toFixed(2));
          label.setAttribute("y", (cy * 100).toFixed(2));
        }
        renderWordsCardHandles();
        e.preventDefault();
      });

      const stop = (e) => {
        if (!dragging) return;
        dragging = false;
        if (e.pointerId != null && poly.hasPointerCapture?.(e.pointerId)) {
          poly.releasePointerCapture(e.pointerId);
        }
      };
      poly.addEventListener("pointerup", stop);
      poly.addEventListener("pointercancel", stop);

      wordsCardsSvg.appendChild(poly);

      const cx = pts.reduce((s, p) => s + p.x, 0) / 4;
      const cy = pts.reduce((s, p) => s + p.y, 0) / 4;
      const label = document.createElementNS(ns, "text");
      label.setAttribute("class", "card-quad-label");
      label.setAttribute("data-card-label", String(idx));
      label.setAttribute("x", (cx * 100).toFixed(2));
      label.setAttribute("y", (cy * 100).toFixed(2));
      label.textContent = String(idx + 1);
      wordsCardsSvg.appendChild(label);
    });

    renderWordsCardHandles();
  }

  function renderWordsCardHandles() {
    if (!wordsCardsHandles) return;
    wordsCardsHandles.innerHTML = "";
    const idx = state.selectedCardIdx;
    const card = state.wordsCardQuads[idx];
    if (!card) return;

    const cornerNames = ["Top-Left", "Top-Right", "Bottom-Right", "Bottom-Left"];
    card.corners.forEach((pt, cIdx) => {
      const handle = document.createElement("span");
      handle.className = "card-corner-handle";
      handle.title = `Card ${idx + 1} ${cornerNames[cIdx]}`;
      handle.style.left = `${pt.x * 100}%`;
      handle.style.top = `${pt.y * 100}%`;

      let dragging = false;
      handle.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        dragging = true;
        handle.setPointerCapture(e.pointerId);
        e.preventDefault();
      });

      handle.addEventListener("pointermove", (e) => {
        if (!dragging || !wordsStage) return;
        const rect = wordsStage.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        card.corners[cIdx] = { x: nx, y: ny };
        card.interpolated = false;
        handle.style.left = `${nx * 100}%`;
        handle.style.top = `${ny * 100}%`;

        const poly = wordsCardsSvg.querySelectorAll(".card-quad-poly")[idx];
        if (poly) {
          const ptsStr = card.corners.map((p) => `${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`).join(" ");
          poly.setAttribute("points", ptsStr);
          poly.classList.remove("interpolated");
        }
        const label = wordsCardsSvg.querySelector(`[data-card-label="${idx}"]`);
        if (label) {
          const cx = card.corners.reduce((s, p) => s + p.x, 0) / 4;
          const cy = card.corners.reduce((s, p) => s + p.y, 0) / 4;
          label.setAttribute("x", (cx * 100).toFixed(2));
          label.setAttribute("y", (cy * 100).toFixed(2));
        }
        e.preventDefault();
      });

      const stop = (e) => {
        if (!dragging) return;
        dragging = false;
        if (e.pointerId != null && handle.hasPointerCapture?.(e.pointerId)) {
          handle.releasePointerCapture(e.pointerId);
        }
      };
      handle.addEventListener("pointerup", stop);
      handle.addEventListener("pointercancel", stop);

      wordsCardsHandles.appendChild(handle);
    });
  }

  // Bilinear perspective-warp of a normalized 4-corner quad [TL, TR, BR, BL] into a flat canvas
  function warpQuadToCanvas(srcCanvas, normCorners) {
    const sw = srcCanvas.width;
    const sh = srcCanvas.height;
    const pts = normCorners.map((p) => ({ x: p.x * sw, y: p.y * sh }));
    const [tl, tr, br, bl] = pts;

    const topW = Math.hypot(tr.x - tl.x, tr.y - tl.y);
    const botW = Math.hypot(br.x - bl.x, br.y - bl.y);
    const leftH = Math.hypot(bl.x - tl.x, bl.y - tl.y);
    const rightH = Math.hypot(br.x - tr.x, br.y - tr.y);

    const outW = Math.max(40, Math.min(420, Math.round(Math.max(topW, botW))));
    const outH = Math.max(28, Math.min(300, Math.round(Math.max(leftH, rightH))));

    const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
    const srcData = srcCtx.getImageData(0, 0, sw, sh).data;

    const out = document.createElement("canvas");
    out.width = outW;
    out.height = outH;
    const outCtx = out.getContext("2d");
    const outImg = outCtx.createImageData(outW, outH);
    const dst = outImg.data;

    for (let y = 0; y < outH; y++) {
      const v = outH > 1 ? y / (outH - 1) : 0;
      const lx = tl.x + (bl.x - tl.x) * v;
      const ly = tl.y + (bl.y - tl.y) * v;
      const rx = tr.x + (br.x - tr.x) * v;
      const ry = tr.y + (br.y - tr.y) * v;

      for (let x = 0; x < outW; x++) {
        const u = outW > 1 ? x / (outW - 1) : 0;
        const sx = Math.max(0, Math.min(sw - 1, Math.round(lx + (rx - lx) * u)));
        const sy = Math.max(0, Math.min(sh - 1, Math.round(ly + (ry - ly) * u)));
        const sp = (sy * sw + sx) * 4;
        const dp = (y * outW + x) * 4;
        dst[dp] = srcData[sp];
        dst[dp + 1] = srcData[sp + 1];
        dst[dp + 2] = srcData[sp + 2];
        dst[dp + 3] = 255;
      }
    }

    outCtx.putImageData(outImg, 0, 0);
    return out;
  }

  function extractWordBandFromQuad(srcCanvas, normCorners, crop = DEFAULT_SNIPPET_CROP) {
    const warped = warpQuadToCanvas(srcCanvas, normCorners);
    const bx = Math.round(warped.width * crop.x);
    const by = Math.round(warped.height * crop.y);
    const bw = Math.max(20, Math.round(warped.width * crop.w));
    const bh = Math.max(16, Math.round(warped.height * crop.h));

    const temp = document.createElement("canvas");
    temp.width = bw;
    temp.height = bh;
    const tCtx = temp.getContext("2d");
    tCtx.drawImage(warped, bx, by, bw, bh, 0, 0, bw, bh);
    return temp.toDataURL("image/jpeg", 0.85);
  }

  function captureWordSnippets() {
    if (!state.wordsImg) return;
    const quads = state.wordsCardMode === "cards" && state.wordsCardQuads.length > 0
      ? state.wordsCardQuads
      : buildGridCardQuads();

    quads.forEach((card, idx) => {
      if (!state.cells[idx]) return;
      state.cells[idx].cardQuad = card.corners.map((p) => ({ ...p }));
      state.cells[idx].cardBox = {
        x: Math.round(Math.min(...card.corners.map((p) => p.x)) * wordsCanvas.width),
        y: Math.round(Math.min(...card.corners.map((p) => p.y)) * wordsCanvas.height),
        w: Math.max(20, Math.round((Math.max(...card.corners.map((p) => p.x)) - Math.min(...card.corners.map((p) => p.x))) * wordsCanvas.width)),
        h: Math.max(16, Math.round((Math.max(...card.corners.map((p) => p.y)) - Math.min(...card.corners.map((p) => p.y))) * wordsCanvas.height))
      };
      if (!state.cells[idx].snippetCrop) {
        state.cells[idx].snippetCrop = { ...DEFAULT_SNIPPET_CROP };
      }
      state.cells[idx].snippet = extractWordBandFromQuad(wordsCanvas, card.corners, state.cells[idx].snippetCrop);
    });
  }

  // Finds R×C WordFinder(CN) Companion cards across varied backgrounds; returns best partial match if exact count isn't found
  function detectCardBoxes(canvas, crop, expectedCount = 25) {
    const scale = Math.min(1, 360 / crop.w);
    const sw = Math.max(40, Math.round(crop.w * scale));
    const sh = Math.max(40, Math.round(crop.h * scale));

    const off = document.createElement("canvas");
    off.width = sw;
    off.height = sh;
    const oCtx = off.getContext("2d", { willReadFrequently: true });
    oCtx.drawImage(canvas, crop.x, crop.y, crop.w, crop.h, 0, 0, sw, sh);
    const data = oCtx.getImageData(0, 0, sw, sh).data;
    const n = sw * sh;

    // Precompute luminance & saturation
    const lums = new Float32Array(n);
    const sats = new Float32Array(n);
    const hist = new Uint32Array(256);
    for (let i = 0; i < n; i++) {
      const r = data[i * 4];
      const g = data[i * 4 + 1];
      const b = data[i * 4 + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      lums[i] = lum;
      sats[i] = max === 0 ? 0 : (max - min) / max;
      hist[Math.min(255, Math.max(0, Math.round(lum)))]++;
    }

    // Estimate background color from image border pixels
    let br = 0, bg = 0, bb = 0, bc = 0;
    const border = Math.max(2, Math.floor(Math.min(sw, sh) * 0.03));
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        if (x < border || x >= sw - border || y < border || y >= sh - border) {
          const p = (y * sw + x) * 4;
          br += data[p];
          bg += data[p + 1];
          bb += data[p + 2];
          bc++;
        }
      }
    }
    const bgR = bc ? br / bc : 128;
    const bgG = bc ? bg / bc : 128;
    const bgB = bc ? bb / bc : 128;

    const dist = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i * 4;
      const dr = data[p] - bgR;
      const dg = data[p + 1] - bgG;
      const db = data[p + 2] - bgB;
      dist[i] = Math.sqrt(dr * dr + dg * dg + db * db);
    }

    const otsu = computeOtsuThreshold(hist, n);

    const strategies = [
      // 1. Border-background RGB distance (works great on colored, patterned, & dark wood backgrounds)
      () => buildMask(n, (i) => dist[i] > 55),
      () => buildMask(n, (i) => dist[i] > 40),
      () => buildMask(n, (i) => dist[i] > 28),
      // 2. Adaptive Otsu luminance (bright cards on darker surface, or darker cards on white table)
      () => buildMask(n, (i) => lums[i] > otsu),
      () => buildMask(n, (i) => lums[i] < otsu),
      // 3. Relaxed brightness + saturation fallback
      () => buildMask(n, (i) => lums[i] > 140 && sats[i] < 0.45),
      () => buildMask(n, (i) => lums[i] > 165 && sats[i] < 0.35),
    ];

    let bestBoxes = [];
    for (const makeMask of strategies) {
      const boxes = findCardComponents(makeMask(), sw, sh, crop, scale);
      if (boxes.length === expectedCount) return boxes;
      if (boxes.length >= 2 && boxes.length <= expectedCount * 1.4) {
        const curDiff = Math.abs(boxes.length - expectedCount);
        const bestDiff = bestBoxes.length ? Math.abs(bestBoxes.length - expectedCount) : Infinity;
        if (curDiff < bestDiff) {
          bestBoxes = boxes;
        }
      }
    }

    // If slightly too many boxes were found, keep the ones closest to the median area
    if (bestBoxes.length > expectedCount) {
      const areas = bestBoxes.map((b) => b.area).sort((a, b) => a - b);
      const medianArea = areas[Math.floor(areas.length / 2)];
      bestBoxes = [...bestBoxes]
        .sort((a, b) => Math.abs(a.area - medianArea) - Math.abs(b.area - medianArea))
        .slice(0, expectedCount);
    }

    return bestBoxes;
  }

  function buildMask(n, pred) {
    const mask = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      if (pred(i)) mask[i] = 1;
    }
    return mask;
  }

  function computeOtsuThreshold(hist, total) {
    let sum = 0;
    for (let t = 0; t < 256; t++) sum += t * hist[t];
    let sumB = 0, wB = 0, maxVar = -1, threshold = 128;
    for (let t = 0; t < 256; t++) {
      wB += hist[t];
      if (wB === 0) continue;
      const wF = total - wB;
      if (wF === 0) break;
      sumB += t * hist[t];
      const mB = sumB / wB;
      const mF = (sum - sumB) / wF;
      const varBetween = wB * wF * (mB - mF) * (mB - mF);
      if (varBetween > maxVar) {
        maxVar = varBetween;
        threshold = t;
      }
    }
    return threshold;
  }

  function findCardComponents(mask, sw, sh, crop, scale) {
    const visited = new Uint8Array(sw * sh);
    const minArea = (sw * sh) * 0.008;
    const maxArea = (sw * sh) * 0.08;
    const boxes = [];
    const queue = new Int32Array(sw * sh);

    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const start = y * sw + x;
        if (!mask[start] || visited[start]) continue;

        let head = 0, tail = 0;
        queue[tail++] = start;
        visited[start] = 1;
        let minX = x, maxX = x, minY = y, maxY = y, area = 0;

        while (head < tail) {
          const idx = queue[head++];
          const cy = Math.floor(idx / sw);
          const cx = idx - cy * sw;
          area++;
          if (cx < minX) minX = cx;
          if (cx > maxX) maxX = cx;
          if (cy < minY) minY = cy;
          if (cy > maxY) maxY = cy;

          if (cx > 0 && mask[idx - 1] && !visited[idx - 1]) { visited[idx - 1] = 1; queue[tail++] = idx - 1; }
          if (cx < sw - 1 && mask[idx + 1] && !visited[idx + 1]) { visited[idx + 1] = 1; queue[tail++] = idx + 1; }
          if (cy > 0 && mask[idx - sw] && !visited[idx - sw]) { visited[idx - sw] = 1; queue[tail++] = idx - sw; }
          if (cy < sh - 1 && mask[idx + sw] && !visited[idx + sw]) { visited[idx + sw] = 1; queue[tail++] = idx + sw; }
        }

        if (area >= minArea && area <= maxArea) {
          const bw = maxX - minX + 1;
          const bh = maxY - minY + 1;
          const aspect = bw / Math.max(1, bh);
          if (aspect > 0.85 && aspect < 2.6) {
            boxes.push({
              x: Math.round(crop.x + minX / scale),
              y: Math.round(crop.y + minY / scale),
              w: Math.round(bw / scale),
              h: Math.round(bh / scale),
              area
            });
          }
        }
      }
    }

    return boxes;
  }

  function sortBoxesIntoGrid(boxes, rows = 5, cols = 5) {
    const byY = [...boxes].sort((a, b) => (a.y + a.h / 2) - (b.y + b.h / 2));
    const ordered = [];
    for (let r = 0; r < rows; r++) {
      const row = byY.slice(r * cols, r * cols + cols);
      row.sort((a, b) => (a.x + a.w / 2) - (b.x + b.w / 2));
      ordered.push(...row);
    }
    return ordered;
  }

  // Extracts the word strip of a card using customizable normalized bounds
  function extractWordBand(canvas, box, crop = DEFAULT_SNIPPET_CROP) {
    const bx = Math.round(box.x + box.w * crop.x);
    const by = Math.round(box.y + box.h * crop.y);
    const bw = Math.max(20, Math.round(box.w * crop.w));
    const bh = Math.max(16, Math.round(box.h * crop.h));

    const temp = document.createElement("canvas");
    temp.width = bw;
    temp.height = bh;
    const tCtx = temp.getContext("2d");
    tCtx.drawImage(canvas, bx, by, bw, bh, 0, 0, bw, bh);
    return temp.toDataURL("image/jpeg", 0.85);
  }

  function recropCellSnippet(idx) {
    const cell = state.cells[idx];
    if (!state.wordsImg || !cell) return;
    if (cell.cardQuad) {
      cell.snippet = extractWordBandFromQuad(wordsCanvas, cell.cardQuad, cell.snippetCrop || DEFAULT_SNIPPET_CROP);
    } else if (cell.cardBox) {
      cell.snippet = extractWordBand(wordsCanvas, cell.cardBox, cell.snippetCrop || DEFAULT_SNIPPET_CROP);
    }
  }

  // Warps a card's 4-corner quad to a clean flat canvas, with optional crop region
  function getWarpedCardRegion(idx, crop) {
    const cell = state.cells[idx];
    if (!state.wordsImg || !cell) return null;

    if (cell.cardQuad) {
      const warped = warpQuadToCanvas(state.wordsImg ? wordsCanvas : null, cell.cardQuad);
      if (!crop) return warped;
      const bx = Math.round(warped.width * crop.x);
      const by = Math.round(warped.height * crop.y);
      const bw = Math.max(20, Math.round(warped.width * crop.w));
      const bh = Math.max(16, Math.round(warped.height * crop.h));
      const out = document.createElement("canvas");
      out.width = bw;
      out.height = bh;
      out.getContext("2d").drawImage(warped, bx, by, bw, bh, 0, 0, bw, bh);
      return out;
    }

    if (cell.cardBox) {
      const box = cell.cardBox;
      const c = crop || { x: 0, y: 0, w: 1, h: 1 };
      const bx = Math.round(box.x + box.w * c.x);
      const by = Math.round(box.y + box.h * c.y);
      const bw = Math.max(20, Math.round(box.w * c.w));
      const bh = Math.max(16, Math.round(box.h * c.h));
      const out = document.createElement("canvas");
      out.width = bw;
      out.height = bh;
      out.getContext("2d").drawImage(wordsCanvas, bx, by, bw, bh, 0, 0, bw, bh);
      return out;
    }

    return null;
  }

  // Prepares a canvas region for Tesseract: high-quality upscale, grayscale contrast stretch, optional binarization, white padding
  function preprocessCanvasForOcr(srcCanvas, { binarize = false } = {}) {
    const targetH = 110;
    const scale = Math.max(2.0, Math.min(4.5, targetH / Math.max(1, srcCanvas.height)));
    const w = Math.round(srcCanvas.width * scale);
    const h = Math.round(srcCanvas.height * scale);

    const inner = document.createElement("canvas");
    inner.width = w;
    inner.height = h;
    const iCtx = inner.getContext("2d", { willReadFrequently: true });
    iCtx.imageSmoothingEnabled = true;
    iCtx.imageSmoothingQuality = "high";
    iCtx.drawImage(srcCanvas, 0, 0, w, h);

    const imgData = iCtx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const hist = new Uint32Array(256);
    for (let i = 0; i < d.length; i += 4) {
      const lum = Math.min(255, Math.max(0, Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2])));
      hist[lum]++;
    }

    const total = w * h;
    const findPct = (pct) => {
      const target = total * pct;
      let acc = 0;
      for (let v = 0; v < 256; v++) {
        acc += hist[v];
        if (acc >= target) return v;
      }
      return 255;
    };

    const low = findPct(0.03);
    const high = Math.max(low + 25, findPct(0.92));
    const span = high - low;
    const otsu = binarize ? computeOtsuThreshold(hist, total) : 128;

    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      let v;
      if (binarize) {
        v = lum >= otsu ? 255 : 0;
      } else {
        v = Math.min(255, Math.max(0, Math.round(((lum - low) / span) * 255)));
      }
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
    }
    iCtx.putImageData(imgData, 0, 0);

    // Add generous white border AFTER scaling/thresholding so it never skews the histogram
    const pad = 28;
    const out = document.createElement("canvas");
    out.width = w + pad * 2;
    out.height = h + pad * 2;
    const oCtx = out.getContext("2d");
    oCtx.fillStyle = "#ffffff";
    oCtx.fillRect(0, 0, out.width, out.height);
    oCtx.drawImage(inner, pad, pad);
    return out.toDataURL("image/png");
  }

  function cleanOcrText(raw) {
    return (raw || "")
      .replace(/[^A-Z\s'-]/gi, "")
      .replace(/\s+/g, " ")
      .trim()
      .toUpperCase();
  }

  // Multi-stage OCR per card:
  // 1) User/default upright word band (grayscale contrast stretch, PSM 7)
  // 2) Same band binarized (Otsu, PSM 7) if pass 1 confidence is low
  // 3) Broader bottom half of the flattened whole card (PSM 6) as fallback
  async function runSnippetOcr() {
    const targetIndices = state.cells
      .map((c, i) => (c.cardQuad || c.cardBox || c.snippet ? i : -1))
      .filter((i) => i >= 0);

    if (targetIndices.length === 0) {
      alert("Please upload a word grid photo and capture snippets first.");
      return;
    }

    if (typeof Tesseract === "undefined") {
      alert("OCR library is still loading. Please try again in a moment.");
      return;
    }

    readSnippetsOcrBtn.disabled = true;
    ocrProgressWrap.classList.remove("hidden");
    ocrProgressFill.style.width = "0%";
    ocrProgressLabel.textContent = "Initializing OCR…";

    try {
      const worker = await Tesseract.createWorker("eng");
      await worker.setParameters({
        tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZ '-"
      });

      const runPass = async (canvas, psm, binarize) => {
        await worker.setParameters({ tessedit_pageseg_mode: psm });
        const imgUrl = preprocessCanvasForOcr(canvas, { binarize });
        const { data } = await worker.recognize(imgUrl);
        const text = cleanOcrText(data.text);
        const conf = Number(data.confidence) || 0;
        // Favor results that look like actual words (2+ chars) and higher confidence
        const score = text.length >= 2 ? conf : conf * 0.25;
        return { text, conf, score };
      };

      for (let k = 0; k < targetIndices.length; k++) {
        const idx = targetIndices[k];
        const cell = state.cells[idx];
        const pct = Math.round(((k + 1) / targetIndices.length) * 100);
        ocrProgressLabel.textContent = `Reading card ${k + 1} of ${targetIndices.length}…`;
        ocrProgressFill.style.width = `${pct}%`;

        let best = { text: "", conf: 0, score: -1 };

        // Pass 1: tight upright word band (grayscale contrast stretch)
        const tightBand = getWarpedCardRegion(idx, cell.snippetCrop || DEFAULT_SNIPPET_CROP);
        if (tightBand) {
          const r1 = await runPass(tightBand, "7", false);
          if (r1.score > best.score) best = r1;

          // Pass 2: same band with Otsu binarization if confidence isn't high yet
          if (best.conf < 78 || best.text.length < 2) {
            const r2 = await runPass(tightBand, "7", true);
            if (r2.score > best.score) best = r2;
          }
        }

        // Pass 3: broader lower half of the flattened whole card (PSM 6) if still uncertain
        if (best.conf < 72 || best.text.length < 2) {
          const lowerCard = getWarpedCardRegion(idx, { x: 0.04, y: 0.40, w: 0.92, h: 0.54 });
          if (lowerCard) {
            const r3 = await runPass(lowerCard, "6", false);
            if (r3.score > best.score) best = r3;
          }
        }

        cell.word = best.text || "";
      }

      await worker.terminate();
      ocrProgressLabel.textContent = "Done! Hide Photo Snippets or toggle Edit Mode to review words.";
      saveToStorage();
      renderAll();
    } catch (err) {
      console.error(err);
      ocrProgressLabel.textContent = "OCR failed — adjust card bounds and try again.";
    } finally {
      readSnippetsOcrBtn.disabled = false;
    }
  }

  function updateViewToggleLabel() {
    viewToggleBtn.textContent = state.showGrouped ? "Labeled Image" : "Grouped List";
  }

  function renderAll() {
    updateCounts();
    if (state.showGrouped) {
      if (labeledImageView) labeledImageView.classList.add("hidden");
      matrixView.classList.add("hidden");
      listView.classList.remove("hidden");
      renderGroupedList();
    } else {
      listView.classList.add("hidden");
      matrixView.classList.add("hidden");
      if (labeledImageView) labeledImageView.classList.remove("hidden");
      renderLabeledImage();
    }
  }

  function renderLabeledImage() {
    if (!labeledCanvas || !labeledOverlaySvg || !labeledStage || !labeledEmpty) return;

    if (!state.wordsImg || !wordsCanvas.width || !wordsCanvas.height) {
      labeledStage.classList.add("hidden");
      labeledEmpty.classList.remove("hidden");
      labeledOverlaySvg.innerHTML = "";
      return;
    }

    labeledEmpty.classList.add("hidden");
    labeledStage.classList.remove("hidden");

    if (labeledCanvas.width !== wordsCanvas.width || labeledCanvas.height !== wordsCanvas.height) {
      labeledCanvas.width = wordsCanvas.width;
      labeledCanvas.height = wordsCanvas.height;
    }
    const ctx = labeledCanvas.getContext("2d");
    ctx.clearRect(0, 0, labeledCanvas.width, labeledCanvas.height);
    ctx.drawImage(wordsCanvas, 0, 0);

    const alpha = state.overlayOpacity ?? 0.42;
    const roleFill = {
      red: `rgba(220, 38, 38, ${alpha})`,
      blue: `rgba(37, 99, 235, ${alpha})`,
      neutral: `rgba(214, 195, 165, ${alpha})`,
      assassin: `rgba(17, 24, 39, ${Math.min(0.85, alpha + 0.12)})`
    };
    const roleStroke = {
      red: "#ef4444",
      blue: "#3b82f6",
      neutral: "#f5e6cf",
      assassin: "#f9fafb"
    };
    const roleShort = {
      red: "R",
      blue: "B",
      neutral: "N",
      assassin: "☠"
    };

    const fallbackQuads = state.wordsCardMode === "cards" && state.wordsCardQuads.length > 0
      ? state.wordsCardQuads
      : buildGridCardQuads();

    const ns = "http://www.w3.org/2000/svg";
    labeledOverlaySvg.innerHTML = "";

    state.cells.forEach((cell, idx) => {
      const corners = cell.cardQuad || fallbackQuads[idx]?.corners;
      if (!corners || corners.length !== 4) return;

      const pts = corners.map((p) => `${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`).join(" ");
      const poly = document.createElementNS(ns, "polygon");
      poly.setAttribute("points", pts);
      poly.setAttribute("class", `labeled-poly ${cell.role}${cell.revealed && !state.editMode ? " revealed" : ""}`);
      poly.setAttribute("fill", roleFill[cell.role] || roleFill.neutral);
      poly.setAttribute("stroke", roleStroke[cell.role] || roleStroke.neutral);

      const title = document.createElementNS(ns, "title");
      title.textContent = `#${idx + 1} (${cell.role.toUpperCase()})${cell.word ? " — " + cell.word : ""}`;
      poly.appendChild(title);

      poly.addEventListener("click", () => {
        if (state.editMode) {
          const nextIdx = (ROLES.indexOf(cell.role) + 1) % ROLES.length;
          state.cells[idx].role = ROLES[nextIdx];
        } else {
          state.cells[idx].revealed = !state.cells[idx].revealed;
        }
        saveToStorage();
        renderAll();
      });

      labeledOverlaySvg.appendChild(poly);

      // Center badge showing color letter or checkmark when revealed
      const cx = (corners.reduce((s, p) => s + p.x, 0) / 4) * 100;
      const cy = (corners.reduce((s, p) => s + p.y, 0) / 4) * 100;
      const text = document.createElementNS(ns, "text");
      text.setAttribute("x", cx.toFixed(2));
      text.setAttribute("y", cy.toFixed(2));
      text.setAttribute("class", "labeled-badge");
      text.textContent = cell.revealed && !state.editMode ? "✓" : (roleShort[cell.role] || "");
      labeledOverlaySvg.appendChild(text);
    });
  }

  function updateCounts() {
    const totals = { red: 0, blue: 0, neutral: 0, assassin: 0 };
    const remaining = { red: 0, blue: 0, neutral: 0, assassin: 0 };

    for (const cell of state.cells) {
      totals[cell.role]++;
      if (!cell.revealed) remaining[cell.role]++;
    }

    countRed.textContent = `${remaining.red}/${totals.red}`;
    countBlue.textContent = `${remaining.blue}/${totals.blue}`;
    countNeutral.textContent = `${remaining.neutral}/${totals.neutral}`;
    countAssassin.textContent = `${remaining.assassin}/${totals.assassin}`;

    if (totals.red === 9 && totals.blue === 8) {
      starterBadge.textContent = "Red Starts";
      starterBadge.classList.remove("hidden");
    } else if (totals.blue === 9 && totals.red === 8) {
      starterBadge.textContent = "Blue Starts";
      starterBadge.classList.remove("hidden");
    } else {
      starterBadge.classList.add("hidden");
    }
  }

  function createEditableSnippet(cell, idx) {
    const stage = document.createElement("div");
    stage.className = "snippet-stage";

    const img = document.createElement("img");
    img.src = cell.snippet;
    img.alt = cell.word;
    img.className = "tile-snippet";
    img.draggable = false;
    stage.appendChild(img);

    if (cell.cardBox && state.wordsImg) {
      const crop = cell.snippetCrop || (cell.snippetCrop = { ...DEFAULT_SNIPPET_CROP });
      ["top", "right", "bottom", "left"].forEach((side) => {
        const edge = document.createElement("div");
        edge.className = `snippet-edge ${side}`;
        edge.title = `Drag ${side} edge to adjust snippet`;

        let dragging = false;
        let startX = 0, startY = 0;
        let startCrop = null;

        edge.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          dragging = true;
          startX = e.clientX;
          startY = e.clientY;
          startCrop = { ...crop };
          edge.setPointerCapture(e.pointerId);
          e.preventDefault();
        });

        edge.addEventListener("pointermove", (e) => {
          if (!dragging) return;
          const rect = stage.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;

          const dx = ((e.clientX - startX) / rect.width) * startCrop.w;
          const dy = ((e.clientY - startY) / rect.height) * startCrop.h;

          if (side === "top") {
            const bottom = startCrop.y + startCrop.h;
            const ny = Math.max(0, Math.min(bottom - 0.12, startCrop.y + dy));
            crop.y = ny;
            crop.h = bottom - ny;
          } else if (side === "bottom") {
            const ny2 = Math.max(startCrop.y + 0.12, Math.min(1, startCrop.y + startCrop.h + dy));
            crop.h = ny2 - startCrop.y;
          } else if (side === "left") {
            const right = startCrop.x + startCrop.w;
            const nx = Math.max(0, Math.min(right - 0.15, startCrop.x + dx));
            crop.x = nx;
            crop.w = right - nx;
          } else if (side === "right") {
            const nx2 = Math.max(startCrop.x + 0.15, Math.min(1, startCrop.x + startCrop.w + dx));
            crop.w = nx2 - startCrop.x;
          }

          recropCellSnippet(idx);
          img.src = state.cells[idx].snippet;
          e.preventDefault();
        });

        const stop = (e) => {
          if (!dragging) return;
          dragging = false;
          if (e.pointerId != null && edge.hasPointerCapture?.(e.pointerId)) {
            edge.releasePointerCapture(e.pointerId);
          }
        };
        edge.addEventListener("pointerup", stop);
        edge.addEventListener("pointercancel", stop);
        edge.addEventListener("click", (e) => e.stopPropagation());

        stage.appendChild(edge);
      });
    }

    return stage;
  }

  function renderMatrix() {
    matrixView.innerHTML = "";
    matrixView.style.gridTemplateColumns = `repeat(${state.keyCols || 5}, minmax(0, 1fr))`;
    state.cells.forEach((cell, idx) => {
      const tile = document.createElement("div");
      tile.className = `tile ${cell.role}${cell.revealed && !state.editMode ? " revealed" : ""}`;

      const roleTag = document.createElement("span");
      roleTag.className = "tile-role-tag";
      roleTag.textContent = ROLE_LABEL[cell.role];
      tile.appendChild(roleTag);

      if (state.editMode) {
        const input = document.createElement("input");
        input.type = "text";
        input.className = "tile-input";
        input.value = cell.word;
        input.addEventListener("input", (e) => {
          state.cells[idx].word = e.target.value.toUpperCase();
          saveToStorage();
        });
        input.addEventListener("click", (e) => e.stopPropagation());
        tile.appendChild(input);

        const cycleBtn = document.createElement("button");
        cycleBtn.type = "button";
        cycleBtn.className = "tile-cycle-btn";
        cycleBtn.textContent = `Color: ${cell.role}`;
        cycleBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const nextIdx = (ROLES.indexOf(cell.role) + 1) % ROLES.length;
          state.cells[idx].role = ROLES[nextIdx];
          saveToStorage();
          renderAll();
        });
        tile.appendChild(cycleBtn);

        if (state.showSnippets && cell.snippet) {
          tile.appendChild(createEditableSnippet(cell, idx));
        }
      } else {
        if (state.showSnippets && cell.snippet) {
          tile.appendChild(createEditableSnippet(cell, idx));
        } else {
          const wordEl = document.createElement("span");
          wordEl.className = "tile-word";
          wordEl.textContent = cell.word || "—";
          tile.appendChild(wordEl);
        }

        tile.addEventListener("click", () => {
          state.cells[idx].revealed = !state.cells[idx].revealed;
          saveToStorage();
          renderAll();
        });
      }

      matrixView.appendChild(tile);
    });
  }

  function renderGroupedList() {
    listView.innerHTML = "";
    const labels = {
      red: "Red Team",
      blue: "Blue Team",
      neutral: "Neutral",
      assassin: "Assassin"
    };

    ROLES.forEach((role) => {
      const col = document.createElement("div");
      col.className = "group-col";
      const items = state.cells
        .map((c, idx) => ({ ...c, idx }))
        .filter((c) => c.role === role);

      const h3 = document.createElement("h3");
      h3.innerHTML = `<span>${labels[role]}</span><span>${items.filter((i) => !i.revealed).length}/${items.length}</span>`;
      col.appendChild(h3);

      const ul = document.createElement("ul");
      items.forEach((item) => {
        const li = document.createElement("li");
        li.className = `group-item ${role}${item.revealed ? " revealed" : ""}`;
        if (state.showSnippets && item.snippet) {
          const img = document.createElement("img");
          img.src = item.snippet;
          img.alt = item.word || "Word card";
          img.className = "tile-snippet";
          li.appendChild(img);
        } else {
          li.textContent = item.word || "—";
        }
        li.addEventListener("click", () => {
          state.cells[item.idx].revealed = !state.cells[item.idx].revealed;
          saveToStorage();
          renderAll();
        });
        ul.appendChild(li);
      });
      col.appendChild(ul);
      listView.appendChild(col);
    });
  }

  function saveToStorage() {
    try {
      // Avoid storing huge base64 snippets in localStorage
      const light = state.cells.map(({ word, role, revealed }) => ({ word, role, revealed }));
      localStorage.setItem("wordFinderCNCompanionState", JSON.stringify(light));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem("wordFinderCNCompanionState");
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === 25) {
        state.cells = parsed.map((c) => ({
          word: String(c.word || ""),
          role: ROLES.includes(c.role) ? c.role : "neutral",
          revealed: Boolean(c.revealed),
          snippet: null
        }));
      }
    } catch (_) {
      // Ignore malformed data
    }
  }
})();
