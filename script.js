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

  let odswiezPodgladRenderuHtml = () => {};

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
      odswiezPodgladRenderuHtml(true);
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
    odswiezPodgladRenderuHtml(true);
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
  const podgladHtml = document.getElementById("podglad-html");
  const przyciskOdswiezPodgladHtml = document.getElementById("odswiez-podglad-html");
  const statusPodgladuHtml = document.getElementById("status-podgladu-html");
  const wskazowkiHtml = document.getElementById("wskazowki-html");
  const przyciskiMisji = document.querySelectorAll(".przycisk-misji");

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

  const pobierzKolorZmienna = (nazwaZmiennej, wartoscDomyslna) => {
    const wartosc = getComputedStyle(document.body).getPropertyValue(nazwaZmiennej).trim();
    return wartosc || wartoscDomyslna;
  };

  const zbudujSrcdoc = (trescUcznia) => {
    const tlo = pobierzKolorZmienna("--karta", "#ffffff");
    const tekst = pobierzKolorZmienna("--tekst", "#1e293b");
    const ramka = pobierzKolorZmienna("--ramka", "#e2e8f0");
    const czyCiemny = document.body.classList.contains("ciemny");
    const kodUcznia = trescUcznia.trim() ? trescUcznia : "<p><em>Brak treści do renderowania.</em></p>";

    return `<!DOCTYPE html>
<html lang="pl">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
      :root { color-scheme: ${czyCiemny ? "dark" : "light"}; }
      html, body {
        margin: 0;
        padding: 12px;
        background: ${tlo};
        color: ${tekst};
        font-family: system-ui, -apple-system, sans-serif;
        line-height: 1.5;
      }
      * { box-sizing: border-box; }
      img, video, iframe, canvas, svg { max-width: 100%; height: auto; }
      pre { white-space: pre-wrap; word-break: break-word; }
      table { border-collapse: collapse; }
      td, th { border: 1px solid ${ramka}; padding: 0.3rem 0.45rem; }
    </style>
  </head>
  <body>${kodUcznia}</body>
</html>`;
  };

  const wykryjTypoweBledyHtml = (trescUcznia) => {
    const bledy = [];
    const parser = new DOMParser();
    const dokument = parser.parseFromString(trescUcznia, "text/html");

    const obrazyBezAlt = dokument.querySelectorAll("img:not([alt]), img[alt='']").length;
    if (obrazyBezAlt > 0) {
      bledy.push(`Dodaj atrybut alt do obrazów: znaleziono ${obrazyBezAlt}.`);
    }

    const licznikId = new Map();
    dokument.querySelectorAll("[id]").forEach((element) => {
      const id = element.id.trim();
      if (!id) return;
      licznikId.set(id, (licznikId.get(id) || 0) + 1);
    });
    const zduplikowaneId = [...licznikId.entries()]
      .filter(([, liczba]) => liczba > 1)
      .map(([id]) => id);
    if (zduplikowaneId.length > 0) {
      bledy.push(`Zduplikowane wartości id: ${zduplikowaneId.join(", ")}.`);
    }

    const tagiPuste = new Set([
      "area", "base", "br", "col", "embed", "hr", "img", "input",
      "link", "meta", "param", "source", "track", "wbr"
    ]);
    const stosTagow = [];
    const bezKomentarzy = trescUcznia.replace(/<!--[\s\S]*?-->/g, "");
    const wzorzecTagow = /<\/?([a-zA-Z][\w:-]*)(?:\s[^<>]*?)?>/g;
    let dopasowanie = null;

    while ((dopasowanie = wzorzecTagow.exec(bezKomentarzy)) !== null) {
      const [pelnyTag, nazwaTagu] = dopasowanie;
      const tag = nazwaTagu.toLowerCase();
      const zamykajacy = pelnyTag.startsWith("</");
      const samozamykajacy = pelnyTag.endsWith("/>") || tagiPuste.has(tag);

      if (samozamykajacy) continue;
      if (!zamykajacy) {
        stosTagow.push(tag);
        continue;
      }

      if (stosTagow[stosTagow.length - 1] === tag) {
        stosTagow.pop();
      } else if (!stosTagow.includes(tag)) {
        bledy.push(`Wykryto zamknięcie </${tag}> bez pasującego otwarcia.`);
        break;
      } else {
        bledy.push(`Sprawdź kolejność zamykania tagów w okolicy </${tag}>.`);
        break;
      }
    }

    if (bledy.length < 4 && stosTagow.length > 0) {
      const brakujace = [...new Set(stosTagow.slice(-4))].map((tag) => `<${tag}>`);
      bledy.push(`Prawdopodobnie niezamknięte tagi: ${brakujace.join(", ")}.`);
    }

    return bledy;
  };

  const renderujWskazowkiHtml = (trescUcznia) => {
    if (!wskazowkiHtml) return;
    const bledy = wykryjTypoweBledyHtml(trescUcznia);
    if (bledy.length === 0) {
      wskazowkiHtml.innerHTML = '<p class="ok">Wygląda dobrze — nie wykryto typowych błędów początkujących.</p>';
      return;
    }

    wskazowkiHtml.innerHTML = `<ul>${bledy
      .map((blad) => `<li>${escapujHtml(blad)}</li>`)
      .join("")}</ul>`;
  };

  odswiezPodgladRenderuHtml = (wymuszone = false) => {
    if (!poleNotatki || !podgladHtml) return;
    if (statusPodgladuHtml && wymuszone) statusPodgladuHtml.textContent = "Podgląd odświeżony";

    podgladHtml.srcdoc = zbudujSrcdoc(poleNotatki.value);
    renderujWskazowkiHtml(poleNotatki.value);
  };

  let timerPodgladuHtml = null;
  const zaplanujOdswiezeniePodgladuHtml = () => {
    if (timerPodgladuHtml !== null) clearTimeout(timerPodgladuHtml);
    if (statusPodgladuHtml) statusPodgladuHtml.textContent = "Aktualizacja podglądu…";
    timerPodgladuHtml = setTimeout(() => {
      timerPodgladuHtml = null;
      odswiezPodgladRenderuHtml(true);
    }, 420);
  };

  const szablonyMisji = {
    "misja-1": `<h1>Mój temat lekcji</h1>
<p>Tu wpisz krótki opis, o czym jest ta strona lub notatka.</p>
<ul>
  <li>Punkt 1 do uzupełnienia</li>
  <li>Punkt 2 do uzupełnienia</li>
  <li>Punkt 3 do uzupełnienia</li>
</ul>`,
    "misja-2": `<figure>
  <img src="https://picsum.photos/420/220" alt="">
  <figcaption>Podpis obrazka: opisz, co przedstawia.</figcaption>
</figure>
<p>Uzupełnij atrybut alt tak, aby był pomocny dla osoby, która nie widzi obrazka.</p>`,
    "misja-3": `<table>
  <thead>
    <tr>
      <th>Przedmiot</th>
      <th>Ocena</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Informatyka</td>
      <td>5</td>
    </tr>
    <tr>
      <td>Matematyka</td>
      <td>4</td>
    </tr>
  </tbody>
</table>`,
    "misja-4": `<section id="powitanie">
  <h2 id="problem">Szukamy błędu</h2>
  <p id="problem">Ten fragment ma celową usterkę do poprawienia.</p>
</seciton>`
  };

  const wstawSzablonMisji = (szablon) => {
    if (!poleNotatki || !szablon) return;
    const obecnaTresc = poleNotatki.value.trim();
    const wybranySzablon = szablon.trim();
    if (
      obecnaTresc &&
      obecnaTresc !== wybranySzablon &&
      !confirm("W notatniku jest już treść. Czy chcesz ją zastąpić szablonem misji?")
    ) {
      return;
    }

    if (timerZapisu !== null) {
      clearTimeout(timerZapisu);
      timerZapisu = null;
    }

    poleNotatki.value = szablon;
    aktualizujLicznik();
    zaplanujAktualizacjeEdytora();
    odswiezPodgladRenderuHtml(true);
    zaplanujZapis();
    poleNotatki.focus();

    const sekcjaNotatnika = document.getElementById("notatnik");
    if (sekcjaNotatnika) {
      sekcjaNotatnika.scrollIntoView({ behavior: "smooth", block: "start" });
    }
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
      zaplanujOdswiezeniePodgladuHtml();
    });

    poleNotatki.addEventListener("scroll", () => {
      if (numeryWierszy) numeryWierszy.scrollTop = poleNotatki.scrollTop;
    });

    odswiezPodgladRenderuHtml(true);
  }

  if (przyciskiMisji.length > 0) {
    przyciskiMisji.forEach((przycisk) => {
      przycisk.addEventListener("click", () => {
        const misja = przycisk.dataset.misja;
        if (!misja || !(misja in szablonyMisji)) return;
        wstawSzablonMisji(szablonyMisji[misja]);
      });
    });
  }

  if (przyciskOdswiezPodgladHtml) {
    przyciskOdswiezPodgladHtml.addEventListener("click", () => {
      if (timerPodgladuHtml !== null) {
        clearTimeout(timerPodgladuHtml);
        timerPodgladuHtml = null;
      }
      odswiezPodgladRenderuHtml(true);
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
        odswiezPodgladRenderuHtml(true);
        if (statusZapisu) {
          statusZapisu.textContent = usunieto
            ? "Brudnopis wyczyszczony"
            : "Brudnopis wyczyszczony, ale nie udało się usunąć zapisu lokalnego";
        }
      }
    });
  }
});
