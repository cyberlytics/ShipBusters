# ShipBusters
## Voraussetzungen

- [Node.js](https://nodejs.org/)
- Ein Package Manager (empfohlen: `npm`)

---

## Alles automatisch starten

```bash
cd wae-2025ss-teamblue-shipbusters
npm run installAll
```

Dann:

```bash
npm run startWin     # für Windows
```

oder

```bash
npm run startLinOrMac  # für Linux / macOS
```

> Das Linux/Mac-Skript wurde bisher **nicht getestet**.

---

## Alle Tests auf einmal starten

```bash
npm test
```

---

## Alternativ: alles einzeln starten


## Setup für Tests (sollte durch npm install bereits abgedeckt werden, nur für den Fall der Fälle)

```bash
npm install --save-dev jest
```

## Tests ausführen

1. In das Verzeichnis navigieren, das die zu testenden Dateien und die Tests enthält:

```bash
cd <cd sys-src\shipbusters-frontend\Shipbusters_Phaser>
```
oder
```bash
cd <cd sys-src\shipbusters-backend>
```

2. Dann Tests ausführen:

```bash
npm test
```

---

## nur Backend starten

```bash
cd sys-src/shipbusters-backend
npm install
npm start
```

Backend-Server läuft unter https://localhost:3000

---

## nur Frontend starten

```bash
cd sys-src/shipbusters-frontend
npm install
npx http-server
```

Anschließend den angezeigten Link (127.0.0.1:8080) im Browser öffnen.

