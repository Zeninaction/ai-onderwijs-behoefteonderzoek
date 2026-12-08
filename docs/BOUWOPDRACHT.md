# Bouwopdracht – AI in het onderwijs | Behoefteonderzoek

## 1. Opdracht

Je bent een senior full-stack developer, UX/UI-designer en specialist in interactieve onderzoeksapplicaties.

Ontwikkel een complete, professioneel vormgegeven, Nederlandstalige webapplicatie waarmee wij een behoefteonderzoek kunnen uitzetten onder onderwijsprofessionals.

Bouw daadwerkelijk de applicatie, inclusief frontend, backend, database, beveiliging en beheerdersdashboard. Maak de applicatie gereed voor publieke hosting.

Geef niet alleen een ontwerp, voorbeeld of stappenplan.

## 2. Achtergrond

Wij organiseren AI-bijeenkomsten voor onderwijsprofessionals binnen het primair onderwijs, voortgezet onderwijs en middelbaar beroepsonderwijs.

Tijdens deze bijeenkomsten inspireren en ondersteunen wij onderwijsprofessionals bij het ontdekken en toepassen van AI binnen hun onderwijspraktijk.

Voorbeelden van eerdere activiteiten zijn:

- Ontwikkelen van werkbladen en lesmateriaal.
- Ontwikkelen van interactieve apps.
- Bouwen van educatieve games met eigen lesinhoud.
- Experimenteren met nieuwe AI-tools.
- Ontwikkelen van oplossingen voor onderwijsvraagstukken.
- Ontdekken van nieuwe mogelijkheden binnen het onderwijs.
- Kennis en ervaringen delen.

Voorheen werden deze bijeenkomsten goed bezocht. Inmiddels zien we dat de deelname afneemt.

Wij willen onderzoeken of de behoefte is veranderd en hoe wij ons toekomstige aanbod beter kunnen laten aansluiten.

Het onderzoek moet niet gericht zijn op het in stand houden van bestaande bijeenkomsten, maar op het ontdekken van de daadwerkelijke behoeften van onderwijsprofessionals.

## 3. Doelstellingen

Het onderzoek moet inzicht geven in:

- Het huidige AI-kennisniveau.
- De behoefte aan ondersteuning.
- De specifieke ondersteuningsbehoeften.
- De behoefte aan inspiratie.
- De gewenste inspiratieonderwerpen.
- Belemmeringen bij het gebruik van AI.
- Inhoudelijke interesses.
- Gewenste werkvormen.
- Redenen om niet deel te nemen.
- Gewenste tijdsinvestering.
- Gewenste momenten en locaties.
- Bereidheid om deel te nemen.
- Concrete wensen en ambities.
- Verschillen tussen PO, VO en MBO.
- De vraag of er überhaupt nog behoefte is aan onze bijeenkomsten.

De resultaten moeten ons helpen om onderbouwde keuzes te maken over wat we behouden, aanpassen, ontwikkelen of stoppen.

## 4. Technische architectuur

Gebruik bij voorkeur:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- Lucide React voor iconen.
- Recharts voor datavisualisatie.
- Supabase voor database en authenticatie.
- Vercel voor publieke hosting.
- GitHub voor versiebeheer.

Gebruik actuele, stabiele en onderling compatibele versies.

Maak een overzichtelijke, modulaire bestandsstructuur.

Zorg dat de applicatie vanaf verschillende computers verder ontwikkeld kan worden via een GitHub-repository.

Sla geen geheime API-sleutels op in GitHub of frontendcode.

Maak de volgende routes:

- `/` – Welkomstpagina.
- `/onderzoek` – Vragenlijst.
- `/bedankt` – Afsluitpagina.
- `/login` – Beheerderslogin.
- `/admin` – Dashboard.
- `/admin/antwoorden` – Individuele antwoorden.
- `/admin/analyse` – Analyse.
- `/admin/instellingen` – Instellingen.
- `/admin/delen` – Onderzoek verspreiden.

## 5. Visuele identiteit

De applicatie moet professioneel, toegankelijk, innovatief en uitnodigend aanvoelen.

Geen standaard enquêteformulier, maar een interactieve digitale ervaring.

Gebruik:

- Een lichte, rustige achtergrond.
- Donkerblauwe tekst.
- Turquoise accenten.
- Subtiele paarse accenten.
- Moderne typografie, bijvoorbeeld Inter.
- Grote afgeronde antwoordkaarten.
- Subtiele schaduwen.
- Voldoende witruimte.
- Functionele iconen.
- Rustige animaties.
- Duidelijke visuele hiërarchie.

Voorgesteld kleurenpalet:

- Achtergrond: #F8FAFC
- Donkerblauw: #0F172A
- Turquoise: #0D9488
- Paars: #6366F1
- Wit: #FFFFFF

