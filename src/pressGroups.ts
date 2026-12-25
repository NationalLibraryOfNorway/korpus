import { buildCorpusRequest } from './api';

/**
 * The newspaper peptide (Lars 2026-12-25): a newspaper corpus split by groups of titles, one new corpus
 * per group. A scheme is one way of grouping the papers; the first is the party press. More schemes
 * (region, size, owner …) are added to `PRESS_SCHEMES` and need no other change.
 *
 * Titles are the backend's `title` values for newspapers: lower case, no spaces or punctuation, æøå
 * written ae/oe/aa (`faedrelandsvennen`, `vaartland`). Look them up with /corpus/facets, k: title.
 * A paper may have several (earlier names, editions), all of which belong to it.
 *
 * The party ties are the historical ones (partipressen) and changed over time: a group is a working
 * hypothesis to be read against the years, not a fact about every issue.
 */

export interface PressPaper {
  name: string;
  titles: string[];
  note?: { no: string; nn?: string; en: string };
}

export interface PressGroup {
  id: string;
  label: { no: string; nn: string; en: string };
  papers: PressPaper[];
  /** The papers of the scheme's other groups are left out: «the rest». */
  restOf?: PressGroup[];
}

export interface PressScheme {
  id: string;
  label: { no: string; nn: string; en: string };
  note: { no: string; nn: string; en: string };
  groups: PressGroup[];
}

const party: PressScheme = {
  id: 'party',
  label: { no: 'Partipresse', nn: 'Partipresse', en: 'Party press' },
  note: {
    no: 'Avisene etter historisk partitilknytning. Bindingene endret seg over tid, og flere aviser skiftet side, så les gruppene mot årene.',
    nn: 'Avisene etter historisk partitilknyting. Bindingane endra seg over tid, og fleire aviser skifte side, så les gruppene mot åra.',
    en: 'The papers by historical party ties. The ties changed over time, and several papers changed sides, so read the groups against the years.',
  },
  groups: [
    {
      id: 'hoyre',
      label: { no: 'Høyrepresse', nn: 'Høgrepresse', en: 'Conservative press' },
      papers: [
        { name: 'Aftenposten', titles: ['aftenposten'] },
        { name: 'Adresseavisen', titles: ['adresseavisen', 'trondhjemsadresseavis'] },
        { name: 'Morgenbladet', titles: ['morgenbladet'] },
        {
          name: 'Drammens Tidende',
          titles: ['drammenstidende', 'drammenstidendeogbuskerudblad', 'drammenstidendedrammenattenfoertifem', 'drammenstidendeogbus', 'drammenstidendedrammenattenseksten'],
        },
        { name: 'Tønsbergs Blad', titles: ['tonsbergsblad'] },
        { name: 'Fredriksstad Blad', titles: ['fredriksstadblad'] },
        { name: 'Morgenavisen', titles: ['morgenavisen'] },
        { name: 'Varden', titles: ['varden'] },
      ],
    },
    {
      id: 'arbeider',
      label: { no: 'Arbeiderpresse', nn: 'Arbeidarpresse', en: 'Labour press' },
      papers: [
        { name: 'Dagsavisen / Arbeiderbladet', titles: ['dagsavisen', 'dagsavisenarbeiderbladet', 'arbeiderbladetoslo', 'socialdemokraten'] },
        { name: 'Bergensavisen / Bergens Arbeiderblad', titles: ['bergensavisen', 'bergensarbeiderblad'] },
        { name: 'Nordlys', titles: ['nordlys'] },
        { name: 'Rogalands Avis', titles: ['rogalandsavis'] },
        { name: 'Telemarksavisa / Telemark Arbeiderblad', titles: ['telemarksavisa', 'telemarkarbeiderblad'] },
        { name: 'Oppland Arbeiderblad', titles: ['opplandarbeiderblad'] },
        { name: 'Hamar Arbeiderblad', titles: ['hamararbeiderblad'] },
        { name: 'Romerikes Blad', titles: ['romerikesblad'] },
        { name: 'Fremover', titles: ['fremover'] },
      ],
    },
    {
      id: 'venstre',
      label: { no: 'Venstrepresse', nn: 'Venstrepresse', en: 'Liberal (Venstre) press' },
      papers: [
        { name: 'Dagbladet', titles: ['dagbladet'] },
        { name: 'Bergens Tidende', titles: ['bergenstidende'] },
        { name: 'Stavanger Aftenblad', titles: ['stavangeraftenblad'] },
        { name: 'Fædrelandsvennen', titles: ['faedrelandsvennen'] },
        { name: 'Sunnmørsposten', titles: ['sunnmorsposten'] },
        { name: 'Agderposten', titles: ['agderposten'] },
      ],
    },
    {
      id: 'senter',
      label: { no: 'Senterpartiet', nn: 'Senterpartiet', en: 'Centre Party' },
      papers: [
        { name: 'Nationen', titles: ['nationen'] },
        { name: 'Østlendingen', titles: ['ostlendingen'] },
      ],
    },
    {
      id: 'sosialistisk',
      label: { no: 'Sosialistisk', nn: 'Sosialistisk', en: 'Socialist' },
      papers: [
        { name: 'Klassekampen', titles: ['klassekampen'] },
        { name: 'Friheten', titles: ['friheten'] },
      ],
    },
    {
      id: 'kristen',
      label: { no: 'Kristen', nn: 'Kristen', en: 'Christian' },
      papers: [
        { name: 'Vårt Land', titles: ['vaartland'] },
        { name: 'Dagen', titles: ['dagenbergen', 'dagenbergenattensyttifem'] },
      ],
    },
    {
      id: 'naeringsliv',
      label: { no: 'Næringsliv', nn: 'Næringsliv', en: 'Business' },
      papers: [
        { name: 'Dagens Næringsliv', titles: ['dagensnaeringsliv'] },
        { name: 'Finansavisen', titles: ['finansavisen'] },
      ],
    },
    {
      id: 'uavhengig',
      label: { no: 'Uavhengig', nn: 'Uavhengig', en: 'Independent' },
      papers: [{ name: 'VG', titles: ['verdensgang'] }],
    },
  ],
};

