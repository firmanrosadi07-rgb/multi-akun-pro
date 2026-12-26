/* Multi Akun Pro — logika aplikasi (client-side saja, localStorage).
   Tidak ada server, tidak ada login, tidak ada kata sandi.
   Tombol "Buka Muse" hanya membuka https://muse.ai di tab baru. */

"use strict";

var LS_KEY = "multiAkunPro.v1";
var COST_PER_IMAGE = 20; // 1 gambar = 20 kredit
var MUSE_URL = "https://muse.ai";

/* ---------- Data contoh (sama seperti tangkapan layar) ---------- */
function seedData() {
  return {
    balance: 1250,
    accounts: [
      {
        id: "acc-1",
        name: "Muse 1",
        email: "muse1@gmail.com",
        active: true,
        used: 320,
        lastUsed: "12 Mei 2025",
        prompts: [
          { id: "p-1", title: "Foto produk kopi", text: "Foto produk kopi kemasan hitam di atas meja kayu, cahaya pagi dari jendela, latar belakang blur, gaya minimalis, fotorealistik." },
          { id: "p-2", title: "Poster promo emas", text: "Poster promo ungu gelap dengan aksen emas, teks besar di tengah, nuansa mewah, tanpa wajah orang." }
        ]
      },
      {
        id: "acc-2",
        name: "Muse 2",
        email: "muse2@gmail.com",
        active: true,
        used: 180,
        lastUsed: "10 Mei 2025",
        prompts: [
          { id: "p-3", title: "Gambar kucing Oyen", text: "Kucing oranye gemuk duduk di tepi jalan desa sore hari, ekspresi lucu, gaya kartun 3D, warna hangat." }
        ]
      },
      {
        id: "acc-3",
        name: "Muse 3",
        email: "muse3@gmail.com",
        active: false,
        used: 75,
        lastUsed: "08 Mei 2025",
        prompts: []
      }
    ],
    history: [
      { id: "h-1", ts: "2025-05-08T09:12:00", account: "Semua Akun", desc: "Top up awal 1.250 kredit", credits: 1250 },
      { id: "h-2", ts: "2025-05-08T14:20:00", account: "Muse 3", desc: "Buat gambar AI", credits: -75 },
      { id: "h-3", ts: "2025-05-10T11:05:00", account: "Muse 2", desc: "Buat gambar AI", credits: -180 },
      { id: "h-4", ts: "2025-05-12T16:40:00", account: "Muse 1", desc: "Buat gambar AI", credits: -320 }
    ]
  };
}

/* ---------- State ---------- */
function load() {
  try {
    var raw = localStorage.getItem(LS_KEY);
    if (!raw) return seedData();
    var data = JSON.parse(raw);
    if (!data || !Array.isArray(data.accounts) || typeof data.balance !== "number") return seedData();
    if (!Array.isArray(data.history)) data.history = [];
    return data;
  } catch (e) {
    return seedData();
  }
}

function save() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  } catch (e) {
    showToast("Gagal menyimpan data di perangkat ini.");
  }
}

var state = load();

/* ---------- Util ---------- */
function $(id) { return document.getElementById(id); }

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmt(n) { return Number(n).toLocaleString("id-ID"); }

