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

| Element                                                        | Stan                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Archetypy (22) i talenty (40) z filtrem                        | ✅ na stronie głównej                                                    |
| Edytor „Z Zewu do Pulp” (6 kroków), karta, druk, portrety, PWA | ✅ w kodzie, ale **wyłączony z routingu** (strona pokazuje tylko ściągę) |
| Przewodnik, przeskok lat, kreator nowej postaci, ściągawka     | ❌                                                                       |

## Moduły

### 1. Przewodnik: co się zmienia w Pulp Cthulhu

Krótkie, własnymi słowami: archetypy, talenty, wytrzymałość i Szczęście, różnice względem
zwykłego Zewu. Czytany przed kreatorem, dostępny też z menu.
**Potrzebne:** rozdziały o systemie (Szczęście, PW, rozwój Bohatera) w formie, którą możemy
streścić. Obecny PDF to tylko rozdział 2 do talentów.

### 2. Kreator: ścieżka A, konwersja postaci z 1921 r.

Podstawa już jest (edytor „Z Zewu do Pulp”). Dochodzi:

- krok **przeskoku 1921 → 1937** według wytycznych MG,
- wspólny krok fabularny (niżej),
- eksport (niżej) i włączenie kreatora z powrotem do nawigacji.

### 3. Kreator: ścieżka B, nowa postać z 1937 r.

Kroki z rozdziału 2: archetyp → cechy (rzut w aplikacji albo wpisanie) → talenty → zawód →
umiejętności z licznikiem punktów → historia → ostatnie szlify, plus ekwipunek z epoki.
Archetypy, talenty, cechy i PW są gotowe; **brakuje danych zawodów** (punkty zawodowe,
umiejętności zawodowe) i listy ekwipunku.

### 4. Wspólny krok fabularny

Pole na 2–3 zdania: „Co Twoja postać robiła w latach 1921–1937?”. Trafia do karty
i do eksportu, żeby MG miał materiał na wstęp.

### 5. Eksport

Widok do druku i „Zapisz jako PDF” (jest), plus **kopiuj jako tekst** do wysłania MG.
Pobieranie PDF przez pdf-lib tylko jeśli druk z przeglądarki nie wystarczy.

### 6. Ściągawka na sesję

Jeden ekran, także do wydruku: wydawanie Szczęścia, poziomy sukcesu i testy forsowane, skrót
walki i leczenia, testy Poczytalności. **Największe ryzyko prawne** (streszczenie reguł),
więc piszemy własnymi słowami i dajemy MG do akceptacji. **Potrzebne:** te rozdziały podręcznika.

## Proponowana kolejność

1. **Kreator ścieżki A z powrotem w nawigacji** + krok przeskoku lat + krok fabularny + kopiowanie tekstu
   (najwięcej gotowego kodu; największa korzyść dla graczy z postaciami do konwersji).
2. **Ściągawka** (mały moduł, niezależny od reszty; potrzebuje tylko źródeł).
3. **Przewodnik.**
4. **Kreator ścieżki B** (najwięcej brakujących danych, jeden gracz).
5. Dopracowanie: wygląd, offline, ewentualnie PDF.

## Do rozstrzygnięcia przez MG

1. **Przeskok 1921 → 1937:** czy stosujecie modyfikatory wieku, ile punktów rozwoju za 16 lat,
   co z cechami i Poczytalnością?
2. **Poziom pulpy:** jeden dla całej drużyny czy wybierany? Zmienia liczbę talentów i dostęp
   do szalonej nauki.
3. **Czy postacie mają być zapisywane na stronie**, z hasłami i linkami (etap 2 z `PLAN.md`:
   repo `pulp-data`, tokeny), **czy wystarczy lokalny zapis i eksport** do MG? Drugie jest
   znacznie prostsze i bezpieczniejsze; sugerujemy je, a etap 2 odsunąć.
4. Skąd weźmiemy rozdziały podręcznika potrzebne do modułów 1, 3 i 6 (system gry, zawody,
   Poczytalność, ekwipunek)?
5. Czy portrety zostają? (Aktualnie placeholdery; obrazy AI trzeba by dodać.)