Maak de applicatie volledig responsive voor smartphones, tablets en desktops.

Optimaliseer in het bijzonder voor mobiele telefoons, omdat deelnemers waarschijnlijk via een e-mail, WhatsApp-bericht of QR-code deelnemen.

## 6. Welkomstpagina

Titel:

**AI in het onderwijs**

Subtitel:

**Wat heb jij nodig om verder te komen?**

Introductietekst:

AI biedt steeds meer mogelijkheden binnen het onderwijs. Van het ontwikkelen van lesmateriaal tot het bouwen van interactieve toepassingen en het oplossen van onderwijsvraagstukken.

Wij willen onze activiteiten laten aansluiten bij wat jij daadwerkelijk nodig hebt.

Daarom zijn we benieuwd naar jouw ervaringen, behoeften en ideeën. Of je nu net begint met AI, er dagelijks mee werkt of er op dit moment geen behoefte aan hebt: jouw mening is waardevol.

Met jouw antwoorden geven we richting aan ons toekomstige aanbod.

Toon drie kenmerken:

- Ongeveer 5–8 minuten.
- Anoniem.
- Geen goede of foute antwoorden.

Plaats een prominente knop:

**Start het behoefteonderzoek**

Maak ruimte voor een organisatielogo dat later via de beheerdersomgeving toegevoegd kan worden.

## 7. Interactieve vragenlijst

Toon één vraag per scherm.

Gebruik:

- Een dynamische voortgangsbalk.
- Een vraagnummer.
- Grote aanklikbare antwoordkaarten.
- Een knop Vorige.
- Een knop Volgende.
- Subtiele overgangsanimaties.
- Optionele open tekstvelden.
- Duidelijke instructies bij meerdere antwoordmogelijkheden.

Bewaar antwoorden tijdens het invullen lokaal, zodat deelnemers bij het vernieuwen van de pagina verder kunnen gaan.

Verwijder lokale antwoorden na succesvolle verzending.

Laat deelnemers geen account aanmaken.

### Vraag 1 – Onderwijssector

**In welk onderwijs ben je werkzaam?**

Type: enkele keuze.

- PO – Primair onderwijs.
- VO – Voortgezet onderwijs.
- MBO – Middelbaar beroepsonderwijs.
- Anders.

Bij Anders verschijnt een tekstveld:

Namelijk...

### Vraag 2 – Huidige situatie

**Waar sta jij momenteel met AI?**

Type: enkele keuze.

- Ik weet er nog weinig van.
- Ik ben nieuwsgierig, maar gebruik het nauwelijks.
- Ik gebruik AI regelmatig voor eenvoudige taken.
- Ik ontwikkel zelf lesmateriaal en toepassingen.
- Ik experimenteer met geavanceerde AI-toepassingen.
- Ik help anderen binnen mijn organisatie met AI.

### Vraag 3A – Behoefte aan ondersteuning

**In welke mate heb je behoefte aan ondersteuning bij het toepassen van AI binnen jouw onderwijs?**

Type: interactieve schaal van 0 tot 10.

- 0 = Geen behoefte.
- 10 = Veel behoefte.

Toon alle cijfers van 0 tot 10 als aanklikbare elementen.

Laat de deelnemer actief een antwoord kiezen. Gebruik geen vooraf ingevulde waarde.

### Vraag 3B – Gewenste ondersteuning

**Welke ondersteuning zou jou verder helpen?**

Type: meerdere antwoorden mogelijk.

- Leren werken met AI-tools.
- Begeleiding bij het ontwikkelen van eigen toepassingen.
- Hulp bij concrete onderwijsvraagstukken.
- Technische ondersteuning.
- Ondersteuning bij privacy en wetgeving.
- Ondersteuning bij het implementeren van AI binnen mijn school.
- Collega's leren werken met AI.
- Persoonlijke begeleiding.
- Ondersteuning bij het ontwikkelen van AI-beleid.
- Samen experimenteren en ontwikkelen.
- Anders.

Voeg altijd een optioneel open tekstveld toe:

**Welke andere ondersteuning heb je nodig? Licht eventueel je antwoord toe.**

Sla deze vraag over wanneer de deelnemer bij vraag 3A een 0 heeft gekozen.

### Vraag 3C – Behoefte aan inspiratie

**In welke mate heb je behoefte aan inspiratie over de mogelijkheden van AI binnen het onderwijs?**

Type: interactieve schaal van 0 tot 10.

- 0 = Geen behoefte.
- 10 = Veel behoefte.

Gebruik geen vooraf ingevulde waarde.

### Vraag 3D – Gewenste inspiratie

**Waarover zou je graag geïnspireerd willen worden?**