function fmtDate(iso) {
  var d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

function fmtTime(iso) {
  var d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

function todayId() {
  return new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

function uid(prefix) {
  return prefix + "-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e6).toString(36);
}

var toastTimer = null;
function showToast(msg) {
  var t = $("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
}

function imagesLeft() {
  return Math.floor(state.balance / COST_PER_IMAGE);
}

function findAccount(id) {
  for (var i = 0; i < state.accounts.length; i++) {
    if (state.accounts[i].id === id) return state.accounts[i];
  }
  return null;
}

/* ---------- Render ---------- */
function renderBalance() {
  $("balanceValue").textContent = fmt(state.balance);
  $("imagesHint").textContent = "Cukup untuk ± " + fmt(imagesLeft()) + " gambar";
  $("kreditBalance").textContent = fmt(state.balance);
  $("kreditImages").textContent = fmt(imagesLeft());
}

function renderAccounts() {
  var list = $("accountList");
  if (state.accounts.length === 0) {
    list.innerHTML = '<p class="empty-state">Belum ada akun. Ketuk "Tambah Akun Muse" untuk menambahkan akun pertama.</p>';
    return;
  }
  list.innerHTML = state.accounts.map(function (acc) {
    var statusHtml = acc.active
      ? '<span class="status active">● Aktif</span>'
      : '<span class="status inactive">● Tidak Aktif</span>';
    var promptsHtml = "";
    if (acc.prompts.length === 0) {
      promptsHtml = '<p class="empty-note">Belum ada prompt tersimpan untuk akun ini.</p>';
    } else {
      promptsHtml = acc.prompts.map(function (p) {
        return '<div class="prompt-item">' +
          '<div class="prompt-title"><span>' + esc(p.title) + '</span>' +
          '<button type="button" data-del-prompt="' + p.id + '" data-acc="' + acc.id + '" aria-label="Hapus prompt" title="Hapus prompt">×</button></div>' +
          '<p class="prompt-text">' + esc(p.text) + '</p>' +
          '<div class="prompt-btns">' +
          '<button type="button" class="btn-mini ghost" data-copy-prompt="' + p.id + '" data-acc="' + acc.id + '">Salin Prompt</button>' +
          '<button type="button" class="btn-mini" data-use-prompt="' + p.id + '" data-acc="' + acc.id + '">Pakai −' + COST_PER_IMAGE + ' kredit</button>' +
          '</div></div>';
      }).join("");
    }
    return '<article class="account-card' + (acc.active ? "" : " inactive") + '" data-acc-id="' + acc.id + '">' +
      '<div class="acc-top">' +
      '<div class="acc-icon" aria-hidden="true">M</div>' +
      '<div class="acc-info">' +
      '<div class="acc-name">' + esc(acc.name) + " " + statusHtml + "</div>" +
      '<div class="acc-email">' + esc(acc.email) + "</div>" +
      "</div>" +
      '<button type="button" class="menu-btn" data-menu="' + acc.id + '" aria-label="Menu akun">⋮</button>' +
      "</div>" +
      '<div class="acc-bottom">' +
      '<span class="usage-pill">⚡ Terpakai ' + fmt(acc.used) + " kredit • " + esc(acc.lastUsed) + "</span>" +
      '<a class="btn-open" href="' + MUSE_URL + '" target="_blank" rel="noopener">Buka Muse <span class="arrow">→</span></a>' +
      "</div>" +
      '<div class="acc-actions">' +
      '<button type="button" class="btn-mini" data-generate="' + acc.id + '">Buat gambar −' + COST_PER_IMAGE + " kredit</button>" +
      '<button type="button" class="btn-mini ghost" data-toggle-prompts="' + acc.id + '">Prompt (' + acc.prompts.length + ")</button>" +
      "</div>" +
      '<div class="prompt-list" id="prompts-' + acc.id + '" hidden>' +
      promptsHtml +
      '<button type="button" class="btn-mini ghost" data-add-prompt="' + acc.id + '">+ Tambah Prompt</button>' +
      "</div>" +
      "</article>";
  }).join("");
}

function renderHistory() {
  var totalOut = 0, totalIn = 0;
  state.history.forEach(function (h) {
    if (h.credits < 0) totalOut += -h.credits; else totalIn += h.credits;
  });
  $("historySummary").innerHTML =
    '<div class="summary-chip"><span>Total terpakai</span><strong class="out">' + fmt(totalOut) + "</strong></div>" +
    '<div class="summary-chip"><span>Total top up</span><strong class="in">' + fmt(totalIn) + "</strong></div>";

  var list = $("historyList");
  if (state.history.length === 0) {
    list.innerHTML = '<p class="empty-state">Belum ada riwayat. Pemakaian dan top up kredit akan tercatat di sini.</p>';
    return;
  }
  var sorted = state.history.slice().sort(function (a, b) {
    return new Date(b.ts) - new Date(a.ts);
  });
  list.innerHTML = sorted.map(function (h) {
    var isIn = h.credits >= 0;
    return '<div class="history-item' + (isIn ? " topup" : "") + '">' +
      '<div class="history-icon">' + (isIn ? "+" : "−") + "</div>" +
      '<div class="history-body">' +
      '<div class="history-desc">' + esc(h.desc) + "</div>" +
      '<div class="history-meta">' + esc(h.account) + " • " + fmtDate(h.ts) + (fmtTime(h.ts) ? " " + fmtTime(h.ts) : "") + "</div>" +
      "</div>" +
      '<div class="history-amount ' + (isIn ? "pos" : "neg") + '">' + (isIn ? "+" : "−") + fmt(Math.abs(h.credits)) + "</div>" +
      "</div>";
  }).join("");
}

function renderProfile() {
  var totalUsed = 0;
  state.accounts.forEach(function (a) { totalUsed += a.used; });
  $("profileAccounts").textContent = state.accounts.length;
  $("profileUsed").textContent = fmt(totalUsed) + " kredit";
  $("profileBalance").textContent = fmt(state.balance) + " kredit";
}

function renderAll() {
  renderBalance();
  renderAccounts();
  renderHistory();
  renderProfile();
}

/* ---------- Navigasi ---------- */
function switchView(name) {
  document.querySelectorAll(".view").forEach(function (v) { v.classList.remove("active"); });
  var view = $("view-" + name);
  if (view) view.classList.add("active");
  document.querySelectorAll(".nav-item").forEach(function (b) {
    b.classList.toggle("active", b.getAttribute("data-view") === name);
  });
  window.scrollTo(0, 0);
}

document.querySelectorAll(".nav-item").forEach(function (btn) {
  btn.addEventListener("click", function () {
    switchView(btn.getAttribute("data-view"));
  });
});

/* ---------- Modal ---------- */
function openModal(id) { $(id).hidden = false; }
function closeModal(el) {
  var m = el.closest(".modal");
  if (m) m.hidden = true;
}
document.querySelectorAll("[data-close]").forEach(function (b) {
  b.addEventListener("click", function () { closeModal(b); });
});
document.querySelectorAll(".modal").forEach(function (m) {
  m.addEventListener("click", function (e) {
    if (e.target === m) m.hidden = true;
  });
});

/* ---------- Kredit ---------- */
function addHistory(account, desc, credits) {
  state.history.push({
    id: uid("h"),
    ts: new Date().toISOString(),
    account: account,
    desc: desc,
    credits: credits
  });
}

function topUp(amount, label) {
  if (!amount || amount <= 0) {
    showToast("Jumlah kredit tidak valid.");
    return;
  }
  state.balance += amount;
  addHistory("Semua Akun", label || ("Top up " + fmt(amount) + " kredit"), amount);
  save();
  renderAll();
  showToast("Berhasil! Saldo bertambah " + fmt(amount) + " kredit.");
}

document.querySelectorAll(".package").forEach(function (btn) {
  btn.addEventListener("click", function () {
    var amount = parseInt(btn.getAttribute("data-amount"), 10);
    topUp(amount, "Top up paket " + fmt(amount) + " kredit");
  });
});

$("manualTopupBtn").addEventListener("click", function () {
  var amount = parseInt($("manualAmount").value, 10);
  if (!amount || amount <= 0) {
    showToast("Masukkan jumlah kredit yang benar.");
    return;
  }
  topUp(amount, "Top up manual " + fmt(amount) + " kredit");
  $("manualAmount").value = "";
});

$("topupBtn").addEventListener("click", function () { switchView("kredit"); });

$("editBalanceBtn").addEventListener("click", function () {
  $("balanceInput").value = state.balance;
  openModal("balanceModal");
});

$("balanceForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var val = parseInt($("balanceInput").value, 10);
  if (isNaN(val) || val < 0) {
    showToast("Saldo tidak valid.");
    return;
  }
  state.balance = val;
  save();
  renderAll();
  closeModal($("balanceForm"));
  showToast("Saldo diubah menjadi " + fmt(val) + " kredit.");
});

/* ---------- Akun ---------- */
function openAccountModal(acc) {
  if (acc) {
    $("accountModalTitle").textContent = "Ubah Akun";
    $("accountId").value = acc.id;
    $("accountName").value = acc.name;
    $("accountEmail").value = acc.email;
    $("accountStatus").value = acc.active ? "aktif" : "tidak";
  } else {
    $("accountModalTitle").textContent = "Tambah Akun";
    $("accountId").value = "";
    $("accountName").value = "";
    $("accountEmail").value = "";
    $("accountStatus").value = "aktif";
  }
  openModal("accountModal");
}

$("addAccountBtn").addEventListener("click", function () { openAccountModal(null); });
$("addAccountBtnTop").addEventListener("click", function () { openAccountModal(null); });

$("accountForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var id = $("accountId").value;
  var name = $("accountName").value.trim();
  var email = $("accountEmail").value.trim();
  var active = $("accountStatus").value === "aktif";
  if (!name || !email) {
    showToast("Nama dan email wajib diisi.");
    return;
  }
  if (id) {
    var acc = findAccount(id);
    if (acc) {
      acc.name = name;
      acc.email = email;
      acc.active = active;
      showToast("Akun " + name + " berhasil diubah.");
    }
  } else {
    state.accounts.push({
      id: uid("acc"),
      name: name,
      email: email,
      active: active,
      used: 0,
      lastUsed: todayId(),
      prompts: []
    });
    showToast("Akun " + name + " berhasil ditambahkan.");
  }
  save();
  renderAll();
  closeModal($("accountForm"));
});

function deleteAccount(id) {
  var acc = findAccount(id);
  if (!acc) return;
  if (!window.confirm('Hapus akun "' + acc.name + '" beserta semua prompt-nya?')) return;
  state.accounts = state.accounts.filter(function (a) { return a.id !== id; });
  save();
  renderAll();
  showToast("Akun " + acc.name + " dihapus.");
}

/* Menu ⋮ per akun */
function closeAllMenus() {
  document.querySelectorAll(".menu-pop").forEach(function (m) { m.remove(); });
}

function openMenu(accId, anchorBtn) {
  closeAllMenus();
  var acc = findAccount(accId);
  if (!acc) return;
  var pop = document.createElement("div");
  pop.className = "menu-pop";
  pop.innerHTML =
    '<button type="button" data-menu-edit>Ubah akun</button>' +
    '<button type="button" data-menu-toggle>' + (acc.active ? "Nonaktifkan" : "Aktifkan") + "</button>" +
    '<button type="button" class="danger-item" data-menu-del>Hapus akun</button>';
  anchorBtn.closest(".account-card").appendChild(pop);
  pop.querySelector("[data-menu-edit]").addEventListener("click", function () {
    closeAllMenus();
    openAccountModal(acc);
  });
  pop.querySelector("[data-menu-toggle]").addEventListener("click", function () {
    acc.active = !acc.active;
    save();
    renderAll();
    showToast(acc.name + (acc.active ? " diaktifkan." : " dinonaktifkan."));
  });
  pop.querySelector("[data-menu-del]").addEventListener("click", function () {
    closeAllMenus();
    deleteAccount(accId);
  });
}

document.addEventListener("click", function (e) {
  if (!e.target.closest(".menu-pop") && !e.target.closest("[data-menu]")) closeAllMenus();
});

/* ---------- Pemakaian kredit ---------- */
function useCredits(acc, desc) {
  if (!acc.active) {
    showToast(acc.name + " tidak aktif. Aktifkan dulu akunnya.");
    return false;
  }
  if (state.balance < COST_PER_IMAGE) {
    showToast("Kredit tidak cukup. Silakan top up dulu.");
    return false;
  }
  state.balance -= COST_PER_IMAGE;
  acc.used += COST_PER_IMAGE;
  acc.lastUsed = todayId();
  addHistory(acc.name, desc, -COST_PER_IMAGE);
  save();
  renderAll();
  return true;
}

/* ---------- Prompt ---------- */
function openPromptModal(accId) {
  var acc = findAccount(accId);
  if (!acc) return;
  $("promptModalTitle").textContent = "Tambah Prompt — " + acc.name;
  $("promptAccountId").value = accId;
  $("promptTitle").value = "";
  $("promptText").value = "";
  openModal("promptModal");
}

$("promptForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var acc = findAccount($("promptAccountId").value);
  if (!acc) return;
  var title = $("promptTitle").value.trim();
  var text = $("promptText").value.trim();
  if (!title || !text) {
    showToast("Judul dan isi prompt wajib diisi.");
    return;
  }
  acc.prompts.push({ id: uid("p"), title: title, text: text });
  save();
  renderAll();
  // Buka kembali daftar prompt akun tersebut
  var list = $("prompts-" + acc.id);
  if (list) list.hidden = false;
  closeModal($("promptForm"));
  showToast("Prompt disimpan di " + acc.name + ".");
});

function copyText(text, done) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
  } else {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    done(ok);
  }
}

