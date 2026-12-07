/* 7LBSAA - تثبيت الموقع كتطبيق (PWA) */
(function () {
  "use strict";

  var standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true;

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {});
    });
  }

  if (standalone) return;

  var ua = navigator.userAgent || "";
  var isIOS = /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/.test(ua);
  var deferred = null;
  var btn = null;
  var sheet = null;

  function steps() {
    if (isIOS) {
      return [
        "افتح الرابط من متصفح سفاري (كروم على الآيفون مش بيدعم التثبيت).",
        "اضغط زر المشاركة (المربع اللي فوق بالسهم).",
        "اختار «إضافة إلى الشاشة الرئيسية».",
        "اضغط «إضافة»، وهتلاقي أيقونة الموقع على شاشتك زي أي تطبيق."
      ];
    }
    if (isAndroid) {
      return [
        "افتح قائمة المتصفح (⋮).",
        "اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».",
        "أكّد «تثبيت»، وهتلاقي أيقونة الموقع على شاشتك زي أي تطبيق."
      ];
    }
    return [
      "في كروم أو إيدج: اضغط أيقونة التثبيت اللي في شريط العنوان، أو من قائمة المتصفح اختار «تثبيت التطبيق».",
      "هيتفتح التطبيق في نافذة لوحده، وتلاقيه في قائمة البرامج أو على الديسكتوب."
    ];
  }

  function openSheet() {
    if (sheet) { sheet.hidden = false; return; }
    sheet = document.createElement("div");
    sheet.className = "pwa-sheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-label", "خطوات تثبيت التطبيق");

    var card = document.createElement("div");
    card.className = "pwa-sheet-card";

    var close = document.createElement("button");
    close.type = "button";
    close.className = "pwa-sheet-close";
    close.setAttribute("aria-label", "إغلاق");
    close.textContent = "×";
    close.addEventListener("click", function () { sheet.hidden = true; });

    var h = document.createElement("h3");
    h.textContent = "ثبّت التطبيق على جهازك";

    var p = document.createElement("p");
    p.className = "pwa-sheet-note";
    p.textContent = "التثبيت بيخلي الموقع يفتح من أيقونة على شاشتك زي أي تطبيق، من غير متصفح ومن غير شريط عناوين.";

    var ol = document.createElement("ol");
    steps().forEach(function (text) {
      var li = document.createElement("li");
      li.textContent = text;
      ol.appendChild(li);
    });

    card.appendChild(close);
    card.appendChild(h);
    card.appendChild(p);
    card.appendChild(ol);
    sheet.appendChild(card);
    sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.hidden = true; });
    document.body.appendChild(sheet);
  }

  function showButton() {
    if (btn || standalone) return;
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pwa-install";
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v11"/><path d="m7.5 10.5 4.5 4 4.5-4"/><path d="M5 19h14"/></svg><span>ثبّت التطبيق</span>';
    btn.addEventListener("click", function () {
      if (deferred) {
        deferred.prompt();
        deferred.userChoice.then(function () { deferred = null; }).catch(function () {});
        return;
      }
      openSheet();
    });
    document.body.appendChild(btn);
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    showButton();
  });

  window.addEventListener("appinstalled", function () {
    deferred = null;
    if (btn) { btn.remove(); btn = null; }
    if (sheet) { sheet.hidden = true; }
  });

  if (isIOS) {
    showButton();
  } else {
    setTimeout(showButton, 2500);
  }
})();