Type: meerdere antwoorden mogelijk.

- Nieuwe AI-tools en ontwikkelingen.
- Praktijkvoorbeelden van andere scholen.
- Vernieuwende vormen van onderwijs.
- Mogelijkheden die ik zelf nog niet ken.
- Voorbeelden van apps, games en interactieve leermiddelen.
- Manieren om werkdruk te verminderen.
- De toekomst van AI en onderwijs.
- Ervaringen en ideeën van andere onderwijsprofessionals.
- Inspirerende toepassingen binnen mijn eigen vakgebied.
- Anders.

Voeg altijd een optioneel open tekstveld toe:

**Waarover zou jij nog meer geïnspireerd willen worden?**

Sla deze vraag over wanneer de deelnemer bij vraag 3C een 0 heeft gekozen.

### Vraag 4 – Belemmeringen

**Wat houdt jou momenteel tegen om meer met AI te doen?**

Type: meerdere antwoorden mogelijk.

- Gebrek aan tijd.
- Gebrek aan kennis en vaardigheden.
- Ik weet niet waar ik moet beginnen.
- Onduidelijkheid over privacy en wetgeving.
- Gebrek aan faciliteiten of licenties.
- Onvoldoende steun vanuit mijn organisatie.
- Ik zie onvoldoende meerwaarde.
- De ontwikkelingen gaan te snel.
- Ik weet niet welke toepassingen betrouwbaar zijn.
- Ik kan zelfstandig voldoende leren.
- Niets houdt mij tegen.
- Anders.

Voeg altijd een optioneel open tekstveld toe:

**Beschrijf waar jij tegenaan loopt of licht je antwoord toe.**

### Vraag 5 – Inhoudelijke interesse

**Waar zou jij meer over willen leren, mee willen experimenteren of in willen ontwikkelen?**

Type: meerdere antwoorden, maximaal drie keuzes.

- Lesmateriaal en werkbladen ontwikkelen.
- Interactieve apps en games bouwen.
- AI inzetten voor differentiatie.
- Werkdruk verminderen.
- Toetsen en feedback.
- AI-geletterdheid bij leerlingen en studenten.
- AI-assistenten en agents bouwen.
- Privacy, ethiek en wetgeving.
- AI-beleid binnen de school.
- Beeld, video en audio genereren.
- Nieuwe AI-tools ontdekken.
- Onderwijs vernieuwen met AI.
- AI inzetten binnen mijn eigen vakgebied.
- Geen van bovenstaande.
- Anders.

Toon hoeveel keuzes de deelnemer nog kan maken.

Voeg altijd een optioneel open tekstveld toe:

**Welke onderwerpen mis je? Wat zou je zelf graag willen ontdekken of ontwikkelen?**

### Vraag 6 – Gewenste werkvorm

**Welke vorm heeft voor jou de meeste waarde?**

Type: meerdere antwoorden mogelijk.

- Inspiratiesessie met nieuwe mogelijkheden.
- Praktische workshop waarin ik iets maak.
- Open AI-lab waarin ik eigen vragen meeneem.
- Samen met anderen experimenteren.
- Verdiepende masterclass.
- Individuele ondersteuning.
- Ondersteuning op mijn eigen school.
- Korte online bijeenkomsten.
- Online kennisbank met voorbeelden.
- Een netwerk waarin we kennis en ervaringen delen.
- Demonstraties van concrete toepassingen.
- Samen met andere scholen iets ontwikkelen.
- Geen van bovenstaande.
- Anders.

Voeg altijd een optioneel open tekstveld toe:

**Beschrijf jouw ideale werkvorm of bijeenkomst.**

### Vraag 7A – Eerdere deelname

**Heb je eerder deelgenomen aan een van onze AI-bijeenkomsten?**

Type: enkele keuze.

- Ja, meerdere keren.
- Ja, één keer.
- Nee, maar ik ken de bijeenkomsten.
- Nee, ik kende de bijeenkomsten nog niet.

### Vraag 7B – Redenen voor niet-deelname

**Wat maakt dat je niet of minder vaak deelneemt aan onze AI-bijeenkomsten?**

Type: meerdere antwoorden mogelijk.

- Het tijdstip komt niet uit.
- De locatie of reistijd.
- Te hoge werkdruk.
- Ik ben onvoldoende op de hoogte.
- Het aanbod is te eenvoudig.
- Het aanbod is te ingewikkeld.
- De inhoud sluit onvoldoende aan.
- Ik leer liever zelfstandig.
- Ik heb inmiddels voldoende kennis.
- Ik volg ergens anders AI-activiteiten.
- Ik heb andere prioriteiten.
- Ik krijg onvoldoende tijd vanuit mijn organisatie.
- Ik heb geen behoefte aan bijeenkomsten.
- Ik neem al regelmatig deel.
- Anders.

