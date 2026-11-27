document.addEventListener("DOMContentLoaded", () => {
  // Bezpieczne odwoływanie się do localStorage (działa także przy zablokowanej pamięci przeglądarki)
  const pobierzZPamieci = (klucz) => {
    try {
      return localStorage.getItem(klucz);
    } catch {
      return null;
    }
  };

  const zapiszWPamieci = (klucz, wartosc) => {
    try {
      localStorage.setItem(klucz, wartosc);
      return true;
    } catch {
      return false;
    }
  };

  const usunZPamieci = (klucz) => {
    try {
      localStorage.removeItem(klucz);
    } catch {
      // Ignorujemy brak dostępu do pamięci lokalnej
    }
  };

  // 1. Przełącznik trybu jasnego i ciemnego
  const przyciskMotywu = document.getElementById("przelacznik-motywu");
  if (przyciskMotywu) {
    if (pobierzZPamieci("motyw-notatnika") === "ciemny") {
      document.body.classList.add("ciemny");
      przyciskMotywu.textContent = "☀️ Tryb jasny";
      przyciskMotywu.setAttribute("aria-pressed", "true");
    }

    przyciskMotywu.addEventListener("click", () => {
      const czyCiemny = document.body.classList.toggle("ciemny");
      przyciskMotywu.textContent = czyCiemny ? "☀️ Tryb jasny" : "🌙 Tryb ciemny";
      przyciskMotywu.setAttribute("aria-pressed", String(czyCiemny));
      zapiszWPamieci("motyw-notatnika", czyCiemny ? "ciemny" : "jasny");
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

  // 3. Zmiana zmiennych CSS --akcent i --akcent-tekst na żywo
  const przyciskiKolorow = document.querySelectorAll(".grupa-kolorow .przycisk-koloru");
  przyciskiKolorow.forEach((btn) => {
    btn.addEventListener("click", () => {
      const kolor = btn.dataset.kolor;
      const kolorCiemny = btn.dataset.kolorCiemny || kolor;
      if (!kolor) return;

      document.documentElement.style.setProperty("--akcent", kolor);
      if (document.body.classList.contains("ciemny")) {
        document.documentElement.style.setProperty("--akcent-tekst", kolorCiemny);
      } else {
        document.documentElement.style.setProperty("--akcent-tekst", kolor);
      }

      przyciskiKolorow.forEach((b) => {
        b.classList.remove("aktywny");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("aktywny");
      btn.setAttribute("aria-pressed", "true");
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

 // 5. Notatnik online: localStorage, numery wierszy, prosty podgląd składni i eksport .txt
  const poleNotatki = document.getElementById("pole-notatki");
  const numeryWierszy = document.getElementById("numery-wierszy");
  const podgladSkladni = document.querySelector("#podglad-skladni code");
  const statusZapisu = document.getElementById("status-zapisu");
  const licznikZnakow = document.getElementById("licznik-znakow");
  const przyciskPobierz = document.getElementById("pobierz-notatke");
  const przyciskWyczysc = document.getElementById("wyczysc-notatke");

  const escapujHtml = (tekst) =>
    tekst
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  const kolorujSkladnie = (tekst) => {
    if (!tekst) return '<span class="sk-komentarz">Brak treści do podświetlenia…</span>';

    // Najpierw bezpiecznie escapujemy znaki HTML, potem kolorujemy proste wzorce
    let wynik = escapujHtml(tekst);

    // Komentarze HTML <!-- ... -->
    wynik = wynik.replace(
      /(&lt;!--[\s\S]*?--&gt;)/g,
      '<span class="sk-komentarz">$1</span>'
    );

    // Ciągi w cudzysłowie
    wynik = wynik.replace(
      /(&quot;.*?&quot;)/g,
      '<span class="sk-tekst-cudzyslow">$1</span>'
    );

    // Znaczniki HTML &lt;...&gt;
    wynik = wynik.replace(
      /(&lt;\/?[a-zA-Z0-9-]+(?:\s+[^&gt;]*)?&gt;)/g,
      '<span class="sk-tag">$1</span>'
    );

    return wynik;
  };

  const aktualizujNumeryWierszy = () => {
    if (!poleNotatki || !numeryWierszy) return;
    const liczbaLinii = Math.max(1, poleNotatki.value.split("\n").length);
    const linie = [];
    for (let i = 1; i <= liczbaLinii; i += 1) {
      linie.push(i);
    }
    numeryWierszy.textContent = linie.join("\n");
    numeryWierszy.scrollTop = poleNotatki.scrollTop;
  };

  const aktualizujPodglad = () => {
    if (!poleNotatki || !podgladSkladni) return;
    podgladSkladni.innerHTML = kolorujSkladnie(poleNotatki.value);
  };

  const aktualizujLicznik = () => {
    if (!poleNotatki || !licznikZnakow) return;
    const dlugosc = Array.from(poleNotatki.value).length;
    licznikZnakow.textContent = `${dlugosc} ${dlugosc === 1 ? "znak" : "znaków"}`;
  };

  if (poleNotatki) {
    const zapisanaTresc = pobierzZPamieci("tresc-notatnika-w4p");
    if (zapisanaTresc) {
      poleNotatki.value = zapisanaTresc;
      if (statusZapisu) statusZapisu.textContent = "Wczytano zapisaną notatkę";
    }
    aktualizujLicznik();
    aktualizujNumeryWierszy();
    aktualizujPodglad();

    poleNotatki.addEventListener("input", () => {
      const zapisano = zapiszWPamieci("tresc-notatnika-w4p", poleNotatki.value);
      aktualizujLicznik();
      aktualizujNumeryWierszy();
      aktualizujPodglad();
      if (statusZapisu) {
        statusZapisu.textContent = zapisano ? "Zapisano lokalnie ✓" : "Brak dostępu do pamięci lokalnej";
      }
    });

    poleNotatki.addEventListener("scroll", () => {
      if (numeryWierszy) {
        numeryWierszy.scrollTop = poleNotatki.scrollTop;
      }
      if (poleNotatki.style.height) {
        numeryWierszy.style.height = `${poleNotatki.clientHeight}px`;
      }
    });
  }

  if (przyciskPobierz && poleNotatki) {
    przyciskPobierz.addEventListener("click", () => {
      const blob = new Blob([poleNotatki.value], { type: "text/plain;charset=utf-8" });
      const adres = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = adres;
      link.download = "notatka-w4p.txt";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(adres), 1000);
    });
  }

  if (przyciskWyczysc && poleNotatki) {
    przyciskWyczysc.addEventListener("click", () => {
      if (!poleNotatki.value) return;
      if (confirm("Czy na pewno wyczyścić zawartość brudnopisu?")) {
        poleNotatki.value = "";
        usunZPamieci("tresc-notatnika-w4p");
        aktualizujLicznik();
        aktualizujNumeryWierszy();
        aktualizujPodglad();
        if (statusZapisu) statusZapisu.textContent = "Brudnopis wyczyszczony";
      }
    });
  }
