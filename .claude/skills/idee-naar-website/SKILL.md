---
name: idee-naar-website
description: "Maakt van een nieuw (business)idee een complete, verkoopklare website: positionering, aanbod, teksten, ontwerp, bouw, SEO, tracking en een strenge kwaliteitspoort die pas stopt als alles slaagt. Gebruik wanneer de gebruiker zegt 'ik heb een nieuw idee', 'maak hier een website van', 'idee: ...', 'nieuwe site voor ...', of /idee-naar-website typt met een beschrijving."
---

# Idee naar website

Doel: elk idee wordt een website die (1) het idee scherp verkoopt, (2) meet of
er vraag is, en (3) technisch en visueel foutloos is. "Perfect" betekent hier:
**elke poort in `kwaliteitspoort.md` slaagt aantoonbaar**. Niet "ziet er goed
uit", maar gemeten en gecontroleerd. Een poort die niet slaagt, wordt
gerepareerd en opnieuw gemeten.

Antwoord de gebruiker in zijn eigen taal (meestal Nederlands). De taal van de
website volgt de doelgroep van het idee.

## Werkmap

Elk idee krijgt een eigen map in de repo:

```
sites/<slug>/
  brief.md          positionering, doelgroep, aanbod, bewijs (stap 1-2)
  site/             de broncode van de website
  rapport.md        kwaliteitspoort: elke check met meting, voor en na
  screenshots/      375, 768 en 1440 px breed, per pagina
```

`<slug>` is een korte naam in kleine letters met streepjes.

## Stap 0: het idee vastpakken (max. 5 vragen)

Haal uit het bericht wat er al staat. Vraag alleen wat ontbreekt, in één
bericht, met een voorgesteld antwoord per vraag zodat de gebruiker "ja" kan
zeggen:

1. Wat is het, in één zin, en voor wie?
2. Hoe verdient het geld? (product, abonnement, dienst, affiliate, leads)
3. Wat moet een bezoeker doen? (kopen, wachtlijst, offerte, bellen)
4. Taal en land van de doelgroep.
5. Merknaam en domein, of zal ik voorstellen doen?

Bestaat het product nog niet: de site wordt een **validatiesite**
(wachtlijst of voorverkoop). Dat is de snelste route naar geld: eerst bewijzen
dat mensen willen betalen, dan pas bouwen.

## Stap 1: positionering en aanbod

Gebruik de skills, in deze volgorde, en schrijf de uitkomst in `brief.md`:

- `product-marketing`: ICP, probleem, alternatieven, unieke waarde, woorden
  van de klant.
- `customer-research`: zoek waar de doelgroep over dit probleem praat (Reddit,
  reviews, fora) en noteer echte zinnen met link. Geen verzonnen quotes.
- `offers` en `pricing`: het aanbod, de prijs of prijsankers, garantie,
  eerlijke urgentie.
- `marketing-psychology`: alleen eerlijke technieken.

## Stap 2: structuur en teksten

- `site-architecture`: welke pagina's (meestal: home/landing, prijzen, FAQ,
  over, contact, privacy, voorwaarden) en de navigatie.
- `copywriting`: alle teksten, sectie voor sectie. Elke claim moet te
  onderbouwen zijn; geen nep-reviews, nep-aantallen of "trusted by"-logo's.
  Een lege bewijssectie is beter dan een verzonnen.
- `copy-editing`: één ronde strakker maken, AI-zinnen eruit.
- `lead-magnets` als er een e-mail moet worden opgehaald.

## Stap 3: ontwerp

- Kies een duidelijke visuele richting die bij de doelgroep past en schrijf
  die als design tokens (kleuren, typografie, spacing, radius, schaduw).
- Gebruik `audit-suite:emil-design-engineering`,
  `audit-suite:make-interfaces-feel-better` en `hzblj-skills:tailwind` als
  richtlijn.
- Afbeeldingen: eigen gegenereerde of rechtenvrije beelden (`image`-skill).
  Nooit beelden, logo's of teksten van andere merken.
- Optioneel: een korte promovideo met `remotion-best-practices`.

## Stap 4: bouwen

Standaard stack (afwijken alleen als het idee iets anders vraagt):

- **Next.js (App Router) + TypeScript + Tailwind**, statische export
  (`output: 'export'`), zodat het overal gehost kan worden.
- Semantische HTML, één `h1` per pagina, alle afbeeldingen met `alt`,
  `next/image` of vaste afmetingen tegen layout shift.
- Formulier voor de hoofdactie (wachtlijst, contact, offerte) met nette
  succes- en foutstatus. Koppel aan de dienst die de gebruiker heeft; heeft hij
  er geen, gebruik een tijdelijke `mailto:` of Formspree-placeholder en zet het
  op de takenlijst.
- Betalen: Stripe Payment Link-knop als het product al verkocht kan worden.
- Privacy- en voorwaardenpagina, cookiemelding alleen als er tracking met
  cookies is.
- `analytics` en `conversion-tracking`: events voor de hoofdactie, UTM-klaar.
  Voorkeur voor privacyvriendelijke analytics zonder cookies.
- SEO: `seo-audit`-basis (title, meta description, canonical, Open Graph,
  sitemap.xml, robots.txt), `schema` (Organization/Product/FAQ waar het klopt),
  `ai-seo` (heldere antwoorden, llms.txt alleen als het zinvol is).

## Stap 5: de kwaliteitspoort

Volg `kwaliteitspoort.md` in deze map. Bouw (`npm run build`), serveer de
export lokaal en meet alles. Schrijf elke check met de meetwaarde in
`rapport.md`. Een check die faalt: repareren, opnieuw meten. Herhaal tot alles
slaagt, of tot een check alleen nog faalt op iets dat de gebruiker moet
aanleveren (zet dat dan expliciet onder "Nog nodig van jou").

Draai daarna de review-skills op de gebouwde site en verwerk wat ze vinden:
`cro`, `audit-suite:audit-as-ux-eng`, `audit-suite:audit-as-a11y-eng`,
`audit-suite:audit-as-perf-eng`, `audit-suite:web-design-guidelines`.

## Stap 6: opleveren

- Commit de map `sites/<slug>/` en push naar de werkbranch.
- Preview: als de artifacts-tools beschikbaar zijn, publiceer de statische
  export (`site/out/`) als privé-artifact en geef de link. Anders: stuur
  screenshots met SendUserFile.
- Productie: leg in 3 stappen uit hoe het live gaat (Vercel of Netlify,
  domein koppelen). Zet nooit iets live op een account of domein zonder dat de
  gebruiker dat vraagt.
- Eindbericht, kort:
  1. de link of screenshots,
  2. de positionering in één zin,
  3. de kwaliteitspoort: alles geslaagd, of wat nog van de gebruiker nodig is,
  4. de 3 snelste acties om de eerste betalende klant te krijgen
     (uit `launch`, `marketing-ideas`, `social` of `ads`).