Voeg altijd een optioneel open tekstveld toe:

**Andere reden of toelichting.**

Wanneer iemand bij vraag 7A aangeeft de bijeenkomsten niet te kennen, pas de vraagtekst aan naar:

**Wat zou jou kunnen tegenhouden om deel te nemen aan een AI-bijeenkomst?**

Gebruik daarbij alleen relevante antwoordmogelijkheden.

### Vraag 8A – Behoefte aan bijeenkomsten

**Heb je op dit moment behoefte aan bijeenkomsten over AI in het onderwijs?**

Type: enkele keuze.

- Ja, zeker.
- Ja, afhankelijk van de inhoud.
- Misschien, afhankelijk van de vorm en het moment.
- Nee, ik heb op dit moment geen behoefte.
- Nee, ik leer liever op een andere manier.
- Ik weet het nog niet.

Voeg een optioneel tekstveld toe:

**Wil je jouw antwoord toelichten?**

### Vraag 8B – Tijdsinvestering

**Hoeveel tijd zou je willen investeren in een AI-bijeenkomst?**

Type: enkele keuze.

- 30 minuten.
- 1 uur.
- 1,5 uur.
- 2 uur.
- Een dagdeel.
- Een volledige dag.
- Geen behoefte aan bijeenkomsten.

### Vraag 8C – Tijdstip

**Welk moment komt jou het beste uit?**

Type: meerdere antwoorden mogelijk.

- Ochtend.
- Middag.
- Direct na schooltijd.
- Avond.
- Tijdens een studiedag.
- Geen voorkeur.

### Vraag 8D – Locatie

**Waar zou je het liefst deelnemen?**

Type: meerdere antwoorden mogelijk.

- Op mijn eigen school.
- Op een centrale locatie in de regio.
- Bij een innovatielab.
- Bij andere scholen.
- Online.
- Een combinatie van fysiek en online.
- Geen voorkeur.

### Vraag 8E – Frequentie

**Hoe vaak zou je willen deelnemen aan AI-activiteiten?**

Type: enkele keuze.

- Wekelijks.
- Eens per twee weken.
- Eens per maand.
- Eens per kwartaal.
- Enkele keren per jaar.
- Alleen wanneer een onderwerp mij aanspreekt.
- Geen behoefte.

Sla vraag 8B tot en met 8E over wanneer iemand bij vraag 8A expliciet aangeeft geen behoefte aan bijeenkomsten te hebben.

### Vraag 9 – Jouw ideale aanbod

**Stel dat wij morgen iets voor jou kunnen organiseren of ontwikkelen op het gebied van AI. Wat zou dat dan zijn?**

Type: groot open tekstveld.

Placeholder:

Denk niet alleen vanuit ons huidige aanbod. Alles is mogelijk.

### Vraag 10A – Deelname-intentie

**Als wij een bijeenkomst organiseren die volledig aansluit bij jouw behoefte, hoe waarschijnlijk is het dan dat je deelneemt?**

Type: schaal van 0 tot 10.

- 0 = Zeer onwaarschijnlijk.
- 10 = Zeer waarschijnlijk.

Gebruik geen vooraf ingevulde waarde.

### Vraag 10B – Prioriteit

**Wat zouden wij moeten organiseren waarvoor jij bewust ruimte vrijmaakt in je agenda?**

Type: open tekstveld.

### Vraag 11 – Toekomst

**Als jouw kennis van AI geen beperking zou zijn, wat zou je dan willen creëren, veranderen of oplossen binnen jouw onderwijs?**

Type: groot open tekstveld.

Placeholder:

Denk vrij, los van de huidige mogelijkheden.

## 8. Adaptieve logica

De vragenlijst moet intelligent reageren op eerdere antwoorden.

Implementeer de volgende regels:

- Geen behoefte aan ondersteuning: sla de ondersteuningsonderwerpen over.
- Geen behoefte aan inspiratie: sla de inspiratieonderwerpen over.
- Geen behoefte aan bijeenkomsten: sla praktische organisatievragen over.
- Pas de vraag over eerdere deelname aan wanneer iemand de bijeenkomsten niet kent.
- Bij Anders verschijnt een aanvullend tekstveld.
- Open toelichtingsvelden blijven ook beschikbaar zonder dat Anders is geselecteerd.
- Antwoorden zoals Geen van bovenstaande en Niets houdt mij tegen sluiten andere antwoordmogelijkheden binnen dezelfde vraag uit.
- Verwijder niet langer relevante antwoorden wanneer eerdere keuzes worden gewijzigd.
- Pas de voortgangsbalk automatisch aan.
- Laat deelnemers altijd teruggaan.
- Maak open vragen optioneel.
- Maak overslaan van optionele vragen eenvoudig.
- Voorkom dubbele inzendingen door herhaald klikken of netwerkproblemen.

