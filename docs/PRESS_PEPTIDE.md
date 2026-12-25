# Avis-peptiden («Aviser»)

Peptiden deler et aviskorpus etter grupper av aviser, og lager ett nytt korpus per gruppe. Gruppene blir en
korpusfamilie, som kan sammenlignes i Trender og Telling, eller brukes del for del i Kollokasjoner.

Den første inndelingen er **partipressen**. Peptiden er laget for å kunne utvides med flere inndelinger.

Koden ligger i:
- `src/pressGroups.ts`: dataene, det vil si inndelingene, gruppene, avisene og titlene;
- `PressBox` i `src/components/Peptides.tsx`: dialogen;
- `CorpusMap.tsx`: koblingen til kartet.

## Bruk

1. Åpne korpuskartet (korpusbrikken i søkefeltet).
2. Dra peptiden «Aviser» (merket ▤ i høyre marg) over på et aviskorpus, eller dra korpuset til peptiden.
   Den virker bare på aviskorpus. På bøker sier den fra.
3. Dialogen teller med en gang hvor mange aviser hver gruppe har i korpuset. Hver gruppe står med
   avkrysning, en søyle for størrelsen, tallet og hvilke aviser som er med.
4. Kryss av for gruppene du vil ha. Grupper uten aviser i korpuset kan ikke velges. «Andre aviser» er resten
   av korpuset, altså alle aviser som ikke står i en gruppe. Den er av fra start.
5. Gi eventuelt et annet navn foran gruppene, og trykk «Lag n korpus».
   - Korpusene havner under det gamle på kartet og i «Mine korpus», med `op: 'press'`.
   - Familien får navnet «‹korpus› · partipresse».

Dobbeltklikk på familien for å sammenligne gruppene i Trender. Sammenligningen tar de 7 første delene
(`MAX_COMPARE`). Med alle åtte gruppene valgt faller derfor «Uavhengig» ut. Velg bort en gruppe hvis du vil ha
den med.

## Slik lages korpusene

- Hver gruppe blir ett `POST /corpus`-kall: `and` av korpuset og en `or` av gruppens titler
  (`{k: 'title', v: …}`). Det kjøres tre kall om gangen.
- «Andre aviser» lages som korpuset `and` `not` (alle titlene i inndelingen).
- Korpusene bygges når dialogen åpnes, for å vise størrelsene. De lagres bare når du trykker OK.
- Gruppene overlapper ikke, siden hver tittel står i én gruppe. Sammen med «Andre aviser» dekker de hele
  korpuset.
  - Kontroll på «Alle aviser» 2026-12-25: de åtte gruppene og resten summerte til 5 230 354 aviser, det samme
    som `withinSize` for hele aviskorpuset.

## Avistitlene

Backend bruker avistitler i én form: små bokstaver, uten mellomrom og tegn, og med æ, ø og å skrevet ae, o
eller oe, og aa. Eksempler er `faedrelandsvennen`, `tonsbergsblad`, `ostlendingen` og `vaartland`.

Finn titlene med facetter, gjerne med starten på navnet som prefiks:

```bash
curl -s -X POST https://api.nb.no/dhlab/imag/ft_bok/corpus/facets \
  -H 'content-type: application/json' \
  -d '{"k":"title","prefix":"drammens","limit":20,"query":{"k":"doctype","v":"digavis"}}'
```

Samme avis kan ha flere titler, for eksempel tidligere navn eller utgaver. Da står alle titlene under avisen,
slik at avisen tas med gjennom hele sin historie.

## Partipressen

Bindingene er de historiske, og de endret seg over tid. Flere aviser skiftet side, og noen er i dag uten
partibånd. Les derfor gruppene mot årene: en gruppe er en arbeidshypotese, ikke et faktum om hvert nummer.
Dialogen sier dette også.

