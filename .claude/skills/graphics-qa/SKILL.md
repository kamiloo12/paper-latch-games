---
name: graphics-qa
description: Obowiązkowa kontrola jakości KAŻDEJ grafiki przed wysłaniem właścicielowi lub publikacją (post/karuzela IG, rolka, relacja, okładka, pin, post FB, zdjęcia ofert Etsy, banery, miniatury). Sprawdza format i wymiary dla danej platformy, czy nic nie jest ucięte, przycięte przez kontener, poza kadrem, nie nachodzi na stopkę/inny tekst, czy tekst jest poza strefami interfejsu (rolki/relacje) i czy kadr wygląda dobrze. Używaj automatycznie, zanim jakikolwiek plik graficzny trafi do paczki, SendUserFile, zipa lub Canvy — bez proszenia.
---

# Graphics QA – kontrola grafik przed wysłaniem

**Zasada:** żadna grafika nie wychodzi (SendUserFile, zip dla Kana, Canva, artifact) bez przejścia
wszystkich 3 kroków poniżej. Błąd = poprawiam źródło, przebudowuję, sprawdzam ponownie.
Nie wysyłam „prawie dobrych” grafik. Powód: 9.12.2026 karuzela North Pole poszła na Instagram
z przyciętymi stronami (zoom 150%) i telefonem uciętym na dole.

Skrypty: `.claude/skills/graphics-qa/scripts/` (w repo paper-latch-games). Formaty: `formats.json`.

## Formaty (wymiar końcowy w px)

| klucz | platforma | px | uwagi |
|---|---|---|---|
| `ig-post` | IG post/karuzela 4:5 | 1080×1350 | siatka profilu pokazuje środek 3:4 |
| `ig-square` | IG 1:1 | 1080×1080 | |
| `ig-story` | relacja IG/FB | 1080×1920 | górne 13% i dolne 20% zakrywa UI |
| `reel` | rolka/TikTok/Short | 1080×1920 | górne 13%, dolne 25%, prawy pas 14% (przyciski) zakryte; w feedzie widać środek 4:5, w siatce 3:4 |
| `reel-cover` | okładka rolki | 1080×1920 | tytuł musi mieścić się w środkowym 3:4 |
| `highlight` | okładka wyróżnionej | 1080×1920 | widać tylko koło w środku |
| `pin` | Pinterest | 1000×1500 | dół ~8% zakrywają ikony |
| `fb-post` | FB post | 1080×1350 | desktop może pokazać 1:1 |
| `fb-cover` | okładka strony FB | 1640×624 | mobile ucina boki – ważne w środku 16:9 |
| `etsy-listing` | zdjęcie oferty | 2700×2025 | miniatura = środek 1:1 |
| `etsy-banner` | baner sklepu | 3360×840 | |
| `avatar` | profilowe | 1080×1080 | koło |

Wideo (rolki/TikTok/Etsy): wyciągam min. 6 klatek z każdego filmu (8%, 25%, 42%, 58%, 75%, 92% długości)
`ffmpeg -ss T -i v.mp4 -frames:v 1 f.png` i puszczam przez krok 2 z formatem `reel` (`--bleed` dla nagrań z kamery).
Szablon scen wideo: `tools/video/scene.html` (render: `tools/video/render.sh`, opis w `tools/video/README.md`) – strona gry 580 px szer. (cała, bez zoomu), napisy od y=265, treść 580–1440, nic ważnego pod 1440 ani w prawym pasie 930+.

## Krok 1 – kontrola układu HTML (gdy grafika jest renderowana z HTML)

```bash
node /home/user/paper-latch-games/.claude/skills/graphics-qa/scripts/qa_html.js <format> plik1.html plik2.html ...
```
Viewport = wymiar/2 (renderujemy z deviceScaleFactor 2; inaczej `QA_SCALE=1`).
Wykrywa: element poza kadrem, przycięty przez `overflow:hidden` (np. zoom), nachodzący na stopkę
(`.foot`), tekst na tekście, tekst w strefach UI, tekst niemieszczący się w polu, treść większą niż
kadr, obrazek zasłaniający tekst (np. telefon na logo), obrazek bliżej niż 8 px od tekstu, niewczytane/rozciągnięte obrazy, za mały tekst (<20 px przy szer. 1080).
Wyjątki tylko celowe: `data-qa="bleed"` (zdjęcie na spad), `data-qa="ignore"`.
**Każdy ERROR = poprawić.** WARN – ocenić na podglądzie.

## Krok 2 – kontrola gotowych plików + arkusz podglądu

```bash
python3 /home/user/paper-latch-games/.claude/skills/graphics-qa/scripts/qa_image.py <format|auto> [--bleed] pliki... --sheet <scratchpad>/qa-sheet.jpg
```
Sprawdza dokładny wymiar/proporcje, treść dotykającą krawędzi (ucięty tekst/obiekt), detale w
strefach UI. `--bleed` dla zdjęć na spad (krawędź = tylko WARN). Zawsze tworzy arkusz z nałożonymi
strefami: czerwone = zakryte przez UI, pomarańczowa ramka = margines, niebieskie = kadry platformy
(siatka 3:4, feed 4:5, miniatura 1:1), zielone koło = profilowe/wyróżnione.

## Krok 3 – przegląd wzrokowy (obowiązkowy, Read na arkuszu)

Otwieram arkusz narzędziem Read i dla każdej grafiki odpowiadam sobie TAK na wszystko:
1. Żaden tekst ani obiekt nie jest ucięty przez krawędź ani kontener; strony gry/PDF widać w całości (albo celowy, czytelny detal z ramką „lupy”, nigdy przypadkowe cięcie w pół słowa).
2. Nic nie nachodzi na stopkę, nagłówek ani na siebie.
3. Kluczowy tekst jest poza czerwonymi strefami i w niebieskim kadrze (siatka/miniatura).
4. Kompozycja: główny obiekt wyśrodkowany optycznie, równe marginesy, brak dziwnych pustych dziur.
5. Tekst czytelny na telefonie (patrz w 1/3 rozmiaru – nadal czytelny?).
6. Język grafiki = język posta (NL post → NL teksty, także na zrzutach telefonu i stronach gry).
7. Ceny, linki, nazwy gier zgodne z aktualnymi (9.95 €, bundle 15.95 €, playpaperlatch.com).
8. Karuzela: wszystkie slajdy spójne (ten sam układ nagłówka, kolejność „Lock 1…5”).

Dopiero potem: zip / SendUserFile / Canva. W raporcie do właściciela jedna linia: „QA grafik: N/N OK”.

## Częste błędy i poprawki
- Zoom/przycięcie strony gry → pokaż całą stronę (szer. ~318 px przy kadrze 540×675, top 150).
- Telefon/strona wychodzi pod stopkę → zmniejsz szerokość lub podnieś `top`; dół musi być < 623 px (kadr 540×675).
- Telefon/strona dotyka logo w rogu (Etsy) → zmniejsz o ~10% lub obniż; zostaw ≥ 15 px odstępu.
- Tytuł zawija się do 2 linii i spycha treść → skróć tytuł (zwłaszcza w NL, teksty są dłuższe).
- Tekst w strefie UI rolki → przesuń do środkowych 60% wysokości.