Maak onderscheid tussen:

- Niet beantwoord.
- Automatisch overgeslagen.
- Geen behoefte.
- Daadwerkelijk gekozen antwoord.

Dit onderscheid moet ook zichtbaar zijn in de resultaten.

## 9. Afsluitpagina

Toon na succesvolle verzending:

**Bedankt voor jouw bijdrage!**

Jouw antwoorden helpen ons om toekomstige AI-activiteiten beter te laten aansluiten bij wat onderwijsprofessionals daadwerkelijk nodig hebben.

Samen ontdekken we welke mogelijkheden AI biedt voor het onderwijs.

Toon een subtiele bevestigingsanimatie.

Voeg een knop toe waarmee de deelnemer de vragenlijst met collega's kan delen.

Toon de afsluitpagina uitsluitend wanneer de database bevestigt dat de antwoorden succesvol zijn opgeslagen.

Bij een fout moeten de ingevulde antwoorden behouden blijven en moet de deelnemer opnieuw kunnen proberen.

## 10. Database

Gebruik Supabase met PostgreSQL.

Maak minimaal de volgende tabellen:

### survey_responses

Voor de opslag van enquêteresultaten.

Sla minimaal op:

- Uniek inzendings-ID.
- Datum en tijd van inzending.
- Versie van de vragenlijst.
- Onderwijssector.
- Toelichting onderwijssector.
- AI-kennisniveau.
- Ondersteuningsbehoefte.
- Gewenste ondersteuning.
- Open toelichting ondersteuning.
- Inspiratiebehoefte.
- Gewenste inspiratie.
- Open toelichting inspiratie.
- Belemmeringen.
- Open toelichting belemmeringen.
- Inhoudelijke interesses.
- Open toelichting interesses.
- Gewenste werkvormen.
- Open toelichting werkvormen.
- Eerdere deelname.
- Redenen voor niet-deelname.
- Open toelichting niet-deelname.
- Behoefte aan bijeenkomsten.
- Toelichting behoefte aan bijeenkomsten.
- Gewenste tijdsinvestering.
- Gewenste tijdstippen.
- Gewenste locaties.
- Gewenste frequentie.
- Ideaal aanbod.
- Deelname-intentie.
- Toelichting deelname-intentie.
- Toekomstambitie.
- Status van beantwoorde en overgeslagen vragen.

### survey_settings

Voor instellingen van het onderzoek:

- Titel.
- Introductietekst.
- Afsluittekst.
- Organisatienaam.
- Logo.
- Status open of gesloten.
- Startdatum.
- Einddatum.
- Actieve vragenlijstversie.
- Privacytekst.

### admin_roles

Voor het veilig beheren van beheerdersrechten.

### survey_versions

Voor versiebeheer van vragen en antwoordmogelijkheden.

Zorg dat oude antwoorden correct geïnterpreteerd blijven wanneer de vragenlijst later wordt aangepast.

## 11. Privacy en beveiliging

De vragenlijst moet anoniem kunnen worden ingevuld.

Vraag niet naar:

- Naam.
- E-mailadres.
- Telefoonnummer.
- Naam van de school.
- Leerlinggegevens.
- Andere direct identificerende persoonsgegevens.

Sla geen IP-adressen op bij de enquêteresultaten.

Controleer ook de technische logging en documenteer welke gegevens hosting- en databaseproviders verwerken.

Plaats bij open tekstvelden een korte melding:

Vermeld geen persoonsgegevens van leerlingen, studenten of collega's.

Implementeer:

- Supabase Row Level Security.
- Server-side validatie.
- Beveiligde inzendingsendpoint.
- Bescherming tegen spam.
- Rate limiting.
- Bescherming tegen dubbele verzending.
- Beveiligde beheerdersauthenticatie.
- Server-side controle van beheerdersrechten.
- Bescherming tegen ongeautoriseerde toegang.
- Veilige verwerking van open tekst.
- Bescherming tegen formule-injectie bij exports.

Openbare gebruikers mogen uitsluitend een geldige inzending versturen.

Zij mogen geen resultaten van andere deelnemers bekijken, wijzigen of verwijderen.

Gebruik geen externe AI-verwerking van antwoorden zonder expliciete configuratie en beoordeling van de privacyvoorwaarden.

Maak een aanpasbare privacyverklaring met informatie over het doel, de verantwoordelijke organisatie, bewaartermijn, hosting en gegevensverwerking.

Claim niet automatisch dat de applicatie volledig AVG-conform is.

## 12. Beheerdersdashboard

