# CrossFit Leiden - Checklist App

Een moderne, mobiel-geoptimaliseerde webapplicatie voor het digitaliseren van opening- en sluitingsroutines voor CrossFit Leiden. Deze app maakt gebruik van Google Sheets als backend database en biedt een intuïtieve interface voor personeel om dagelijkse checklists af te werken.

## 🎯 Functionaliteiten

- **Interactieve Checklists**: Stap-voor-stap taken afvinken tijdens opening en sluiting
- **Media Ondersteuning**: Foto's en instructievideo's bij elke taak
- **Management Communicatie**: Berichten van management worden prominent getoond
- **Automatische Logging**: Alle voltooide checklists worden opgeslagen in Google Sheets
- **Google Authenticatie**: Veilige toegang via Google accounts
- **Mobile-First Design**: Geoptimaliseerd voor smartphones en tablets
- **Progressive Web App**: Installeerbaar op het startscherm van mobiele apparaten

## 🚀 Quick Start

### Vereisten

- Node.js 18+ en npm
- Een Google Cloud Project met Sheets API toegang
- Een Google Spreadsheet (zie template hieronder)

### Installatie

1. **Clone de repository**
   ```bash
   git clone <repository-url>
   cd staffapp
   ```

2. **Installeer dependencies**
   ```bash
   npm install
   ```

3. **Configureer environment variabelen**
   ```bash
   cp .env.example .env
   ```

   Vul de volgende waarden in `.env`:
   - `VITE_GOOGLE_CLIENT_ID`: Je Google OAuth 2.0 Client ID
   - `VITE_GOOGLE_API_KEY`: Je Google API Key
   - `VITE_SPREADSHEET_ID`: Het ID van je Google Spreadsheet

4. **Start de development server**
   ```bash
   npm run dev
   ```

5. **Open de app**
   Navigeer naar `http://localhost:5173` in je browser

## 🔧 Google Cloud Setup

### Stap 1: Google Cloud Project aanmaken

