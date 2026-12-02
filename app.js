(function () {
  const CFG = window.ATELIER_CONFIG || {};
  const HOURS = CFG.hours || [];
  const PHONE = CFG.phone || "";
  const PHONE_DIGITS = (PHONE.match(/\d/g) || []).join("");
  const WA_NUMBER = CFG.whatsapp || PHONE_DIGITS;
  const THEME_KEY = "atelier-theme-v2";

  function nowSimf() {
    const parts = new Intl.DateTimeFormat("ru-RU", {
      timeZone: "Europe/Simferopol",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const hour = Number(parts.find((p) => p.type === "hour")?.value || 0);
    const minute = Number(parts.find((p) => p.type === "minute")?.value || 0);
    const wd = (parts.find((p) => p.type === "weekday")?.value || "")
      .replace(".", "")
      .slice(0, 2)
      .toLowerCase();
    const map = { вс: 0, пн: 1, вт: 2, ср: 3, чт: 4, пт: 5, сб: 6 };
    return { day: map[wd] ?? new Date().getDay(), minutes: hour * 60 + minute };
  }

  function toMin(t) {
    const [h, m] = String(t).split(":").map(Number);
    return h * 60 + m;
  }

  function renderHours() {
    const now = nowSimf();
    const today = HOURS.find((entry) => entry.day === now.day);
    const isClosed = !today || !today.open;
    const isOpen = !isClosed && now.minutes >= toMin(today.from) && now.minutes < toMin(today.to);
    const dot = document.getElementById("dot");
    const text = document.getElementById("status-text");
    if (dot && text) {
      dot.className = isOpen ? "on" : "";
      text.textContent = isClosed
        ? "Сегодня выходной"
        : (isOpen ? "Открыто до " + today.to : "Закрыто · " + today.from + "–" + today.to);
    }
    const list = document.getElementById("hours-list");
    if (list) {
      list.innerHTML = HOURS.map((entry) => {
        const cls = entry.day === now.day ? ' class="today"' : "";
        const time = entry.open ? `${entry.from}–${entry.to}` : "Выходной";
        return `<li${cls}><span>${entry.label}</span><span>${time}</span></li>`;
      }).join("");
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const palette = document.documentElement.getAttribute("data-palette") || "clay";
    const colors = {
      clay: theme === "dark" ? "#171411" : "#f7f3ec",
      sage: theme === "dark" ? "#151a17" : "#f1f5f0",
      sky: theme === "dark" ? "#14191e" : "#f1f5f8",
    };
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = colors[palette] || colors.clay;
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
  }

  (function initTheme() {
    let theme = "light";
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") theme = saved;
      else if (window.matchMedia("(prefers-color-scheme: dark)").matches) theme = "dark";
    } catch (_) {}
    applyTheme(theme);
  })();

  document.getElementById("theme-btn")?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  renderHours();
  window.setInterval(renderHours, 30000);

  // Soft reveal on scroll
  const revealEls = document.querySelectorAll(".hero-panel, .strip, .work, .place, .book");
  revealEls.forEach((el) => el.classList.add("reveal"));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
  );
  revealEls.forEach((el) => io.observe(el));
  document.querySelector(".hero-panel")?.classList.add("in");

  const form = document.getElementById("book-form");
  const hint = document.getElementById("form-hint");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const service = String(data.get("service") || "").trim();
    const when = String(data.get("when") || "").trim();
    const comment = String(data.get("comment") || "").trim();
    if (!name || !phone || !service) {
      hint.className = "form-msg err";
      hint.textContent = "Заполните имя, телефон и выберите услугу.";
      return;
    }
    const lines = [
      `Здравствуйте! Хочу записаться в ${CFG.shortName || "ателье"}.`,
      `Имя: ${name}`,
      `Телефон: ${phone}`,
      `Услуга: ${service}`,
    ];
    if (when) lines.push(`Когда удобно: ${when}`);
    if (comment) lines.push(`Комментарий: ${comment}`);

    const text = lines.join("\n");

    // Копируем текст заявки в буфер обмена
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }

    // Личная ссылка-приглашение MAX
    const url = "https://max.ru/u/f9LHodD0cOI6sHj0mRt9gHtAT3I0bsSV3s_EWkOCKM1nYCPsQRTHOW8dD0A";

    hint.className = "form-msg ok";
    hint.textContent = "Текст заявки скопирован. Открываем MAX…";
    window.open(url, "_blank", "noopener,noreferrer");
  });
})();