Maak een professioneel dashboard met een overzichtelijk zijmenu.

Menu:

- Overzicht.
- Ondersteuning.
- Inspiratie.
- Belemmeringen.
- Inhoudelijke interesse.
- Werkvormen.
- Bijeenkomsten.
- Deelname.
- Open antwoorden.
- Analyse.
- Exporteren.
- Delen.
- Instellingen.

Gebruik uitsluitend echte onderzoeksresultaten in de productieomgeving.

### Hoofdoverzicht

Toon KPI-kaarten met:

- Totaal aantal respondenten.
- Aantal respondenten per onderwijssector.
- Gemiddelde ondersteuningsbehoefte.
- Gemiddelde inspiratiebehoefte.
- Gemiddelde deelname-intentie.
- Percentage met behoefte aan bijeenkomsten.
- Percentage zonder behoefte aan bijeenkomsten.
- Percentage dat eerder heeft deelgenomen.
- Aantal inzendingen in de afgelopen zeven dagen.

### Grafieken

Maak interactieve grafieken voor:

- Verdeling PO, VO, MBO en Anders.
- AI-kennisniveau.
- Ondersteuningsbehoefte van 0 tot 10.
- Inspiratiebehoefte van 0 tot 10.
- Meest gewenste ondersteuningsvormen.
- Meest gewenste inspiratieonderwerpen.
- Grootste belemmeringen.
- Populairste inhoudelijke onderwerpen.
- Populairste werkvormen.
- Eerdere deelname.
- Redenen voor niet-deelname.
- Behoefte aan bijeenkomsten.
- Gewenste tijdsinvestering.
- Gewenste tijdstippen.
- Gewenste locaties.
- Gewenste frequentie.
- Deelname-intentie.
- Aantal inzendingen per dag.

Toon bij iedere grafiek:

- Aantal respondenten.
- Percentage.
- Aantal beantwoorde vragen.
- Aantal overgeslagen vragen, indien relevant.

Bereken percentages bij meerkeuzevragen op basis van het aantal respondenten dat de betreffende vraag heeft beantwoord.

Maak duidelijk dat percentages bij meerkeuzevragen samen hoger dan 100% kunnen zijn.

## 13. Filters en vergelijkingen

Alle dashboardonderdelen moeten reageren op filters.

Filtermogelijkheden:

- PO.
- VO.
- MBO.
- Anders.
- AI-kennisniveau.
- Ondersteuningsbehoefte.
- Inspiratiebehoefte.
- Eerdere deelname.
- Behoefte aan bijeenkomsten.
- Deelname-intentie.
- Datumperiode.
- Vragenlijstversie.

Maak vergelijkingen mogelijk tussen:

- PO, VO en MBO.
- Beginnende en ervaren AI-gebruikers.
- Eerdere deelnemers en nieuwe deelnemers.
- Mensen met veel en weinig ondersteuningsbehoefte.
- Mensen met veel en weinig inspiratiebehoefte.
- Mensen met en zonder behoefte aan bijeenkomsten.

Toon de omvang van iedere groep. Waarschuw bij kleine aantallen en voorkom dat kleine groepen onterecht als representatief worden gepresenteerd.

Voeg een knop toe om alle filters te resetten.

## 14. Strategische analyse

Maak een apart dashboardonderdeel met de titel:

**Van behoefte naar toekomstig aanbod**

Het doel is dat wij op basis van de resultaten concrete keuzes kunnen maken.

Toon vier onderdelen:

### Behouden

Welke bestaande activiteiten sluiten aan bij de huidige behoeften?

### Aanpassen

Welke activiteiten zijn relevant, maar vragen om een andere vorm, inhoud, locatie of tijdstip?

### Ontwikkelen

Welke nieuwe behoeften en kansen komen uit het onderzoek naar voren?

### Stoppen

Voor welke activiteiten lijkt weinig behoefte te bestaan?

Onderbouw suggesties met aantallen, percentages en relevante antwoorden.

Maak duidelijk onderscheid tussen gemeten resultaten en interpretaties.

Voorkom dat een lage respons automatisch leidt tot de conclusie dat er geen behoefte bestaat.

Laat de beheerder aangeven welke activiteiten momenteel worden aangeboden, zodat de analyse deze kan vergelijken met de onderzoeksresultaten.

## 15. Open antwoorden

Maak een overzichtelijke omgeving waarin alle open antwoorden per vraag worden weergegeven.

Voeg toe:

- Zoekfunctie.
- Filters.
- Aantal antwoorden per vraag.
- Mogelijkheid om antwoorden te kopiëren.
- Mogelijkheid om antwoorden te categoriseren.
- Mogelijkheid om handmatig labels toe te voegen.
- Exportfunctie.

