# Výdaje

Jednoduchá aplikace pro iPhone na zapisování výdajů. Data zůstávají jen v telefonu.

## Instalace na iPhone

1. Otevřete adresu aplikace v Safari.
2. Klepněte na Sdílet a potom na **Přidat na plochu**.
3. Dál ji spouštějte jen ikonou z plochy. Funguje i bez internetu.

Výdaje zadané v Safari a v aplikaci z plochy se ukládají odděleně.

## Záloha

Záložka **Záloha** uloží všechna data do souboru (třeba do iCloud Drive) a umí je z něj obnovit.
Obnovení nahradí současná data. Soubor není šifrovaný.

## Nasazení

`npm install` a `npm run build:web` vytvoří složku `dist`. Její obsah patří na web s HTTPS
do podsložky `/vydaje` (jinou nastaví proměnná `WEB_BASE`).
Nová verze se v telefonu projeví po úplném zavření a opětovném otevření aplikace.

Pro vývoj: `npm run web`.

## Pravidelné výdaje

Splatné platby se započítají při otevření aplikace, vždy se správným datem,
i když aplikace nebyla delší dobu spuštěná. Logika je v `src/recurring.ts`.

## Úpravy

Kategorie se spravují v aplikaci na záložce Kategorie. Výchozí sada a nabídka ikon a barev
jsou v `src/categories.ts`, barvy aplikace v `src/theme.ts`.
