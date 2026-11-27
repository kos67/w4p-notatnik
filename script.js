
document.addEventListener("DOMContentLoaded", () => {
  // 1. Przełącznik trybu jasnego i ciemnego
  const przyciskMotywu = document.getElementById("przelacznik-motywu");
  if (przyciskMotywu) {
    if (localStorage.getItem("motyw-notatnika") === "ciemny") {
      document.body.classList.add("ciemny");
      przyciskMotywu.textContent = "☀️ Tryb jasny";
      przyciskMotywu.setAttribute("aria-pressed", "true");
    }

    przyciskMotywu.addEventListener("click", () => {
      const czyCiemny = document.body.classList.toggle("ciemny");
      przyciskMotywu.textContent = czyCiemny ? "☀️ Tryb jasny" : "🌙 Tryb ciemny";
      przyciskMotywu.setAttribute("aria-pressed", String(czyCiemny));
      localStorage.setItem("motyw-notatnika", czyCiemny ? "ciemny" : "jasny");
    });
  }

  // 2. Pokazywanie i ukrywanie przykładu kodu HTML5
  const przyciskKod = document.getElementById("przycisk-kod");
  const blokKodu = document.getElementById("przyklad-kod");
  if (przyciskKod && blokKodu) {
    przyciskKod.addEventListener("click", () => {
      const ukryty = blokKodu.hasAttribute("hidden");
      if (ukryty) {
        blokKodu.removeAttribute("hidden");
        przyciskKod.textContent = "Ukryj przykład szkieletu";
        przyciskKod.setAttribute("aria-expanded", "true");
      } else {
        blokKodu.setAttribute("hidden", "");
        przyciskKod.textContent = "Pokaż przykład szkieletu";
        przyciskKod.setAttribute("aria-expanded", "false");
      }
    });
  }

  // 3. Zmiana zmiennej CSS --akcent na żywo
  const przyciskiKolorow = document.querySelectorAll(".przycisk-koloru");
  przyciskiKolorow.forEach((btn) => {
    btn.addEventListener("click", () => {
      const kolor = btn.dataset.kolor;
      if (!kolor) return;
      document.documentElement.style.setProperty("--akcent", kolor);
      przyciskiKolorow.forEach((b) => b.classList.remove("aktywny"));
      btn.classList.add("aktywny");
    });
  });

  // 4. Obsługa mini-quizu w karcie JavaScript
  const przyciskiQuiz = document.querySelectorAll(".przycisk-quiz");
  const wynikQuizu = document.getElementById("wynik-quizu");
  przyciskiQuiz.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!wynikQuizu) return;
      const czyPoprawna = btn.dataset.poprawna === "true";
      if (czyPoprawna) {
        wynikQuizu.textContent = "Brawo! Znacznik <nav> służy do oznaczania głównej nawigacji.";
        wynikQuizu.className = "wynik-quizu ok";
      } else {
        wynikQuizu.textContent = "Nie tym razem – spróbuj wskazać znacznik nawigacji.";
        wynikQuizu.className = "wynik-quizu blad";
      }
    });
  });
});
