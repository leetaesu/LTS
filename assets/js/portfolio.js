// 필터 칩 · 이미지 확대(라이트박스) · 이메일 복사 · 경력 전체 펼치기. 외부 라이브러리 없음.
(function () {
  var themeBtn = document.getElementById("theme");
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  // 토스트 알림
  var toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.body.appendChild(toast);
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("on"); }, 2200);
  }

  // 이메일 원클릭 복사
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy-email]");
    if (!btn) return;
    var email = btn.getAttribute("data-copy-email");
    if (!email) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(function () {
        showToast("이메일 주소를 복사했습니다: " + email);
      }).catch(function () {
        showToast(email);
      });
    } else {
      showToast(email);
    }
  });

  // [data-filter-group] 안의 .chip[data-f]를 누르면, 지정된 범위의 [data-t] 항목을 필터링한다.
  document.querySelectorAll("[data-filter-group]").forEach(function (group) {
    group.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c.classList.contains("on")); });
    var scope = document.querySelector(group.getAttribute("data-filter-group")) || document;
    group.addEventListener("click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      group.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("on", c === chip); c.setAttribute("aria-pressed", c === chip); });
      var f = chip.getAttribute("data-f");
      scope.querySelectorAll("[data-t]").forEach(function (el) {
        el.classList.toggle("hide", f !== "all" && el.getAttribute("data-t").split(" ").indexOf(f) === -1);
      });
    });
  });

  // 경력 타임라인 전체 펼치기 / 접기
  var toggleAllBtn = document.getElementById("toggle-all-jobs");
  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", function () {
      var jobs = Array.prototype.slice.call(document.querySelectorAll("#timeline details.job"));
      var visibleJobs = jobs.filter(function (d) { return !d.classList.contains("hide"); });
      var opening = visibleJobs.some(function (d) { return !d.open; });
      visibleJobs.forEach(function (d) {
        d.open = opening;
        d.querySelectorAll("details.job__more").forEach(function (sub) { sub.open = opening; });
      });
      toggleAllBtn.setAttribute("aria-expanded", String(opening));
      toggleAllBtn.textContent = opening ? "모두 접기" : "모두 펼치기";
    });
  }

  // 라이트박스 (마우스 + 키보드 Enter/Space 지원)
  document.querySelectorAll("[data-lb]").forEach(function (el) {
    if (el.matches("figure")) {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
      if (!el.hasAttribute("role")) el.setAttribute("role", "button");
      var caption = el.querySelector("figcaption");
      if (!el.hasAttribute("aria-label") && caption) {
        el.setAttribute("aria-label", caption.textContent.trim() + " 크게 보기");
      }
    } else if (!el.textContent.trim() && !el.hasAttribute("aria-label")) {
      var childImg = el.querySelector("img");
      if (childImg && childImg.alt) el.setAttribute("aria-label", childImg.alt + " 크게 보기");
    }
  });

  var lb = document.createElement("div");
  lb.className = "lb";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-label", "이미지 확대 보기");
  var lastFocus = null;
  lb.innerHTML = '<button type="button">닫기 ✕</button><img alt="">';
  document.body.appendChild(lb);
  var img = lb.querySelector("img");
  function openLightbox(trigger) {
    lastFocus = trigger;
    img.src = trigger.getAttribute("href") || trigger.getAttribute("data-lb");
    lb.classList.add("on");
    lb.querySelector("button").focus();
  }
  function close() {
    lb.classList.remove("on");
    img.removeAttribute("src");
    if (lastFocus) lastFocus.focus();
  }
  lb.addEventListener("click", close);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lb.classList.contains("on")) close();
    if ((e.key === "Enter" || e.key === " ") && document.activeElement && document.activeElement.matches("figure[data-lb]")) {
      e.preventDefault();
      openLightbox(document.activeElement);
    }
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-lb]");
    if (!a) return;
    e.preventDefault();
    openLightbox(a);
  });
})();