Maak categorieën mogelijk zoals:

- Inspiratie.
- Ondersteuning.
- Kennisdeling.
- Werkdruk.
- Tijd.
- Privacy.
- Techniek.
- Onderwijsontwikkeling.
- Organisatie.
- Nieuwe ideeën.

Voeg optioneel een AI-analysefunctie toe die antwoorden kan clusteren.

De AI-analyse moet kunnen helpen bij het herkennen van:

- Terugkerende behoeften.
- Belangrijkste frustraties.
- Gewenste ondersteuning.
- Gewenste inspiratie.
- Nieuwe kansen.
- Verschillen tussen onderwijssectoren.
- Concrete aanbevelingen voor toekomstige activiteiten.

Gebruik uitsluitend daadwerkelijk ontvangen antwoorden.

Verzin geen citaten, conclusies of onderzoeksresultaten.

Schakel externe AI-analyse standaard uit. De applicatie moet ook zonder AI-API volledig functioneren.

## 16. Exporteren

Maak export mogelijk naar:

- Excel (.xlsx).
- CSV.
- JSON.

Maak het mogelijk om:

- Alle antwoorden te exporteren.
- Alleen gefilterde antwoorden te exporteren.
- Alleen open antwoorden te exporteren.
- Samengevatte onderzoeksresultaten te exporteren.
- Grafieken als PNG op te slaan.

Gebruik duidelijke Nederlandstalige kolomnamen.

Voeg een printvriendelijke rapportage toe die als PDF kan worden opgeslagen.

De rapportage bevat:

- Aantal respondenten.
- Onderwijssectoren.
- Belangrijkste bevindingen.
- Ondersteuningsbehoeften.
- Inspiratiebehoeften.
- Belemmeringen.
- Gewenste werkvormen.
- Behoefte aan bijeenkomsten.
- Deelname-intentie.
- Belangrijkste open antwoorden.
- Mogelijke vervolgstappen.
- Beperkingen van het onderzoek.

## 17. Onderzoek verspreiden

Maak binnen het beheerdersdashboard een pagina met de titel:

**Onderzoek delen**

Toon:

- De publieke URL.
- Een knop om de URL te kopiëren.
- Een automatisch gegenereerde QR-code.
- Een knop om de QR-code als PNG te downloaden.
- Een voorbeeld van een uitnodigingsmail.
- Een voorbeeld van een WhatsApp-bericht.
- Een voorbeeldtekst voor een interne nieuwsbrief.

Gebruik de daadwerkelijk geconfigureerde publieke URL.

Voorbeeld uitnodiging:

**Wat heb jij nodig op het gebied van AI in het onderwijs?**

Wij willen onze AI-activiteiten beter laten aansluiten bij jouw behoeften. Daarom zijn we benieuwd naar jouw ervaringen, wensen en ideeën.

Of je nu net begint, dagelijks met AI werkt of er op dit moment geen behoefte aan hebt: jouw mening is waardevol.

Het invullen duurt ongeveer 5–8 minuten en is anoniem.

Via onderstaande link kun je deelnemen.

Alvast bedankt voor jouw bijdrage.

Voeg automatisch de publieke URL toe.

## 18. Instellingen

Maak het mogelijk om als beheerder:

- De titel aan te passen.
- De introductietekst aan te passen.
- Het organisatielogo toe te voegen.
- De afsluittekst aan te passen.
- Vragen aan te passen.
- Antwoordmogelijkheden aan te passen.
- Vragen toe te voegen.
- Vragen te deactiveren.
- De volgorde van vragen te wijzigen.
- Verplichte en optionele vragen in te stellen.
- De vragenlijst vooraf te bekijken.
- Het onderzoek te openen of sluiten.
- Een einddatum in te stellen.
- Een bewaartermijn in te stellen.
- Resultaten te exporteren.
- Onderzoeksgegevens te verwijderen.

Gebruik versiebeheer voor wijzigingen aan vragen en antwoordmogelijkheden.

Vraag expliciete bevestiging bij het verwijderen van onderzoeksgegevens.

Wanneer het onderzoek gesloten is, toon dan een nette melding aan bezoekers.

## 19. Gebruikerservaring en toegankelijkheid

Zorg voor:

- Volledige mobiele ondersteuning.
- Toegankelijkheid volgens WCAG 2.2 AA als ontwikkeldoel.
- Goede contrastverhoudingen.
- Toetsenbordbediening.
- Ondersteuning voor schermlezers.
- Duidelijke focusindicatoren.
- Grote aanklikbare elementen.
- Leesbare lettergroottes.
- Heldere foutmeldingen.
- Loading states.
- Duidelijke bevestigingen.
- Ondersteuning voor gebruikers die minder animaties wensen.
- Een professionele lege dashboardstatus wanneer nog geen antwoorden zijn ontvangen.

