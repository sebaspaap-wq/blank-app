# Kwaliteitspoort

Elke regel is een check met een meetbare drempel. Noteer in `rapport.md` per
check: de meetwaarde, geslaagd/gefaald en wat er gerepareerd is.

## Voorbereiden

```bash
cd sites/<slug>/site
npm run build                       # moet zonder fouten en zonder warnings van TypeScript/ESLint
npx --yes serve out -l 4173 &       # statische export lokaal serveren
```

Chromium staat klaar voor Playwright. Andere tools die Chrome nodig hebben
(Lighthouse) gebruiken `CHROME_PATH=/opt/pw-browsers/chromium` met
`--headless --no-sandbox`. Werkt dat pad niet: zoek het met
`node -e "console.log(require('playwright').chromium.executablePath())"`.

## 1. Bouw en code

| check | drempel |
| --- | --- |
| `npm run build` | 0 fouten, 0 TypeScript-fouten |
| `npx tsc --noEmit` | 0 fouten |
| lint (als aanwezig) | 0 fouten |
| console in de browser, elke pagina | 0 errors, 0 warnings |
| interne links (elke `href` naar een eigen pagina) | 0 kapot (404) |

## 2. Lighthouse (mobiel, elke pagina)

```bash
CHROME_PATH=/opt/pw-browsers/chromium npx --yes lighthouse http://localhost:4173/ \
  --chrome-flags="--headless --no-sandbox" --output=json --output-path=./lh-home.json --quiet
```

| categorie | drempel |
| --- | --- |
| Performance | ≥ 95 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |
| LCP | ≤ 2,0 s |
| CLS | ≤ 0,05 |
| TBT | ≤ 150 ms |

## 3. Visueel (Playwright-screenshots)

Maak screenshots van elke pagina op 375, 768 en 1440 px breed (volledige
pagina) in `screenshots/`. Bekijk ze zelf, één voor één, en controleer:

- geen horizontale scroll op 375 px (`document.documentElement.scrollWidth <= innerWidth`),
- geen tekst die overloopt, wordt afgekapt of over elkaar valt,
- consistente spacing en uitlijning; alles op het grid,
- knoppen en tikdoelen ≥ 44×44 px op mobiel,
- hoofdactie (CTA) zichtbaar zonder scrollen op 375 en 1440 px,
- donkere modus: of netjes ondersteund, of bewust uitgezet (geen half werk),
- hover-, focus- en actieve status op alle interactieve elementen,
- focusvolgorde met Tab is logisch en de focusring is zichtbaar.

## 4. Formulieren en conversie

| check | drempel |
| --- | --- |
| hoofdformulier verzenden met geldige invoer | succesmelding verschijnt |
| verzenden met lege/ongeldige invoer | duidelijke foutmelding bij het veld |
| elk formulierveld heeft een label | ja |
| tracking-event van de hoofdactie vuurt (bij succes, niet bij klikken) | ja |
| één duidelijke hoofdactie per pagina | ja |
| `cro`-review: alle punten met hoge impact verwerkt | ja |

## 5. SEO en delen

| check | drempel |
| --- | --- |
| unieke `<title>` (≤ 60 tekens) en meta description (≤ 155) per pagina | ja |
| precies één `h1` per pagina, logische koppen-hiërarchie | ja |
| canonical, Open Graph en Twitter-card met afbeelding 1200×630 | ja |
| `sitemap.xml` en `robots.txt` aanwezig en kloppend | ja |
| JSON-LD valide (parsen met `JSON.parse`) en past bij de inhoud | ja |
| favicon en apple-touch-icon | ja |
| `lang`-attribuut juist | ja |

## 6. Inhoud en eerlijkheid

| check | drempel |
| --- | --- |
| geen lorem ipsum, TODO, placeholder-tekst of dode knoppen | 0 |
| spelling en grammatica in de taal van de site | 0 fouten |
| elke claim, cijfer of review is echt en te onderbouwen | ja |
| geen namen, logo's, beelden of teksten van andere merken | ja |
| privacy- en voorwaardenpagina aanwezig en gelinkt | ja |
| contactmogelijkheid aanwezig | ja |

## 7. Eindoordeel

De poort is geslaagd als alle checks in 1 t/m 6 slagen. Iets wat alleen de
gebruiker kan leveren (echt domein, formulier-account, Stripe-link, echte
reviews) komt onder **Nog nodig van jou** in `rapport.md` en in het
eindbericht. Dat telt niet als geslaagd, maar blokkeert de oplevering niet.
