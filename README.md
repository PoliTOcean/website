# PoliTOcean — Sito ufficiale

Sito web del team **PoliTOcean**, team studentesco del **Politecnico di Torino**
che progetta e costruisce ROV (Remotely Operated Vehicles) subacquei.

> _Individually we are one drop, together we are an Ocean._

🌐 **Live:** [politocean.polito.it](https://politocean.polito.it)

---

## Stack tecnologico

| Ambito | Tecnologia |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router), React 19 |
| Stile | CSS semplice, un file per pagina |
| 3D | [Three.js](https://threejs.org) |
| Animazioni | [Motion](https://motion.dev) e CSS |

## Avvio in locale

Serve Node.js 20.9 o successivo.

```bash
npm install
npm run dev
```

Il sito è su [http://localhost:3000](http://localhost:3000). Il modulo dei contatti richiede `NEXT_PUBLIC_WEB3FORMS_KEY` in `.env.local` al momento della build.

| Comando | Descrizione |
|---|---|
| `npm run dev` | Server di sviluppo |
| `npm run build` | Build di produzione |
| `npm run start` | Avvia la build |
| `npm run lint` | ESLint |
| `npm test` | Controlla la fisica dell’immersione, poi prova tutte le pagine in Chromium, con il server già avviato. La prima volta serve `npx playwright install chromium` |

Next.js in sviluppo accetta solo gli host elencati in `allowedDevOrigins`, dentro `next.config.mjs`. I nomi dei file in `public/` distinguono maiuscole e minuscole.

## Dove si trovano le cose

| Percorso | Contenuto |
|---|---|
| `src/app/home` | Home: Nereo ed EVA, esploso, disegno, schede, video |
| `src/app/drive` | Simulatore di guida di Nereo |
| `src/app/team`, `join`, `support`, `contact`, `privacy` | Le altre pagine |
| `src/app/site` | Barra, menu, footer, pulsanti, cambio pagina |
| `src/app/data` | Organigramma e gare |
| `src/app/base.css` | Font e regole comuni |
| `scripts` | Immagini dei robot, modello leggero, scheda di potenza, test |

Gli indirizzi del vecchio sito rimandano alle pagine nuove da `next.config.mjs`. Le schede dei veicoli (`/prototypes/...`) portano per ora alla home.

## Home, l’esploso segue lo scroll

Scorri verso il basso, fermati sulla pinza e torna indietro. Puoi anche usare “Look inside” e i tre pulsanti in basso. Nelle ultime due viste i richiami di Nereo ed EVA aprono i dettagli, resi dal CAD. Con `Esc` torni allo stesso punto.

| Avanzamento nella scena | Cosa cambia |
| --- | --- |
| 0–16% | Il titolo sale e scompare mentre EVA si sposta al centro. |
| 6–65% | La camera gira attorno a EVA. I gruppi si separano secondo `order` in `EVA_transforms.json`, dal coperchio dell’elettronica alle piastre inferiori. |
| 65–74% | Il veicolo rimane aperto. Compaiono i richiami ai tre dettagli. |
| 74–97% | Il disegno sale dal basso. I contorni si sovrappongono agli stessi componenti del modello. |

### Rendering e aggiornamento del CAD

La home disegna EVA in tempo reale con Three.js da `public/models/EVA_scroll.glb` (518.189 triangoli) e `EVA_transforms.json`. `src/app/home/assembly.js` abbina i nodi con `userData.id` e sposta solo le traslazioni, sottraendo a ogni figlio il movimento già ereditato dal genitore. Ogni gruppo occupa il 34% della sequenza: con intervalli più brevi i propulsori verticali attraversano la piastra inferiore. Il canvas si ridisegna solo quando cambia lo scroll. Con movimento ridotto, risparmio dati, WebGL assente o download fallito restano le viste fisse.

Per ottimizzare un nuovo export, dalla radice esegui

```sh
npx @gltf-transform/cli@4.5.1 optimize EVA_montato.glb public/models/EVA.glb --compress meshopt --flatten false --join false --instance false --palette false --simplify-error 0.001 --texture-compress webp --texture-size 1024
npx @gltf-transform/cli@4.5.1 optimize EVA_montato.glb public/models/EVA_scroll.glb --compress meshopt --flatten false --join false --instance false --palette false --simplify-ratio 0.1 --simplify-error 0.005 --texture-compress webp --texture-size 1024
node scripts/render-robots.mjs
```

Il primo comando produce il modello dettagliato per le immagini, il secondo quello leggero per lo scroll. Entrambi conservano gerarchia, nomi ed extras. Il terzo rigenera pose iniziale e finale e disegno dalla stessa scena della home e salva in `anchors.json` la posizione dei richiami. `EVA_montato.glb` pesa 180 MB, oltre il limite di GitHub: tienilo fuori dal repository.

### Nereo ed EVA affiancati

I due veicoli hanno la stessa dimensione e ruotano in modo speculare. Su telefono in verticale aprono insieme, poi lo scroll ingrandisce quello scelto. Si cambia con i pulsanti Nereo ed EVA, con uno swipe o toccando il robot in apertura. Il veicolo nascosto non viene disegnato. `src/app/home/vehicles.js` contiene modello, trasformazioni, inquadratura e richiami di ciascuno.

Nereo usa `public/models/NEREO_scroll.glb` (394.457 triangoli, Meshopt) e `NEREO_transforms.json`. Il modello ha già Y verso l’alto e Z positivo in avanti. I 155 pezzi mantengono materiali e orientamento originali. A ogni fotogramma, la home riparte dalla posizione montata di ciascun nodo e somma gli spostamenti dei suoi passi. Gli otto passi si sovrappongono parzialmente e seguono lo scroll in entrambi i sensi. La camera segue il flight controller al quinto passo e la batteria al sesto.

Per aggiornare Nereo, usa entrambi i comandi di ottimizzazione di EVA sostituendo `EVA` con `NEREO` nei due percorsi. Copia il JSON corrispondente in `public/models` e rilancia `node scripts/render-robots.mjs`. Controlla che i cinque richiami siano leggibili anche su telefono.

### Schede elettroniche

`src/app/home/Boards.jsx` apre sul flight controller di Nereo e mostra anche la scheda di potenza del nuovo ROV. Le schede sono in `boards` e `nextBoards`, dentro `vehicles.js`. Quelle di EVA hanno `hidden: true`: toglilo per mostrarle. Main e Arm hanno già il render, Power e Sensor no.

La scheda di potenza arriva dal progetto KiCad `newrov_power_pcb` e si può vedere anche dal retro. Per il TSR 1-2433 c’è il modello della libreria di KiCad. COSEL CHS604805-S e i due OmniOn QSDW050A0B41-PHZ sono modelli semplificati, con le quote dei datasheet, creati da `scripts/pcb-models/make.py`. Per rifare le immagini, con una copia del progetto,

```sh
python3 scripts/pcb-models/make.py newrov_power_pcb.kicad_pcb copia/newrov_power_pcb.kicad_pcb
kicad-cli pcb render --background transparent --perspective -w 3200 -h 2560 --side top --rotate "-40,0,-35" --zoom 0.72 -o fronte.png copia/newrov_power_pcb.kicad_pcb
kicad-cli pcb render --background transparent --perspective -w 3200 -h 2560 --side bottom --rotate "-40,0,30" --zoom 0.72 -o retro.png copia/newrov_power_pcb.kicad_pcb
```

poi ritagliale e salvale come `next-board-power.webp` e `next-board-powerback.webp` in `src/app/home`.

### Video

“Watch them dive” apre `public/HomeAssets/robots-in-water.mp4`, 29 secondi senza audio montati da otto riprese del team: EVA a Orfù, Nereo sul Po, ad Avigliana e in Liguria. Se rimonti il video, aggiorna i secondi di `places` in `src/app/home/Film.jsx`.

## Navigazione, footer e privacy

`src/app/site` contiene le parti comuni a tutte le pagine.

- **Barra.** Trasparente sull’apertura, si riempie d’acqua scorrendo, esce verso il basso e torna risalendo. Durante la timeline resta nascosta. Dopo l’apertura compare anche il pulsante per tornare in cima.
- **Menu.** Nereo scende con il cavo e illumina la voce indicata. Le voci sono in `places`, dentro `Shell.jsx`. Il cavo è una striscia dritta spostata con `transform`: una curva SVG fa perdere fotogrammi a Firefox. Il movimento a riposo è un’animazione CSS sul compositor e la pagina sotto il menu non viene disegnata. L’icona di Nereo nel menu, nei pulsanti e nella 404 è `src/app/site/nereo.webp`.
- **Pulsanti.** `Liquid` è il pulsante principale. `Tow` mostra Nereo e serve solo per i veicoli. La superficie dell’acqua deriva da Liquid Gauge di Kokonut UI (MIT).
- **Cambio pagina.** `Tide.jsx` copre lo schermo, attende la pagina nuova e poi si ritira. Verso i veicoli passa anche Nereo. Con `prefers-reduced-motion` il cambio è immediato. Il tasto Indietro non ha animazione.
- **Privacy.** Il testo inglese e italiano arriva da `src/app/privacy/content.js`.
- **Indirizzi.** `/about` e `/about-us` portano a `/team`, `/privacy-policy` a `/privacy`, `/donate` e `/sponsors` a `/support`.

## Drive Nereo, il simulatore

`/drive` fa pilotare Nereo in una prateria di posidonia: tre oggetti da trovare e inquadrare, circa due minuti. Le foto scattate finiscono nel diario finale.

| Comando | Telefono | Tastiera | Gamepad |
|---|---|---|---|
| Avanti, indietro, laterale | Stick sinistro | `W` `S` `A` `D` | Stick sinistro |
| Profondità, rotazione | Stick destro | Frecce | Stick destro |
| Vista esterna | Pulsante | `C` | |
| Fine immersione | Pulsante | `Esc` | |

Sul telefono in verticale la pagina iniziale invita a girarlo, perché in orizzontale il campo visivo passa da circa 41° a 100°. Si può guidare anche in verticale.

La disposizione è quella di `joy_to_cmdvel.py`, usata dai piloti. Senza comando verticale Nereo mantiene la profondità.

- **Fisica.** `dynamics.js` non dipende da Three.js e si prova con `node scripts/drive.mjs`. Massa, disposizione dei motori e limite dei PWM sono quelli del veicolo. La rotazione è ricavata dalle virate del pilota nella prova in piscina del 9 dicembre 2026 (63 finestre di 4 s, R² 0,71, errore mediano 7°). Nereo non misura la propria velocità, quindi resistenza e velocità massima, circa 1 m/s, sono stime.
- **Scena.** `scene.js` disegna tutto con Three.js, senza texture. La posidonia è una sola zolla di ciuffi che segue la camera. `seabed` è scritta due volte, in JavaScript e in GLSL: vanno cambiate insieme. Oggetti e scogli sono in `dynamics.js`. Se i fotogrammi rallentano, risoluzione e numero di ciuffi scendono da soli.
- **Come ci si arriva.** Nella home: la fascia “Now drive it.” dopo il disegno (`src/app/home/Plunge.jsx`), che usa `poster.webp` senza caricare il 3D. Poi menu e footer. `opengraph-image.jpg` è l’anteprima quando si condivide il link.
- **Ripieghi.** Senza WebGL resta `poster.webp` con un rimando alla home. Se manca il modello l’immersione funziona lo stesso, senza vista esterna. Con movimento ridotto acqua e piante restano ferme e il cambio di vista è immediato.

`public/models/NEREO_drive.glb` (35.047 triangoli, un solo materiale, 127 KB) si ricava da `NEREO_scroll.glb`, con un errore massimo di 2 mm:

```sh
npm install --no-save @gltf-transform/core@4 @gltf-transform/functions@4 @gltf-transform/extensions@4 meshoptimizer@1
node scripts/light-model.mjs public/models/NEREO_scroll.glb public/models/NEREO_drive.glb 0.002
```

## Join us

`src/app/join` mostra l’anno accademico come linea d’acqua: la marea sale a ottobre e marzo, i mesi in cui di solito aprono le candidature, e Nereo galleggia sulla data di oggi. I mesi sono in `rounds`, dentro `Rounds.jsx`. Le divisioni e i responsabili arrivano da `teamOrganogram.json`.

## Support us e Contact

`src/app/support` porta alla piattaforma del Politecnico. Scegliendo un importo Nereo scende sul cavo. L’importo finale si decide sulla piattaforma.

`src/app/contact` invia a Web3Forms. Serve `NEXT_PUBLIC_WEB3FORMS_KEY` al momento della build. Se manca, o se l’invio fallisce, il testo resta nel modulo e compare l’indirizzo email.

## Team, l’equipaggio e la rotta

- **Timeline.** L’anno ruota con lo scroll e resta fermo quando la foto è al centro. La linea è in scala, quindi si vede il salto dal 2019 al 2022. Gli anni sono collegamenti alle singole edizioni. I dati arrivano da `src/app/data/competitions.js`. Le sette foto sono state ingrandite con Canva (file `-hd.webp`, lato lungo 2800 px). Sugli schermi touch ogni swipe si ferma su un’edizione.
- **Foto del team.** `public/AboutUsAssets/team/` contiene `IMG_8402` in AVIF a cinque larghezze, codificata in anticipo dallo scatto originale. Il browser scarica solo la misura adatta allo schermo.
- **Prove in acqua.** In ordine di data: Orfù, Po, Avigliana, Liguria, Avigliana. I dati sono in `src/app/team/waters.js`. La foto del mare è un fotogramma della telecamera di Nereo. In verticale i pannelli restano fermi e seguono il dito: ogni pixel di scroll chiude un po’ il pannello aperto e apre il successivo. La velocità dipende dall’altezza di `.stack` in `about.css`.
- **Eventi.** A&T, Biennale Tecnologia e visita al MDM Lab dell’Università di Firenze, in ordine di data, in `src/app/team/Ashore.jsx`.
- **Organigramma.** Subito dopo la foto del team. Team Leader, reparti MATE e R&D, poi le divisioni da aprire. Ritratti per i responsabili, nomi per gli altri membri. La ricerca ignora gli accenti e apre le divisioni con un risultato. I dati arrivano da `teamOrganogram.json`.

## Deploy

Ogni push su `master` avvia [`deploy.yml`](.github/workflows/deploy.yml): il server scarica il codice, installa le dipendenze, compila e ricarica `politocean-web` con pm2. Se un comando fallisce si ferma, e se fallisce la build rimette quella precedente.

Secrets richiesti (Settings → Secrets and variables → Actions): `SERVER_IP`, `SERVER_USER`, `SSH_PRIVATE_KEY`.

## Contribuire

1. Crea un branch dalla `master`.
2. Sviluppa e verifica con `npm run build` (deve compilare senza errori).
3. Apri una Pull Request.

---

<sub>Realizzato con 💙 dagli studenti del team PoliTOcean — Politecnico di Torino.</sub>