/* ---------- Delegasi klik di daftar akun ---------- */
$("accountList").addEventListener("click", function (e) {
  var t = e.target;

  var menuBtn = t.closest("[data-menu]");
  if (menuBtn) {
    e.stopPropagation();
    openMenu(menuBtn.getAttribute("data-menu"), menuBtn);
    return;
  }

  var genBtn = t.closest("[data-generate]");
  if (genBtn) {
    var acc = findAccount(genBtn.getAttribute("data-generate"));
    if (acc && useCredits(acc, "Buat gambar AI")) {
      showToast("Gambar dibuat dengan " + acc.name + " (−" + COST_PER_IMAGE + " kredit).");
    }
    return;
  }

  var togBtn = t.closest("[data-toggle-prompts]");
  if (togBtn) {
    var list = $("prompts-" + togBtn.getAttribute("data-toggle-prompts"));
    if (list) list.hidden = !list.hidden;
    return;
  }

  var addPBtn = t.closest("[data-add-prompt]");
  if (addPBtn) {
    openPromptModal(addPBtn.getAttribute("data-add-prompt"));
    return;
  }

  var copyBtn = t.closest("[data-copy-prompt]");
  if (copyBtn) {
    var accC = findAccount(copyBtn.getAttribute("data-acc"));
    var p = accC ? accC.prompts.find(function (x) { return x.id === copyBtn.getAttribute("data-copy-prompt"); }) : null;
    if (p) {
      copyText(p.text, function (ok) {
        showToast(ok ? "Prompt disalin ke clipboard." : "Gagal menyalin prompt.");
      });
    }
    return;
  }

  var useBtn = t.closest("[data-use-prompt]");
  if (useBtn) {
    var accU = findAccount(useBtn.getAttribute("data-acc"));
    var pU = accU ? accU.prompts.find(function (x) { return x.id === useBtn.getAttribute("data-use-prompt"); }) : null;
    if (accU && pU && useCredits(accU, 'Pakai prompt "' + pU.title + '"')) {
      copyText(pU.text, function () {});
      showToast("Prompt disalin dan dipakai (−" + COST_PER_IMAGE + " kredit).");
    }
    return;
  }

  var delBtn = t.closest("[data-del-prompt]");
  if (delBtn) {
    var accD = findAccount(delBtn.getAttribute("data-acc"));
    var pid = delBtn.getAttribute("data-del-prompt");
    if (accD && window.confirm("Hapus prompt ini?")) {
      accD.prompts = accD.prompts.filter(function (x) { return x.id !== pid; });
      save();
      renderAll();
      var listD = $("prompts-" + accD.id);
      if (listD) listD.hidden = false;
      showToast("Prompt dihapus.");
    }
    return;
  }
});

/* ---------- Riwayat & Profil ---------- */
$("clearHistoryBtn").addEventListener("click", function () {
  if (!window.confirm("Hapus semua riwayat pemakaian kredit? Saldo dan akun tidak berubah.")) return;
  state.history = [];
  save();
  renderAll();
  showToast("Riwayat dihapus.");
});

$("wipeBtn").addEventListener("click", function () {
  if (!window.confirm("Hapus SEMUA data aplikasi (akun, prompt, riwayat, saldo)?")) return;
  if (!window.confirm("Yakin? Data akan dikembalikan ke data contoh awal dan tidak bisa dibatalkan.")) return;
  try { localStorage.removeItem(LS_KEY); } catch (e) { /* abaikan */ }
  state = seedData();
  save();
  renderAll();
  switchView("beranda");
  showToast("Semua data dihapus. Aplikasi kembali ke data contoh.");
});

/* ---------- Lainnya ---------- */
$("bellBtn").addEventListener("click", function () {
  showToast("Tidak ada notifikasi baru.");
});

/* ---------- Mulai ---------- */
renderAll();
