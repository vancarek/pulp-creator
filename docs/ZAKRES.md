# Zakres prac: docelowa aplikacja

Uzupełnia [`PLAN.md`](./PLAN.md) (architektura, model danych, wygląd). Tu: **co ma robić
gotowa aplikacja** i w jakiej kolejności to dowozimy. Wyszedł z notatnika NotebookLM; poniżej
porównany z tym, co już działa.

## Założenia

- **Bez spoilerów.** Nic o fabule sesji: ani w aplikacji, ani w kodzie, danych, opisach
  commitów i PR-ów (repo jest publiczne). Aplikacja służy tylko do przygotowania postaci
  i obsługi zasad przy stole.
- **Polski interfejs**, klimat lat 30., wygodny na komputerze (tworzenie postaci)
  i na telefonie (ściągawka na sesji).
- **Własne słowa.** Treść podręcznika jest chroniona prawami Chaosium, a repo jest publiczne.
  Nazwy i liczby (listy umiejętności, talentów, limity) są w porządku; opisy i reguły
  streszczamy swoimi słowami. Dłuższe fragmenty ewentualnie w prywatnym `pulp-data`.
- Zasady z podręczników: tylko to, co dostarczy MG. Aplikacja niczego nie dopowiada od siebie.

## Stan dzisiaj

| Element                                                            | Stan                                                                     |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Archetypy (22) i talenty (40) z filtrem                            | ✅ na stronie głównej                                                    |
| Edytor „Czas na Pulp!” (3 kroki), karta, druk, portrety, PWA       | ✅ w kodzie, ale **wyłączony z routingu** (strona pokazuje tylko ściągę) |
| Przewodnik, kreator nowej postaci, ściągawka, link z kartą i kopia | ❌                                                                       |

## Moduły

### 1. Przewodnik: co się zmienia w Pulp Cthulhu

Krótkie, własnymi słowami: archetypy, talenty, wytrzymałość i Szczęście, różnice względem
zwykłego Zewu. Czytany przed kreatorem, dostępny też z menu.
**Potrzebne:** rozdziały o systemie (Szczęście, PW, rozwój Bohatera) w formie, którą możemy
streścić. Obecny PDF to tylko rozdział 2 do talentów.

### 2. Kreator: ścieżka A, konwersja postaci z 1921 r.

Podstawa już jest (edytor „Czas na Pulp!”). Dochodzi:

- **bez przeskoku lat w liczbach:** nic nie przeliczamy (bez modyfikatorów wieku i punktów rozwoju), czas 1921 → 1937 jest tylko opisem w kroku fabularnym,
- **cecha główna** archetypu rośnie sama do 90 (wyższa zostaje); gracz jej nie rzuca ani nie wpisuje,
- archetyp i talenty wybierane z list z opisami,
- **bez Szczęścia** (rzut na sesji) i **bez kroku fabularnego, uzbrojenia i dobytku**: te treści gracze przygotowują sami i wpisują do kart na sesji,
- eksport (niżej) i włączenie kreatora z powrotem do nawigacji.

### 3. Kreator: ścieżka B, nowa postać z 1937 r.

Kroki z rozdziału 2: archetyp → cechy (rzut w aplikacji albo wpisanie) → talenty → zawód →
umiejętności z licznikiem punktów → historia → ostatnie szlify, plus ekwipunek z epoki.
Archetypy, talenty, cechy i PW są gotowe; **brakuje danych zawodów** (punkty zawodowe,
umiejętności zawodowe) i listy ekwipunku.

### 4. Krok fabularny (tylko nowa postać)

Pole na 2–3 zdania: „Co Twoja postać robiła w latach 1921–1937?”. Trafia do karty
i do eksportu, żeby MG miał materiał na wstęp.

### 5. Eksport

„Skopiuj link do karty” z kartą w środku (jest), plus **kopiuj jako tekst** do wysłania MG.
Pobieranie PDF przez pdf-lib tylko jeśli druk z przeglądarki nie wystarczy.

### 6. Ściągawka na sesję

Jeden ekran, także do wydruku: wydawanie Szczęścia, poziomy sukcesu i testy forsowane, skrót
walki i leczenia, testy Poczytalności. **Największe ryzyko prawne** (streszczenie reguł),
więc piszemy własnymi słowami i dajemy MG do akceptacji. **Potrzebne:** te rozdziały podręcznika.

## Decyzje MG

1. **Przeskok 1921 → 1937:** nic nie liczymy. Karta konwertowanej postaci zostaje taka, jak
   w Zewie, plus warstwa Pulp (archetyp, talenty, PW, Szczęście).
2. **Poziom pulpy:** ustala MG, bazowy, **dwa talenty** dla każdego Bohatera. Poziom nie
   blokuje żadnego talentu, także Gadżetu i Szalonej Nauki. Aplikacja nie oferuje wyboru poziomu.
3. **Zapis po stronie gracza, bez haseł i bez `pulp-data`.** Karty ze starych postaci
   wpisuje MG i dodaje je do repo jako pliki `src/data/characters/<slug>.json` (dane mogą
   być publiczne). Aplikacja (`/app`) zaczyna od
   wyboru: weteran lat 20. (konwersja) albo świeża krew (nowa postać). Gracz wybiera swoją postać na
   `/app/badacze`, a jego zmiany zapisują się tylko w jego
   przeglądarce (IndexedDB); oryginał w repo się nie zmienia, a przycisk „Wróć do wersji od MG”
   przywraca stan z repo. Hasła nie są potrzebne, bo nie ma wspólnego miejsca zapisu.
   Do MG karta wraca linkiem z kartą w środku (jest) albo tekstem (do zrobienia).
   Ryzyko: dane żyją w przeglądarce (czyszczenie danych, zmiana telefonu), więc dojdzie
   prośba o trwały zapis, instalacja jako PWA i „Pobierz kopię”. Imion graczy nie zbieramy.
4. **Źródła podręcznika** (system gry, zawody, Poczytalność, ekwipunek) poda MG później.
   Do tego czasu moduły 1, 3 i 6 są zablokowane.
5. **Portrety są własne.** Gracz wgrywa swój portret z karty; gotowych nie podsuwamy, bez niego jest przycisk „Dodaj portret”.

## Proponowana kolejność

1. **Konwersja z powrotem w nawigacji:** edytor „Czas na Pulp!” bez kroku przeskoku, z
   kopiowaniem tekstu. Na razie zapis lokalny.
2. **Postacie od MG w repo** ✅ (katalog `src/data/characters`, reset do wersji MG). Dalej:
   link z kartą w środku, „Pobierz kopię”, trwały zapis, portrety w repo.
3. **Ściągawka** (po dostarczeniu źródeł).
4. **Przewodnik.**
5. **Kreator ścieżki B** (po dostarczeniu danych zawodów i ekwipunku).
6. Dopracowanie: wygląd, offline, ewentualnie PDF.

## Nadal otwarte

- Źródła do modułów 1, 3 i 6 (patrz wyżej).
