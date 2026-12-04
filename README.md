# Slumplabbet

Sannolikhet för åk 7–9 (matematik, Sannolikhet och statistik). Ren HTML, CSS och JavaScript utan byggsteg,
byggd på Skolappars startmall "stationer" (`core.js` är motorn, `app.js` innehållet).

## Stationer
1. **Sannolikhetslinjen** – dra en markör till sannolikheten på en linje 0–1 (påsar, tärning, lyckohjul, kortlek,
   procent i vardagen); svaret visas som bråk, decimaltal och procent.
2. **Den hemliga påsen** – simulera upp till 5 000 försök med en dold påse, ett lyckohjul, en fusktärning och ett
   böjt mynt; se den relativa frekvensen i ett diagram och uppskatta sannolikheten.
3. **Två tärningar** – markera gynnsamma utfall i tabellen med alla 36 utfall och räkna ut sannolikheten.
4. **Träddiagrammet** – välj grenarna som hör till en händelse, multiplicera längs grenen och addera grenarna
   (med och utan återläggning, oberoende försök).
5. **Rättvist spel?** – simulera 100 omgångar och avgör sedan med väntade poäng om ett spel är rättvist.
6. **Slumpen minns inget** – spelarens misstag och "het hand", med simuleringar som visar att slumpen inte minns.
7. **Slutprovet** – åtta blandade frågor ur en bank med 26, med förklaring efter varje svar.

## Lgr22 (matematik 7–9)
- **MA.7-9.4.1** Sannolikhet och metoder för att beräkna sannolikhet i olika situationer. Bedömningar av risker
  och chanser utifrån datorsimuleringar och statistiskt material.
- **MA.7-9.4.2** Kombinatoriska principer och hur de kan användas i olika situationer.
- **MA.7-9.1.4** Matematiska lagar och regler samt deras användning vid beräkningar med tal i bråk-, decimal- och
  potensform.

Samma id:n står i `curriculum.json` och i appens vy "Till läraren".

## Integritet
Inget konto, ingen reklam. Stjärnor och ljudval sparas bara i `localStorage`. Den enda externa filen är
Skolappars `kotten.js` (anonyma räkningar av omgångar).
