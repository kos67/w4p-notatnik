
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

  // 5. Notatnik online z automatycznym zapisem w localStorage i eksportem do .txt
  const poleNotatki = document.getElementById("pole-notatki");
  const statusZapisu = document.getElementById("status-zapisu");
  const licznikZnakow = document.getElementById("licznik-znakow");
  const przyciskPobierz = document.getElementById("pobierz-notatke");
  const przyciskWyczysc = document.getElementById("wyczysc-notatke");

  const aktualizujLicznik = () => {
    if (!poleNotatki || !licznikZnakow) return;
    const dlugosc = poleNotatki.value.length;
    licznikZnakow.textContent = `${dlugosc} ${dlugosc === 1 ? "znak" : "znaków"}`;
  };

  if (poleNotatki) {
    const zapisanaTresc = localStorage.getItem("tresc-notatnika-w4p");
    if (zapisanaTresc) {
      poleNotatki.value = zapisanaTresc;
      if (statusZapisu) statusZapisu.textContent = "Wczytano zapisaną notatkę";
    }
    aktualizujLicznik();

    poleNotatki.addEventListener("input", () => {
      localStorage.setItem("tresc-notatnika-w4p", poleNotatki.value);
      aktualizujLicznik();
      if (statusZapisu) statusZapisu.textContent = "Zapisano lokalnie ✓";
    });
  }

  if (przyciskPobierz && poleNotatki) {
    przyciskPobierz.addEventListener("click", () => {
      const blob = new Blob([poleNotatki.value], { type: "text/plain;charset=utf-8" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "notatka-w4p.txt";
      link.click();
      URL.revokeObjectURL(link.href);
    });
  }

  if (przyciskWyczysc && poleNotatki) {
    przyciskWyczysc.addEventListener("click", () => {
      if (!poleNotatki.value) return;
      if (confirm("Czy na pewno wyczyścić zawartość brudnopisu?")) {
        poleNotatki.value = "";
        localStorage.removeItem("tresc-notatnika-w4p");
        aktualizujLicznik();
        if (statusZapisu) statusZapisu.textContent = "Brudnopis wyczyszczony";
      }
    });
  }
  });
});