Gebruik geen onnodige animaties of afleidende elementen.

## 20. Testomgeving

Maak een lokale ontwikkelmodus waarin de applicatie zonder externe database getest kan worden.

Toon duidelijk dat dit een demonstratieomgeving is.

Maak optioneel een aparte dataset met fictieve antwoorden voor het testen van grafieken.

Houd testdata volledig gescheiden van echte onderzoeksresultaten.

Gebruik nooit automatisch fictieve gegevens in productie.

## 21. Testen

Test minimaal:

- Alle vragen en antwoordmogelijkheden.
- Open tekstvelden.
- Schaalvragen.
- Maximale aantallen keuzes.
- Adaptieve navigatie.
- Teruggaan naar eerdere vragen.
- Verwijderen van niet langer relevante antwoorden.
- Opslag van tussentijdse antwoorden.
- Succesvolle verzending.
- Foutafhandeling.
- Dubbele inzendingen.
- Mobiele weergave.
- Beheerderslogin.
- Databasebeveiliging.
- Dashboardberekeningen.
- Filters.
- Excel- en CSV-export.
- QR-code.
- Openen en sluiten van het onderzoek.

Voer geautomatiseerde tests, TypeScript-controles en een productiebuild uit.

Herstel geconstateerde fouten voordat je de applicatie oplevert.

## 22. Hosting en publicatie

Maak de applicatie gereed voor hosting via Vercel en Supabase.

Maak alle benodigde configuratiebestanden.

Lever een duidelijke installatiehandleiding op waarin staat:

1. Hoe ik een GitHub-repository aanmaak of koppel.
2. Hoe ik de broncode centraal opsla.
3. Hoe ik een Supabase-project aanmaak.
4. Hoe ik de databasemigraties uitvoer.
5. Hoe ik een beheerdersaccount aanmaak.
6. Hoe ik de omgevingsvariabelen configureer.
7. Hoe ik de applicatie via Vercel publiceer.
8. Hoe ik de publieke URL verkrijg.
9. Hoe ik de vragenlijst test.
10. Hoe ik het onderzoek daadwerkelijk uitzet.
11. Hoe ik vanaf een andere computer verder werk.

Gebruik waar mogelijk bestaande gekoppelde accounts, maar vraag toestemming voordat je externe diensten configureert, kosten maakt of de applicatie publiek publiceert.

## 23. Oplevering

Lever minimaal op:

- Volledige broncode.
- Werkende frontend.
- Werkende backend.
- Databaseconfiguratie.
- Beveiligingsregels.
- Beheerdersomgeving.
- Interactieve vragenlijst.
- Resultatendashboard.
- Analysefunctionaliteit.
- Exportfunctionaliteit.
- QR-codefunctionaliteit.
- Geautomatiseerde tests.
- README.md.
- .env.example.
- .gitignore.
- Hostingconfiguratie.

Maak daarnaast een bestand `PROJECT_STATUS.md`.

Beschrijf hierin:

- Wat gerealiseerd is.
- Wat getest is.
- Welke technische keuzes zijn gemaakt.
- Welke onderdelen nog niet functioneren.
- Welke externe configuratie nog nodig is.
- Hoe de applicatie lokaal gestart wordt.
- Hoe een volgende ontwikkelaar verder kan werken.

Werk dit bestand tijdens de ontwikkeling bij, zodat de voortgang niet verloren gaat wanneer ik een andere computer gebruik.

## 24. Uitvoering

Begin direct met het bouwen van de applicatie.

Werk in deze volgorde:

1. Projectstructuur.
2. Interactieve vragenlijst.
3. Adaptieve logica.
4. Database en beveiliging.
5. Beheerdersauthenticatie.
6. Dashboard.
7. Analyse en filters.
8. Export.
9. Delen en QR-code.
10. Instellingen.
11. Testen.
12. Hostingvoorbereiding.

Maak na iedere belangrijke ontwikkelfase een Git-commit.

Push wijzigingen naar de gekoppelde GitHub-repository wanneer deze beschikbaar is en ik daarvoor toestemming heb gegeven.

Start na het bouwen de applicatie lokaal en geef mij de URL waarop ik deze kan bekijken.

Lever geen uitsluitend visueel prototype op, maar een daadwerkelijk functionerende applicatie.

Vraag alleen om aanvullende informatie wanneer deze essentieel is.

Mijn uiteindelijke doel is dat ik één publieke link of QR-code kan verspreiden onder onderwijsprofessionals, waarna alle antwoorden centraal binnenkomen en ik deze direct kan analyseren via een beveiligd dashboard.

Begin nu met de uitvoering.