export const PRESS_SCHEMES: PressScheme[] = [party];

export type Lang = 'no' | 'nn' | 'en';
export const pick = (l: { no: string; nn?: string; en: string }, lang: Lang) => (lang === 'nn' ? l.nn ?? l.no : l[lang]);

const titlesNode = (gs: PressGroup[]) => ({ or: gs.flatMap((g) => g.papers.flatMap((p) => p.titles)).map((v) => ({ k: 'title', v })) });
const groupNode = (g: PressGroup) => (g.restOf ? { not: titlesNode(g.restOf) } : titlesNode([g]));

/** Every paper in the corpus outside the scheme's groups. */
export const restGroup = (scheme: PressScheme): PressGroup => ({
  id: 'rest',
  label: { no: 'Andre aviser', nn: 'Andre aviser', en: 'Other papers' },
  papers: [],
  restOf: scheme.groups,
});

/**
 * Each group as a corpus: the corpus AND the group's titles, built by the server a few at a time.
 * The tokens are made at once (to show the sizes), and saved only on OK.
 */
export async function buildPressCorpora(
  baseUrl: string,
  node: Record<string, unknown>,
  groups: PressGroup[],
  onDone: (n: number) => void
): Promise<{ group: PressGroup; corpusToken: string; size: number }[]> {
  const out: { group: PressGroup; corpusToken: string; size: number }[] = new Array(groups.length);
  let next = 0;
  let done = 0;
  const worker = async () => {
    while (next < groups.length) {
      const i = next++;
      const g = groups[i];
      const { data } = await buildCorpusRequest(baseUrl, { query: { and: [node, groupNode(g)] } });
      out[i] = { group: g, corpusToken: data.corpusToken, size: data.size };
      onDone(++done);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  return out;
}
