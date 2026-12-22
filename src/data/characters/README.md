# Postaci od MG

Każdy plik `<slug>.json` to jedna postać z przepisanej karty Zewu Cthulhu, w formacie
z `src/lib/character.ts` (`slug` = nazwa pliku, `origin: "conversion"`). Gracz wybiera ją na
`/app`, a jego zmiany zapisują się tylko w jego przeglądarce; oryginał z tego katalogu się nie
zmienia. Pliki są publiczne razem z repo.

Test `tests/unit/lib/bundled-characters.test.ts` pilnuje, że każdy plik się wczytuje.

Instrukcja przepisywania karty, pole po polu, jest w `robocze/README.md`. Plików z `robocze/`
aplikacja nie wczytuje.
