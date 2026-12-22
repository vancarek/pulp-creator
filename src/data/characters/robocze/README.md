# Karty do uzupełnienia (konwersja z 1920 r.)

Cztery pliki robocze, po jednym na Badacza z karty „Zew Cthulhu 7. ed., 1920”:
`harvey-smith`, `lawrence-oneal`, `dave-fitch`, `allan-cooper`. Pola idą w kolejności jak na
papierowej karcie. Ten katalog **nie jest wczytywany przez aplikację**: postać pojawi się na
`/app` dopiero, gdy przeniesiesz jej plik o jeden katalog wyżej (do `src/data/characters/`).

Gdy plik jest gotowy: przenieś go, zrób PR i poczekaj na zielone CI. Test sprawdza, czy plik
się wczytuje, a każda umiejętność ma znaną nazwę.

## Jak wypełniać

Edytuj tylko wartości po dwukropku. Teksty w cudzysłowie `"…"`, liczby bez. Nie usuwaj
przecinków na końcach linii i nawiasów. Przeniesienie wiersza do pustego `""` nic nie psuje.

### Strona 1 karty

| Na karcie                                     | Pole w pliku                                          |
| --------------------------------------------- | ----------------------------------------------------- |
| Imię Badacza                                  | `name` (jest) i `slug` (nie zmieniaj: to nazwa pliku) |
| Gracz                                         | `player` (zostaw `""`, imion graczy nie zbieramy)     |
| Profesja                                      | `occupation`                                          |
| Wiek, Płeć                                    | `age` (liczba), `sex` (np. `"M"`)                     |
| Miejsce zamieszkania, urodzenia               | `residence`, `birthplace`                             |
| S, KON, BC, ZR, WYG, INT, MOC, WYK            | `characteristics` (pełna wartość, bez ½ i ⅕)          |
| Szczęście                                     | `luck` (wartość startowa)                             |
| Umiejętności                                  | `skills` (patrz niżej)                                |
| Uzbrojenie                                    | `weapons` (patrz niżej)                               |
| PW, PP, PM, Ruch, Modyfikator Obrażeń, Krzepa | liczone przez aplikację z cech; **nie wpisuj**        |

Pozostałe pola (`origin`, `archetypeId`, `coreCharacteristic`, `talentIds`, `portrait`)
zostaw takie, jakie są: archetyp i talenty wybiera gracz podczas konwersji.

### Umiejętności

Plik ma wszystkie wiersze, które karta drukuje, z wartością bazową. Zmień `value` na wartość
z karty Badacza. Jeśli umiejętność była zaznaczona do rozwoju (kwadracik na karcie), ustaw
`"ticked": true`.

- **Nie ma** w pliku `Unik` (1/2 ZR) ani `Język Ojczysty` (WYK): aplikacja liczy je z cech.
  Dopisz je tylko, jeśli na karcie mają inną wartość niż bazowa:
  `{ "id": "unik", "value": 45, "ticked": false },`
- **Specjalizacje** (Język Obcy, Nauka, Pilotowanie, Sztuka/Rzemiosło, Sztuka Przetrwania)
  dopisz jako nowy wiersz, z `id` w formie `<umiejętność>-<specjalizacja>` i nazwą w `label`:
  `{ "id": "jezyk-obcy-francuski", "label": "Język Obcy (francuski)", "value": 31, "ticked": false },`
- **Umiejętność dopisana ręcznie na pustej linii karty**, której tu nie ma (np. Nurkowanie):
  dowolny `id` małymi literami bez polskich znaków i `label` z pełną nazwą:
  `{ "id": "tresura-zwierzat", "label": "Tresura Zwierząt", "value": 30, "ticked": false },`
- Wiersze bez zmian możesz zostawić, nic się nie stanie.

### Uzbrojenie

Wiersze z tabeli „Uzbrojenie”, jeden obiekt na broń (`Nieuzbrojony` aplikacja dodaje sama):

```json
{
  "name": "Rewolwer .32",
  "skill": 35,
  "damage": "1K8",
  "range": "15 m",
  "attacks": "1 (3)",
  "ammo": "6",
  "malfunction": "100"
}
```

`skill` to wartość umiejętności, którą się rzuca (zwykły sukces). Pola tekstowe mogą być puste.

### Strona 2 karty

| Na karcie                         | Pole                                               |
| --------------------------------- | -------------------------------------------------- |
| Opis postaci                      | `backstory.description`                            |
| Ideologia/Przekonania             | `backstory.ideology`                               |
| Ważne osoby                       | `backstory.significantPeople`                      |
| Znaczące miejsca                  | `backstory.meaningfulLocations`                    |
| Rzeczy osobiste                   | `backstory.treasuredPossessions`                   |
| Przymioty                         | `backstory.traits`                                 |
| Urazy/Blizny                      | `backstory.injuries`                               |
| Fobie/Manie                       | `backstory.phobias`                                |
| Tajemne księgi, zaklęcia…         | `backstory.arcaneTomes`                            |
| Spotkania z dziwnymi istotami     | `backstory.encounters`                             |
| Ekwipunek                         | `equipment`                                        |
| Poziom wydatków, Gotówka, Dobytek | `spendingLevel`, `cash`, `assets`                  |
| Znajomi Badacze                   | `fellows`: `{ "character": "Imię", "player": "" }` |