| Gruppe | Avis | Titler i backend |
| :--- | :--- | :--- |
| Høyrepresse | Aftenposten | `aftenposten` |
| | Adresseavisen | `adresseavisen`, `trondhjemsadresseavis` |
| | Morgenbladet | `morgenbladet` |
| | Drammens Tidende | `drammenstidende`, `drammenstidendeogbuskerudblad`, `drammenstidendedrammenattenfoertifem`, `drammenstidendeogbus`, `drammenstidendedrammenattenseksten` |
| | Tønsbergs Blad | `tonsbergsblad` |
| | Fredriksstad Blad | `fredriksstadblad` |
| | Morgenavisen (Bergen) | `morgenavisen` |
| | Varden | `varden` |
| Arbeiderpresse | Dagsavisen / Arbeiderbladet | `dagsavisen`, `dagsavisenarbeiderbladet`, `arbeiderbladetoslo`, `socialdemokraten` |
| | Bergensavisen / Bergens Arbeiderblad | `bergensavisen`, `bergensarbeiderblad` |
| | Nordlys | `nordlys` |
| | Rogalands Avis | `rogalandsavis` |
| | Telemarksavisa / Telemark Arbeiderblad | `telemarksavisa`, `telemarkarbeiderblad` |
| | Oppland Arbeiderblad | `opplandarbeiderblad` |
| | Hamar Arbeiderblad | `hamararbeiderblad` |
| | Romerikes Blad | `romerikesblad` |
| | Fremover | `fremover` |
| Venstrepresse | Dagbladet | `dagbladet` |
| | Bergens Tidende | `bergenstidende` |
| | Stavanger Aftenblad | `stavangeraftenblad` |
| | Fædrelandsvennen | `faedrelandsvennen` |
| | Sunnmørsposten | `sunnmorsposten` |
| | Agderposten | `agderposten` |
| Senterpartiet | Nationen | `nationen` |
| | Østlendingen | `ostlendingen` |
| Sosialistisk | Klassekampen | `klassekampen` |
| | Friheten | `friheten` |
| Kristen | Vårt Land | `vaartland` |
| | Dagen (Bergen) | `dagenbergen`, `dagenbergenattensyttifem` |
| Næringsliv | Dagens Næringsliv | `dagensnaeringsliv` |
| | Finansavisen | `finansavisen` |
| Uavhengig | VG | `verdensgang` |

**Antall aviser i «Alle aviser», 2026-12-25:**

| Gruppe | Aviser |
| :--- | ---: |
| Høyrepresse | 337 284 |
| Venstrepresse | 244 356 |
| Arbeiderpresse | 240 628 |
| Senterpartiet | 58 051 |
| Kristen | 47 045 |
| Uavhengig | 25 992 |
| Sosialistisk | 23 283 |
| Næringsliv | 17 944 |
| Andre aviser | 4 235 771 |

**Holdt utenfor med vilje:**
- `arbeiderbladet`: uklart hvilken avis tittelen viser til.
- `dagsavisenostfold`: en egen utgave.
- `drammensblad`: en annen avis.
- `dagenoslo`: en egen utgave.

Rett gjerne lista: endringer gjøres bare i `pressGroups.ts`.

## Utvide med flere inndelinger

Legg en ny `PressScheme` i `PRESS_SCHEMES` i `src/pressGroups.ts`. Inndelingen trenger:
- `id`;
- `label` og `note` på bokmål, nynorsk og engelsk;
- `groups`, der hver gruppe har `id`, `label` og `papers` (`{ name, titles }`).

Dialogen viser inndelingene som valg når det er mer enn én, og resten av koden trenger ingen endring. Navnene
står i dataene, ikke i `i18n.ts`, derfor tar `CorpusMap` imot `lang`.

**Mulige neste inndelinger:**
- landsdel eller fylke (backend har også `city` for aviser);
- riksaviser, regionaviser og lokalaviser;
- eier eller konsern;
- utgivelsesfrekvens.

**Ikke ennå:** peptiden virker på ett korpus om gangen, ikke på en hel familie. Bindinger som skifter i et
bestemt år, kan heller ikke uttrykkes ennå. Det kunne vært gjort med en årsgrense per avis (`from`/`to` på
`PressPaper`) og et `and` med år i kallet.
