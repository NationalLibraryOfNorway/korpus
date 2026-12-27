# Corpus bundle (`*.corpora.json`)

My corpora and the corpus families as one file, to move work between browsers, machines and
addresses. Written and read by `src/corpusBundle.ts`.

The format is versioned. Within a version, fields may be added but never renamed or removed; a reader
checks `format` and `version` and refuses a newer version.

| Field | Content |
| :--- | :--- |
| `format` | `"neo-dhlab.corpora"` |
| `version` | `1` |
| `created`, `app` | When, and which build of the app wrote it |
| `corpora[]` | `id`, `label`, `corpusToken`, `size`, `sourceDescription`, `savedAt`, and where known `doctype`, `parents` (ids), `op` (how it was made from them), `origin` (its first name) |
| `families[]` | `id`, `label`, `members` (corpus ids, in order), `op`, `parent`, `expanded`, `createdAt` |
| `places` | `x` and `y`: id → where the card was put on the map by hand |

`corpusToken` is a base64 Roaring bitmap of document ids, the same as the API takes. The bundle has no
text from the collection. It does not hold the whole collections and the ready-made corpora (their
ids, `all:…` and `preset:…`, are the same everywhere), word lists, or the map's views and shelf.

## Reading a bundle

Reading only adds; nothing already there is changed, renamed or pushed out.

- A corpus with a known token is the one already there, and keeps its name there.
- A new corpus with a taken name gets a number: «Krim (2)».
- Ids stay unless another corpus has them; `parents`, `members` and `places` follow. Parents that are
  neither in the bundle nor there already are dropped.
- A family with the same name and members as one already there is not added again.
- When there is no room for all the new corpora (`SAVED_CORPORA_MAX`, 500), nothing is read in.
- The first new token is tried on the server before anything is added.
- Files over 100 MB are refused. One corpus' own `.token.json` can also be read this way.

## Size

A token's size follows the number of documents and how scattered they are. Measured 2026-12-27: 11,000
books 28 kB, 333,000 books 120 kB, all books 40 kB, all newspapers 2 kB.
