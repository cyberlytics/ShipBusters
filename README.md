# WAE-2025SS-TeamBlue-ShipBusters

Vorraussetzungen:
    Node.js
    Package manager (recommended: npm)

Setup test:
    npm install --save-dev jest

    

Tests ausführen:
    cd into directory where tests and code to test is stored
    write "npm test" into the cmd

Setup Backend:
    cd sys-src/shipbusters-backend
    npm install
    npm start


Setup Frontend:
    cd sys-src/shipbusters-frontend
    npm install --global http-server
    http-server

    => auf link klicken


Alternativ: 
    cd "wae-2025ss-teamblue-shipbusters"
    npm run installAll

    npm run startWin
  oder
    npm run startLinOrMac

    !!das Linux/Mac Skript wurde nicht getestet!!

    Alle Tests starten:
    npm test


# WAE-2025SS-TeamBlue-ShipBusters

## Voraussetzungen

- [Node.js](https://nodejs.org/)
- Ein Package Manager (empfohlen: `npm`)

---

## 📦 Setup für Tests

```bash
npm install --save-dev jest
```

---

## ✅ Tests ausführen

1. In das Verzeichnis navigieren, das die zu testenden Dateien und die Tests enthält:

```bash
cd <Pfad-zum-Testverzeichnis>
```

2. Dann Tests ausführen:

```bash
npm test
```

---

## 🛠 Backend starten

```bash
cd sys-src/shipbusters-backend
npm install
npm start
```

---

## 🎮 Frontend starten (manuell)

```bash
cd sys-src/shipbusters-frontend
npm install --global http-server
http-server
```

Anschließend den angezeigten Link im Browser öffnen (z. B. `http://localhost:8080`).

---

## 🚀 Alternativ: Alles automatisch starten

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

> ⚠️ Das Linux/Mac-Skript wurde bisher **nicht getestet**.

---

## 🔁 Alle Tests auf einmal starten

```bash
npm test
```
