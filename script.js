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
      return true;
    } catch {
      return false;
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
      aktualizujAkcent();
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
  const aktualizujAkcent = () => {
    const aktywnyPrzycisk = document.querySelector(".grupa-kolorow .przycisk-koloru.aktywny");
    if (!aktywnyPrzycisk) return;

    const kolor = aktywnyPrzycisk.dataset.kolor;
    if (!kolor) return;

    const kolorCiemny = aktywnyPrzycisk.dataset.kolorCiemny || kolor;
    document.documentElement.style.setProperty("--akcent", kolor);
    document.documentElement.style.setProperty(
      "--akcent-tekst",
      document.body.classList.contains("ciemny") ? kolorCiemny : kolor
    );
    document.body.classList.add("akcent-ustawiony");
  };

  przyciskiKolorow.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!btn.dataset.kolor) return;

      przyciskiKolorow.forEach((b) => {
        b.classList.remove("aktywny");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("aktywny");
      btn.setAttribute("aria-pressed", "true");
      aktualizujAkcent();
    });
  });
  aktualizujAkcent();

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
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");

  const kolorujSkladnie = (tekst) => {
    if (!tekst) return '<span class="sk-komentarz">Brak treści do podświetlenia…</span>';

    const wzorzec = /(<!--[\s\S]*?-->|<\/?[a-zA-Z][^<>]*>|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|([\s\S])/g;
    return tekst.replace(wzorzec, (fragment, skladnia, znak) => {
      if (!skladnia) return escapujHtml(znak);

      const klasa = skladnia.startsWith("<!--")
        ? "sk-komentarz"
        : skladnia.startsWith("<")
          ? "sk-tag"
          : "sk-tekst-cudzyslow";
      return `<span class="${klasa}">${escapujHtml(skladnia)}</span>`;
    });
  };

  const aktualizujNumeryWierszy = () => {
    if (!poleNotatki || !numeryWierszy) return;
    const liczbaLinii = Math.max(1, poleNotatki.value.split("\n").length);
    const linie = [];
    for (let i = 1; i <= liczbaLinii; i += 1) {
      linie.push(i);
    }
    numeryWierszy.textContent = linie.join("\n");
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

  let zaplanowanaAktualizacja = null;
  const zaplanujAktualizacjeEdytora = () => {
    if (zaplanowanaAktualizacja !== null) return;
    zaplanowanaAktualizacja = requestAnimationFrame(() => {
      zaplanowanaAktualizacja = null;
      aktualizujNumeryWierszy();
      aktualizujPodglad();
    });
  };

  let timerZapisu = null;
  const zaplanujZapis = () => {
    if (timerZapisu !== null) clearTimeout(timerZapisu);
    if (statusZapisu) statusZapisu.textContent = "Oczekiwanie na zapis…";
    timerZapisu = setTimeout(() => {
      timerZapisu = null;
      const zapisano = zapiszWPamieci("tresc-notatnika-w4p", poleNotatki.value);
      if (statusZapisu) {
        statusZapisu.textContent = zapisano
          ? "Zapisano lokalnie ✓"
          : "Brak dostępu do pamięci lokalnej";
      }
    }, 300);
  };

  if (poleNotatki) {
    const zapisanaTresc = pobierzZPamieci("tresc-notatnika-w4p");
    if (zapisanaTresc) {
      poleNotatki.value = zapisanaTresc;
      if (statusZapisu) statusZapisu.textContent = "Wczytano zapisaną notatkę";
    }
    aktualizujLicznik();
    zaplanujAktualizacjeEdytora();

    if (numeryWierszy && "ResizeObserver" in window) {
      const obserwatorRozmiaru = new ResizeObserver(() => {
        numeryWierszy.style.height = `${poleNotatki.getBoundingClientRect().height}px`;
        numeryWierszy.scrollTop = poleNotatki.scrollTop;
      });
      obserwatorRozmiaru.observe(poleNotatki);
    }

    poleNotatki.addEventListener("input", () => {
      zaplanujZapis();
      aktualizujLicznik();
      zaplanujAktualizacjeEdytora();
    });

    poleNotatki.addEventListener("scroll", () => {
      if (numeryWierszy) numeryWierszy.scrollTop = poleNotatki.scrollTop;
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
        if (timerZapisu !== null) {
          clearTimeout(timerZapisu);
          timerZapisu = null;
        }
        poleNotatki.value = "";
        const usunieto = usunZPamieci("tresc-notatnika-w4p");
        aktualizujLicznik();
        zaplanujAktualizacjeEdytora();
        if (statusZapisu) {
          statusZapisu.textContent = usunieto
            ? "Brudnopis wyczyszczony"
            : "Brudnopis wyczyszczony, ale nie udało się usunąć zapisu lokalnego";
        }
      }
    });
  }
});
