# AI in het onderwijs

Nederlandstalig behoefteonderzoek met een adaptieve vragenlijst voor PO, VO en MBO. Deelnemers hebben geen account nodig. Beheerders gebruiken een beveiligd dashboard om resultaten te bekijken, te analyseren en te exporteren.

## Lokaal starten

Gebruik Node.js 24 LTS en npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. De demonstratiemodus start leeg en toont een banner. Gebruik alleen fictieve antwoorden. De demo bewaart inzendingen en instellingen in `.playwright/demo-store.json`. De demonstratiebeheerder logt in met `beheer@demo.local` en `demobeheer`. Het demonstratieaccount bestaat uitsluitend in de Vite-devserver. Wis het lokale bestand alleen als je de demo wilt terugzetten. De browsertest gebruikt een afzonderlijk bestand.

## Hosting en overdracht

1. **GitHub.** Maak een lege privérepository en zet de broncode erin. Als je een meegeleverd Git-bundle hebt, initialiseer je de lokale checkout met `git clone ai-onderzoek.bundle ai-onderzoek-checkout`. Als je de losse bronbestanden gebruikt, voer je `git init -b main`, `git add .` en `git commit -m "Importeer behoefteonderzoek"` uit.
2. **Centrale bron.** Voeg in de checkout de GitHub-repository toe met `git remote add origin https://github.com/JOUW-ORGANISATIE/JOUW-REPO.git` en voer `git push -u origin main` uit. Vervang een bestaande bundle-remote zo nodig met `git remote set-url origin ...`. De lockfile, migraties en configuratie horen in Git. Omgevingsvariabelen met sleutels horen in het platform.
3. **Supabase.** Maak een project en kies een passende regio. Schakel publieke registratie uit onder Authentication. De applicatie gebruikt de Auth API voor login en PostgreSQL voor inzendingen, rollen, versies en instellingen.
4. **Migraties.** Voer de SQL-bestanden uit `supabase/migrations/` in bestandsvolgorde uit in de Supabase SQL Editor. Je kunt ook de Supabase CLI gebruiken met `supabase link --project-ref JOUW_PROJECT_REF` en `supabase db push`. De productie-enquête start gesloten en zonder inzendingen. Schakel Supabase Cron in en laat dagelijks de bewaartermijn bewaken met het SQL-fragment hieronder.
5. **Beheerder.** Maak onder Authentication → Users een gebruiker aan met een sterk wachtwoord, bevestig het e-mailadres en voeg het gebruikers-ID met SQL toe aan de beheerdersrol. Verwijder deze rij om toegang direct in te trekken.

   ```sql
   insert into public.admin_roles (user_id)
   values ('VUL-HIER-HET-UUID-VAN-DE-GEBRUIKER-IN');
   ```

6. **Omgevingsvariabelen.** Gebruik de waardes uit Supabase Project Settings en vul in Vercel de volgende servervariabelen in. Gebruik verschillende Supabase-projecten voor previews en productie indien beide externe data gebruiken. Voor een lokale integratietest kun je `.env.example` kopiëren naar `.env.local` en `LOCAL_DEMO=false` instellen.

   | Naam | Waarde |
   | --- | --- |
   | `SUPABASE_URL` | HTTPS-project-URL van Supabase |
   | `SUPABASE_ANON_KEY` | Publieke anon- of publishable key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Servergeheim met service_role-toegang |
   | `RATE_LIMIT_SECRET` | Onafhankelijk geheim, bijvoorbeeld uitvoer van `openssl rand -hex 32` |
   | `PUBLIC_SURVEY_URL` | Definitieve publieke URL van de welkomstpagina, inclusief HTTPS |

7. **Vercel.** Importeer de repository als Vite-project. Kies Node.js 24, buildcommando `npm run build` en uitvoermap `dist`. Vercel verwerkt de TypeScript-functie in `api/onderzoek.ts`, en leest de routeregels en beveiligingsheaders uit `vercel.json`. Houd de onderzoekslink openbaar wanneer je het onderzoek verspreidt. Beheerdersroutes behouden hun eigen authorisatie.
8. **Publieke URL.** Kopieer het toegewezen Vercel-domein of koppel een eigen domein. Vul de definitieve URL in als `PUBLIC_SURVEY_URL`, voer een nieuwe deployment uit en controleer de link en QR-code in **Delen**.
9. **Continuïteitstest.** Vul de privacytekst aan, open het onderzoek tijdelijk, volg de volledige vragenlijst op een telefoon, en controleer de ontvangst in **Individuele antwoorden**. Test ook login in een privésessie, de export, de QR-code en de gesloten status. Voer deze proef bij voorkeur in een apart Supabase-project uit. Controleer in dat geval ook de productieconfiguratie en de gesloten landingspagina vóór opening.
10. **Uitzetten.** Open het onderzoek bij **Instellingen**, stel eventueel start- en eindtijd in, en verspreid de publieke URL of PNG via de uitnodigingsteksten onder **Delen**.
11. **Andere computer.** Voer `git clone` uit, installeer Node.js 24 en herhaal `npm ci` en `npm run dev`. Gebruik `git pull` vóór wijzigingen en push je commits naar de centrale repository. Deel geheime configuratie via een passend geheimenbeheerproces.

