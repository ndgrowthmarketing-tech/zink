# Z'ink Tattoo Studio – weboldal időpontfoglalóval

## Indítás (1 perc)

1. Telepítsd a **Node.js**-t (18-as vagy újabb verzió): https://nodejs.org
2. Csomagold ki a mappát, nyiss benne egy terminált (Windows: a mappában jobb klikk → „Megnyitás terminálban”).
3. Futtasd:

   ```
   node server.js
   ```

   (vagy `npm start`, ugyanaz). Nem kell `npm install`, minden benne van.

4. Böngészőben: **http://localhost:3000**

## Megnyitás telefonon

A szerver indításkor kiírja a gép helyi IP-címét, pl.:

```
Telefonon: http://192.168.1.23:3000
```

A telefon legyen **ugyanazon a Wi-Fin**, mint a gép, és írd be ezt a címet a telefon böngészőjébe.
Ha nem tölt be: Windows-on az első indításkor felugró tűzfal-ablakban engedélyezd a Node.js-t
(„Privát hálózatok”), Mac-en a „Bejövő kapcsolatok engedélyezése” kérdésre válaszolj igennel.

## Foglalások kezelése (admin)

- **http://localhost:3000/admin** – kulcs: `zink2026`
- Visszaigazolás, lemondás, „kész” jelölés, törlés.
- A foglalások a `data/bookings.json` fájlba mentődnek (ez nem kerül fel GitHubra, a `.gitignore` kizárja).
- Saját kulcs: `ADMIN_KEY=titkos node server.js` (Windows PowerShell: `$env:ADMIN_KEY="titkos"; node server.js`)
- Másik port: `PORT=8080 node server.js`

## Mit hol szerkessz

| Mit | Hol |
|---|---|
| Szövegek, GYIK, nyitvatartás, elérhetőség | `public/index.html` |
| Színek, betűk | `public/css/style.css` – a fájl elején (`--gold`, `--bg`, …) |
| Foglalható napok és időpontok | `server.js` (`SLOTS`, `OPEN_DAYS`) **és** `public/js/booking.js` (ugyanezek) |
| Flash minták neve, ára | `public/js/designs.js` (alul, `meta` lista) |
| Galéria kártyái | `public/js/main.js` (`works` lista) |
| Árbecslés méretenként | `public/index.html` – a méret gombok `data-price` értéke |

**Saját fotók:** a galériában most rajzolt minták vannak. Ha a valódi munkáidat szeretnéd,
tedd a képeket a `public/img/` mappába, és a `main.js` `works` listájában a kártya
háttere lehet `url(img/kep1.jpg)` center/cover.

## Effektek

Betöltő animáció tintatöltéssel · egyedi kurzor + mágneses gombok · sima görgetés (Lenis) ·
3D forgó, tetovált alkar (Three.js, húzható, görgetésre is forog) · tintafüst az egér/ujj nyomán ·
görgetési sebességre gyorsuló futószalag · kirajzolódó rózsa · szavanként kivilágosodó szöveg ·
vízszintesen lapozó galéria (pin + dőlés a sebességtől) · megpörgethető 3D érme ·
megfordítható flash kártyák · kirajzolódó folyamat-vonal · 5 lépéses foglaló naptárral,
szabad/foglalt időpontokkal, árbecsléssel, testrész-választóval, tintafröccs animációval.

## Feltöltés GitHubra + ingyenes online oldal (GitHub Pages)

1. GitHubon: **New repository** → név pl. `zink-tattoo` → **Create repository**.
2. **uploading an existing file** link → húzd be a mappa *tartalmát* (nem magát a mappát) → **Commit changes**.
3. Repo → **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main`, mappa: **`/docs`** → **Save**.
4. Pár perc múlva az oldal elérhető: `https://<felhasználónév>.github.io/zink-tattoo/`

A `docs/index.html` egyetlen önálló fájl, minden effekttel. GitHub Pages-en nincs szerver, ezért
ott a foglalások csak a látogató böngészőjében tárolódnak – éles foglaláshoz a `server.js`
szerveres változatot kell egy Node-ot futtató tárhelyen (pl. Render, Railway, VPS) futtatni.

Ha módosítod a `public/` fájlokat, futtasd újra: `node build-preview.js` (frissíti a `docs/index.html`-t).

## Élesítés előtt

- Előleg/fizetés és e-mail értesítő nincs benne – ezek külső szolgáltatást igényelnek (pl. e-mail küldés SMTP-vel).
- A GYIK és az árak minták – írd át a valós adatokra.
