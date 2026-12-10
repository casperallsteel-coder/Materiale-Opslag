# Lemu Materiale- & Prisopslag

En hurtig, selvstændig web-app på dansk til værkstedet og kontoret. Indtast en stål- eller aluminiumsdimension (eller et varenummer) og få straks teoretisk vægt, vejledende priser (ekskl. moms) på tværs af materialekvaliteter samt direkte live-opslag hos **Lemvigh-Müller (`lemu.dk`)**, **Hatten A/S (`hatten.dk`)**, **Dacapo Stainless (`dacapo.com`)** og **INOX A/S (`inox.dk`)** – hvor dit eksisterende browser-login viser eksakte dagspriser og lagerstatus.

Appen kører 100 % i ren **HTML, CSS og JavaScript** – helt uden build-trin, afhængigheder eller backend.

## Funktioner

- **Smart dimensions-genkendelse** (understøtter både `,` og `.` samt `x`, `×` og `*`):
  - **Firkantrør / profilrør:** f.eks. `90x50x4`, `90x50x4 rør`, `40x40x3`, `90x50x4,0`
  - **Rundt rør:** f.eks. `Ø48,3x3,2`, `ø60x3`, `d50x2`, `60x3 rør`
  - **Plade med mål:** f.eks. `1000x2000x3`, `500x500x10 plade`
  - **Plade med tykkelse:** f.eks. `10mm plade`, `10mm`, `1,5 mm` (viser både pr. m² og for standardplade 1000×2000 mm)
  - **Skift mellem Firkantrør og Plade** i statuslinjen, når 3 mål kan tolkes som begge dele
  - **Materialefilter:** Skriv f.eks. `90x50x4 s355`, `10mm rustfri` eller `40x40x3 alu` for at fremhæve matchende kvaliteter øverst
  - **Fritekst-fallback & varenummer-opslag:** Skriv et kendt eget varenummer (f.eks. `90000212`) eller Lemu-varenummer (`JPM43610`) for direkte opslag, eller brug fritekst som `HEB 100` for hurtig-knapper direkte til `lemu.dk` (Alle / S355 / Rustfri 1.4301 / Aluminium)
- **Direkte live-søgning hos 4 leverandører:**
  - **Lemu.dk** og **Hatten.dk** vises på alle materialer (stål, galvaniseret, rustfri & aluminium)
  - **Dacapo** og **INOX.dk** vises automatisk på rustfri kvaliteter (`304 / 1.4301` og `316 / 1.4404`) samt ved søgefeltet og i fritekst-opslag
- **Løbende varenummer-bibliotek (`bibliotek.json` på GitHub):**
  - Ligger som en let JSON-database (`bibliotek.json`) ved siden af `index.html` og indlæses automatisk på GitHub Pages.
  - Starter med jeres **407 varenumre** (128 plader, 137 firkantrør/profilrør og 142 runde rør) og kan udbygges løbende direkte i appen: mangler en dimension et varenummer (f.eks. `90x50x4`), klikkes blot på **`Intet varenr. · + Gem varenr.?`**.
  - Understøtter **omvendt opslag** på alle gemte varenumre (både plader og rør).
  - Kan opdateres på GitHub på to måder: enten via **Download `bibliotek.json`** (træk filen ind i GitHub) eller via **GitHub-opsætning** (repo + Fine-grained Personal Access Token), så nye varenumre gemmes direkte i `bibliotek.json` på GitHub med ét klik.
  - Indbygget **Eksportér CSV** (Excel-klar) og **Importér JSON/CSV**.
- **Lyst industri-design & tema-skifter:** Designet til høj læsbarhed på kontor og i værksted med mulighed for at skifte mellem lyst og mørkt tema øverst til højre.
- **PWA (installérbar app & offline-brug):** Kan installeres direkte på Windows, Android, iPhone og tablet via **Installér app** (eller *"Føj til hjemmeskærm"* på iPhone/iPad) og virker også offline i værkstedshallen.
- **Redigerbare Lemu kg-priser** via **Juster kg-priser**:
  - Gemmes automatisk i browserens `localStorage`
  - **Nulstil til standard** med ét klik
  - **Eksportér / Importér JSON** så opdaterede prislister let kan deles mellem kolleger

## Filoversigt

- `index.html` – Struktur, søgefelt, Bibliotek-panel, Gem-modal og PWA-metadata
- `style.css` – Lyst industri-design (standard) + valgfrit mørkt tema og responsivt mobil-/desktop-layout
- `app.js` – Dimensions-parser, vægt- og prisberegning, 4 leverandør-links, bibliotek, GitHub-sync, tema & PWA
- `bibliotek.json` – Let JSON-database med jeres interne varenumre (plader + rør)
- `manifest.webmanifest` – PWA-manifest (app-navn, farver og ikoner)
- `sw.js` – Service Worker til hurtig indlæsning og offline-understøttelse
- `icons/` – App-ikoner (`icon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`)
- `README.md` – Dokumentation og guide til GitHub Pages

## Lokal afprøvning

Åbn blot `index.html` direkte i din browser (Edge, Chrome, Firefox eller Safari). Der kræves ingen installation eller server.

## Guide: Upload til GitHub og slå GitHub Pages til

Du kan hoste appen helt gratis på GitHub Pages på under 2 minutter:

1. **Opret et nyt repository på GitHub**
   - Log ind på [github.com](https://github.com) og klik på **+** øverst til højre → **New repository**.
   - Giv det f.eks. navnet `lemu-prisopslag`.
   - Vælg **Public** (kræves for gratis GitHub Pages) og klik på **Create repository**.

2. **Upload filerne**
   - Klik på linket **uploading an existing file** på det nye repository (eller brug `git push`, hvis du bruger Git lokalt).
   - Træk `index.html`, `style.css`, `app.js`, `bibliotek.json`, `manifest.webmanifest`, `sw.js`, `README.md` samt mappen `icons` ind i feltet.
   - Klik på **Commit changes**.

3. **Slå GitHub Pages til**
   - Gå til fanen **Settings** i dit repository.
   - Vælg **Pages** i menuen til venstre.
   - Under **Build and deployment → Source** vælges **Deploy from a branch**.
   - Under **Branch** vælges `main` og mappen `/ (root)` → klik **Save**.

4. **Åbn din live web-app**
   - Efter ca. 30–60 sekunder vises linket øverst på Pages-siden:
     `https://<dit-brugernavn>.github.io/lemu-prisopslag/`
   - Gem linket som bogmærke på kontor-pc'en, tabletten eller mobilen på værkstedet (på mobil kan du vælge *"Føj til hjemmeskærm"* for en app-lignende oplevelse).