### Bewaartermijn plannen

Schakel in Supabase de extensie `pg_cron` in via Cron. Voer vervolgens als projectbeheerder uit:

```sql
select cron.schedule(
  'survey-purge-expired',
  '15 2 * * *',
  'select public.survey_purge_expired();'
);
```

Controleer in Cron de volgende uitvoering en het resultaat. De API laat verlopen inzendingen direct weg uit het dashboard en uit exports. De dagelijkse taak verwijdert ze fysiek uit de actieve database en ruimt verlopen rate-limitrecords op. Back-ups volgen de bewaartermijn van je gekozen provider en plan.

## Gegevensverwerking en beheer

- Een inzending bevat een willekeurig ID, een tijdstip, een vragenlijstversie, antwoorden en antwoordstatussen. De beheerder kan per open antwoord labels toevoegen. De browser bewaart een concept lokaal tot succesvolle indiening. Gebruik op een gedeeld toestel een privévenster als je geen concept wilt achterlaten.
- Het IP-adres staat niet in de inzending. De backend gebruikt het adres uit de Vercel-proxy voor een versleutelde HMAC-sleutel per actie. Alleen de afgeleide sleutel, teller en vervaldatum komen in de rate-limittabel. De inzendingslimiet is 120 aanvragen per gedeeld adres per tien minuten. De loginlimiet is 15. Een verborgen lokveld helpt eenvoudige bots tegenhouden.
- Vercel kan verzoekmetadata verwerken zoals IP-adres, user-agent, tijdstip, route en status. Supabase verwerkt databasegegevens en authenticatiegegevens van beheerders. Supabase ontvangt bij databasetoegang verkeer vanaf de Vercel-functie. Providerinstellingen kunnen aanvullende logs of back-ups maken. De applicatiecode schrijft geen verzoekinhoud, antwoorden, sleutels of persoonsgegevens naar de log. Controleer de feitelijke instellingen, regio, retentie en verwerkersvoorwaarden van beide diensten vóór verspreiding. Gebruik voor het logo bij voorkeur een bestand onder het eigen domein om extra verwerking door derden te vermijden.
- Vul in de privacyverklaring doel, verantwoordelijke organisatie, contactadres, bewaartermijn, hosting, eventuele doorgifte en rechten in. Vrije velden kunnen desondanks informatie bevatten die iemand herkenbaar maakt. Beperk daarom toegang en behandel ook exports en rapportages vertrouwelijk. De beheerder bepaalt het toepasselijke privacybeleid en beoordeelt de technische inrichting.
- Supabase-tabellen en functies zijn afgeschermd voor openbare en normale ingelogde clients. Vercel valideert inzendingen server-side en controleert bij elke beheeractie zowel het Auth-token als de beheerdersrol. Het tijdelijke beheertoken wordt bewaard voor de browsertab. De instellingen en publieke vragen zijn leesbaar via de openbare onderzoekroute.
- Grafieken berekenen percentages per beantwoorde vraag. Bij meerdere antwoorden per persoon kan het totaal boven 100% komen. Instellingen maken een nieuwe vraagversie aan en bewaren versie-informatie bij elke inzending. Laat de betekenis van bestaande antwoord-ID’s gelijk bij een herschrijving. Voeg een nieuwe antwoordoptie toe als de betekenis verandert. De standaard PO/VO/MBO-vergelijkingen en vertakkingen gebruiken de oorspronkelijke technische IDs.
- De strategische analyse gebruikt uitsluitend ingevulde gegevens en gekoppelde activiteiten. De sectie licht de drempels toe. Kleine aantallen, zelfselectie en onzekerheid vragen om interpretatie door de beheerder. Er wordt geen externe AI-service gebruikt.

Providerbronnen: [Vercel Runtime Logs](https://vercel.com/docs/logs/runtime) en [Supabase Logs](https://supabase.com/docs/guides/platform/logs).

## Controle vóór overdracht

```sh
npm run typecheck
npm test
npx playwright install chromium
npm run test:browser
npm run build
```

Op een computer met Chromium kun je `CHROMIUM_PATH=/pad/naar/chromium npm run test:browser` gebruiken. De SQL-test draait met een lokale PostgreSQL-engine. Zie `PROJECT_STATUS.md` voor de uitgevoerde controles en de nog benodigde externe stappen.

## Projectdocumentatie

- [Volledige oorspronkelijke bouwopdracht](docs/BOUWOPDRACHT.md)
- [Huidige projectstatus en testresultaten](PROJECT_STATUS.md)
