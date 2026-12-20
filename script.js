/* ==========================================================
   Mimoza — etkileşimler
   Adres, koordinat ve telefonu buradan değiştirin.
   ========================================================== */
const PLACE_NAME = "Mimoza Mutfak & Kahve";
const ADDRESS = "Kıbrıs Şehitleri Caddesi, Alsancak, Konak, İzmir";
const LAT = 38.4371, LNG = 27.1427;   // Haritada tam nokta (isteğe bağlı)
const PHONE_DISPLAY = "0232 444 00 00";
const PHONE_TEL = "+902324440000";

/* Saatler (0 = Pazar). [açılış, kapanış]; kapanış 24:00 = gece yarısı */
const HOURS = {
  0: ["09:00", "23:00"],
  1: ["08:00", "23:00"], 2: ["08:00", "23:00"], 3: ["08:00", "23:00"], 4: ["08:00", "23:00"],
  5: ["08:00", "24:00"], 6: ["08:00", "24:00"],
};

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- Yol tarifi linkleri ---------- */
const q = encodeURIComponent(ADDRESS);
const googleDir = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
$$(".js-dir").forEach((a) => { a.href = googleDir; a.target = "_blank"; a.rel = "noopener"; });
$$(".js-apple").forEach((a) => (a.href = `https://maps.apple.com/?daddr=${q}&q=${encodeURIComponent(PLACE_NAME)}`));
$$(".js-yandex").forEach((a) => (a.href = `https://yandex.com.tr/harita/?rtext=~${LAT},${LNG}&rtt=auto`));
$$(".js-tel").forEach((a) => (a.href = `tel:${PHONE_TEL}`));
$$(".js-phone").forEach((el) => (el.textContent = PHONE_DISPLAY));

/* ---------- Header & dock ---------- */
const header = $("#header");
const dock = $(".dock");
const onScroll = () => {
  header.classList.toggle("is-scrolled", scrollY > 60);
  dock.classList.toggle("is-visible", scrollY > innerHeight * 0.6);
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Mobil menü ---------- */
const burger = $("#burger");
const nav = $("#nav");
const setNav = (open) => {
  nav.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
  document.body.style.overflow = open ? "hidden" : "";
};
burger.addEventListener("click", () => setNav(!nav.classList.contains("is-open")));
$$("a", nav).forEach((a) => a.addEventListener("click", () => setNav(false)));

/* ---------- Görünce belir ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("is-in");
    setTimeout(() => (e.target.style.transitionDelay = ""), 1400);
    io.unobserve(e.target);
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach((el) => {
  const sibs = $$(":scope > .reveal", el.parentElement);
  el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 5) * 90}ms`;
  io.observe(el);
});

/* ---------- Menü sekmeleri ---------- */
const menuVisuals = {
  kahvalti:  ["photo-1525351484163-7529414344d8", "Her gün", "08:00 – 14:00"],
  baslangic: ["photo-1512621776951-a57141f2eefd", "Taze & hafif", "Başlangıçlar"],
  ana:       ["photo-1544025162-d76694265947", "Odun ateşinde", "Ana Yemekler"],
  pizza:     ["photo-1565299624946-b28f40a0ae38", "48 saat mayalı", "Pizza & Makarna"],
  tatli:     ["photo-1488477181946-6428a0291777", "Ev yapımı", "Tatlılar"],
  icecek:    ["photo-1495474472287-4d71bcdd2085", "Nitelikli kahve", "İçecekler"],
};
const mImg = $("#menuPhoto");
const mCap = $("#menuCap");
const imgUrl = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&h=1100&q=80`;
Object.values(menuVisuals).forEach(([id]) => { const i = new Image(); i.src = imgUrl(id); });

$$(".mtab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const key = tab.dataset.tab;
    $$(".mtab").forEach((t) => { t.classList.toggle("is-active", t === tab); t.setAttribute("aria-selected", t === tab); });
    $$(".mlist").forEach((l) => l.classList.toggle("is-active", l.dataset.panel === key));
    const [id, small, big] = menuVisuals[key];
    mImg.classList.add("is-swapping");
    setTimeout(() => {
      mImg.src = imgUrl(id);
      mCap.innerHTML = `<small>${small}</small>${big}`;
      mImg.classList.remove("is-swapping");
    }, 320);
    if (innerWidth <= 640) tab.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  });
});

/* ---------- Mekân lightbox ---------- */
const lb = $("#lightbox");
const lbImg = $("img", lb);
$$(".b").forEach((fig) => fig.addEventListener("click", () => {
  const img = $("img", fig);
  lbImg.src = img.src.replace(/w=\d+&h=\d+/, "w=1600");
  lbImg.alt = img.alt;
  lb.classList.add("is-open");
  lb.setAttribute("aria-hidden", "false");
}));
const closeLb = () => { lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true"); };
lb.addEventListener("click", (e) => { if (e.target !== lbImg) closeLb(); });
addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });

/* ---------- Açık / kapalı ---------- */
(function status() {
  const now = new Date();
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const toMin = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const [o, c] = HOURS[day];
  const open = mins >= toMin(o) && mins < toMin(c);
  const closeLabel = c === "24:00" ? "00:00" : c;

  const rowDay = day === 0 ? 0 : day >= 5 ? 5 : 1;
  const row = $(`#hoursTable tr[data-day="${rowDay}"]`);
  if (row) row.classList.add("is-today");

  const chip = $("#heroStatus");
  const nowEl = $("#nowStatus");
  let text;
  if (open) {
    text = `Şu an açık · ${closeLabel}'a kadar`;
  } else {
    const next = mins < toMin(o) ? `Bugün ${o}'da açılıyor` : `Yarın ${HOURS[(day + 1) % 7][0]}'da açılıyor`;
    text = `Şu an kapalı · ${next}`;
    chip.classList.add("is-closed");
    nowEl.classList.add("is-closed");
  }
  $("span", chip).textContent = text;
  $("span", nowEl).textContent = text;
})();

$("#year").textContent = new Date().getFullYear();
