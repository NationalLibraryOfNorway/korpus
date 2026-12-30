import { UiLang } from './i18n';

declare global {
  const __APP_BUILD_ID__: string;
}

export const CURRENT_BUILD_ID: string =
  typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : 'dev';

export interface ChangelogRelease {
  version: string;
  date: string;
  /** Nynorsk is optional: a release without it shows the Bokmål text. */
  title: Record<'no' | 'en', string> & Partial<Record<UiLang, string>>;
  items: Record<'no' | 'en', string[]> & Partial<Record<UiLang, string[]>>;
}

/**
 * Øk `CURRENT_CHANGELOG_VERSION` (og legg til et nytt innslag øverst i `CHANGELOG_RELEASES`)
 * når du vil at alle brukere skal få en «ulest nyhet»-prikk på «Nyheter»-knappen i toppfeltet.
 */
export const CURRENT_CHANGELOG_VERSION = '2026-12-30.2';

export const CHANGELOG_RELEASES: ChangelogRelease[] = [
  {
    version: '2026-12-30.2',
    date: '2026-12-30',
    title: { no: 'Bedre ordlister', nn: 'Betre ordlister', en: 'Better word lists' },
    items: {
      no: ['Søk med én post fra en ordliste: @liste:post. Ordlister lastes ned og opp som JSON, én eller alle på én gang.', 'Kollokasjoner mot ordliste finner nå også de sjeldne ordene, og ordene i søkeuttrykk på lista. Velg én post om du vil, og se hvilke ord som er med i selve søket.', 'Hele uttrykk kan legges sammen med OR i Telling og Trender: (tegning ^aktier) OR (emisjon ^aksjer), eller @liste:a OR @liste:b.', 'Vinduet kan alltid justeres, uansett søkeuttrykk.'],
      nn: ['Søk med éin post frå ei ordliste: @liste:post. Ordlister blir lasta ned og opp som JSON, éi eller alle på éin gong.', 'Kollokasjonar mot ordliste finn no òg dei sjeldne orda, og orda i søkjeuttrykk på lista. Vel éin post om du vil, og sjå kva ord som er med i sjølve søket.', 'Heile uttrykk kan leggjast saman med OR i Teljing og Trendar: (tegning ^aktier) OR (emisjon ^aksjer), eller @liste:a OR @liste:b.', 'Vindauget kan alltid justerast, uansett søkjeuttrykk.'],
      en: ['Search with one entry of a word list: @list:entry. Word lists are downloaded and uploaded as JSON, one or all at once.', 'Collocations against a word list now also find the rare words, and the words of search expressions on the list. Pick one entry if you like, and see which words are part of the search itself.', 'Whole expressions can be added up with OR in Counts and Trends: (tegning ^aktier) OR (emisjon ^aksjer), or @list:a OR @list:b.', 'The window can always be adjusted, whatever the search expression.'],
    },
  },
  {
    version: '2026-12-27.2',
    date: '2026-12-27',
    title: { no: 'Ta med korpusene dine', nn: 'Ta med korpusa dine', en: 'Take your corpora with you' },
    items: {
      no: ['Alle korpusene dine kan lastes ned som én fil, en korpuspakke, og hentes inn igjen på en annen maskin eller i en annen nettleser. Navn, familier og plass på kartet følger med. Knappene ligger under valgene på korpuskartet; «+» i søkefeltet tar også imot pakken. Korpusene du har fra før, endres ikke.'],
      nn: ['Alle korpusa dine kan lastast ned som éi fil, ei korpuspakke, og hentast inn att på ei anna maskin eller i ein annan nettlesar. Namn, familiar og plass på kartet følgjer med. Knappane ligg under vala på korpuskartet; «+» i søkjefeltet tek òg imot pakka. Korpusa du har frå før, blir ikkje endra.'],
      en: ['All your corpora can be downloaded as one file, a corpus bundle, and read in again on another computer or in another browser. Names, families and places on the map come along. The buttons are in the options on the corpus map; «+» in the search field takes the bundle too. The corpora you already have are not changed.'],
    },
  },
  {
    version: '2026-12-27.1',
    date: '2026-12-27',
    title: { no: 'Korpuskartet som grid', nn: 'Korpuskartet som grid', en: 'The corpus map as a grid' },
    items: {
      no: ['Med mange korpus kan kartet nå vises som en grid: velg «Grid» over kartet. Korpusene står som like store ruter, sortert etter navn eller størrelse; klikk én gang til for å snu rekkefølgen. Lange navn vises helt når du peker på ruta, og korpus som henger sammen, lyser opp.'],
      nn: ['Med mange korpus kan kartet no visast som ein grid: vel «Grid» over kartet. Korpusa står som like store ruter, sorterte etter namn eller storleik; klikk ein gong til for å snu rekkjefølgja. Lange namn viser heilt når du peikar på ruta, og korpus som heng saman, lyser opp.'],
      en: ['With many corpora the map can now be shown as a grid: choose «Grid» over the map. The corpora stand as equal tiles, sorted by name or size; click once more to turn the order. Long names show in full when you point at a tile, and corpora that belong together light up.'],
    },
  },
  {
    version: '2026-12-26.2',
    date: '2026-12-26',
    title: { no: 'Korpus av utsnittet: bare lagre', nn: 'Korpus av utsnittet: berre lagre', en: 'Corpus from the view: save only' },
    items: {
      no: ['«Korpus av utsnittet» lagrer nå bare korpuset i «Mine korpus» (under korpuset det er laget av på kartet). Det søkes ikke, og du blir stående i utsnittet. Ta korpuset i bruk når du vil, fra kartet.'],
      nn: ['«Korpus av utsnittet» lagrar no berre korpuset i «Mine korpus» (under korpuset det er laga av på kartet). Det blir ikkje søkt, og du blir ståande i utsnittet. Ta korpuset i bruk når du vil, frå kartet.'],
      en: ['«Corpus from this view» now only saves the corpus in «My corpora» (under the corpus it was made from on the map). Nothing is searched, and you stay in the view. Use the corpus when you like, from the map.'],
    },
  },
  {
    version: '2026-12-26.1',
    date: '2026-12-26',
    title: { no: 'Korpus av utsnittet', nn: 'Korpus av utsnittet', en: 'Corpus from the view' },
    items: {
      no: [
        'Så snart det står en trend, finner du «Korpus av utsnittet …» under figuren. Den lager et korpus av dokumentene i perioden du ser (hele perioden til du zoomer), som standard bare de med treff på uttrykkene som vises (linjer du har skrudd av, er ikke med), eller alle dokumentene i perioden. For aviser gjelder datoene du ser, ikke bare årene.',
        'Korpuset tas i bruk med en gang og havner under det gamle på kartet. «Lag og vis kollokasjoner» går rett til Kollokasjoner. Korpuset er også et godt utgangspunkt for å trekke konkordanser til senere analyse.',
      ],
      nn: [
        'Så snart det står ein trend, finn du «Korpus av utsnittet …» under figuren. Han lagar eit korpus av dokumenta i perioden du ser (heile perioden til du zoomar), som standard berre dei med treff på uttrykka som blir viste (linjer du har skrudd av, er ikkje med), eller alle dokumenta i perioden. For aviser gjeld datoane du ser, ikkje berre åra.',
        'Korpuset blir teke i bruk med ein gong og hamnar under det gamle på kartet. «Lag og vis kollokasjonar» går rett til Kollokasjonar. Korpuset er også eit godt utgangspunkt for å trekkje konkordansar til seinare analyse.',
      ],
      en: [
        'As soon as a trend stands, «Corpus from this view …» is under the figure. It makes a corpus of the documents in the period on show (the whole period until you zoom), by default only those with hits on the expressions shown (lines switched off are left out), or every document in the period. For newspapers the dates on show apply, not just the years.',
        'The corpus is used at once and stands under the old one on the map. «Make and show collocations» goes straight to Collocations. The corpus is also a good base for sampling concordances for later analysis.',
      ],
    },
  },
  {
    version: '2026-12-25.4',
    date: '2026-12-25',
    title: { no: 'Avis-peptid: partipressen', nn: 'Avis-peptid: partipressa', en: 'Newspaper peptide: the party press' },
    items: {
      no: [
        'Et nytt peptid på korpuskartet, «Aviser», deler et aviskorpus etter grupper av aviser: høyrepresse, arbeiderpresse, venstrepresse, Senterpartiet, sosialistisk, kristen, næringsliv og uavhengig, og eventuelt resten. Hver gruppe blir et korpus, og gruppene blir en familie som kan sammenlignes i Trender.',
        'Bindingene er de historiske og endret seg over tid. Dialogen viser hvilke aviser som er med, og hvor store gruppene er i korpuset, før noe lagres.',
      ],
      nn: [
        'Eit nytt peptid på korpuskartet, «Aviser», deler eit aviskorpus etter grupper av aviser: høgrepresse, arbeidarpresse, venstrepresse, Senterpartiet, sosialistisk, kristen, næringsliv og uavhengig, og eventuelt resten. Kvar gruppe blir eit korpus, og gruppene blir ein familie som kan samanliknast i Trendar.',
        'Bindingane er dei historiske og endra seg over tid. Dialogen viser kva aviser som er med, og kor store gruppene er i korpuset, før noko blir lagra.',
      ],
      en: [
        'A new peptide on the corpus map, «Newspapers», splits a newspaper corpus by groups of papers: conservative, labour, liberal (Venstre), Centre Party, socialist, Christian, business and independent, and optionally the rest. Each group becomes a corpus, and the groups become a family that can be compared in Trends.',
        'The ties are the historical ones and changed over time. The dialog shows which papers are in, and how large the groups are in the corpus, before anything is saved.',
      ],
    },
  },
  {
    version: '2026-12-25.3',
    date: '2026-12-25',
    title: { no: 'Datapakke fra kollokasjoner', nn: 'Datapakke frå kollokasjonar', en: 'Collocation data bundle' },
    items: {
      no: [
        '«Datapakke ⬇» i Kollokasjoner lagrer rådataene bak tabellen som én JSON-fil: søket, innstillingene, korpuset og alle radene med mål, per side eller per del, og ordlista du holder opp mot. Ingen tekst fra samlingen. Pakken kan leses i R eller Python, og er grunnlaget for en egen app for kollokasjonsanalyse.',
      ],
      nn: [
        '«Datapakke ⬇» i Kollokasjonar lagrar rådata bak tabellen som éi JSON-fil: søket, innstillingane, korpuset og alle radene med mål, per side eller per del, og ordlista du held opp mot. Inga tekst frå samlinga. Pakken kan lesast i R eller Python, og er grunnlaget for ein eigen app for kollokasjonsanalyse.',
      ],
      en: [
        '«Data bundle ⬇» in Collocations saves the raw data behind the table as one JSON file: the search, the settings, the corpus and every row with its measures, per side or per part, plus the word list held against. No text from the collection. The bundle reads into R or Python and is the basis for a dedicated collocation analysis app.',
      ],
    },
  },
  {
    version: '2026-12-25.2',
    date: '2026-12-25',
    title: { no: 'Kollokasjoner mot ordliste', nn: 'Kollokasjonar mot ordliste', en: 'Collocations against a word list' },
    items: {
      no: [
        '«Mot ordliste» i Kollokasjoner holder kollokatene opp mot en av ordlistene dine: hvor mange av postene som er blant kollokatene, hvor mange i topp k, presisjon, dekning og median plass. For en vektet liste også hvor mye av vekten som står i topp k, og rangkorrelasjonen (ρ) mellom vektene og målet.',
        'Ordene på lista merkes med ❝ i tabellene, og «Bare ordene på lista» viser bare dem. I «Per del» får hver del sin egen linje.',
      ],
      nn: [
        '«Mot ordliste» i Kollokasjonar held kollokatane opp mot ei av ordlistene dine: kor mange av postane som er blant kollokatane, kor mange i topp k, presisjon, dekning og median plass. For ei vekta liste også kor mykje av vekta som står i topp k, og rangkorrelasjonen (ρ) mellom vektene og målet.',
        'Orda på lista vert merkte med ❝ i tabellane, og «Berre orda på lista» viser berre dei. I «Per del» får kvar del si eiga linje.',
      ],
      en: [
        '«Against word list» in Collocations holds the collocates up against one of your word lists: how many entries are among the collocates, how many in the top k, precision, recall and median rank. For a weighted list also how much of the weight is in the top k, and the rank correlation (ρ) between the weights and the measure.',
        'The list’s words are marked ❝ in the tables, and «Only the list’s words» shows just them. «Per part» gives each part its own line.',
      ],
    },
  },
  {
    version: '2026-12-25.1',
    date: '2026-12-25',
    title: { no: 'Kollokasjoner per del', nn: 'Kollokasjonar per del', en: 'Collocations per part' },
    items: {
      no: [
        'Når en familie (for eksempel perioder) er i bruk, kan Kollokasjoner vise «Per del»: én tabell med ordene i radene og delene i kolonnene, farget etter målet du velger (z, per 1000 treff, Lokal G/φ, G eller ratio). Sorter etter spredning for å se hvilke kollokater som kommer og går.',
        'Kollokasjoner, Konkordans, Narrative buer og Dokumenter bruker nå korpuset familien ble delt fra, ikke korpuset som tilfeldigvis var i bruk før.',
        'Et søk som blir mer enn 50 uttrykk (en stor ordliste), venter med Trender og Telling og spør om du vil søke lista som én gruppe (@@) eller kjøre likevel.',
      ],
      nn: [
        'Når ein familie (til dømes periodar) er i bruk, kan Kollokasjonar vise «Per del»: éin tabell med orda i radene og delane i kolonnane, farga etter målet du vel (z, per 1000 treff, Lokal G/φ, G eller ratio). Sorter etter spreiing for å sjå kva kollokatar som kjem og går.',
        'Kollokasjonar, Konkordans, Narrative bogar og Dokument brukar no korpuset familien vart delt frå, ikkje korpuset som tilfeldigvis var i bruk før.',
        'Eit søk som vert meir enn 50 uttrykk (ei stor ordliste), ventar med Trendar og Teljing og spør om du vil søkje lista som éi gruppe (@@) eller køyre likevel.',
      ],
      en: [
        'With a family in use (periods, for instance), Collocations can show «Per part»: one table with the words as rows and the parts as columns, shaded by the measure you pick (z, per 1000 hits, local G/φ, G or ratio). Sort by spread to see which collocates come and go.',
        'Collocations, Concordance, Narrative arcs and Documents now use the corpus the family was split from, not the corpus that happened to be in use before.',
        'A search of more than 50 expressions (a big word list) holds Trends and Counts and asks whether to search the list as one group (@@) or run anyway.',
      ],
    },
  },
  {
    version: '2026-12-24.2',
    date: '2026-12-24',
    title: { no: 'Start i Trender, skjul og fokuser på kartet', nn: 'Start i Trendar, gøym og fokuser på kartet', en: 'Start in Trends, hide and focus on the map' },
    items: {
      no: [
        'Appen starter alltid i Trender, uansett hvilken visning du brukte sist. Ingenting søkes før du har skrevet noe.',
        '«Skjul» står nå på alle noder i korpuskartet, også «Alle bøker», «Alle aviser» og korpuset i bruk. Skjuler du en hel samling, går alle korpusene i den bort fra kartet. Hylla i valgene henter dem fram igjen.',
        '«Bare denne» i blomsten viser bare det korpuset (eller den familien), det det er laget av og det som er laget av det. «Vis alt» øverst eller Escape gir hele kartet tilbake. Fokuset huskes ikke og rører ikke hylla.',
      ],
      nn: [
        'Appen startar alltid i Trendar, same kva visning du brukte sist. Ingenting vert søkt før du har skrive noko.',
        '«Skjul» står no på alle nodane i korpuskartet, også «Alle bøker», «Alle aviser» og korpuset i bruk. Gøymer du ei heil samling, går alle korpusa i henne bort frå kartet. Hylla i vala hentar dei fram att.',
        '«Berre denne» i blomen viser berre det korpuset (eller den familien), det det er laga av og det som er laga av det. «Vis alt» øvst eller Escape gir heile kartet att. Fokuset vert ikkje hugsa og rører ikkje hylla.',
      ],
      en: [
        'The app always starts in Trends, whatever view you used last. Nothing is searched before you have written something.',
        '«Hide» is now on every node of the corpus map, «All books», «All newspapers» and the corpus in use too. Hiding a whole collection takes all its corpora off the map. The shelf in the options brings them back.',
        '«Only this» in the flower shows only that corpus (or family), what it was made from and what was made from it. «Show all» at the top or Escape gives the whole map back. The focus is not remembered and leaves the shelf alone.',
      ],
    },
  },
  {
    version: '2026-12-21.6',
    date: '2026-12-21',
    title: { no: 'Kollokasjoner som ordliste', nn: 'Kollokasjonar som ordliste', en: 'Collocations as a word list' },
    items: {
      no: [
        '«Lagre som ordliste …» i Kollokasjoner gjør de sterkeste kollokatene til en vektet ordliste: velg antall ord, målet som gir vekt og rekkefølge (antall, G, ratio, z, tf-idf, lokale mål) og side. Søket, korpuset og målet blir notert på lista.',
      ],
      nn: [
        '«Lagre som ordliste …» i Kollokasjonar gjer dei sterkaste kollokatane til ei vekta ordliste: vel tal på ord, målet som gir vekt og rekkjefølgje (tal, G, ratio, z, tf-idf, lokale mål) og side. Søket, korpuset og målet vert noterte på lista.',
      ],
      en: [
        '«Save as word list …» in Collocations turns the strongest collocates into a weighted word list: pick the number of words, the measure that gives weight and order (count, G, ratio, z, tf-idf, local measures) and the side. The search, the corpus and the measure are noted on the list.',
      ],
    },
  },
  {
    version: '2026-12-21.5',
    date: '2026-12-21',
    title: { no: '@ i søkefeltet', nn: '@ i søkjefeltet', en: '@ in the search field' },
    items: {
      no: [
        'Skriv @ i søkefeltet, så foreslås ordlistene dine (piltaster og Tab eller Enter for å velge). Nederst står «Åpne ordlister …», også fra startsiden.',
        'Resultatene heter etter ordlista: @navn gir én linje per post med postens navn («sove», ikke «sove|sover|sov»), og @@navn og uttrykk med @navn vises slik de ble skrevet.',
      ],
      nn: [
        'Skriv @ i søkjefeltet, så blir ordlistene dine føreslegne (piltastar og Tab eller Enter for å velje). Nedst står «Opne ordlister …», også frå startsida.',
        'Resultata heiter etter ordlista: @namn gir éi linje per post med namnet på posten («sove», ikkje «sove|søv|sov»), og @@namn og uttrykk med @namn blir viste slik dei vart skrivne.',
      ],
      en: [
        'Type @ in the search field to get your word lists suggested (arrow keys and Tab or Enter to pick). At the bottom is «Open word lists …», also from the start page.',
        'Results are named after the word list: @name gives one line per entry, named by the entry («sleep», not «sleep|sleeps|slept»), and @@name and expressions with @name show as written.',
      ],
    },
  },
  {
    version: '2026-12-21.4',
    date: '2026-12-21',
    title: { no: 'Ordlister', nn: 'Ordlister', en: 'Word lists' },
    items: {
      no: [
        'Ny visning, «Ordlister», rett etter Korpuskart. En ordliste har et navn og én post per linje: et ord, en frase, et ord med former («sove: sover, sov, sovet»), en vekt («krig ; 12.4») eller et søkeuttrykk («fredsavtale = NEAR(fred avtale, 5)»).',
        'Bruk lista i søkefeltet: @navn søker hver post for seg, @@navn søker hele lista som én gruppe, og @navn inne i et uttrykk, som NEAR(@navn natt, 3), blir én gruppe der.',
        'Ordlistene lagres i nettleseren sammen med korpusene, og kan lastes opp og ned som tabeller (TSV).',
      ],
      nn: [
        'Ny vising, «Ordlister», rett etter Korpuskart. Ei ordliste har eit namn og éin post per linje: eit ord, ei frase, eit ord med former («sove: søv, sov»), ei vekt («krig ; 12.4») eller eit søkjeuttrykk («fredsavtale = NEAR(fred avtale, 5)»).',
        'Bruk lista i søkjefeltet: @namn søkjer kvar post for seg, @@namn søkjer heile lista som éi gruppe, og @namn inne i eit uttrykk, som NEAR(@namn natt, 3), blir éi gruppe der.',
        'Ordlistene blir lagra i nettlesaren saman med korpusa, og kan lastast opp og ned som tabellar (TSV).',
      ],
      en: [
        'A new view, «Word lists», right after the corpus map. A word list has a name and one entry per line: a word, a phrase, a word with forms («sleep: sleeps, slept»), a weight («war ; 12.4») or a search expression («peace deal = NEAR(peace deal, 5)»).',
        'Use the list in the search field: @name searches each entry on its own, @@name searches the whole list as one group, and @name inside an expression, such as NEAR(@name night, 3), becomes one group there.',
        'Word lists are kept in the browser with the corpora, and can be uploaded and downloaded as tables (TSV).',
      ],
    },
  },
  {
    version: '2026-12-21.3',
    date: '2026-12-21',
    title: { no: 'Flytt korpus opp og ned i båndet', nn: 'Flytt korpus opp og ned i bandet', en: 'Move corpora up and down in their band' },
    items: {
      no: ['Et korpus kan nå dras opp og ned innenfor sitt bånd på kartet (mellom to tierpotenser), så det blir lettere å få plass når det er trangt. «Høyde etter størrelse» i valgene setter dem tilbake.'],
      nn: ['Eit korpus kan no drast opp og ned innanfor bandet sitt på kartet (mellom to tiarpotensar), så det blir lettare å få plass når det er trangt. «Høgd etter storleik» i vala set dei tilbake.'],
      en: ['A corpus can now be dragged up and down inside its band on the map (between two powers of ten), so there is room when it gets crowded. «Height by size» in the options puts them back.'],
    },
  },
  {
    version: '2026-12-21.2',
    date: '2026-12-21',
    title: { no: 'Bygg i blomsten, og valg på kartet', nn: 'Bygg i blomen, og val på kartet', en: 'Build in the flower, and options on the map' },
    items: {
      no: [
        'Blomsten har fått en gren, «Bygg», som sprer seg ut til feltene (år, forfatter, emne …) og til «Innhold»: skriv et søkeuttrykk, og det nye korpuset blir dokumentene som har treff på det.',
        '«Bruk i søket», «Endre navn», «Del», «Skjul» og «Fjern» står rett på blomsten som før.',
        'Korpuskartet har fått valgknappen ved siden av visningsflisen, som de andre visningene. Der ligger «Visning», «Bygg korpus …», «Tilbake» og de skjulte korpusene.',
      ],
      nn: [
        'Blomen har fått ei grein, «Bygg», som spreier seg ut til felta (år, forfattar, emne …) og til «Innhald»: skriv eit søkjeuttrykk, og det nye korpuset blir dokumenta som har treff på det.',
        '«Bruk i søket», «Endre namn», «Del», «Skjul» og «Fjern» står rett på blomen som før.',
        'Korpuskartet har fått valknappen ved sida av visningsflisa, som dei andre visingane. Der ligg «Vising», «Bygg korpus …», «Tilbake» og dei skjulte korpusa.',
      ],
      en: [
        'The flower has a branch, «Build», that spreads into the fields (year, author, subject …) and «Content»: type a search expression, and the new corpus is the documents with hits for it.',
        '«Use in search», «Rename», «Share», «Hide» and «Remove» stand on the flower as before.',
        'The corpus map has the options button beside the view tile, like the other views. It holds «View», «Build corpus …», «Back» and the hidden corpora.',
      ],
    },
  },
  {
    version: '2026-12-21.1',
    date: '2026-12-21',
    title: { no: 'Korpusene velges på kartet', nn: 'Korpusa vert valde på kartet', en: 'Corpora are chosen on the map' },
    items: {
      no: [
        'Korpusknappen i søkefeltet åpner alltid korpuskartet. Korpuspanelet med «Mine korpus» og sammenligningslista er borte: alt ligger på kartet.',
        'Peptidene står i margen til høyre for kartet, så de alltid er synlige.',
        'En sammenligning starter med en familie («Bruk i søket» eller dobbeltklikk på familien) og slutter når du velger ett korpus.',
        '«Del» i blomsten deler korpuset som fil eller laster det ned, og «Bygg korpus …» øverst på kartet åpner korpusbyggeren.',
      ],
      nn: [
        'Korpusknappen i søkjefeltet opnar alltid korpuskartet. Korpuspanelet med «Mine korpus» og samanlikningslista er borte: alt ligg på kartet.',
        'Peptida står i margen til høgre for kartet, så dei alltid er synlege.',
        'Ei samanlikning startar med ein familie («Bruk i søket» eller dobbeltklikk på familien) og sluttar når du vel eitt korpus.',
        '«Del» i blomen deler korpuset som fil eller lastar det ned, og «Bygg korpus …» øvst på kartet opnar korpusbyggjaren.',
      ],
      en: [
        'The corpus button in the search field always opens the corpus map. The corpus panel with «My corpora» and the compare list is gone: everything is on the map.',
        'The peptides stand in the margin to the right of the map, so they are always in sight.',
        'A comparison starts with a family («Use in search» or a double-click on the family) and ends when you choose a single corpus.',
        '«Share» in the flower shares the corpus as a file or downloads it, and «Build corpus …» at the top of the map opens the corpus builder.',
      ],
    },
  },
  {
    version: '2026-12-20.5',
    date: '2026-12-20',
    title: { no: 'Samle-peptidet', nn: 'Samle-peptidet', en: 'The gather peptide' },
    items: {
      no: [
        'Et nytt peptid, «Samle», lager en familie av flere korpus: dra det til ett korpus etter et annet (eller korpusene til det). Det viser hvor mange det holder. Klikk på det for å lage familien eller bruke korpusene i søket med en gang.',
        'Shift-klikk og valglinja på kartet er borte: alt som gjøres med korpus på kartet, gjøres nå ved å dra et peptid og et korpus til hverandre.',
        'Trender: når korpus sammenlignes gruppert på ord, spenner aksen over alle korpusene, så perioder står etter hverandre.',
        'En fil som deles opp etter en kolonne, blir nå også en korpusfamilie på kartet, som kan endres, skjules eller brukes samlet.',
      ],
      nn: [
        'Eit nytt peptid, «Samle», lagar ein familie av fleire korpus: dra det til eitt korpus etter eit anna (eller korpusa til det). Det viser kor mange det held. Klikk på det for å lage familien eller bruke korpusa i søket med ein gong.',
        'Shift-klikk og vallinja på kartet er borte: alt som vert gjort med korpus på kartet, vert no gjort ved å dra eit peptid og eit korpus til kvarandre.',
        'Trendar: når korpus vert samanlikna gruppert på ord, spenner aksen over alle korpusa, så periodar står etter kvarandre.',
        'Ei fil som vert delt opp etter ein kolonne, vert no òg ein korpusfamilie på kartet, som kan endrast, skjulast eller brukast samla.',
      ],
      en: [
        'A new peptide, «Gather», makes a family of several corpora: drag it to one corpus after another (or the corpora to it). It shows how many it holds. Click it to make the family or use the corpora in the search at once.',
        'Shift-click and the selection bar on the map are gone: everything done to corpora on the map is now done by dragging a peptide and a corpus to each other.',
        'Trends: when corpora are compared grouped by word, the axis spans all of them, so periods stand one after another.',
        'A file split by a column now also becomes a corpus family on the map, which can be edited, hidden or used whole.',
      ],
    },
  },
  {
    version: '2026-12-20.3',
    date: '2026-12-20',
    title: { no: 'Familien er én flis, og korpus kan skjules', nn: 'Familien er éi flis, og korpus kan skjulast', en: 'A family is one tile, and corpora can be hidden' },
    items: {
      no: [
        'En korpusfamilie står nå som én firkantet flis på kartet, med en stripe som viser delene. Klikk på den for blomsten: bruk den i søket, se delene, vis dem på kartet, endre navn, skjul eller slett.',
        '«Skjul» i blomsten tar et korpus og alt laget av det bort fra kartet. Det legges på en hylle øverst, og et klikk der henter det fram igjen.',
      ],
      nn: [
        'Ein korpusfamilie står no som éi firkanta flis på kartet, med ei stripe som viser delane. Klikk på ho for blomen: bruk ho i søket, sjå delane, vis dei på kartet, endre namn, skjul eller slett.',
        '«Skjul» i blomen tek eit korpus og alt laga av det bort frå kartet. Det vert lagt på ei hylle øvst, og eit klikk der hentar det fram att.',
      ],
      en: [
        'A corpus family now stands as one square tile on the map, with a strip showing its parts. Click it for its flower: use it in the search, look at the parts, show them on the map, rename, hide or delete it.',
        '«Hide» in the flower takes a corpus and everything made from it off the map. It goes onto a shelf at the top, and a click there brings it back.',
      ],
    },
  },
  {
    version: '2026-12-20.2',
    date: '2026-12-20',
    title: { no: 'Plass til flere korpus', nn: 'Plass til fleire korpus', en: 'Room for more corpora' },
    items: {
      no: [
        '«Mine korpus» og korpusfamiliene lagres nå i nettleserens database (IndexedDB) i stedet for i den lille lokallagringen. Det er plass til 500 korpus, og «Perioder» kan lage opptil 50 om gangen.',
        'Korpusene du hadde, er flyttet over av seg selv.',
      ],
      nn: [
        '«Mine korpus» og korpusfamiliane vert no lagra i databasen til nettlesaren (IndexedDB) i staden for i den vesle lokallagringa. Det er plass til 500 korpus, og «Periodar» kan lage opp til 50 om gongen.',
        'Korpusa du hadde, er flytta over av seg sjølve.',
      ],
      en: [
        'My corpora and the corpus families are now kept in the browser’s database (IndexedDB) instead of its small local storage. There is room for 500 corpora, and «Periods» can make up to 50 at once.',
        'The corpora you had have been moved over by themselves.',
      ],
    },
  },
  {
    version: '2026-12-20.1',
    date: '2026-12-20',
    title: { no: 'Korpusfamilier', nn: 'Korpusfamiliar', en: 'Corpus families' },
    items: {
      no: [
        'En korpusfamilie er en samling korpus. Den står på korpuskartet som et kantet kort, med prikkede streker ned til medlemmene.',
        'Shift-klikk velger flere korpus, som kan bli en familie eller sammenlignes. Klikk på familiekortet velger hele familien; dra et korpus oppå familien for å ta det med.',
        'Peptidet «Perioder» lager en familie av periodene.',
      ],
      nn: [
        'Ein korpusfamilie er ei samling korpus. Han står på korpuskartet som eit kanta kort, med prikka strekar ned til medlemmene.',
        'Shift-klikk vel fleire korpus, som kan bli ein familie eller samanliknast. Klikk på familiekortet vel heile familien; dra eit korpus oppå familien for å ta det med.',
        'Peptidet «Periodar» lagar ein familie av periodane.',
      ],
      en: [
        'A corpus family is a collection of corpora. It stands on the corpus map as an angular card, with dotted lines down to its members.',
        'Shift-click picks several corpora, which can become a family or be compared. Clicking the family card picks the whole family; drag a corpus onto the family to add it.',
        'The «Periods» peptide makes a family of the periods.',
      ],
    },
  },
  {
    version: '2026-12-19.5',
    date: '2026-12-19',
    title: { no: 'Nytt peptid: perioder', nn: 'Nytt peptid: periodar', en: 'A new peptide: periods' },
    items: {
      no: [
        'Peptidene står nå i toppfeltet på korpuskartet.',
        'Peptidet «Perioder» deler et korpus av bøker eller aviser inn i perioder av hele år: hvert n. år, eller n like store deler med omtrent like mange dokumenter. Du ser fordelingen før noe lages, og hver periode blir et eget korpus under det gamle.',
      ],
      nn: [
        'Peptida står no i toppfeltet på korpuskartet.',
        'Peptidet «Periodar» deler eit korpus av bøker eller aviser inn i periodar av heile år: kvart n. år, eller n like store delar med om lag like mange dokument. Du ser fordelinga før noko vert laga, og kvar periode vert eit eige korpus under det gamle.',
      ],
      en: [
        'The peptides now stand in the top row of the corpus map.',
        'The «Periods» peptide cuts a corpus of books or newspapers into periods of whole years: every n years, or n equal parts with about as many documents each. You see the spread before anything is made, and each period becomes a corpus of its own under the old one.',
      ],
    },
  },
  {
    version: '2026-12-19.4',
    date: '2026-12-19',
    title: { no: 'Trenden står ikke fast', nn: 'Trenden står ikkje fast', en: 'The trend no longer gets stuck' },
    items: {
      no: ['Bytter du visning mens en trend lastes, lastes den nå ferdig. Før kunne den bli stående og laste for godt.'],
      nn: ['Byter du visning medan ein trend vert lasta, vert han no lasta ferdig. Før kunne han bli ståande og laste for godt.'],
      en: ['Switching view while a trend loads no longer stops it. Before, it could stay loading for good.'],
    },
  },
  {
    version: '2026-12-19.3',
    date: '2026-12-19',
    title: { no: 'Korpuskartet øverst', nn: 'Korpuskartet øvst', en: 'The corpus map first' },
    items: {
      no: ['Korpuskart står nå øverst i visningsmenyen, med en strek under: først korpusene, så det du ser på i dem.'],
      nn: ['Korpuskart står no øvst i visningsmenyen, med ein strek under: først korpusa, så det du ser på i dei.'],
      en: ['The corpus map now comes first in the view menu, with a line under it: the corpora first, then what you look at in them.'],
    },
  },
  {
    version: '2026-12-19.2',
    date: '2026-12-19',
    title: { no: 'Første peptid: dedup', nn: 'Første peptid: dedup', en: 'The first peptide: dedup' },
    items: {
      no: [
        'Nede til venstre på korpuskartet står et peptid, et lite verktøy som gjør noe med et korpus. Klikk på det for å lese hva det gjør.',
        'Dra et bokkorpus til dedup (eller dedup til korpuset), så tar den bort dubletter: samme URN flere ganger gir den sist OCR-ede, og samme forfatter og tittel gir den nyeste eller eldste utgaven.',
        'Du ser hvor mange som går, og eksempler, før du lager det nye korpuset. Det gamle står urørt. Foreløpig for korpus med høyst 50 000 bøker.',
      ],
      nn: [
        'Nede til venstre på korpuskartet står eit peptid, eit lite verktøy som gjer noko med eit korpus. Klikk på det for å lese kva det gjer.',
        'Dra eit bokkorpus til dedup (eller dedup til korpuset), så tek det bort dublettar: same URN fleire gonger gir den sist OCR-a, og same forfattar og tittel gir den nyaste eller eldste utgåva.',
        'Du ser kor mange som går, og døme, før du lagar det nye korpuset. Det gamle står urørt. Førebels for korpus med høgst 50 000 bøker.',
      ],
      en: [
        'At the bottom left of the corpus map stands a peptide, a small tool that does something to a corpus. Click it to read what it does.',
        'Drag a book corpus to dedup (or dedup to the corpus) and it removes duplicates: the same URN several times gives the latest OCR, and the same author and title gives the newest or oldest edition.',
        'You see how many go, with examples, before you make the new corpus. The old one stays as it was. For now for corpora of at most 50,000 books.',
      ],
    },
  },
  {
    version: '2026-12-19.1',
    date: '2026-12-19',
    title: { no: 'Fjern korpus fra kartet', nn: 'Fjern korpus frå kartet', en: 'Remove a corpus from the map' },
    items: {
      no: [
        'Blomsten på korpuskartet har fått «Fjern korpus» for egne korpus. Korpus som er laget av det, blir stående.',
        'Strekene i blomsten går igjen fra kanten av kortet, ikke over det.',
        'Et bokkorpus søker nå alltid i bøkene, også når appen sist stod på aviser. Før kunne trenden bli tom.',
      ],
      nn: [
        'Blomen på korpuskartet har fått «Fjern korpus» for eigne korpus. Korpus som er laga av det, blir ståande.',
        'Strekane i blomen går igjen frå kanten av kortet, ikkje over det.',
        'Eit bokkorpus søkjer no alltid i bøkene, òg når appen sist stod på aviser. Før kunne trenden bli tom.',
      ],
      en: [
        'The flower on the corpus map has «Remove corpus» for your own corpora. Corpora made from it stay.',
        'The flower\'s lines start at the edge of the card again, not across it.',
        'A book corpus now always searches the books, also when the app was last set to newspapers. Before, the trend could come out empty.',
      ],
    },
  },
  {
    version: '2026-12-18.5',
    date: '2026-12-18',
    title: { no: 'Avistrender skifter oppløsning når du zoomer', nn: 'Avistrendar skifter oppløysing når du zoomar', en: 'Newspaper trends change resolution as you zoom' },
    items: {
      no: [
        'Med «Periode: Auto» (nytt standardvalg) henter trenden måneder når du zoomer inn på et tiår, uker på et år og dager på noen uker. Utsnittet står der det stod, og den gamle kurven vises til den nye kommer.',
        'Øverst til høyre i grafen dukker det opp små knapper (År · Måned · Uke · Dag) når du zoomer. Trykk på en for å holde den oppløsningen; zoomer du langt ut eller inn, går den tilbake til auto.',
        'Hver oppløsning har sin egen glatting: 5 år, 3 måneder, 3 uker eller 7 dager.',
        'For bøker står periodevalget også i valgene, men bare «År» kan velges: bøker har ikke dato ennå.',
      ],
      nn: [
        'Med «Periode: Auto» (nytt standardval) hentar trenden månader når du zoomar inn på eit tiår, veker på eit år og dagar på nokre veker. Utsnittet står der det stod, og den gamle kurva blir vist til den nye kjem.',
        'Øvst til høgre i grafen dukkar det opp små knappar (År · Månad · Veke · Dag) når du zoomar. Trykk på ein for å halde den oppløysinga; zoomar du langt ut eller inn, går ho tilbake til auto.',
        'Kvar oppløysing har si eiga glatting: 5 år, 3 månader, 3 veker eller 7 dagar.',
        'For bøker står periodevalet òg i vala, men berre «År» kan veljast: bøker har ikkje dato enno.',
      ],
      en: [
        'With «Period: Auto» (the new default) the trend fetches months when you zoom in on a decade, weeks on a year and days on a few weeks. The view stays where it was, and the old curve shows until the new one arrives.',
        'Small buttons (Year · Month · Week · Day) appear at the top right of the chart when you zoom. Tap one to keep that resolution; zooming far out or in returns to auto.',
        'Each resolution has its own smoothing: 5 years, 3 months, 3 weeks or 7 days.',
        'For books the period choice is in the options too, with only «Year» open: books have no dates yet.',
      ],
    },
  },
  {
    version: '2026-12-18.4',
    date: '2026-12-18',
    title: { no: 'Hull i trendene, og perioder i sammenligning', nn: 'Hol i trendane, og periodar i samanlikning', en: 'Gaps in trends, and periods when comparing' },
    items: {
      no: [
        'En periode uten aviser i korpuset er ikke det samme som null treff. Linjen brytes der, og avlesningen sier «ingen aviser i korpuset».',
        'Under «Perioder uten aviser» velger du «Hopp over» (fra påske til påske) eller «Vis som hull» (aksen følger kalenderen).',
        'Sammenligning av aviskorpus kan også gå per måned, uke eller dag. Alle korpusene står på én felles akse, så påske og jul blir øyer som veksler.',
      ],
      nn: [
        'Ein periode utan aviser i korpuset er ikkje det same som null treff. Linja blir broten der, og avlesinga seier «ingen aviser i korpuset».',
        'Under «Periodar utan aviser» vel du «Hopp over» (frå påske til påske) eller «Vis som hol» (aksen følgjer kalenderen).',
        'Samanlikning av aviskorpus kan også gå per månad, veke eller dag. Alle korpusa står på éin felles akse, så påske og jul blir øyar som vekslar.',
      ],
      en: [
        'A period with no papers in the corpus is not the same as zero hits. The line breaks there, and the readout says «no papers in the corpus».',
        'Under «Periods without papers» pick «Skip» (Easter to Easter) or «Show as gaps» (the axis follows the calendar).',
        'Comparing newspaper corpora can also run per month, week or day. All corpora share one axis, so Easter and Christmas stand as alternating islands.',
      ],
    },
  },
  {
    version: '2026-12-18.3',
    date: '2026-12-18',
    title: { no: 'Trender for høytidskorpus', nn: 'Trendar for høgtidskorpus', en: 'Trends for holiday corpora' },
    items: {
      no: [
        'Per måned, uke eller dag hopper linjen over perioder uten aviser i korpuset. Et påske- eller feriekorpus går da fra påske til påske i stedet for å falle til null mellom dem.',
        'Glatting regnes i periodens egen enhet: dager (3, 7, 31), uker (3, 5, 13) eller måneder (3, 5, 12).',
        'Valgene og periodevalget er der også når et søk ikke gir treff, og «for mange perioder» får en forklaring.',
      ],
      nn: [
        'Per månad, veke eller dag hoppar linja over periodar utan aviser i korpuset. Eit påske- eller feriekorpus går då frå påske til påske i staden for å falle til null mellom dei.',
        'Glatting blir rekna i eininga til perioden: dagar (3, 7, 31), veker (3, 5, 13) eller månader (3, 5, 12).',
        'Vala og periodevalet er der også når eit søk ikkje gir treff, og «for mange periodar» får ei forklaring.',
      ],
      en: [
        'Per month, week or day the line skips periods with no papers in the corpus. An Easter or holiday corpus then runs from Easter to Easter instead of dropping to zero in between.',
        'Smoothing is counted in the period\'s own unit: days (3, 7, 31), weeks (3, 5, 13) or months (3, 5, 12).',
        'The options and the period choice stay when a search has no hits, and «too many periods» comes with an explanation.',
      ],
    },
  },
  {
    version: '2026-12-18.2',
    date: '2026-12-18',
    title: { no: 'Avistrender per måned, uke og dag', nn: 'Avistrendar per månad, veke og dag', en: 'Newspaper trends per month, week and day' },
    items: {
      no: ['I valgene for trender kan aviser telles per år, måned, uke eller dag, mellom to datoer. Uten datoer går linjen over hele korpuset; dag for dag krever som regel datoer (høyst 20 000 perioder). Glatting, varmekart og tabell følger periodene.'],
      nn: ['I vala for trendar kan aviser teljast per år, månad, veke eller dag, mellom to datoar. Utan datoar går linja over heile korpuset; dag for dag krev som regel datoar (høgst 20 000 periodar). Glatting, varmekart og tabell følgjer periodane.'],
      en: ['In the trend options newspapers can be counted per year, month, week or day, between two dates. Without dates the line runs over the whole corpus; day by day usually needs dates (at most 20,000 periods). Smoothing, heatmap and table follow the periods.'],
    },
  },
  {
    version: '2026-12-18.1',
    date: '2026-12-18',
    title: { no: 'Mer plass i korpuskartet', nn: 'Meir plass i korpuskartet', en: 'More room on the corpus map' },
    items: {
      no: [
        'Dra i en av linjene for 1 000, 10 000 osv. for å gi et område av størrelser mer plass for en stund. «Like store bånd» eller dobbeltklikk på linjen setter det tilbake.',
        '«Visning» velger hvilke korpus som står på kartet, med søk, og et utvalg kan lagres med navn. Nye korpus kommer med i visningen du står i.',
        'Blomsten har fått «Endre navn», så lange korpusnavn kan kortes ned. Det første navnet står igjen som forklaring på kortet.',
        'Et kort du trykker på, legges øverst.',
      ],
      nn: [
        'Dra i ei av linjene for 1 000, 10 000 osb. for å gi eit område av storleikar meir plass ei stund. «Like store band» eller dobbeltklikk på linja set det tilbake.',
        '«Vising» vel kva korpus som står på kartet, med søk, og eit utval kan lagrast med namn. Nye korpus kjem med i visinga du står i.',
        'Blomen har fått «Endre namn», så lange korpusnamn kan kortast ned. Det første namnet står att som forklaring på kortet.',
        'Eit kort du trykkjer på, blir lagt øvst.',
      ],
      en: [
        'Drag one of the lines for 1,000, 10,000 etc. to give a range of sizes more room for a while. «Even bands» or a double-click on the line resets it.',
        '«View» picks which corpora stand on the map, with search, and a choice can be saved by name. New corpora join the view you are in.',
        'The flower has «Rename», so long corpus names can be shortened. The first name stays as an explanation on the card.',
        'A card you press is laid on top.',
      ],
    },
  },
  {
    version: '2026-12-17.16',
    date: '2026-12-17',
    title: { no: 'Store og små bokstaver', nn: 'Store og små bokstavar', en: 'Match case' },
    items: {
      no: ['Under «Vindu» kan du nå skille mellom store og små bokstaver i telling, trender og konkordans: «Søren» er da ikke «søren». Første ord i en setning har alltid stor bokstav. Søk med * teller alle former som før.'],
      nn: ['Under «Vindauge» kan du no skilje mellom store og små bokstavar i teljing, trendar og konkordans: «Søren» er då ikkje «søren». Første ord i ei setning har alltid stor bokstav. Søk med * tel alle former som før.'],
      en: ['Under «Window» you can now match case in counts, trends and the concordance: «Søren» is then not «søren». The first word of a sentence always has a capital letter. Searches with * count all forms as before.'],
    },
  },
  {
    version: '2026-12-17.15',
    date: '2026-12-17',
    title: { no: 'Se treffet på originalsiden', nn: 'Sjå treffet på originalsida', en: 'See the hit on the original page' },
    items: {
      no: ['«Side» på en konkordanslinje viser et utsnitt av den skannede siden med treffet merket i gult, hentet fra Nettbiblioteket. Sider som ikke er åpne der du er, gir en kort melding i stedet. Klikk på treffordet for å åpne det; står frasen flere steder i boka, kan du bla mellom dem, og «Les i boka» åpner boka i Tilereflow i et panel, på treffsiden med treffene merket.'],
      nn: ['«Side» på ei konkordanslinje viser eit utsnitt av den skanna sida med treffet merkt i gult, henta frå Nettbiblioteket. Sider som ikkje er opne der du er, gir ei kort melding i staden. Klikk på treffordet for å opne det; står frasen fleire stader i boka, kan du bla mellom dei, og «Les i boka» opnar boka i Tilereflow i eit panel, på treffsida med treffa merkte.'],
      en: ['«Page» on a concordance line shows a cut from the scanned page with the hit marked in yellow, fetched from the National Library. Pages that are not open where you are give a short note instead. Click the hit word to open it; when the phrase stands in several places in the book you can step between them, and «Read in the book» opens the book in Tilereflow in a panel, on the hit page with the hits marked.'],
    },
  },
  {
    version: '2026-12-17.14',
    date: '2026-12-17',
    title: { no: 'Korpuskart (prøveversjon)', nn: 'Korpuskart (prøveversjon)', en: 'Corpus map (trial version)' },
    items: {
      no: [
        'Ny visning: korpusene dine som et kart, de store øverst og de små nederst. Dra et korpus oppå et annet for å slå dem sammen, ta det de har felles eller trekke det ene fra det andre; et lite diagram viser tallene før du lager det nye korpuset. Åpnes fra korpuspanelet eller visningsmenyen.',
        'Klikk på et korpus, så folder det seg ut i en blomst av felt: år, forfatter, emne, form, avistittel, by, ukedag og flere. Velg en verdi, se hvor mange dokumenter det blir, og lag delkorpuset rett under. Dobbeltklikk eller «Bruk i søket» tar korpuset i bruk.'],
      nn: [
        'Ny vising: korpusa dine som eit kart, dei store øvst og dei små nedst. Dra eit korpus oppå eit anna for å slå dei saman, ta det dei har felles eller trekkje det eine frå det andre; eit lite diagram viser tala før du lagar det nye korpuset. Opnast frå korpuspanelet eller visingsmenyen.',
        'Klikk på eit korpus, så faldar det seg ut i ein blom av felt: år, forfattar, emne, form, avistittel, by, vekedag og fleire. Vel ein verdi, sjå kor mange dokument det blir, og lag delkorpuset rett under. Dobbeltklikk eller «Bruk i søket» tek korpuset i bruk.'],
      en: [
        'New view: your corpora as a map, large ones at the top and small ones at the bottom. Drag a corpus onto another to join them, keep what they share or take one away from the other; a small diagram shows the numbers before you make the new corpus. Opens from the corpus panel or the view menu.',
        'Click a corpus and it opens into a flower of fields: year, author, subject, form, newspaper, town, weekday and more. Pick a value, see how many documents that gives, and make the subcorpus right under it. Double-click or «Use in search» puts the corpus to use.'],
    },
  },
  {
    version: '2026-12-13.13',
    date: '2026-12-13',
    title: { no: 'Flere ord går fortere', nn: 'Fleire ord går fortare', en: 'Several words run faster' },
    items: {
      no: ['Telling og trender sender fire uttrykk om gangen i stedet for ett og ett. Seks ord tar omtrent like lang tid som to, og kurvene kommer i den rekkefølgen du skrev dem.'],
      nn: ['Teljing og trendar sender fire uttrykk om gongen i staden for eitt og eitt. Seks ord tek omtrent like lang tid som to, og kurvene kjem i den rekkjefølgja du skreiv dei.'],
      en: ['Counts and trends send four expressions at a time instead of one by one. Six words take about as long as two, and the curves come in the order you wrote them.'],
    },
  },
  {
    version: '2026-12-13.12',
    date: '2026-12-13',
    title: { no: 'Del korpus og figurer', nn: 'Del korpus og figurar', en: 'Share corpora and figures' },
    items: {
      no: [
        'Del et korpus med en kort melding: fra hjørnet øverst til høyre i korpuspanelet eller fra «Mine korpus». Der nettleseren ikke har en delingsmeny, kopieres meldingen med korpuset, og mottakeren limer den inn i søkefeltet.',
        'Trendfiguren kan deles som bilde. Deling og nedlasting står nå til høyre i linja over figuren.',
      ],
      nn: [
        'Del eit korpus med ei kort melding: frå hjørnet øvst til høgre i korpuspanelet eller frå «Mine korpus». Der nettlesaren ikkje har ein delingsmeny, blir meldinga kopiert med korpuset, og mottakaren limer ho inn i søkjefeltet.',
        'Trendfiguren kan delast som bilete. Deling og nedlasting står no til høgre i linja over figuren.',
      ],
      en: [
        'Share a corpus with a short message: from the top right corner of the corpus panel or from «My corpora». Where the browser has no share sheet, the message is copied with the corpus, and the recipient pastes it into the search field.',
        'The trend figure can be shared as a picture. Share and download now sit on the right of the line above the figure.',
      ],
    },
  },
  {
    version: '2026-12-13.11',
    date: '2026-12-13',
    title: { no: 'Last ned token for korpuset du bruker', nn: 'Last ned token for korpuset du brukar', en: 'Download the token of the corpus in use' },
    items: {
      no: ['Korpuspanelet har «⬇ Last ned token» ved korpuset du bruker, også for ferdige korpus og korpus fra «Sist brukt».'],
      nn: ['Korpuspanelet har «⬇ Last ned token» ved korpuset du brukar, òg for ferdige korpus og korpus frå «Sist brukt».'],
      en: ['The corpus panel has «⬇ Download token» for the corpus in use, also for ready-made corpora and corpora from «Recently used».'],
    },
  },
  {
    version: '2026-12-13.10',
    date: '2026-12-13',
    title: { no: 'Brukerveiledning', nn: 'Brukarrettleiing', en: 'User guide' },
    items: {
      no: ['Ny brukerveiledning med innholdsmeny og et eksempel på hver visning. Den åpnes fra «Hjelp» under tannhjulet, som før het «Om / Syntaks».'],
      nn: ['Ny brukarrettleiing (på bokmål) med innhaldsmeny og eit døme på kvar vising. Ho blir opna frå «Hjelp» under tannhjulet, som før heitte «Om / Syntaks».'],
      en: ['A new user guide (in Norwegian) with a contents menu and an example of each view. It opens from «Help» under the gear, formerly «About / Syntax».'],
    },
  },
  {
    version: '2026-12-13.9',
    date: '2026-12-13',
    title: { no: '«Som nb.no» er standard', nn: '«Som nb.no» er standard', en: '«Like nb.no» is the default' },
    items: {
      no: ['Appen bruker nå fargevalget «Som nb.no» som standard: grå og hvite flater, med profilfargene bare til utheving. Har du valgt farger selv, beholdes valget ditt.'],
      nn: ['Appen brukar no fargevalet «Som nb.no» som standard: grå og kvite flater, med profilfargane berre til utheving. Har du valt fargar sjølv, blir valet ditt verande.'],
      en: ['The app now uses the «Like nb.no» colours by default: grey and white surfaces, with the profile colours only as accents. If you chose colours yourself, your choice is kept.'],
    },
  },
  {
    version: '2026-12-13.8',
    date: '2026-12-13',
    title: { no: 'ppm eller prosent etter behov', nn: 'ppm eller prosent etter behov', en: 'ppm or percent as needed' },
    items: {
      no: ['Trender med «Per million ord» viser prosent når den høyeste synlige verdien er minst 0,01 % (100 per million), og ppm ellers, slik n-gram-appen gjør. Enheten står én gang under tallene på y-aksen, og i tallene når du holder musen over.'],
      nn: ['Trendar med «Per million ord» viser prosent når den høgaste synlege verdien er minst 0,01 % (100 per million), og ppm elles, slik n-gram-appen gjer. Eininga står éin gong under tala på y-aksen, og i tala når du held musa over.'],
      en: ['Trends with «Per million words» show percent when the highest visible value is at least 0.01 % (100 per million), and ppm otherwise, as the n-gram app does. The unit is written once under the numbers on the y axis, and in the numbers on hover.'],
    },
  },
  {
    version: '2026-12-13.7',
    date: '2026-12-13',
    title: { no: 'Ferdige korpus i lynvelgeren', nn: 'Ferdige korpus i lynveljaren', en: 'Ready-made corpora in the quick picker' },
    items: {
      no: ['Før du har brukt egne korpus, viser ▾ tre ferdige korpus å bytte mellom: Skjønnlitteratur, Faglitteratur og Historie for bøker, og aviser i julen, påsken og fellesferien. De bygges i bakgrunnen ved oppstart.'],
      nn: ['Før du har brukt eigne korpus, viser ▾ tre ferdige korpus å byte mellom: Skjønnlitteratur, Faglitteratur og Historie for bøker, og aviser i jula, påska og fellesferien. Dei blir bygde i bakgrunnen ved oppstart.'],
      en: ['Before you have used corpora of your own, ▾ shows three ready-made corpora to switch between: Fiction, Non-fiction and History for books, and newspapers at Christmas, at Easter and in the summer holiday. They are built in the background at start.'],
    },
  },
  {
    version: '2026-12-13.6',
    date: '2026-12-13',
    title: { no: 'Bytt korpus raskt', nn: 'Byt korpus raskt', en: 'Switch corpus quickly' },
    items: {
      no: ['▾ ved siden av korpusbrikken i søkefeltet åpner de fem siste korpusene du har søkt i, og hele samlingen. Ett klikk bytter korpus og søker på nytt i samme visning, så du kan flippe mellom to eller tre korpus. Piltastene og Enter virker også.'],
      nn: ['▾ ved sida av korpusbrikka i søkjefeltet opnar dei fem siste korpusa du har søkt i, og heile samlinga. Eitt klikk byter korpus og søkjer på nytt i same vising, så du kan flippe mellom to eller tre korpus. Piltastane og Enter verkar òg.'],
      en: ['▾ beside the corpus chip in the search field opens the last five corpora you searched, and the whole collection. One click switches corpus and searches again in the same view, so you can flip between two or three corpora. Arrow keys and Enter work too.'],
    },
  },
  {
    version: '2026-12-13.5',
    date: '2026-12-13',
    title: { no: 'Sist brukte korpus øverst', nn: 'Sist brukte korpus øvst', en: 'Recently used corpora first' },
    items: {
      no: ['«Mine korpus» viser de fem siste korpusene du har søkt i øverst, med det aktive markert, så du kan bytte mellom dem med ett klikk. Listene under står fast som før.'],
      nn: ['«Mine korpus» viser dei fem siste korpusa du har søkt i øvst, med det aktive markert, så du kan byte mellom dei med eitt klikk. Listene under står fast som før.'],
      en: ['«My corpora» shows the last five corpora you searched at the top, the active one marked, so you can switch between them with one click. The lists below keep their order.'],
    },
  },
  {
    version: '2026-12-13.4',
    date: '2026-12-13',
    title: { no: 'Trender er første visning', nn: 'Trendar er første vising', en: 'Trends is the first view' },
    items: {
      no: ['Første gang du bruker appen, åpner den i Trender med bøker som samling. Etterpå husker den visningen og samlingen du brukte sist.'],
      nn: ['Første gong du brukar appen, opnar han i Trendar med bøker som samling. Etterpå hugsar han visinga og samlinga du brukte sist.'],
      en: ['The first time you use the app, it opens in Trends with books as the collection. After that it remembers the view and collection you used last.'],
    },
  },
  {
    version: '2026-12-13.3',
    date: '2026-12-13',
    title: { no: 'Fargevalg som nb.no', nn: 'Fargeval som nb.no', en: 'Colours like nb.no' },
    items: {
      no: ['Nytt fargevalg «Som nb.no»: lys grå side, hvite kort og nesten sort tekst, med Plomme og Fersken bare til utheving, slik nb.no selv bruker profilfargene. «Som nb.no · grå topplinje» gir topplinjen nb.no sin mørkere, varme grå.'],
      nn: ['Nytt fargeval «Som nb.no»: lys grå side, kvite kort og nesten svart tekst, med Plomme og Fersken berre til utheving, slik nb.no sjølv brukar profilfargane. «Som nb.no · grå topplinje» gir topplinja den mørkare, varme gråfargen frå nb.no.'],
      en: ['New colour choice «Like nb.no»: a light grey page, white cards and near-black text, with Plomme and Fersken only for what stands out, as nb.no itself uses the profile colours. «Like nb.no · grey top bar» gives the top bar nb.no\'s darker warm grey.'],
    },
  },
  {
    version: '2026-12-13.2',
    date: '2026-12-13',
    title: { no: 'Tomt søkefelt på startsiden', nn: 'Tomt søkjefelt på startsida', en: 'An empty search field on the start page' },
    items: {
      no: ['Startsiden åpner med et tomt søkefelt i stedet for «demokrati, diktatur». Eksempelet står som grå hjelpetekst, og tidligere søk ligger under ▽.'],
      nn: ['Startsida opnar med eit tomt søkjefelt i staden for «demokrati, diktatur». Dømet står som grå hjelpetekst, og tidlegare søk ligg under ▽.'],
      en: ['The start page opens with an empty search field instead of «demokrati, diktatur». The example is grey hint text, and earlier searches are under ▽.'],
    },
  },
  {
    version: '2026-12-13.1',
    date: '2026-12-13',
    title: { no: 'Frittstående | betyr «eller»', nn: 'Frittståande | tyder «eller»', en: 'A lone | means «or»' },
    items: {
      no: ['En | med mellomrom rundt, som i «(skib skip) | båt», leses nå som OR. Før ble den søkt etter som et eget ord, og søket kunne henge.'],
      nn: ['Ein | med mellomrom rundt, som i «(skib skip) | båt», blir no lesen som OR. Før vart han søkt etter som eit eige ord, og søket kunne henge.'],
      en: ['A | with spaces around it, as in «(skib skip) | båt», is now read as OR. It used to be searched for as a word of its own, and the search could hang.'],
    },
  },
  {
    version: '2026-12-12.33',
    date: '2026-12-12',
    title: { no: 'Del opp en opplastet fil etter en kolonne', nn: 'Del opp ei opplasta fil etter ein kolonne', en: 'Split an uploaded file by a column' },
    items: {
      no: ['Laster du opp et regneark eller en CSV med dhlabid eller URN og flere kolonner (med +), kan du velge en kolonne å gruppere etter. Hver verdi blir et eget korpus under Mine korpus, og de sammenlignes med en gang i Telling og Trender. Tomme celler blir «ukjent», og med mange verdier samles de minste i «annet».'],
      nn: ['Lastar du opp eit rekneark eller ein CSV med dhlabid eller URN og fleire kolonnar (med +), kan du velje ein kolonne å gruppere etter. Kvar verdi blir eit eige korpus under Mine korpus, og dei blir samanlikna med ein gong i Teljing og Trendar. Tomme celler blir «ukjend», og med mange verdiar blir dei minste samla i «anna».'],
      en: ['When you upload a spreadsheet or CSV with dhlabid or URN and more columns (with +), you can pick a column to group by. Each value becomes a corpus of its own under My corpora, and they are compared at once in Counts and Trends. Empty cells become «unknown», and with many values the smallest are folded into «other».'],
    },
  },
  {
    version: '2026-12-12.32',
    date: '2026-12-12',
    title: { no: 'Korpusknappen viser sammenligningen', nn: 'Korpusknappen viser samanlikninga', en: 'The corpus chip shows the comparison' },
    items: {
      no: ['Når du sammenligner korpus, står det «Komp» med en fargerute per korpus på korpusknappen i Telling og Trender. I de andre visningene viser den korpuset de bruker.'],
      nn: ['Når du samanliknar korpus, står det «Komp» med ei fargerute per korpus på korpusknappen i Teljing og Trendar. I dei andre visingane viser han korpuset dei brukar.'],
      en: ['While you compare corpora, the corpus chip reads «Comp» with a swatch per corpus in Counts and Trends. In the other views it shows the corpus they use.'],
    },
  },
  {
    version: '2026-12-12.31',
    date: '2026-12-12',
    title: { no: 'Én valgdialog, og sammenligning kan snus', nn: 'Éin valdialog, og samanlikning kan snuast', en: 'One options dialog, and comparisons can be flipped' },
    items: {
      no: ['Valgene for en visning åpner i én dialog, med en seksjon per gruppe av valg.', 'Sammenligning har ett felles valg, «Grupper etter: Ord / Korpus», for både Telling og Trender. I Trender velger du i tillegg Linjer eller Varmekart; med Linjer blir det et panel per ord eller per korpus.'],
      nn: ['Vala for ei vising opnar i éin dialog, med ein seksjon per gruppe av val.', 'Samanlikning har eitt felles val, «Grupper etter: Ord / Korpus», for både Teljing og Trendar. I Trendar vel du i tillegg Linjer eller Varmekart; med Linjer blir det eit panel per ord eller per korpus.'],
      en: ['The options for a view open in one dialog, with a section per group of options.', 'Comparison has one shared choice, «Group by: Word / Corpus», for both Counts and Trends. In Trends you also choose Lines or Heatmap; with Lines you get a panel per word or per corpus.'],
    },
  },
  {
    version: '2026-12-12.30',
    date: '2026-12-12',
    title: { no: 'Last ned fra hver figur', nn: 'Last ned frå kvar figur', en: 'Download from each figure' },
    items: {
      no: ['Nedlasting (PNG, SVG, Excel, talltabell) har fått en ⬇-knapp ved ⓘ i hver trendfigur, også i hvert panel når du sammenligner korpus. Før lå den gjemt i valgene.'],
      nn: ['Nedlasting (PNG, SVG, Excel, taltabell) har fått ein ⬇-knapp ved ⓘ i kvar trendfigur, også i kvart panel når du samanliknar korpus. Før låg han gøymd i vala.'],
      en: ['Download (PNG, SVG, Excel, number table) has a ⬇ button next to ⓘ in every trend figure, also in each panel when you compare corpora. It used to be tucked away in the options.'],
    },
  },
  {
    version: '2026-12-12.29',
    date: '2026-12-12',
    title: { no: 'Lettere å avslutte en sammenligning', nn: 'Lettare å avslutte ei samanlikning', en: 'Easier to end a comparison' },
    items: {
      no: ['«Avslutt sammenligning» står nå øverst i korpusvalget, ved linjen som viser hvilke korpus du sammenligner, og øverst i sammenligningslisten.'],
      nn: ['«Avslutt samanlikning» står no øvst i korpusvalet, ved lina som viser kva korpus du samanliknar, og øvst i samanlikningslista.'],
      en: ['«End comparison» now sits at the top of the corpus sheet, next to the line naming the corpora you compare, and at the top of the comparison list.'],
    },
  },
  {
    version: '2026-12-12.28',
    date: '2026-12-12',
    title: { no: 'Fast topplinje, og appen husker visning og korpus', nn: 'Fast topplinje, og appen hugsar vising og korpus', en: 'A fixed top bar, and the app remembers view and corpus' },
    items: {
      no: ['Topplinjen blir stående øverst når du blar, så oppdateringer, hjelp og innstillinger alltid er for hånden.', 'Siste visning og siste korpus huskes til neste besøk, så første søk havner der du slapp.'],
      nn: ['Topplinja blir ståande øvst når du blar, så oppdateringar, hjelp og innstillingar alltid er for handa.', 'Siste vising og siste korpus blir hugsa til neste besøk, så første søk hamnar der du slapp.'],
      en: ['The top bar stays at the top as you scroll, so updates, help and settings are always at hand.', 'The last view and corpus are remembered until your next visit, so the first search lands where you left off.'],
    },
  },
  {
    version: '2026-12-12.27',
    date: '2026-12-12',
    title: { no: 'Kompakt varmekart, gruppert etter ord eller korpus', nn: 'Kompakt varmekart, gruppert etter ord eller korpus', en: 'A compact heatmap, grouped by word or by corpus' },
    items: {
      no: ['Varmekartet i sammenligningen kan grupperes etter ord eller etter korpus (under Valg), og «Samlet» snus tilsvarende. Radene er lavere, så hele matrisen får plass på én skjerm.'],
      nn: ['Varmekartet i samanlikninga kan grupperast etter ord eller etter korpus (under Val), og «Samla» blir snudd tilsvarande. Radene er lågare, så heile matrisa får plass på éin skjerm.'],
      en: ['The comparison heatmap can be grouped by word or by corpus (under Options), and «Overall» is transposed to match. Rows are lower, so the whole matrix fits on one screen.'],
    },
  },
  {
    version: '2026-12-12.26',
    date: '2026-12-12',
    title: { no: 'Ett sett valg for alle panelene', nn: 'Eitt sett val for alle panela', en: 'One set of options for all panels' },
    items: {
      no: ['Når du sammenligner korpus i Trender, gjelder valgene (visning, mål, glatting, kurvestil) alle panelene på en gang. Visningsflisen og valgknappen står bare over det første panelet.'],
      nn: ['Når du samanliknar korpus i Trendar, gjeld vala (vising, mål, glatting, kurvestil) alle panela på ein gong. Visingsflisa og valknappen står berre over det første panelet.'],
      en: ['When you compare corpora in Trends, the options (view, measure, smoothing, curve style) apply to all panels at once. The view tile and the options button sit above the first panel only.'],
    },
  },
  {
    version: '2026-12-12.25',
    date: '2026-12-12',
    title: { no: 'Sammenligning per ord, per korpus eller som varmekart', nn: 'Samanlikning per ord, per korpus eller som varmekart', en: 'Compare by word, by corpus or as a heatmap' },
    items: {
      no: [
        'Når du sammenligner korpus i Trender, kan du under Valg velge oppsett: ett panel per ord (som før), ett panel per korpus med en linje per ord, eller varmekart.',
        'Varmekartet viser treff per million ord som fargestyrke, enten over tid (én rad per ord og korpus) eller samlet for hele perioden (ord × korpus).',
      ],
      nn: [
        'Når du samanliknar korpus i Trendar, kan du under Val velje oppsett: eitt panel per ord (som før), eitt panel per korpus med ei linje per ord, eller varmekart.',
        'Varmekartet viser treff per million ord som fargestyrke, anten over tid (éi rad per ord og korpus) eller samla for heile perioden (ord × korpus).',
      ],
      en: [
        'When you compare corpora in Trends, Options now lets you choose a layout: one panel per word (as before), one panel per corpus with a line per word, or a heatmap.',
        'The heatmap shows hits per million words as colour strength, either over time (a row per word and corpus) or for the whole period (words × corpora).',
      ],
    },
  },
  {
    version: '2026-12-12.24',
    date: '2026-12-12',
    title: { no: 'Advent, jul og nyttår', nn: 'Advent, jul og nyttår', en: 'Advent, Christmas and New Year' },
    items: {
      no: ['Tre nye ferdige korpus med aviser 1950–2025: advent (første søndag i advent til 23. desember), jul (21.–27. desember) og nyttår (30. desember til 1. januar).'],
      nn: ['Tre nye ferdige korpus med aviser 1950–2025: advent (første sundag i advent til 23. desember), jul (21.–27. desember) og nyttår (30. desember til 1. januar).'],
      en: ['Three new ready-made newspaper corpora for 1950–2025: Advent (first Sunday of Advent to 23 December), Christmas (21–27 December) and New Year (30 December to 1 January).'],
    },
  },
  {
    version: '2026-12-12.23',
    date: '2026-12-12',
    title: { no: 'Klynger blir liggende', nn: 'Klynger blir liggjande', en: 'Clusters stay put' },
    items: {
      no: ['«Lagre klyngen som korpus» lagrer klyngen under «Mine korpus» uten å ta den i bruk. Klyngene blir stående, så du kan lagre flere av dem og velge korpus selv etterpå.'],
      nn: ['«Lagre klynga som korpus» lagrar klynga under «Mine korpus» utan å ta henne i bruk. Klyngene blir ståande, så du kan lagre fleire av dei og velje korpus sjølv etterpå.'],
      en: ['"Save the cluster as a corpus" saves the cluster under "My corpora" without switching to it. The clusters stay, so you can save several and pick the corpus yourself afterwards.'],
    },
  },
  {
    version: '2026-12-12.22',
    date: '2026-12-12',
    title: { no: 'Runde kort', nn: 'Runde kort', en: 'Rounded cards' },
    items: {
      no: ['Figurer, tabeller og dokumentlista har fått samme runde hjørner som søkefeltet, så resultat og søk står som to deler som hører sammen.'],
      nn: ['Figurar, tabellar og dokumentlista har fått dei same runde hjørna som søkjefeltet, så resultat og søk står som to delar som høyrer saman.'],
      en: ['Figures, tables and the document list now have the same rounded corners as the search field, so results and search stand as two pieces that belong together.'],
    },
  },
  {
    version: '2026-12-12.21',
    date: '2026-12-12',
    title: { no: 'Roligere flate', nn: 'Roligare flate', en: 'A calmer page' },
    items: {
      no: ['Den hvite boksen rundt resultatene og søkefeltet er borte. Figurer, tabeller og søkefeltet står nå som egne kort på bakgrunnen.'],
      nn: ['Den kvite boksen rundt resultata og søkjefeltet er borte. Figurar, tabellar og søkjefeltet står no som eigne kort på bakgrunnen.'],
      en: ['The white box around the results and the search field is gone. Figures, tables and the search field now stand as cards of their own on the background.'],
    },
  },
  {
    version: '2026-12-12.20',
    date: '2026-12-12',
    title: { no: 'Ferdige korpus', nn: 'Ferdige korpus', en: 'Ready-made corpora' },
    items: {
      no: [
        'Under «Mine korpus» ligger ti ferdige korpus for 1950–2025: skjønnlitteratur, faglitteratur, historie, samfunnsfag, religion, biologi, kjemi og mat og drikke (etter Dewey), og aviser i påsken og i fellesferien.',
        'De bygges første gang du velger dem, på under et sekund, og kan også sammenlignes med hverandre under «Sammenlign korpus».',
      ],
      nn: [
        'Under «Mine korpus» ligg ti ferdige korpus for 1950–2025: skjønnlitteratur, faglitteratur, historie, samfunnsfag, religion, biologi, kjemi og mat og drikke (etter Dewey), og aviser i påska og i fellesferien.',
        'Dei blir bygde første gong du vel dei, på under eitt sekund, og kan også samanliknast med kvarandre under «Samanlikn korpus».',
      ],
      en: [
        'Under «My corpora» there are ten ready-made corpora for 1950–2025: fiction, non-fiction, history, social sciences, religion, biology, chemistry and food and drink (by Dewey), and newspapers at Easter and in the summer holiday.',
        'They are built the first time you pick them, in under a second, and can be compared with each other under «Compare corpora».',
      ],
    },
  },
  {
    version: '2026-12-12.19',
    date: '2026-12-12',
    title: { no: 'Kurver som synes i mørkt tema', nn: 'Kurver som synest i mørkt tema', en: 'Curves that show in dark themes' },
    items: {
      no: [
        'I de mørke temaene tegnes trender, narrative buer og Fano-kurver med lysere farger i de samme fargefamiliene, så hvert ord beholder fargen sin. Fargene er sjekket for kontrast mot bakgrunnen og for fargeblindhet.',
      ],
      nn: [
        'I dei mørke temaa blir trendar, narrative bogar og Fano-kurver teikna med lysare fargar i dei same fargefamiliane, så kvart ord held på fargen sin. Fargane er sjekka for kontrast mot bakgrunnen og for fargeblindskap.',
      ],
      en: [
        'In the dark themes, trends, narrative arcs and Fano curves are drawn in lighter colours from the same families, so each word keeps its colour. The colours are checked for contrast against the background and for colour blindness.',
      ],
    },
  },
  {
    version: '2026-12-12.18',
    date: '2026-12-12',
    title: { no: 'Appen på nynorsk', nn: 'Appen på nynorsk', en: 'The app in Nynorsk' },
    items: {
      no: [
        'Velg NNO under globusen i topplinja for å bruke appen på nynorsk. Eldre nyheter står fortsatt på bokmål.',
        'Nordsamisk (SME) kommer når en ordliste er lest av samiske fagfolk.',
      ],
      nn: [
        'Vel NNO under globusen i topplinja for å bruke appen på nynorsk. Eldre nyheiter står framleis på bokmål.',
        'Nordsamisk (SME) kjem når ei ordliste er lesen av samiske fagfolk.',
      ],
      en: [
        'Pick NNO under the globe in the top bar to use the app in Nynorsk. Older news stays in Bokmål.',
        'North Sámi (SME) will follow once a word list has been read by Sámi specialists.',
      ],
    },
  },
  {
    version: '2026-12-12.17',
    date: '2026-12-12',
    title: { no: 'Dokumenter i klynger', en: 'Documents in clusters' },
    items: {
      no: [
        'Dokumenter kan vises som klynger: dokumentene med treff grupperes etter hvor ofte de bruker de sterkeste kollokatene til uttrykket, slik at ulike bruk av ordet skilles fra hverandre. Hver klynge viser ordene som kjennetegner den og et utvalg forsider, og kan gjøres til et korpus.',
        'Antall klynger velges under valgknappen; et nytt antall regnes ut i nettleseren med en gang.',
        'Forsidene i hver klynge er klyngens mest typiske dokumenter, de som ligger nærmest midtpunktet. Typiskheten, et tall mellom 0 og 1, står uthevet under hver forside.',
      ],
      en: [
        "Documents can show as clusters: the documents with hits are grouped by how often they use the expression's strongest collocates, so different uses of the word come apart. Each cluster shows the words that mark it and a sample of covers, and can be made into a corpus.",
        'The number of clusters is set under the options button; a new number is computed in the browser at once.',
        "The covers in each cluster are its most typical documents, those closest to its centre. The typicality, a number between 0 and 1, stands out under each cover.",
      ],
    },
  },
  {
    version: '2026-12-12.16',
    date: '2026-12-12',
    title: { no: 'Fliser er den eneste visningen', en: 'Tiles are the only layout' },
    items: {
      no: [
        'Bryteren «Fliser» er borte fra innstillingene. Alt nås fra visningsflisen, valgknappen ved siden av den, brikkene i søkefeltet og topplinja.',
      ],
      en: [
        'The «Tiles» switch is gone from the settings. Everything is reached from the view tile, the options button beside it, the chips in the search field and the top bar.',
      ],
    },
  },
  {
    version: '2026-12-12.15',
    date: '2026-12-12',
    title: { no: 'Lag korpus fra Dokumenter', en: 'Make a corpus from Documents' },
    items: {
      no: [
        '«Lag korpus av alle treff» i Dokumenter gjør alle dokumentene med treff på uttrykket til et korpus, også om det er titusener.',
        'Du kan også velge enkeltdokumenter: en avkrysning i lista eller en sirkel på forsiden. Valgene blir stående når du trekker et nytt utvalg eller søker på noe annet, og «Lag korpus av … valgte» gjør dem til et korpus.',
        'Korpuset tas i bruk med en gang og lagres under «Mine korpus», klart for sammenligning. Et korpus bygd på «diktatur» kan for eksempel vise om «demokrati» er hyppigere der enn i hele samlingen.',
      ],
      en: [
        '«Make a corpus of all hits» in Documents turns every document with a hit for the expression into a corpus, even tens of thousands.',
        'You can also pick single documents: a checkbox in the list or a circle on the cover. Picks stay as you draw a new sample or search for something else, and «Make a corpus of … picked» turns them into a corpus.',
        'The corpus is used at once and saved under "My corpora", ready for comparison. A corpus built on «diktatur», for instance, can show whether «demokrati» is more frequent there than in the whole collection.',
      ],
    },
  },
  {
    version: '2026-12-12.14',
    date: '2026-12-12',
    title: { no: 'Dokumenter med forsider', en: 'Documents with covers' },
    items: {
      no: [
        'Dokumentvisningen kan vise forsider i et rutenett i stedet for en liste: bokomslaget, eller førstesiden for aviser, hentet fra Nettbiblioteket. Under hver forside står tittel og år, og mer kommer fram når du holder over eller går til den med tastaturet. Velg «Liste» eller «Forsider» i valgboksen. Lista er standard.',
      ],
      en: [
        'The documents view can show covers in a grid instead of a list: the book cover, or the first page for newspapers, from Nettbiblioteket. Title and year sit under each cover, and more shows on hover or keyboard focus. Choose «List» or «Covers» in the options box. The list is the default.',
      ],
    },
  },
  {
    version: '2026-12-12.13',
    date: '2026-12-12',
    title: { no: 'Last opp korpus fra søkefeltet', en: 'Upload a corpus from the search field' },
    items: {
      no: [
        '+ i søkefeltet laster opp et korpus: en liste med dhlabid eller URN (.xlsx, .csv, .txt) eller et lagret token. Korpuset tas i bruk med en gang og lagres under «Mine korpus».',
        'Trendene tegnes uten fyll når mer enn fire linjer vises, så flatene ikke blir grumsete. Valget står i valgboksen og kan slås av. Skjuler du linjer i forklaringen, kommer fyllet tilbake.',
      ],
      en: [
        '+ in the search field uploads a corpus: a list of dhlabid or URN (.xlsx, .csv, .txt) or a saved token. The corpus is used at once and kept under "My corpora".',
        'Trends are drawn without fill when more than four lines are shown, so the areas do not turn muddy. The option is in the options box and can be turned off. Hide lines in the key and the fill comes back.',
      ],
    },
  },
  {
    version: '2026-12-12.12',
    date: '2026-12-12',
    title: { no: 'Trendlinjene får mer tyngde', en: 'Trend lines get more weight' },
    items: {
      no: [
        'Trendlinjene tegnes nå med 4 px tykkelse, 75 % dekkevne og en lett flate under linja. Flaten viser størrelsen fra null, og linjene ses gjennom hverandre der de krysser. Har du stilt på dette selv, beholdes dine valg. «Nullstill» går tilbake til de nye standardverdiene.',
      ],
      en: [
        'Trend lines are now drawn 4 px wide at 75 % opacity with a light fill under the line. The fill shows magnitude from zero, and lines show through each other where they cross. If you have set these yourself, your choices are kept. «Reset» goes back to the new defaults.',
      ],
    },
  },
  {
    version: '2026-12-12.11',
    date: '2026-12-12',
    title: { no: 'En smal topplinje', en: 'A slim top bar' },
    items: {
      no: [
        'Topplinja er én linje med logo, belastning, språk og et tannhjul for innstillingene. Den står fast på alle skjermer.',
        'Belastningen på serveren er en knapp: et trykk viser svartid, andre søk som pågår, søk i kø og kall siste minutt. Den står bare i topplinja, ikke i søkefeltet.',
        'Språkvelgeren (globusen) viser NOB og ENG. Nynorsk og nordsamisk er lagt inn som kommende språk.',
        'Søkefeltet har ikke lenger knappen for å vise eller skjule topplinja.',
        'Standardprofilen er nå Fersken 20 med topplinja i samme farge som bakgrunnen, så den går i ett med siden. Aubergine-topplinja kan fortsatt velges under tannhjulet.',
      ],
      en: [
        'The top bar is one line with the logo, the load, language and a gear for the settings. It stays on every screen.',
        'The load on the server is a button: one tap shows response time, other searches running, searches in the queue and calls in the last minute. It is only in the top bar, not in the search field.',
        'The language menu (the globe) shows NOB and ENG. Nynorsk and North Sámi are listed as coming.',
        'The search field no longer has the button that showed or hid the top bar.',
        'The default profile is now Peach 20 with the top bar in the background colour, so it blends with the page. The Aubergine top bar can still be chosen under the gear.',
      ],
    },
  },
  {
    version: '2026-12-12.10',
    date: '2026-12-12',
    title: { no: 'Alle trendvalg på ett sted, og topplinja blir på mobil', en: 'All trend options in one place, and the top bar stays on phones' },
    items: {
      no: [
        'I valgboksen for trendene står linjetykkelse, gjennomsiktighet og fyll rett under de andre valgene. Knappen «Flere valg» trengs ikke lenger der.',
        'På mobil blir topplinja stående etter et søk, som vei inn til innstillinger og informasjon. På større skjermer viker den fortsatt for resultatene.',
      ],
      en: [
        'In the trend options box, line width, transparency and fill sit right under the other options. The «More options» button is no longer needed there.',
        'On phones the top bar stays after a search, as the way in to settings and information. On larger screens it still steps aside for the results.',
      ],
    },
  },
  {
    version: '2026-12-12.9',
    date: '2026-12-12',
    title: { no: 'Søkefeltet står stille når du holder over trendgrafen', en: 'The search field stays put when you hover the trend chart' },
    items: {
      no: [
        'Plassen til tallene under trendgrafen er satt av på forhånd, så ingenting flytter seg når tallene dukker opp ved hover.',
      ],
      en: [
        'The room for the numbers under the trend chart is set aside in advance, so nothing moves when they appear on hover.',
      ],
    },
  },
  {
    version: '2026-12-12.8',
    date: '2026-12-12',
    title: { no: 'Valg og korpus åpner i egne bokser med ×', en: 'Options and corpus open in boxes with ×' },
    items: {
      no: [
        'Valgene for visningen åpner i en boks som legger seg over resultatene, så du ser dem endre seg mens du stiller. Korpus, vindu og innstillinger åpner på samme måte. Alle boksene har en × i høyre hjørne og lukkes også med Escape, og knappen som åpnet dem, lukker dem igjen.',
      ],
      en: [
        'The options for the view open in a box over the results, so you see them change as you adjust. Corpus, window and settings open the same way. Every box has a × in the top right corner and also closes with Escape, and the button that opened it closes it again.',
      ],
    },
  },
  {
    version: '2026-12-12.7',
    date: '2026-12-12',
    title: { no: 'Valgene åpnes fra panelet', en: 'Options open from the panel' },
    items: {
      no: [
        'Ved siden av visningsflisen står en knapp med skyveknapper. Den åpner og lukker valgene for visningen du ser på, for eksempel målestokk og utjevning i trendene eller antall linjer i konkordansen. Valget huskes når du bytter visning. Panelknappen i søkefeltet viser nå bare topplinja.',
      ],
      en: [
        'Next to the view tile is a button with sliders. It opens and closes the options for the view in front of you, such as scale and smoothing in trends or the number of lines in the concordance. It stays open or closed as you change views. The panel button in the search field now only shows the top bar.',
      ],
    },
  },
  {
    version: '2026-12-12.6',
    date: '2026-12-12',
    title: { no: 'Visningsflisen står i panelets egen topprad', en: 'The view tile sits in the panel\'s own top row' },
    items: {
      no: [
        'Flisen for å bytte visning står nå først på panelets øverste linje, sammen med overskriften, forklaringen eller infolinja, og tar ikke en egen rad. Statuslinja under søk legger seg i høyre hjørne, så flisen kan brukes mens det søkes.',
      ],
      en: [
        'The tile for changing views now leads the panel\'s top line, next to its heading, key or info line, instead of taking a row of its own. The status line during a search sits in the right corner, so the tile can be used while searching.',
      ],
    },
  },
  {
    version: '2026-12-12.5',
    date: '2026-12-12',
    title: { no: 'Bytt visning på selve panelet', en: 'Change view on the panel itself' },
    items: {
      no: [
        'Fanelista til venstre er borte i fliser-visningen. Øverst til venstre i panelet står en flis med navnet på visningen, for eksempel «📈 Trender ▾». Trykk på den for å bytte til telling, konkordans, kollokasjoner, narrative buer eller dokumenter. Panelet får hele bredden.',
      ],
      en: [
        'The tab list on the left is gone in the tile view. At the top left of the panel a tile names the view, for example "📈 Trends ▾". Tap it to switch to counts, concordance, collocations, narrative arcs or documents. The panel gets the full width.',
      ],
    },
  },
  {
    version: '2026-12-12.4',
    date: '2026-12-12',
    title: { no: 'Søkefeltet står stille under søk', en: 'The search field stands still while searching' },
    items: {
      no: [
        'Mens et søk kjører, holder resultatflaten høyden sin, og statuslinja legger seg oppå innholdet i stedet for å skyve det ned. Søkefeltet flytter seg derfor ikke mens svaret tegnes, bare én gang til slutt hvis det nye resultatet er kortere.',
      ],
      en: [
        'While a search runs, the results area keeps its height, and the status line floats over the content instead of pushing it down. The search field therefore stays put while the answer is drawn, and moves at most once at the end if the new result is shorter.',
      ],
    },
  },
  {
    version: '2026-12-12.3',
    date: '2026-12-12',
    title: { no: 'Søkefeltet følger visualiseringen', en: 'The search field follows the visualization' },
    items: {
      no: [
        'Etter et søk legger søkepanelet seg rett under visualiseringen. Er innholdet langt, blir panelet liggende nederst på skjermen mens innholdet ruller forbi.',
        'På mobil og nettbrett flytter dra med én finger perioden når trendgrafen er zoomet inn. Med hele perioden synlig velger dra en periode, som før.',
      ],
      en: [
        'After a search the search panel sits right under the visualization. When the content is long, the panel stays at the bottom of the screen while the content scrolls past.',
        'On phones and tablets, dragging with one finger moves the period when the trend chart is zoomed in. With the whole period shown, dragging picks a period, as before.',
      ],
    },
  },
  {
    version: '2026-12-12.2',
    date: '2026-12-12',
    title: { no: 'Lesbare trendgrafer på mobil', en: 'Readable trend charts on phones' },
    items: {
      no: [
        'På mobil tegnes trendgrafen i skjermens egen bredde: aksetallene er nesten like store som vanlig tekst, grafen er høyere, og det er færre årstall langs aksen, så de ikke kolliderer.',
      ],
      en: [
        'On phones the trend chart is drawn at the screen\'s own width: the axis numbers are nearly as large as ordinary text, the chart is taller, and there are fewer years along the axis so they do not collide.',
      ],
    },
  },
  {
    version: '2026-12-12.1',
    date: '2026-12-12',
    title: { no: 'Mer plass til trendgrafen', en: 'More room for the trend chart' },
    items: {
      no: [
        'Forklaringsteksten under trendgrafen er borte, og fliser-visningen har smalere marger, så grafen får nesten hele bredden på mobil.',
        'Kniping i trendgrafen skal nå virke på telefon og nettbrett: nettleseren tar ikke lenger over når to fingre lander.',
        'Søkepila står uten ring.',
        'Startsiden spør nå «Hvilke ord vil du se på?».',
      ],
      en: [
        'The explanation under the trend chart is gone, and the tile view has narrower margins, so the chart gets nearly the full width on phones.',
        'Pinching the trend chart should now work on phones and tablets: the browser no longer takes over when two fingers land.',
        'The search arrow has no ring.',
        'The start page now asks "Which words would you like to look at?".',
      ],
    },
  },
  {
    version: '2026-12-11.11',
    date: '2026-12-11',
    title: { no: 'Knip for å zoome i trendene', en: 'Pinch to zoom in trends' },
    items: {
      no: [
        'Trendgrafen kan zoomes med to fingre på mobil og nettbrett: spre fingrene for å zoome inn, knip for å zoome ut, og flytt begge sidelengs for å bla i tid. Dobbelttrykk viser hele perioden. På laptop virker kniping på styreflata også. Dra med én finger eller med musa velger en periode, som før.',
        'Søkepanelet har en liten prikk som viser lasten på serveren, som statusmerket: gul når søk står i kø, med antall søk andre har gående.',
      ],
      en: [
        'The trend chart zooms with two fingers on phones and tablets: spread to zoom in, pinch to zoom out, and move both sideways to move in time. Double-tap shows the whole period. On a laptop, pinching on the trackpad works too. Dragging with one finger or the mouse picks a period, as before.',
        'The search panel has a small dot for the load on the server, like the status badge: amber when searches are queued, with the number of searches others have running.',
      ],
    },
  },
  {
    version: '2026-12-11.10',
    date: '2026-12-11',
    title: { no: 'Fliser er nå standard', en: 'Tiles are now the default' },
    items: {
      no: [
        'Appen åpner nå i fliser-visningen: søkefeltet midt på siden, og nederst etter første søk. Vil du ha den gamle visningen, slår du av «Fliser» under Innstillinger. Valget huskes.',
        'Knappen nederst til venstre i søkepanelet viser eller skjuler topplinja og fanene. Den ser ut som et vindu med en stripe øverst. Stripen er fylt når de vises.',
      ],
      en: [
        'The app now opens in the tile view: the search field in the middle, and at the bottom after the first search. For the old view, turn off "Tiles" under Settings. The choice is remembered.',
        'The button at the bottom left of the search panel shows or hides the top bar and tabs. It looks like a window with a bar at the top; the bar is filled while they are shown.',
      ],
    },
  },
  {
    version: '2026-12-11.9',
    date: '2026-12-11',
    title: { no: 'Ser hvor travel serveren er', en: 'Shows how busy the server is' },
    items: {
      no: [
        'Statusmerket øverst til høyre viser hvor mange søk andre har gående, og hvor mange som står i kø. Prikken blir gul når noe står i kø. Da kan svarene ta lengre tid. Appen sier ikke hvem som er inne, bare hvor mange søk.',
      ],
      en: [
        'The status badge at the top right shows how many searches others have running, and how many are queued. The dot turns amber when something is queued. Answers can then take longer. The app does not say who is there, only how many searches.',
      ],
    },
  },
  {
    version: '2026-12-11.8',
    date: '2026-12-11',
    title: { no: 'Trender: én forklaring', en: 'Trends: one key' },
    items: {
      no: [
        'Navnene på kurvene står bare én gang, over grafen. Et klikk skjuler eller viser kurven. Tallene (treff, dokumenter og tid) vises når du holder pekeren over et navn, eller under alle navnene når du slår på ⓘ.',
        'Ved sammenligning av korpus står korpusnavnene bare i forklaringen til hver graf.',
      ],
      en: [
        'The names of the lines appear only once, above the chart. A click hides or shows a line. The numbers (hits, documents and time) show when you hover over a name, or under every name when you turn on ⓘ.',
        'When comparing corpora, the corpus names appear only in each chart\'s key.',
      ],
    },
  },
  {
    version: '2026-12-11.7',
    date: '2026-12-11',
    title: { no: 'Fliser: søkepanel med korpus og vindu', en: 'Tiles: a search panel with corpus and window' },
    items: {
      no: [
        'Søkefeltet i fliser-modusen er et eget panel litt over kanten, med større felt. Under feltet ligger korpus og vindu som små brikker. Et trykk åpner dem over panelet.',
        'Søkeknappen er en svart pil på hvit bakgrunn.',
        'Når appen åpnes, står søkefeltet midt på siden under «Hva vil du se på i dag?». Etter første søk flytter det seg ned.',
      ],
      en: [
        'In tile mode the search field is a panel of its own, a little above the edge, with a taller field. Below the field, corpus and window sit as small chips. A tap opens them above the panel.',
        'The search button is a black arrow on white.',
        'When the app opens, the search field sits in the middle under "What would you like to look at today?". After the first search it moves down.',
      ],
    },
  },
  {
    version: '2026-12-11.6',
    date: '2026-12-11',
    title: { no: 'Fliser: søkefeltet nederst', en: 'Tiles: the search field at the bottom' },
    items: {
      no: [
        'I fliser-modusen ligger søkefeltet nederst, med + til venstre, ▾ for siste søk og ↵ for å søke. Etter et søk forsvinner topplinja, fanene og pillene, så resultatene får hele flaten.',
        'Trykk + for å få alt fram igjen, og × for å skjule det.',
      ],
      en: [
        'In tile mode the search field sits at the bottom, with + on the left, ▾ for recent searches and ↵ to search. After a search the top bar, the tabs and the pills go away, so the results get the whole screen.',
        'Tap + to bring everything back, and × to hide it.',
      ],
    },
  },
  {
    version: '2026-12-11.5',
    date: '2026-12-11',
    title: { no: 'Prøv fliser (test)', en: 'Try tiles (test)' },
    items: {
      no: [
        'Knappen «Fliser (test)» i topplinja samler innstillingene, korpuslinja, vindusvalget og valgene i hver fane i piller som åpnes med ett trykk. Det gir mer plass til resultatene, særlig på mobil. Trykk igjen for å gå tilbake.',
        'Appen husker hvilke piller du har åpne til neste gang.',
      ],
      en: [
        'The "Tiles (test)" button in the top bar folds the settings, the corpus line, the window choice and the options in each tab into pills that open with one tap. This leaves more room for the results, especially on phones. Tap again to go back.',
        'The app remembers which pills you keep open.',
      ],
    },
  },
  {
    version: '2026-12-11.4',
    date: '2026-12-11',
    title: { no: 'Kollokasjoner: lokal tiltrekning', en: 'Collocations: local attraction' },
    items: {
      no: [
        'Nye kolonner «Lokal G/φ» og «Lokal ratio» spør om et ord står ved søkeordet oftere enn ellers i de samme dokumentene. Det skiller ord som trekkes mot søkeordet fra ord som bare hører til temaet. φ demper mønstre som kommer fra noen få dokumenter.',
        '«Dok. (forv.)» viser hvor mange dokumenter som har ordet i et vindu, og hvor mange det ville vært ved tilfeldighet.',
        'De lokale målene krever «Slå sammen A/a» og regnes for utvalg opp til 10 000 treff. De koster omtrent et halvt til ett sekund.',
      ],
      en: [
        'New columns "Local G/φ" and "Local ratio" ask whether a word occurs next to the search word more often than elsewhere in the same documents. This separates words drawn to the search word from words that just belong to the topic. φ damps patterns that come from a few documents.',
        '"Docs (exp.)" shows how many documents have the word in a window, and how many there would be by chance.',
        'The local measures need "Fold case (A/a)" and are computed for samples up to 10,000 hits. They cost about half a second to a second.',
      ],
    },
  },
  {
    version: '2026-12-11.3',
    date: '2026-12-11',
    title: { no: 'Kollokasjoner: G i stedet for ps', en: 'Collocations: G instead of ps' },
    items: {
      no: [
        'Kolonnen ps er byttet ut med log-likelihood G. ps ble negativ for vanlige ord som var litt overrepresentert, så de havnet under ord som ikke var det. G er aldri negativ og vokser både med styrke og antall.',
        'G vises bare for ord som står oftere enn forventet. For de andre viser ratio under 1 at ordet er underrepresentert.',
      ],
      en: [
        'The ps column is replaced by log-likelihood G. ps went negative for common words that were slightly overrepresented, so they ranked below words that were not. G is never negative and grows with both strength and count.',
        'G is shown only for words that occur more often than expected. For the others, a ratio below 1 shows the word is underrepresented.',
      ],
    },
  },
  {
    version: '2026-12-11.2',
    date: '2026-12-11',
    title: { no: 'Raskere kollokasjoner, og tf-idf', en: 'Faster collocations, and tf-idf' },
    items: {
      no: [
        'Kollokasjoner over aviser tar nå noen sekunder i stedet for 30–40. ps, ratio og den nye kolonnen tf-idf regnes nå mot hele samlingen, med ett raskt oppslag etter at tabellen er vist. Det krever «Slå sammen A/a».',
        'Den gamle utregningen, der serveren regner forventet antall fra utvalget, finnes fortsatt som «ps fra utvalget (tregt)».',
      ],
      en: [
        'Collocations over newspapers now take a few seconds instead of 30–40. ps, ratio and the new tf-idf column are now computed against the whole collection, with one quick lookup after the table is shown. This needs "Fold case (A/a)".',
        'The old way, where the server computes the expected count from the sample, is still there as "ps from the sample (slow)".',
      ],
    },
  },
  {
    version: '2026-12-11.1',
    date: '2026-12-11',
    title: { no: 'Fargevolumer fra NBs profil, og en roligere topp', en: 'Colour volumes from the NB profile, and a calmer top' },
    items: {
      no: [
        'Fargene følger nå de tre fargevolumene i Nasjonalbibliotekets visuelle profil, i lys og mørk modus: Nøytral, Standard og Høylytt. Utgangspunktet er Standard (Aubergine på Fersken 20) med Aubergine topplinje. Under «Blandinger» kan topplinjen eller korpuslinjen ha et annet volum enn resten.',
        'Toppen er delt i tre: innstillinger og status i topplinjen, korpuset du søker i på en egen tonet linje, og søkefeltet. Hvitt med ramme betyr at du kan skrive.',
        'Bøker, aviser eller begge velges nå med en bryter i korpuslinjen.',
      ],
      en: [
        'The colours now follow the three colour volumes in the National Library\'s visual profile, in light and dark mode: Neutral, Standard and Loud. The starting point is Standard (Aubergine on Peach 20) with an Aubergine top bar. Under "Mixes" the top bar or the corpus line can have another volume than the rest.',
        'The top is split in three: settings and status in the top bar, the corpus you search in on its own tinted line, and the search field. White with a border means you can type.',
        'Books, newspapers or both are now chosen with a switch in the corpus line.',
      ],
    },
  },
  {
    version: '2026-12-10.4',
    date: '2026-12-10',
    title: { no: 'Ny fane: Dokumenter', en: 'New tab: Documents' },
    items: {
      no: [
        'Fanen «▤ Dokumenter» viser 20 tilfeldig valgte dokumenter med treff for søket, med tittel, forfatter og dato. Tittelen lenker til Nettbiblioteket. Teksten rundt treffene ser du under Konkordans.',
        '«Nytt utvalg» trekker 20 nye fra de samme opptil 1000 dokumentene med treff. Fanen viser også hvor lang tid hvert steg tok.',
      ],
      en: [
        'The "▤ Documents" tab shows 20 documents with hits for the search, picked at random, with title, author and date. The title links to Nettbiblioteket. The text around the hits is under Concordance.',
        '"New sample" draws 20 new ones from the same up to 1000 documents with hits. The tab also shows how long each step took.',
      ],
    },
  },
  {
    version: '2026-12-10.3',
    date: '2026-12-10',
    title: {
      no: 'Avgrens og slå sammen korpus',
      en: 'Limit and merge corpora',
    },
    items: {
      no: [
        'I «⇆ Sammenlign korpus» kan du avgrense alle korpusene til et årsspenn. Hvert korpus kuttes da til dokumentene fra disse årene (og), og navnet viser spennet.',
        'Med to eller flere korpus krysset av kan du slå dem sammen til et nytt korpus: snitt (og), union (eller) eller det første minus resten (ikke). Det nye korpuset lagres i «Mine korpus».',
        'Mens et søk pågår, vises en tydelig melding med sekunder brukt, også når du søker på nytt.',
      ],
      en: [
        'In "⇆ Compare corpora" you can limit all the corpora to a span of years. Each corpus is then cut to the documents from those years (and), and its name shows the span.',
        'With two or more corpora ticked you can merge them into a new corpus: intersection (and), union (or) or the first minus the rest (not). The new corpus is saved in "My corpora".',
        'While a search runs, a clear message shows the seconds spent, also when you search again.',
      ],
    },
  },
  {
    version: '2026-12-10.2',
    date: '2026-12-10',
    title: {
      no: 'Sammenlign korpus, også bøker mot aviser',
      en: 'Compare corpora, books against newspapers too',
    },
    items: {
      no: [
        'Med «⇆ Sammenlign korpus» kan du krysse av for 2–7 korpus: alle bøker, alle aviser eller korpus du har laget. Telling og Trender kjører da søket i hvert av dem.',
        'Telling viser treff, dokumenter med treff, dekning og per million ord for hvert korpus. Dekning og per million ord regnes ut fra korpusets egne dokumenter og ord, så store og små korpus kan sammenlignes direkte.',
        'Trender viser ett diagram per søkeuttrykk, med én linje per korpus.',
        '«Mine korpus» viser nå bare korpus som passer samlingen du har valgt i toppfeltet. Bytter du samling, går et korpus som ikke passer, tilbake til hele samlingen.',
      ],
      en: [
        'With "⇆ Compare corpora" you can tick 2–7 corpora: all books, all newspapers or corpora you have built. Counts and Trends then run the search in each of them.',
        'Counts shows hits, documents with hits, coverage and per million words for each corpus. Coverage and per million words come from each corpus\'s own documents and words, so large and small corpora can be compared directly.',
        'Trends shows one chart per search expression, with one line per corpus.',
        '"My corpora" now lists only corpora that fit the collection chosen in the header. If you switch collection, a corpus that does not fit goes back to the whole collection.',
      ],
    },
  },
  {
    version: '2026-12-10.1',
    date: '2026-12-10',
    title: {
      no: 'Aviser i tillegg til bøker',
      en: 'Newspapers as well as books',
    },
    items: {
      no: [
        'Korpusmotoren har nå over 5,2 millioner avisnumre i tillegg til de 713 913 bøkene. Velg «Bøker», «Aviser» eller «Bøker og aviser» i toppfeltet. Appen starter med bøker og husker valget ditt til neste gang.',
        'Alle fanene virker for aviser: telling, konkordans, kollokasjoner, trender og narrative buer. Tallene og overskriftene følger samlingen du har valgt.',
        'I «Definer korpus…» kan du velge aviser og avgrense etter avisnavn, fra og til dato (f.eks. 17.05.1990) og ukedag.',
        'Du kan også lage korpus av faste perioder hvert år: påske, pinse, 17. mai, fellesferie, jul og nyttår. Eller skriv inn dine egne perioder. Et påskekorpus for 1950–2020 er klart på et kvart sekund.',
        'Et korpus husker om det er bygd av bøker eller aviser. Appen bytter samling når du tar det i bruk, og sier fra hvis korpuset og samlingen ikke passer sammen.',
      ],
      en: [
        'The corpus engine now holds more than 5.2 million newspaper issues as well as the 713,913 books. Choose "Books", "Newspapers" or "Books and newspapers" in the header. The app starts with books and remembers your choice for next time.',
        'All tabs work for newspapers: counts, concordance, collocations, trends and narrative arcs. Numbers and headings follow the collection you have chosen.',
        'In "Define corpus…" you can choose newspapers and narrow by newspaper name, from and to date (e.g. 17.05.1990) and weekday.',
        'You can also build a corpus from fixed periods every year: Easter, Whitsun, 17 May, the summer holiday, Christmas and New Year. Or type your own periods. An Easter corpus for 1950–2020 is ready in a quarter of a second.',
        'A corpus remembers whether it was built from books or newspapers. The app switches collection when you use it, and tells you if the corpus and the collection do not match.',
      ],
    },
  },
  {
    version: '2026-12-08.1',
    date: '2026-12-08',
    title: {
      no: 'Alle søkeuttrykk i narrative buer og Fano',
      en: 'Every search expression in narrative arcs and Fano',
    },
    items: {
      no: [
        'Fraser («i båten») og nærhetssøk (NEAR, «demokrati fred») får nå sin egen bue og Fano-kurve, med uttrykket slik du skrev det som navn. Før ble de delt opp i enkeltord eller utelatt.',
        'Et treff telles der ankeret står: det første ordet, eller ordet merket med ^. Med ^ blir summen den samme som i Telling.',
        'Fano-figurene kan lastes ned som PNG, SVG og Excel, og under figuren forklarer «Slik leser du Fano-figuren» hva kurvene betyr.',
      ],
      en: [
        'Phrases ("in the boat") and proximity searches (NEAR, "democracy peace") now get their own arc and Fano curve, named as you typed them. Before, they were split into single words or left out.',
        'A hit is counted where the anchor stands: the first word, or the word marked with ^. With ^ the sum equals the one in Counts.',
        'Fano charts can be downloaded as PNG, SVG and Excel, and "How to read the Fano chart" below the chart explains what the curves mean.',
      ],
    },
  },
  {
    version: '2026-12-06.1',
    date: '2026-12-06',
    title: {
      no: 'Narrative buer og Fano-kurver',
      en: 'Narrative arcs and Fano curves',
    },
    items: {
      no: [
        'Fanen heter nå «Narrative buer». Buene er i slekt med Kurt Vonneguts «shapes of stories», men navnet beskriver hva de viser.',
        'Med et lite korpus (inntil 1 000 bøker) viser fanen bare bøkene som har treff på søket, og sier hvor mange av korpusets bøker det er.',
        '«Fano: bok» viser hvor mye søkeordene klumper seg i boka ved ulike bolkstørrelser, sammenlignet med bokas egne ord. Den grå linja er «typisk ord», og ordet som følger den best, står ved linja.',
      ],
      en: [
        'The tab is now called "Narrative arcs". The arcs are related to Kurt Vonnegut\'s "shapes of stories", but the name says what they show.',
        'With a small corpus (up to 1,000 books) the tab lists only the books with hits for the search, and says how many of the corpus books that is.',
        '"Fano: book" shows how much the search words clump in the book at different chunk sizes, compared with the book\'s own words. The grey line is the "typical word", and the word that follows it best is shown by the line.',
      ],
    },
  },
  {
    version: '2026-12-02.4',
    date: '2026-12-02',
    title: {
      no: 'Varmekart og sirkler i Trender',
      en: 'Heatmap and circles in Trends',
    },
    items: {
      no: [
        'Trender har to nye visninger ved siden av linjer: «Varmekart» og «Sirkler». Hvert ord får sin egen rad, og verdien vises som fargestyrke eller sirkelstørrelse. Det gjør det lettere å sammenligne mange ord samtidig.',
        'Radene kan sorteres slik de er skrevet, etter treff, eller etter tyngdepunkt i tid. Da danner ordene en trapp som viser når de har sin tid.',
        'Skalaen kan gjelde hvert ord for seg, så sjeldne ord også syns, eller være felles for alle ord.',
        'Årene samles i kolonner på 1–10 år etter hvor lang perioden er. Skraverte felt betyr at korpuset ikke har bøker fra de årene. Zoom og målestokkene virker som for linjene.',
        '«Tyngdepunkt» merker året der hvert ords bruk balanserer, med en strek for spredningen i år. Kort strek tyder på et motesord, lang strek på et ord som har holdt seg. Et merke i et tomt felt avslører et ord med to topper. Tallene vises når du holder pekeren over grafen.',
        'Zoom endrer bare hva du ser, ikke tallene. Tyngdepunkt, rekkefølge, glatting og summene under grafen regnes alltid over hele korpusets periode. Ligger tyngdepunktet utenfor utsnittet, viser en pil hvor det er. Vil du regne på en kortere periode, lag et korpus med de årene.',
        'Ryddigere verktøylinje i Trender: visning, målestokk og glatting står på én linje. «⚙ Flere valg» viser kurvestil for linjer, og rekkefølge, skala og tyngdepunkt for varmekart og sirkler. «⬇ Last ned» samler bilde, regneark og talltabell.',
      ],
      en: [
        'Trends has two new views next to lines: «Heatmap» and «Circles». Each word gets its own row, and the value is shown as colour strength or circle size. This makes it easier to compare many words at once.',
        'Rows can be ordered as entered, by hits, or by centre of gravity in time. The words then form a staircase showing when each had its time.',
        'The scale can apply to each word on its own, so rare words also show, or be shared by all words.',
        'Years are grouped into columns of 1–10 years depending on the length of the period. Hatched cells mean the corpus has no books from those years. Zoom and the measures work as for lines.',
        '«Centre of gravity» marks the year where each word’s use balances, with a bar for the spread in years. A short bar suggests a fashion word, a long one a word that has lasted. A mark in an empty stretch reveals a word with two peaks. The figures show when you hover over the chart.',
        'Zoom only changes what you see, not the numbers. Centre of gravity, row order, smoothing and the totals below the chart are always computed over the corpus’ whole period. When the centre lies outside the zoomed period, an arrow points to it. To compute over a shorter period, build a corpus with those years.',
        'Tidier toolbar in Trends: view, measure and smoothing sit on one line. «⚙ More options» holds the curve style for lines, and order, scale and centre of gravity for heatmap and circles. «⬇ Download» collects image, spreadsheet and the table.',
      ],
    },
  },
  {
    version: '2026-12-01.4',
    date: '2026-12-01',
    title: {
      no: 'Store URN-lister, lagre og dele korpus som token, og skjul kurver i Trender',
      en: 'Large URN lists, save and share corpora as tokens, and hide lines in Trends',
    },
    items: {
      no: [
        'Korpus fra lange URN-lister: en fil med 200 000 URN-er blir et korpus på noen sekunder. Antallet URN-er som ikke finnes i boksamlingen, vises ved korpuset.',
        'Last ned et korpus som .token.json, fra korpusvinduet eller med ⬇ i «Mine korpus». Fila kan lastes opp igjen eller deles, og tokenet kan også limes rett inn i ID-feltet.',
        'Trender: klikk på et ord over eller under grafen for å skjule kurven (navnet blir gjennomstreket). Klikk igjen for å vise den. Y-aksen tilpasses kurvene som vises.',
        'Trender: årsfeltene er borte. Dra i grafen for å zoome inn på en periode, dra igjen for å snevre inn, og dobbeltklikk eller trykk «Hele perioden» for å komme tilbake til korpusets periode. X-aksen følger nå årstallene, så år uten bøker presses ikke sammen.',
        'Trender: ny målestokk «Kumulativ» viser summen av treff fra korpusets første år. Zoom viser bare et utsnitt av den samme summen.',
        'Trender husker valgt målestokk, glatting og kurvestil (tykkelse, gjennomsiktighet og fyll) til neste gang.',
        'Svar huskes mens siden er åpen: bytter du tilbake til et korpus eller søk du allerede har kjørt, vises resultatet straks og merkes «cache» i stedet for millisekunder.',
      ],
      en: [
        'Corpora from long URN lists: a file with 200,000 URNs becomes a corpus in a few seconds. The number of URNs not found in the book collection is shown with the corpus.',
        'Download a corpus as .token.json, from the corpus dialog or with ⬇ in "My corpora". The file can be uploaded again or shared, and the token can also be pasted straight into the ID field.',
        'Trends: click a word above or below the chart to hide its line (the name is struck through). Click again to show it. The y-axis fits the visible lines.',
        'Trends: the year fields are gone. Drag across the chart to zoom in on a period, drag again to narrow it, and double-click or press "Full period" to return to the corpus\' period. The x-axis now follows the years, so years without books are not squeezed out.',
        'Trends: new measure "Cumulative" shows total hits from the corpus\' first year. Zooming only shows a section of the same sum.',
        'Trends remembers your chosen measure, smoothing and line style (width, opacity and fill) for next time.',
        'Answers are remembered while the page is open: switching back to a corpus or query you have already run shows the result at once, marked "cached" instead of milliseconds.',
      ],
    },
  },
  {
    version: '2026-11-23.1',
    date: '2026-11-23',
    title: {
      no: 'Vertikal venstre-rail, Kollokasjoner med z/ps og bøker tilbake til 1473',
      en: 'Vertical left rail, Collocations with z/ps, and books back to 1473',
    },
    items: {
      no: [
        'Ny vertikal venstremeny (left rail) for rask veksling mellom Telling, Konkordans, Kollokasjoner, Trender og Vonnegut-bue, og grafen plassert øverst i Trendpanelet.',
        'Kollokasjonspanelet viser nå avstand (dist), spredning (sd), lokal nærhets-z (z), Poisson-Stirling (ps) og Ratio (p(x|y)/p(x)), med ett-klikks sortering og Excel-eksport.',
        'Fjernet 1800-grensen: både Korpusbyggeren og Trender støtter nå hele boksamlingen tilbake til 1473, med momentant årstallsfilter (0 ms) i trendverktøylinjen.',
        'Korpusbyggeren har fått autofullføring på Dewey / DDK (f.eks. 641.5 kokebøker) i tillegg til forfatter og emne.',
        'Full engelsk oversettelse (NO / EN) på tvers av alle fem analysepaneler.',
      ],
      en: [
        'New vertical left-rail navigation for switching between Counts, Concordance, Collocations, Trends, and Vonnegut arcs, with the chart placed above expression cards in Trends.',
        'Collocations now display mean distance (dist), distance spread (sd), local proximity z-score (z), Poisson-Stirling (ps), and Ratio (p(x|y)/p(x)), with sortable columns and Excel export.',
        'Removed the 1800 lower year limit: Corpus Builder and Trends now support the entire collection back to 1473, with an instant (0 ms) year range filter in the Trends toolbar.',
        'Added Dewey / DDC autocomplete (e.g. 641.5 cookbooks) in the Corpus Builder alongside author and subject autocomplete.',
        'Completed English translations (NO / EN) across all five analysis modules.',
      ],
    },
  },
  {
    version: '2026-11-20.1',
    date: '2026-11-20',
    title: {
      no: 'Vonnegut-buer (narrativ spredning), kurvestil og fargekodet konkordans',
      en: 'Vonnegut arcs (narrative dispersion), curve styling, and color-coded concordance',
    },
    items: {
      no: [
        'Nytt panel «Vonnegut-bue» (/dispersion) for å plotte narrativ utvikling gjennom 1–10 bøker (etter hverandre, stablet eller summert 0–100 %).',
        'Fargekodede treffgrupper og ankerutheving i Konkordans, med tittel/forfatter/år, direktelenke til treffet i Nettbiblioteket og «📈 Bue»-knapp på hver rad.',
        'Kurvestilverktøy (linjetykkelse, gjennomsiktighet/alpha og flatefyll) samt 2x Retina PNG-eksport i Trender og Vonnegut-bue.',
        'Utvidet FTS5+-spørrespråk med semijoin (a WHERE NEAR(a b, 10) AND NEAR(a c, 10)) og mengdenotasjon ({ a | ... }).',
      ],
      en: [
        'New "Vonnegut arcs" (/dispersion) module to plot narrative trajectories across 1–10 books (sequential, stacked, or superimposed 0–100%).',
        'Color-coded term groups and anchor highlighting in Concordance, with bibliographic metadata, direct NB Digital Library search links, and a "📈 Arc" button per row.',
        'Curve style toolbox (line thickness, opacity/alpha, area fill) and 2x Retina PNG export in Trends and Vonnegut arcs.',
        'Extended FTS5+ query syntax with semijoins (a WHERE NEAR(a b, 10) AND NEAR(a c, 10)) and set builder notation ({ a | ... }).',
      ],
    },
  },
];
