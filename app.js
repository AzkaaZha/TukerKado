(() => {
  const TOTAL = 60;
  const QUESTIONS = Array.isArray(window.QUESTIONS) ? window.QUESTIONS : [];

  const gridEl = document.getElementById("grid");
  const remainingEl = document.getElementById("remainingCount");
  const currentEl = document.getElementById("currentNum");

  const btnSpin = document.getElementById("btnSpin");
  const btnReset = document.getElementById("btnReset");
  const btnFullscreen = document.getElementById("btnFullscreen");

  const overlay = document.getElementById("modalOverlay");
  const modal = overlay.querySelector(".modal");

  const modalNumberEl = document.getElementById("modalNumber");
  const modalQuestionEl = document.getElementById("modalQuestion");
  const modalBadgeEl = document.getElementById("modalBadge");

  const btnClose = document.getElementById("btnClose");
  const btnNext = document.getElementById("btnNext");

  const STORAGE_KEY = "tuker-kado-simple-v3";

  let state = {
    used: [],
    current: null
  };

  function loadState(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object"){
        state = { ...state, ...parsed };
        if (!Array.isArray(state.used)) state.used = [];
      }
    }catch(_){}
  }

  function saveState(){
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }catch(_){}
  }

  function isUsed(n){ return state.used.includes(n); }

  function getQuestion(n){
    const idx = n - 1;
    const q = QUESTIONS[idx];
    if (typeof q === "string" && q.trim()) return q.trim();
    return `Pertanyaan nomor ${n} (isi di questions.js)`;
  }

  function remainingNumbers(){
    const usedSet = new Set(state.used);
    const arr = [];
    for (let i=1; i<=TOTAL; i++){
      if (!usedSet.has(i)) arr.push(i);
    }
    return arr;
  }

  function pickRandomUnused(){
    const rem = remainingNumbers();
    if (rem.length === 0) return null;
    return rem[Math.floor(Math.random() * rem.length)];
  }

  function renderHeader(){
    remainingEl.textContent = `${remainingNumbers().length}/${TOTAL}`;
    currentEl.textContent = state.current ?? "—";
  }

  function createCard(n){
    const btn = document.createElement("button");
    btn.className = "card";
    btn.dataset.number = String(n);
    btn.setAttribute("aria-label", `Nomor ${n}`);

    if (isUsed(n)) btn.classList.add("used");
    if (state.current === n) btn.classList.add("highlight");

    const inner = document.createElement("div");
    inner.className = "card-inner";

    const front = document.createElement("div");
    front.className = "face front";
    front.textContent = String(n);

    const back = document.createElement("div");
    back.className = "face back";

    const mini = document.createElement("div");
    mini.className = "mini-q";
    mini.textContent = getQuestion(n);

    back.appendChild(mini);
    inner.appendChild(front);
    inner.appendChild(back);
    btn.appendChild(inner);

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openCard(n);
    });

    return btn;
  }

  function renderGrid(){
    gridEl.innerHTML = "";
    for (let i=1; i<=TOTAL; i++){
      gridEl.appendChild(createCard(i));
    }
  }

  function refresh(){
    renderHeader();
    renderGrid();
    saveState();
  }

  function openModal(){
    overlay.classList.add("open");
  }

  function closeModal(){
    overlay.classList.remove("open");
  }

  function openCard(n){
    state.current = n;
    if (!isUsed(n)) state.used.push(n);

    modalNumberEl.textContent = String(n);
    modalQuestionEl.textContent = getQuestion(n);
    modalBadgeEl.textContent = "Pertanyaan";

    openModal();
    refresh();
  }

  function spin(){
    const n = pickRandomUnused();
    if (n === null){
      alert("Semua nomor sudah keluar. Klik Reset untuk mulai lagi.");
      return;
    }
    openCard(n);
  }

  function resetAll(){
    const ok = confirm("Reset semua nomor? (Riwayat used akan hilang)");
    if (!ok) return;
    state.used = [];
    state.current = null;
    closeModal();
    refresh();
  }

  async function goFullscreen(){
    try{
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    }catch(_){
      alert("Kalau tombol fullscreen nggak bisa, pakai F11 ya 🙂");
    }
  }

  // ===== CLOSE HANDLERS (anti gagal) =====
  btnClose.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    closeModal();
  });

  // klik area gelap = tutup
  overlay.addEventListener("pointerdown", (e) => {
    if (e.target === overlay) closeModal();
  });

  // klik dalam modal jangan bubble
  modal.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
  });

  // ESC = tutup
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // buttons
  btnSpin.addEventListener("click", spin);
  btnNext.addEventListener("click", (e) => { e.preventDefault(); spin(); });
  btnReset.addEventListener("click", resetAll);
  btnFullscreen.addEventListener("click", goFullscreen);

  // init
  loadState();
  closeModal(); // pastiin awalnya ketutup
  refresh();
})();
