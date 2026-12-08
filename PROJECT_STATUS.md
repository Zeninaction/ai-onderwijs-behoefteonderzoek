# Projectstatus

## Gerealiseerd

- Nederlandstalige, responsieve welkomstpagina, adaptieve vragenlijst met twintig vragen, lokale concepthervatting en delen na een bevestigde inzending.
- Gedeelde validatie voor schaal, keuzes, vrije tekst, exclusieve opties en sprongen. De inzending bewaart de vraagversie en de status per actief veld.
- Beheeromgeving met login, individuele inzendingen, grafieken, filters en vergelijkingen, handmatige labels, strategische analyse, Excel/CSV/JSON-export, PNG, afdrukbare rapportage en QR-code.
- Instellingen voor teksten, logo-URL, begin- en einddatum, bewaartermijn, activiteiten, vragen, voorvertoning, versies en bevestigde verwijdering.
- PostgreSQL-migraties voor RLS, databaserechten, versies, atomaire deduplicatie, rate limiting en opschoning. De productie-enquête start gesloten en met lege tabellen.

## Ontwerpkeuzes

- React, TypeScript, Vite, Tailwind, Lucide en Recharts. De productie-API op Vercel gebruikt Supabase Auth en PostgreSQL.
- Inzendingen en vraagdefinities gebruiken versiegebonden JSONB. Dit ondersteunt extra vragen zonder schemamigratie. Open antwoorden blijven als tekst in de eigen database.
- De ontwikkelserver heeft een demonstratiemodus met lokale bestandsopslag en de demo-login uit de README.
- Analyse gebruikt aantallen, percentages en transparante drempels. Externe AI-clustering is optioneel in de opdracht en is buiten de implementatie gebleven.
- Een grote enquête kan een verder gepagineerde dashboard-API vereisen. De API haalt pagina's uit Supabase op en levert de selectie aan het dashboard. Er is lokaal getest op de functionele gebruikersstromen.

## Lokale controle

`npm ci`, `npm run dev`, `npm test`, `npm run test:browser`, `npm run typecheck`, `npm run build`.

De geautomatiseerde databasecontrole draait op PGlite met de migraties en testrollen. De browsertest draait op Chromium met een apart, lokaal demobestand. TypeScript, de productiebuild, zeven database- en modeltests en de uitgebreide mobiele Chromium-test slagen lokaal. Die browsertest controleert onder meer succesvol bewaren, herstel na een fout, dubbel versturen, filtering, versiebeheer, labels, Excel, CSV, grafiek- en QR-PNG, PDF-weergave en openen en sluiten. De npm-audit van productiedependencies meldt geen kwetsbaarheden op het moment van oplevering.

## Nog extern in te richten

- Supabase-project, Auth-account, SQL-migraties, cronregistratie voor de bewaartermijn, providerinstellingen en omgevingsvariabelen instellen.
- Vercel koppelen, publieke URL instellen, en in die combinatie de echte aanmelding, inzending en heropening controleren. De publieke deployment en die cloudintegratietest vereisen toegang tot de gekozen diensten.
- Organisatienaam, aanspreekpunt, logo, privacytekst en bewaartermijn invullen en beoordelen vóór verspreiding. WCAG 2.2 AA is het ontwikkeldoel. Een onafhankelijke conformiteitsaudit is nog niet uitgevoerd.

## GitHub-overdracht

De broncode, de volledige oorspronkelijke opdracht en de lokale ontwikkelgeschiedenis zijn opgenomen op branch `main` van [Zeninaction/ai-onderwijs-behoefteonderzoek](https://github.com/Zeninaction/ai-onderwijs-behoefteonderzoek). De repository is openbaar. De productiesleutels en lokale demo-inzendingen worden buiten Git bewaard.

## Verder ontwikkelen

Volg de README. Begin met `src/questions.json`, `src/model.ts` en de API-functie voor vragen, branchlogica en validatie. Wijzig reeds uitgerolde SQL via een nieuwe migratie. Verander vragen in productie vanuit Instellingen om eerdere versies te behouden. Onderhoud de tests en commit nieuwe fases in de centrale repository.
