# XUNITZ-site — werkafspraken voor Claude

## Pushen en publiceren
- Push of publiceer nooit iets zonder eerst te vragen. Dit geldt in elke sessie, ook in nieuwe.
- Laat eerst zien wat er verandert (welke bestanden, wat het effect is) en vraag per keer toestemming.
- Noem bij de vraag de branch. `main` gaat direct live via GitHub Pages.

## Versies
- Verhoog bij een wijziging in CSS of JS het `?v=`-nummer in de `<link>`/`<script>` van de betreffende HTML-pagina's, zodat browsers de nieuwe versie ophalen.
- `index.html` en `gebouwd.html` hebben een versielabel ("Versie NN" in de HTML). Dat label is gelijk aan het `?v=`-nummer van `js/gebouwd.js`; verhoog het mee als dat nummer stijgt. (`css/style.css` gebruikt een datum als `?v=` en telt hier niet mee.)
- `css/gebouwd.css` heeft een eigen label ("css NN"). Houd dat gelijk met het `?v=`-nummer van `gebouwd.css`.

## Lettertypes
- Instrument Sans komt alleen uit eigen bestanden in `css/fonts/` (400, 500, 700; licentie in `css/fonts/OFL.txt`). Niet via Google Fonts laden.
- IBM Plex Mono komt via Google Fonts.

## Open punten
- iPhone: kop "GEBOUWD." valt bij openen deels buiten beeld (pas oppakken als de rest klaar is).
- Labels te klein (8–10,5 px) en grijs `--mute` te weinig contrast (≈4,0:1, norm 4,5:1).
