# Datapakke for kollokasjoner (`neo-dhlab.collocations`, versjon 1)

«Datapakke ⬇» i Kollokasjoner lagrer rådataene bak tabellen som én JSON-fil (`*.colloc.json`).
Pakken er laget for en egen analyseapp, men kan like gjerne leses i R, Python eller Excel.
Den inneholder ingen tekst fra samlingen: bare ord, tall og mål, søkeuttrykket og korpusets navn,
størrelse og token (et sett av dokument-id-er som API-et forstår).

Typene står i `src/collocationBundle.ts`.

## Versjoner

- `format` er alltid `"neo-dhlab.collocations"`, og `version` er et heltall.
- Innenfor én versjon kan felt bli lagt til, men aldri gitt nytt navn eller fjernet. En leser bør
  derfor tåle felt den ikke kjenner.
- En leser som får en høyere versjon enn den kjenner, skal si fra i stedet for å gjette.

## Toppnivå

| Felt | Innhold |
| :--- | :--- |
| `format`, `version` | `"neo-dhlab.collocations"`, `1` |
| `created` | Tidspunkt i ISO 8601 |
| `app` | `{ name: "neo-dhlab", build }` |
| `query` | `raw` (uttrykket slik det er vist), `terms`, `termGroups`, `matchMode`, `window`, `symmetric` |
| `settings` | `before`, `after` (vindu i ord), `fold` (store og små bokstaver slått sammen), `sampleSize`, `perBook`, `local`, `expected` |
| `reference` | Hva G, ratio, pmi og tf-idf er målt mot: `"collection"` (hele samlingen, regnet i appen), `"server-expected"` eller `null` |
| `kind` | `"whole"` (ett korpus, én eller to sider) eller `"parts"` (delene i en familie) |
| `blocks` | Én blokk per tabell: hele, foran og etter, eller én per del |
| `wordLists` | Valgfritt: ordlista analysen ble holdt opp mot |

## Blokk

| Felt | Innhold |
| :--- | :--- |
| `id` | `"whole"`, `"before"`, `"after"` eller delens id |
| `label` | Navnet som vises |
| `side` | `"both"`, `"before"` eller `"after"` |
| `corpus` | `label`, `corpusToken` (`null` = hele samlingen), `size`, `doctype` |
| `stats` | `hits`, `books`, `mu0`, `var0`, `windowTokens`, `before`, `after`, `minCount`, `distanceMinCount`, `localDocs` |
| `rows` | Én rad per kollokat, med feltene fra `/collocations_dist` og målene appen har lagt til |

## Rad

| Felt | Innhold |
| :--- | :--- |
| `word` | Kollokatet |
| `counts` | Antall i vinduet over utvalget |
| `dist`, `sd`, `z` | Gjennomsnittlig avstand, spredning og nærhets-z. Er `null` når `counts` er under `distanceMinCount` (5), av hensyn til tekstvern |
| `expected`, `ratio`, `pmi`, `g`, `tfidf` | Mot referansen i `reference`. `g` er log-likelihood G, bare for overrepresenterte ord |
| `books` | Dokumenter i utvalget der ordet står i et vindu |
| `localCounts`, `localExpected`, `localRatio`, `localG`, `phi`, `booksExpected`, `localScore` | Lokale mål (`settings.local`), der dokumentene i utvalget selv er referansen. `localScore = localG / phi` |
| `bdist`, `ps`, `wps`, `closeness` | Andre felt fra serveren, tatt med som de kom. Appen viser `g` i stedet for `ps` |

Felt som mangler eller er `null`, betyr at målet ikke ble regnet ut for raden.

## Lese i R og Python

```r
b <- jsonlite::fromJSON("kollokasjoner_krig.colloc.json", simplifyDataFrame = TRUE)
rows <- do.call(rbind, lapply(seq_len(nrow(b$blocks)), function(i) {
  cbind(block = b$blocks$label[i], b$blocks$rows[[i]][, c("word", "counts", "z", "g")])
}))
```

```python
import json, pandas as pd
b = json.load(open("kollokasjoner_krig.colloc.json"))
rows = pd.concat(
    [pd.DataFrame(bl["rows"]).assign(block=bl["label"]) for bl in b["blocks"]],
    ignore_index=True,
)
```