1. Ga naar [Google Cloud Console](https://console.cloud.google.com/)
2. Maak een nieuw project aan (of selecteer een bestaand project)
3. Noteer je Project ID

### Stap 2: Google Sheets API activeren

1. Ga naar "APIs & Services" > "Library"
2. Zoek naar "Google Sheets API"
3. Klik op "Enable"

### Stap 3: OAuth 2.0 Credentials aanmaken

1. Ga naar "APIs & Services" > "Credentials"
2. Klik op "Create Credentials" > "OAuth client ID"
3. Configureer het OAuth consent screen (indien nodig)
4. Selecteer "Web application" als applicatie type
5. Voeg authorized JavaScript origins toe:
   - Voor development: `http://localhost:5173`
   - Voor productie: je productie URL (bijv. `https://checklist.crossfitleiden.nl`)
6. Kopieer de **Client ID** naar je `.env` bestand

### Stap 4: API Key aanmaken

1. Ga terug naar "Credentials"
2. Klik op "Create Credentials" > "API key"
3. (Optioneel) Beperk de API key tot Google Sheets API
4. Kopieer de **API Key** naar je `.env` bestand

## 📊 Google Sheets Setup

### Spreadsheet Structuur

Maak een nieuwe Google Spreadsheet aan met de volgende tabbladen:

#### 1. OpeningTasks Sheet

Kolommen:
| A (ID) | B (Description) | C (VideoURL) | D (PhotoURL) | E (Required) |
|--------|-----------------|--------------|--------------|--------------|
| task-1 | Alarm uitzetten | https://... | https://... | TRUE |
| task-2 | Lichten aanzetten | | https://... | TRUE |
| task-3 | Temperatuur checken | | | FALSE |

#### 2. ClosingTasks Sheet

Zelfde structuur als OpeningTasks:
| A (ID) | B (Description) | C (VideoURL) | D (PhotoURL) | E (Required) |
|--------|-----------------|--------------|--------------|--------------|
| task-1 | Alarm inschakelen | https://... | https://... | TRUE |
| task-2 | Lichten uitdoen | | https://... | TRUE |
| task-3 | Deuren controleren | | | TRUE |

#### 3. Logs Sheet

Kolommen (automatisch gevuld door app):
| A (Timestamp) | B (Type) | C (UserName) | D (UserEmail) | E (Completed) | F (Total) | G (Notes) |
|---------------|----------|--------------|---------------|---------------|-----------|-----------|

#### 4. Messages Sheet

Kolommen:
| A (Title) | B (Message) |
|-----------|-------------|
| Belangrijk bericht | Let op: morgen onderhoud aan airco |

### Spreadsheet Rechten

1. Ga naar je spreadsheet
2. Klik op "Share" rechtsboven
3. Voeg het email adres van je service account toe (indien gebruikt)
4. Of maak de sheet toegankelijk voor "Anyone with the link" (Can view)

### Spreadsheet ID vinden

Het Spreadsheet ID vind je in de URL:
```
https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/edit
```

Kopieer dit ID naar je `.env` bestand.

## 📱 PWA Installatie

De app kan geïnstalleerd worden op smartphones en tablets:

### iOS (iPhone/iPad)
1. Open de app in Safari
2. Tik op het "Deel" icoon (vierkant met pijl omhoog)
3. Scroll naar beneden en tik op "Add to Home Screen"
4. Geef de app een naam en tik op "Add"

### Android
1. Open de app in Chrome
2. Tik op het menu (drie puntjes rechtsboven)
3. Tik op "Add to Home screen"
4. Bevestig de installatie

## 🏗️ Project Structuur

```
staffapp/
├── public/
│   ├── manifest.json          # PWA manifest
│   └── icons/                 # App icons (toe te voegen)
├── src/
│   ├── components/            # React componenten
│   │   ├── TaskItem.jsx       # Individuele taak component
│   │   └── MediaViewer.jsx    # Photo/video viewer modal
│   ├── context/
│   │   └── AppContext.jsx     # Global state management
│   ├── pages/
│   │   ├── Login.jsx          # Login pagina
│   │   ├── Home.jsx           # Home met routine keuze
│   │   └── Checklist.jsx      # Checklist pagina
│   ├── utils/
│   │   └── googleSheetsService.js  # Google Sheets API integratie
│   ├── App.jsx                # Main app met routing
│   ├── main.jsx               # App entry point
│   └── index.css              # Global styles met Tailwind
├── .env.example               # Environment variabelen template
├── tailwind.config.js         # Tailwind configuratie
└── vite.config.js             # Vite configuratie
```

## 🎨 Gebruik

### Voor Personeel

1. **Inloggen**
   - Open de app op je telefoon
   - Klik op "Inloggen met Google"
   - Autoriseer de app

2. **Checklist Starten**
   - Kies "Opening Routine" of "Closing Routine"
   - Lees eventuele berichten van management

3. **Taken Afwerken**
   - Vink elke taak af na voltooiing
   - Bekijk foto's/video's voor instructies indien nodig
   - Alle verplichte taken moeten worden voltooid

4. **Opmerkingen Toevoegen**
   - Voeg relevante opmerkingen toe in het tekstveld
   - Bijvoorbeeld problemen, laag voorraad items, etc.

5. **Versturen**
   - Klik op "Checklist Versturen"
   - Bevestiging verschijnt
   - Data wordt opgeslagen in Google Sheets

### Voor Management

1. **Berichten Plaatsen**
   - Open de Google Spreadsheet
   - Ga naar het "Messages" tabblad
   - Vul een bericht in (titel en tekst)
   - Personeel ziet dit meteen bij het openen van de app

2. **Taken Aanpassen**
   - Bewerk het "OpeningTasks" of "ClosingTasks" tabblad
   - Voeg nieuwe taken toe of bewerk bestaande
   - Wijzigingen zijn direct zichtbaar in de app

3. **Logs Bekijken**
   - Ga naar het "Logs" tabblad
   - Zie wanneer checklists zijn voltooid
   - Lees opmerkingen van personeel
   - Exporteer data voor analyses

## 🔨 Development

### Build voor productie
```bash
npm run build
```

### Preview production build
```bash
npm run preview
```

### Linting
```bash
npm run lint
```

## 📦 Deployment

De app kan gehost worden op verschillende platforms:

### Vercel (Aanbevolen)
1. Push code naar GitHub
2. Importeer project in Vercel
3. Configureer environment variabelen in Vercel dashboard
4. Deploy!

### Netlify
1. Push code naar GitHub
2. Importeer project in Netlify
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Configureer environment variabelen

### Eigen Server
1. Build de app: `npm run build`
2. Upload de `dist` folder naar je webserver
3. Configureer je webserver om alle routes naar `index.html` te leiden

## 🔒 Beveiliging

- Alle communicatie verloopt via HTTPS (in productie)
- Google OAuth authenticatie voor gebruikerstoegang
- API keys en credentials worden veilig opgeslagen in environment variabelen
- Spreadsheet toegang kan beperkt worden tot specifieke Google accounts

## 🤝 Bijdragen

Voor vragen, bugs of feature requests, open een issue in de repository.

## 📄 Licentie

Dit project is ontwikkeld voor CrossFit Leiden.

## 🙏 Credits

Gebouwd met:
- React + Vite
- Tailwind CSS
- Google Sheets API
- React Router
- React Icons

---

**Veel succes met het gebruik van de CrossFit Leiden Checklist App!** 💪
