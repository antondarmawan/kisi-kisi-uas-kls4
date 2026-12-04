/* Kisi-Kisi UAS Ganjil Kelas 4 — aplikasi latihan soal
   Alur: Beranda (pilih mapel) → Kerjakan semua soal (tanpa kunci) → FINISH!
         → Lihat Hasil Akhir (nilai + kunci jawaban) → Home */
(() => {
  "use strict";

  const $app = document.getElementById("app");
  const STORE_KEY = "kisi4-nilai-v2";
  const LETTERS = ["A", "B", "C", "D", "E"];
  const TYPE_LABEL = { pg: "Pilihan Ganda", isian: "Isian Singkat", uraian: "Uraian" };
  // Urutan tombol mapel di beranda (sesuai brief)
  const ORDER = ["pkn", "indo", "pai", "mtk", "ipas", "sunda", "arab", "inggris"];
  const BUTTON_NAME = {
    pkn: "PKN", indo: "Bahasa Indonesia", pai: "Pendidikan Agama Islam",
    mtk: "Matematika", ipas: "IPAS", sunda: "Bahasa Sunda", arab: "Bahasa Arab", inggris: "Bahasa Inggris",
  };

  /* ---------------- Storage (aman jika diblokir) ---------------- */
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; } },
    set(v) { try { localStorage.setItem(STORE_KEY, JSON.stringify(v)); } catch { /* abaikan */ } },
  };

  /* ---------------- State ---------------- */
  const state = { screen: "home", quiz: null };
  const subject = (id) => SUBJECTS.find((s) => s.id === id);

  /* ---------------- Ikon & ilustrasi ---------------- */
  const ICON = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };
  const ico = (name, size = 16) => ICON[name].replace("<svg", `<svg width="${size}" height="${size}"`);

  function blobHome() {
    return `<svg class="blob" viewBox="0 0 400 300" aria-hidden="true">
      <path d="M0 300V205C0 92 90 8 200 8s200 84 200 197v95z" fill="var(--yellow)"/>
      <path d="M128 92q14-8 28 0M196 86q14-8 28 0" stroke="var(--ink)" stroke-width="7" stroke-linecap="round" fill="none"/>
      <circle cx="128" cy="138" r="12" fill="#fff6c9"/><circle cx="196" cy="138" r="12" fill="#fff6c9"/>
      <circle cx="140" cy="126" r="10" fill="var(--ink)"/><circle cx="208" cy="126" r="10" fill="var(--ink)"/>
      <path d="M170 182q40 10 74-22" stroke="var(--ink)" stroke-width="7" stroke-linecap="round" fill="none"/>
    </svg>`;
  }

  function face(mood = "happy") {
    const mouth = {
      happy: '<path d="M70 72q14 8 26-6" stroke="#161616" stroke-width="3.5" stroke-linecap="round" fill="none"/>',
      big: '<path d="M68 68q14 18 28 0z" fill="#161616"/>',
      calm: '<path d="M73 72h18" stroke="#161616" stroke-width="3.5" stroke-linecap="round"/>',
      sad: '<path d="M71 76q12-9 24 0" stroke="#161616" stroke-width="3.5" stroke-linecap="round" fill="none"/>',
    }[mood];
    const brows = mood === "sad"
      ? '<path d="M62 48l10-5M92 43l10 5" stroke="#161616" stroke-width="3" stroke-linecap="round"/>'
      : '<path d="M62 46q6-4 12 0M88 46q6-4 12 0" stroke="#161616" stroke-width="3" stroke-linecap="round" fill="none"/>';
    return `${brows}<circle cx="70" cy="56" r="4" fill="#161616"/><circle cx="92" cy="56" r="4" fill="#161616"/>${mouth}`;
  }

  function mascot(mood = "happy", cls = "mascot") {
    return `<svg class="${cls}" viewBox="0 0 160 200" aria-hidden="true">
      <path d="M33 98c-14 14-18 30-12 46M127 98c14 14 18 30 12 46" stroke="#161616" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M62 146v44h-8M98 146v44h8" stroke="#161616" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="body" d="M30 72C30 34 54 10 80 10s50 24 50 62v62c0 12-10 16-17 8-7 9-16 10-24 3-7 7-17 7-24 0-8 7-17 6-24-3-7 8-17 4-17-8z" fill="var(--yellow)"/>
      ${face(mood)}
    </svg>`;
  }

  const sparkle = (x, y, s, fill) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0-12l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="${fill}"/>`;

  /* ---------------- Util ---------------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function norm(s) {
    return String(s)
      .toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[ً-ْٰـ]/g, "")       // harakat & tatweel
      .replace(/[آأإٱ]/g, "ا")  // variasi alif → ا
      .replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/\brp\.?\s*/g, "")
      .replace(/[^a-z0-9\/,؀-ۿ ]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/(\d) (\d{3})\b/g, "$1$2");
  }
  const isArabic = (s) => /[؀-ۿ]/.test(s);

  function checkIsian(input, accepted) {
    const n = norm(input);
    if (!n) return false;
    return accepted.some((a) => {
      const na = norm(a);
      return n === na || n.replace(/ /g, "") === na.replace(/ /g, "") ||
        (na.length > 5 && n.includes(na) && n.length <= na.length + 12);
    });
  }

  function hasKeyword(nText, kw) {
    const nk = norm(kw);
    if (!nk) return false;
    if (isArabic(nk) || nk.length > 4) return nText.includes(nk) || nText.replace(/ /g, "").includes(nk.replace(/ /g, ""));
    return (` ${nText} `).includes(` ${nk} `);
  }

  /** Nilai 1 soal: 0..1 */
  function grade(q, given) {
    if (given == null || given === "") return 0;
    if (q.t === "pg") return given === q.a ? 1 : 0;
    if (q.t === "isian") return checkIsian(given, q.a) ? 1 : 0;
    // uraian
    if (q.minWords) {
      const words = String(given).trim().split(/\s+/).filter(Boolean).length;
      return Math.min(words / q.minWords, 1);
    }
    const nText = norm(given).replace(/,(?!\d)/g, " ").replace(/\s+/g, " ");
    const hit = (q.k || []).filter((group) => group.some((kw) => hasKeyword(nText, kw))).length;
    return Math.min(hit / (q.need || q.k.length), 1);
  }

  const isAnswered = (v) => v != null && String(v).trim() !== "";

  function verdict(score) {
    if (score >= 100) return { text: "WELL DONE!", mood: "big" };
    if (score >= 80) return { text: "GOOD JOB!", mood: "happy" };
    if (score >= 70) return { text: "HMM NOT BAD..", mood: "calm" };
    return { text: "BELAJAR LAGI YAA!", mood: "sad" };
  }

  /* ---------------- Navigasi ---------------- */
  function go(screen) {
    state.screen = screen;
    render();
    window.scrollTo(0, 0);
  }

  function startQuiz(id) {
    const s = subject(id);
    state.quiz = { subjectId: id, i: 0, answers: new Array(s.soal.length).fill(null), storyOpen: false, warn: false };
    go("quiz");
  }

  /* ---------------- Screens ---------------- */
  function vHome() {
    const scores = store.get();
    const buttons = ORDER.map(subject).filter(Boolean).map((s) => {
      const last = scores[s.id];
      return `<li><button class="pill-row" data-subject="${s.id}">
        <span class="label">${BUTTON_NAME[s.id] || s.nama}
          <span class="meta">${s.soal.length} soal${last != null ? ` · nilai terakhir ${last}` : ""}</span></span>
        <span class="badge" aria-hidden="true">${ico("next", 18)}</span>
      </button></li>`;
    }).join("");
    return {
      bg: "orange",
      html: `<section class="screen home2">
        <div class="home-hero">
          <div class="brand">
            <h1 class="display">Kisi-Kisi<sup>®</sup></h1>
            <p class="tagline">Ujian Akhir Semester Ganjil<br>Kelas 4</p>
          </div>
          ${blobHome()}
        </div>
        <div class="panel home-panel">
          <h2 class="display h2">Pilih soal</h2>
          <p class="sub" style="margin-top:-4px">Kerjakan semua soal sampai selesai, ya!</p>
          <ul class="pills" aria-label="Pilihan mata pelajaran">${buttons}</ul>
        </div>
      </section>`,
    };
  }

  function vQuiz() {
    const z = state.quiz;
    const s = subject(z.subjectId);
    const total = s.soal.length;
    const q = s.soal[z.i];
    const given = z.answers[z.i];
    const answered = z.answers.filter(isAnswered).length;
    const pct = Math.round((answered / total) * 100);
    const isLast = z.i === total - 1;

    let body = "";
    if (q.t === "pg") {
      const opts = q.o.map((o, k) => `<button class="opt ${given === k ? "selected" : ""}" data-opt="${k}" aria-pressed="${given === k}">
          <span class="key">${LETTERS[k]}</span><span>${o}</span></button>`).join("");
      const short = q.o.every((o) => o.replace(/<[^>]+>/g, "").length < 26);
      body = `<div class="options ${short ? "grid2" : ""}" role="group" aria-label="Pilihan jawaban">${opts}</div>`;
    } else if (q.t === "isian") {
      body = `<input class="field" data-answer autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tulis jawabanmu…" value="${esc(given || "")}" aria-label="Jawaban isian singkat" />`;
    } else {
      body = `<textarea class="field" data-answer placeholder="Tulis jawabanmu di sini…" aria-label="Jawaban uraian">${esc(given || "")}</textarea>`;
    }

    const dots = s.soal.map((_, k) =>
      `<button class="dot ${isAnswered(z.answers[k]) ? "done" : ""} ${k === z.i ? "current" : ""}" data-jump="${k}" aria-label="Soal ${k + 1}${isAnswered(z.answers[k]) ? " (sudah diisi)" : ""}">${k + 1}</button>`
    ).join("");

    const missing = z.answers.map((a, k) => (isAnswered(a) ? null : k + 1)).filter(Boolean);
    const warn = z.warn && missing.length ? `<div class="warn" role="alert">
        <strong>Masih ada ${missing.length} soal yang belum diisi:</strong>
        <span>${missing.slice(0, 15).join(", ")}${missing.length > 15 ? ", …" : ""}</span>
        <div class="actions"><button class="btn ink small" data-jump="${missing[0] - 1}">Isi soal no. ${missing[0]}</button>
        <button class="btn paper small" data-action="finish-anyway">Tetap selesai</button></div>
      </div>` : "";

    const story = s.bacaan ? `<button class="btn paper small story-toggle" data-action="story">📖 ${z.storyOpen ? "Tutup bacaan" : "Baca cerita"}</button>
      ${z.storyOpen ? `<div class="bacaan story">${s.bacaan}</div>` : ""}` : "";

    return {
      bg: "cream",
      html: `<section class="screen quiz">
        <div class="topbar">
          <button class="icon-btn" data-action="quit" aria-label="Kembali ke beranda">${ICON.close}</button>
          <div class="mid">${esc(BUTTON_NAME[s.id] || s.nama)}</div>
          <span class="counter">${z.i + 1}/${total}</span>
        </div>
        <div class="progress" role="progressbar" aria-label="Soal terisi" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
        ${story}
        <div class="qhead"><span class="type-chip t-${q.t}">${TYPE_LABEL[q.t]}</span><span class="materi">Soal no. ${z.i + 1}</span></div>
        <div class="question">${q.q}</div>
        ${body}
        <div class="qnav">
          <button class="btn paper" data-action="prev" ${z.i === 0 ? "disabled" : ""}>${ico("back")} Sebelumnya</button>
          ${isLast
            ? `<button class="btn ink" data-action="finish">Selesai ${ico("next")}</button>`
            : `<button class="btn ink" data-action="next">Berikutnya ${ico("next")}</button>`}
        </div>
        ${warn}
        <div class="dots-wrap">
          <p class="dots-title">${answered} dari ${total} soal sudah diisi</p>
          <nav class="dots" aria-label="Nomor soal">${dots}</nav>
        </div>
      </section>`,
    };
  }

  function vFinish() {
    const s = subject(state.quiz.subjectId);
    return {
      bg: "yellow",
      html: `<section class="screen finish">
        <svg class="finish-stars" viewBox="0 0 300 120" aria-hidden="true">
          ${sparkle(30, 40, 1.4, "var(--paper)")}${sparkle(260, 30, 1.1, "var(--pink)")}${sparkle(240, 100, .8, "var(--paper)")}${sparkle(70, 100, .9, "var(--pink)")}
        </svg>
        ${mascot("big", "mascot finish-mascot")}
        <h1 class="display finish-title">FINISH!</h1>
        <p class="sub">Hebat! Kamu sudah menyelesaikan soal ${esc(BUTTON_NAME[s.id] || s.nama)}.</p>
        <button class="btn ink big" data-action="result">LIHAT HASIL AKHIR</button>
      </section>`,
    };
  }

  // Uraian dianggap BENAR jika minimal separuh kata kunci yang diminta sudah ditulis
  const URAIAN_LULUS = 0.5;

  /** Nilai = jumlah benar ÷ jumlah soal × 100 (salah semua = 0, separuh = 50, benar semua = 100) */
  function computeResult() {
    const z = state.quiz;
    const s = subject(z.subjectId);
    const per = s.soal.map((q, k) => {
      const g = grade(q, z.answers[k]);
      return q.t === "uraian" ? (g >= URAIAN_LULUS ? 1 : 0) : g;
    });
    const total = s.soal.length;
    const benar = per.filter((p) => p === 1).length;
    let score = Math.round((benar / total) * 100);
    if (benar < total && score === 100) score = 99; // 100 hanya jika benar semua
    if (benar > 0 && score === 0) score = 1;        // 0 hanya jika salah semua
    return { per, score, benar, salah: total - benar, total };
  }

  function showAnswer(q, given) {
    if (!isAnswered(given)) return '<em class="muted">(tidak diisi)</em>';
    if (q.t === "pg") return `${LETTERS[given]}. ${q.o[given]}`;
    return esc(given);
  }
  function showKey(q) {
    if (q.t === "pg") return `${LETTERS[q.a]}. ${q.o[q.a]}`;
    if (q.t === "isian") return esc(q.a[0]) + (q.a.length > 1 ? ` <span class="muted">(boleh juga: ${q.a.slice(1, 4).map(esc).join(", ")})</span>` : "");
    return esc(q.a);
  }

  function vResult() {
    const z = state.quiz;
    const s = subject(z.subjectId);
    const r = z.result;
    const v = verdict(r.score);
    const cards = s.soal.map((q, k) => {
      const p = r.per[k];
      const status = p === 1 ? ["ok", "BENAR"] : ["bad", "SALAH"];
      return `<article class="rcard ${status[0]}">
        <div class="rtop"><span class="num">No. ${k + 1}</span><span class="type-chip t-${q.t}">${TYPE_LABEL[q.t]}</span><span class="status ${status[0]}">${status[1]}</span></div>
        <div class="rq">${q.q}</div>
        <div class="ra"><span class="lbl">Jawabanmu</span><div class="${status[0] === "ok" ? "" : "strike-soft"}">${showAnswer(q, z.answers[k])}</div></div>
        <div class="ra key"><span class="lbl">Kunci jawaban</span><div>${showKey(q)}</div></div>
        ${q.x && q.x !== q.a ? `<div class="ra tip">💡 ${q.x}</div>` : ""}
      </article>`;
    }).join("");

    return {
      bg: "cream",
      html: `<section class="screen result2">
        <div class="topbar">
          <button class="icon-btn" data-action="home" aria-label="Home">${ICON.home}</button>
          <div class="mid">Hasil Akhir · ${esc(BUTTON_NAME[s.id] || s.nama)}</div>
          <span style="width:40px"></span>
        </div>
        <div class="score-hero">
          <div class="score-ring">
            <svg viewBox="0 0 300 300" aria-hidden="true">
              ${sparkle(30, 40, 1.3, "var(--pink)")}${sparkle(268, 60, 1, "var(--yellow)")}${sparkle(262, 250, .8, "var(--pink)")}
              <circle cx="150" cy="150" r="118" fill="var(--pink)"/>
            </svg>
            <div class="score-num"><span class="display">${r.score}</span><small>Nilai</small></div>
          </div>
          <h1 class="display verdict v-${v.mood}">${v.text}</h1>
          <div class="stats">
            <span class="chip ok">✔ ${r.benar} benar dari ${r.total} soal</span>
            <span class="chip bad">✘ ${r.salah} salah</span>
          </div>
          <button class="btn ink big" data-action="home">${ico("home", 18)} HOME</button>
        </div>

        <div class="key-section">
          <h2 class="display h2">Kunci jawaban.</h2>
          <p class="sub">Lihat mana jawaban yang benar dan yang salah.</p>
          ${cards}
          <div class="actions" style="justify-content:center;margin:24px 0 8px">
            <button class="btn ink big" data-action="home">${ico("home", 18)} HOME</button>
            <button class="btn paper" data-subject="${s.id}">Ulangi soal ini</button>
          </div>
        </div>
      </section>`,
    };
  }

  /* ---------------- Render ---------------- */
  const VIEWS = { home: vHome, quiz: vQuiz, finish: vFinish, result: vResult };

  function render() {
    const v = (VIEWS[state.screen] || vHome)();
    $app.className = `app bg-${v.bg}`;
    $app.innerHTML = v.html;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue(`--${v.bg}`).trim() || "#FF6A2B";
  }

  /* ---------------- Interaksi ---------------- */
  function saveTyped() {
    const el = $app.querySelector("[data-answer]");
    if (el && state.quiz) state.quiz.answers[state.quiz.i] = el.value;
  }

  function moveTo(i) {
    saveTyped();
    state.quiz.i = i;
    state.quiz.warn = false;
    render();
    window.scrollTo(0, 0);
  }

  function finish(force) {
    saveTyped();
    const z = state.quiz;
    const missing = z.answers.filter((a) => !isAnswered(a)).length;
    if (missing && !force) { z.warn = true; render(); $app.querySelector(".warn")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    z.result = computeResult();
    const all = store.get();
    all[z.subjectId] = z.result.score;
    store.set(all);
    go("finish");
  }

  $app.addEventListener("click", (e) => {
    const el = e.target.closest("[data-subject],[data-opt],[data-jump],[data-action]");
    if (!el) return;
    const d = el.dataset;
    const z = state.quiz;

    if (d.subject) return startQuiz(d.subject);
    if (d.opt != null) { z.answers[z.i] = Number(d.opt); z.warn = false; return render(); }
    if (d.jump != null) return moveTo(Number(d.jump));

    switch (d.action) {
      case "prev": return moveTo(Math.max(0, z.i - 1));
      case "next": return moveTo(Math.min(subject(z.subjectId).soal.length - 1, z.i + 1));
      case "finish": return finish(false);
      case "finish-anyway": return finish(true);
      case "result": return go("result");
      case "story": saveTyped(); z.storyOpen = !z.storyOpen; return render();
      case "home": return go("home");
      case "quit": {
        saveTyped();
        const any = z.answers.some(isAnswered);
        if (!any || window.confirm("Kembali ke beranda? Jawaban yang sudah diisi akan hilang.")) go("home");
        return;
      }
    }
  });

  // Simpan jawaban isian/uraian saat diketik (tanpa render ulang supaya kursor tidak hilang)
  $app.addEventListener("input", (e) => {
    if (!e.target.matches("[data-answer]") || !state.quiz) return;
    const z = state.quiz;
    const was = isAnswered(z.answers[z.i]);
    z.answers[z.i] = e.target.value;
    const now = isAnswered(e.target.value);
    if (was !== now) {
      const dot = $app.querySelector(`.dot[data-jump="${z.i}"]`);
      dot?.classList.toggle("done", now);
      const n = z.answers.filter(isAnswered).length;
      const total = z.answers.length;
      const t = $app.querySelector(".dots-title"); if (t) t.textContent = `${n} dari ${total} soal sudah diisi`;
      const bar = $app.querySelector(".progress > span"); if (bar) bar.style.width = `${Math.round((n / total) * 100)}%`;
    }
  });

  // Enter pada isian singkat = soal berikutnya
  $app.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches("input[data-answer]")) {
      e.preventDefault();
      $app.querySelector('[data-action="next"],[data-action="finish"]')?.click();
    }
  });

  render();
})();
