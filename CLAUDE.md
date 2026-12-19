# XUNITZ-site — werkafspraken voor Claude

## Pushen en publiceren
- Push of publiceer nooit iets zonder dat ik 'publiceer' zeg. Dit geldt in elke sessie, ook in nieuwe.
- Laat eerst zien wat er verandert (welke bestanden, wat het effect is).
  Vraag niet apart om akkoord. Zet vlak vóór de push in een korte lijst welke bestanden veranderen,
  wat er verandert en welk versienummer het wordt. De toestemmingsvraag van VS Code voor git push is het akkoord.
- Noem in de lijst de branch. `main` gaat direct live via GitHub Pages.

## Versies
- Verhoog bij een wijziging in CSS of JS het `?v=`-nummer in de `<link>`/`<script>` van de betreffende HTML-pagina's, zodat browsers de nieuwe versie ophalen.
- `index.html` heeft een versielabel ("Versie NN" in de HTML). Dat is een publicatienummer: verhoog het met 1 bij elke push naar `main`, welk bestand er ook verandert. Het staat los van de `?v=`-nummers.

## Lettertypes
- Instrument Sans komt alleen uit eigen bestanden in `css/fonts/` (400, 500, 700; licentie in `css/fonts/OFL.txt`). Niet via Google Fonts laden.
- IBM Plex Mono komt via Google Fonts.

## Open punten
- iPhone: kop "GEBOUWD." valt bij openen deels buiten beeld (pas oppakken als de rest klaar is).
- Labels te klein (8–10,5 px) en grijs `--mute` te weinig contrast (≈4,0:1, norm 4,5:1).