Nowa linia w tekście to `\n`. Dodatkowe uwagi: `notes`.

## Umiejętności: identyfikatory i wartości bazowe

| `id`                       | Nazwa                           | Baza   | Uwaga          |
| -------------------------- | ------------------------------- | ------ | -------------- |
| `antropologia`             | Antropologia                    | 01%    |                |
| `archeologia`              | Archeologia                     | 01%    |                |
| `bron-dluga`               | Broń Palna (Karabin/Strzelba)   | 25%    |                |
| `bron-krotka`              | Broń Palna (Krótka)             | 20%    |                |
| `bron-pm`                  | Broń Palna (Pistolet Maszynowy) | 15%    |                |
| `charakteryzacja`          | Charakteryzacja                 | 05%    |                |
| `czytanie-z-ruchu-warg`    | Czytanie z Ruchu Warg           | 01%    |                |
| `elektryka`                | Elektryka                       | 10%    |                |
| `gadanina`                 | Gadanina                        | 05%    |                |
| `historia`                 | Historia                        | 05%    |                |
| `jezdziectwo`              | Jeździectwo                     | 05%    |                |
| `jezyk-obcy`               | Język Obcy                      | 01%    | specjalizacja  |
| `jezyk-ojczysty`           | Język Ojczysty                  | WYK    | liczona z cech |
| `korzystanie-z-bibliotek`  | Korzystanie z Bibliotek         | 20%    |                |
| `korzystanie-z-komputerow` | Korzystanie z Komputerów        | 00%    |                |
| `ksiegowosc`               | Księgowość                      | 05%    |                |
| `majetnosc`                | Majętność                       | 00%    |                |
| `materialy-wybuchowe`      | Materiały Wybuchowe             | 01%    |                |
| `mechanika`                | Mechanika                       | 10%    |                |
| `medycyna`                 | Medycyna                        | 01%    |                |
| `mity-cthulhu`             | Mity Cthulhu                    | 00%    |                |
| `nasluchiwanie`            | Nasłuchiwanie                   | 20%    |                |
| `nauka`                    | Nauka                           | 01%    | specjalizacja  |
| `nawigacja`                | Nawigacja                       | 10%    |                |
| `nurkowanie`               | Nurkowanie                      | 01%    |                |
| `ciezki-sprzet`            | Obsługa Ciężkiego Sprzętu       | 01%    |                |
| `okultyzm`                 | Okultyzm                        | 05%    |                |
| `perswazja`                | Perswazja                       | 10%    |                |
| `pierwsza-pomoc`           | Pierwsza Pomoc                  | 30%    |                |
| `pilotowanie`              | Pilotowanie                     | 01%    | specjalizacja  |
| `plywanie`                 | Pływanie                        | 20%    |                |
| `prawo`                    | Prawo                           | 05%    |                |
| `prowadzenie-samochodu`    | Prowadzenie Samochodu           | 20%    |                |
| `psychoanaliza`            | Psychoanaliza                   | 01%    |                |
| `psychologia`              | Psychologia                     | 10%    |                |
| `rzucanie`                 | Rzucanie                        | 20%    |                |
| `skakanie`                 | Skakanie                        | 20%    |                |
| `spostrzegawczosc`         | Spostrzegawczość                | 25%    |                |
| `sztuka-rzemioslo`         | Sztuka/Rzemiosło                | 05%    | specjalizacja  |
| `sztuka-przetrwania`       | Sztuka Przetrwania              | 10%    | specjalizacja  |
| `slusarstwo`               | Ślusarstwo                      | 01%    |                |
| `tropienie`                | Tropienie                       | 10%    |                |
| `ukrywanie`                | Ukrywanie                       | 20%    |                |
| `unik`                     | Unik                            | 1/2 ZR | liczona z cech |
| `urok-osobisty`            | Urok Osobisty                   | 15%    |                |
| `walka-wrecz`              | Walka Wręcz (Bijatyka)          | 25%    |                |
| `wiedza-o-naturze`         | Wiedza o Naturze                | 10%    |                |
| `wspinaczka`               | Wspinaczka                      | 20%    |                |
| `wycena`                   | Wycena                          | 05%    |                |
| `zastraszanie`             | Zastraszanie                    | 15%    |                |
| `zreczne-palce`            | Zręczne Palce                   | 10%    |                |
