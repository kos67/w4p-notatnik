# Instrukcje dla AI – repozytorium `w4p-notatnik`

## Cel projektu
To osobisty poligon edukacyjny do nauki nowoczesnego, czystego HTML5, CSS3 oraz opcjonalnie lekkiego JavaScriptu, wersjonowany na GitHubie i wdrażany automatycznie przez GitHub Actions na subdomenę testową `https://w4p-notatnik.orzysz.info` (katalog `domains/w4p-notatnik.orzysz.info/public_html` na Hostido).

## Zasady pisania kodu
- **Czystość i prostota:** Preferuj czysty, czytelny HTML5 i CSS3 bez ciężkich frameworków (np. bez Bootstrapa czy Tailwinda), chyba że wyraźnie poproszę o coś innego.
- **Semantyczny HTML5:** Używaj właściwych znaczników (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) zamiast nadmiaru `<div>`. Dbaj o poprawne domknięcie znaczników, polskie znaki (`lang="pl"`, `UTF-8`) oraz responsywność (`<meta name="viewport" content="width=device-width, initial-scale=1.0">`).
- **Nowoczesny CSS3:** Korzystaj ze zmiennych CSS w `:root`, układu CSS Grid / Flexbox oraz funkcji takich jak `clamp()` czy `min()`, aby zachować prostotę i pełną kontrolę nad układem.
- **JavaScript:** Jeśli dodajesz JS, pisz go w małych, zrozumiałych fragmentach, bez zbędnych zależności zewnętrznych, z wyraźnymi komentarzami po polsku.
- **Bezpieczeństwo i prywatność:** Nigdy nie wpisuj w kodzie haseł, kluczy prywatnych, loginów ani poufnych danych. Utrzymuj `<meta name="robots" content="noindex, nofollow">`, dopóki strona jest poligonem testowym.

## Sposób współpracy
- Wyjaśniaj zmiany jasno i po polsku, wskazując, co i dlaczego zostało zmienione.
- Proponuj małe, łatwe do przetestowania kroki zamiast wielkich przebudów naraz.
