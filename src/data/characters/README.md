# Postaci od MG

Każdy plik `<slug>.json` to jedna postać z przepisanej karty Zewu Cthulhu, w formacie
z `src/lib/character.ts` (`slug` = nazwa pliku, `origin: "conversion"`). Gracz wybiera ją na
`/app`, a jego zmiany zapisują się tylko w jego przeglądarce; oryginał z tego katalogu się nie
zmienia. Pliki są publiczne razem z repo.

Test `tests/unit/lib/bundled-characters.test.ts` pilnuje, że każdy plik się wczytuje.

Karty do uzupełnienia (Harvey Smith, Lawrence O'Neal, Dave Fitch, Allan Cooper) są w
`robocze/` razem z instrukcją. Aplikacja ich nie wczytuje, dopóki nie przeniesiesz pliku tutaj.
