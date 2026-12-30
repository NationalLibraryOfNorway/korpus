import { trackResultsArea } from './holdHeight';
import { ViewSwitcher } from './components/ViewSwitcher';
import { DialogPanel } from './components/DialogPanel';
import { ServerStatus } from './components/ServerStatus';
import { CORPUS_FILE_ACCEPT, corpusFromFile, corpusFromPastedText, importPastedCorpus } from './corpusUpload';
import { appAddress, corpusTokenFile, shareCorpus } from './share';
import { CorpusGroup, CorpusTable, readCorpusTable } from './excelCorpusParser';
import { GroupUploadDialog, groupValueLabel } from './components/GroupUploadDialog';
import { QuickCorpusPicker } from './components/QuickCorpusPicker';
import { ViewTileContext } from './ViewTileSlot';
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ActiveCorpus,
  BookMetadataRow,
  importCorpusToken,
  buildCorpusRequest,
  corpusFromHits,
  buildNearQueryPayload,
  withCaseSensitive,
  TrendBucket,
  downloadCorpusToken,
  checkHealth,
  ensureDoctypes,
  getAppDoctype,
  setAppDoctype,
  ConcordanceResponse,
  DEFAULT_BASE_URL,
  CorpusTextStats,
  fetchConcordancePublic,
  fetchCorpusTextStats,
  fetchCorpusTotals,
  fetchMetadata,
  fetchNearCount,
  fetchYearTrend,
  fetchYearTrendMulti,
  onServerBusy,
  ServerBusyInfo,
  HealthResponse,
  ParsedQuery,
  parseMultiSearchQuery,
  resolveEffectiveCorpus,
  setResponseCacheEnabled,
  TEXT_STATS_MAX_BOOKS,
  fetchServerLoad,
  ServerLoad,
} from './api';
import {
  CURRENT_BUILD_ID,
  CURRENT_CHANGELOG_VERSION,
} from './changelog';
import { ChangelogDialog } from './components/ChangelogDialog';
import { CompareView } from './components/CompareView';
import {
  COMPARE_CONCURRENCY,
  CompareCorpus,
  CompareCount,
  CompareTotals,
  CompareTrend,
  MAX_COMPARE,
  WHOLE_COLLECTION_PREFIX,
  compareKey,
  cutCorpusNode,
  runPool,
} from './compare';
import { CollocationsView } from './components/CollocationsView';
import { ConcordanceView } from './components/ConcordanceView';
import { CorpusBuilder } from './components/CorpusBuilder';
import { DispersionView } from './components/DispersionView';
import { InspectCorpusView } from './components/InspectCorpusView';
import { CorpusMap, MapNode, MapOp, addMapPlaces } from './components/CorpusMap';
import { CorpusFamily, loadFamilies, newFamilyId, saveFamilies } from './corpusFamilies';
import { BundleError, BundleMerge, BundlePlaces, CORPUS_BUNDLE_MAX_BYTES, corpusBundleName, looksLikeCorpusBundle, makeCorpusBundle, mergeCorpusBundle, readCorpusBundle } from './corpusBundle';
import { downloadBlob } from './svgExport';
import { SAVED_CORPORA_MAX, loadStores, loadWordListStore, writeAll } from './corpusStore';
import { WordList, expandWordListsLabeled, loadLocalWordLists, saveLocalWordLists } from './wordLists';
import { WordListMatch, WordListSuggest, matchingWordLists, wordListTokenAt } from './components/WordListSuggest';
import { WordListsView } from './components/WordListsView';
import { HelpDialog } from './components/HelpDialog';
import { CountSeriesItem, OverviewTab } from './components/OverviewTab';
import { SERIES_COLORS, TrendChart, TrendSeriesItem } from './components/TrendChart';
import type { SliceRequest } from './components/SliceCorpusBox';
import { TrendPeriodControl } from './components/TrendPeriodControl';
import {
  addDays,
  autoBucket,
  daysBetween,
  fittingBuckets,
  indexPeriods,
  TrendBucketChoice,
  TrendGaps,
} from './trendPeriods';
import { DarkChartsContext, isDarkVolume, themedColor } from './chartTheme';
import { PRESET_CORPORA, PRESET_ID_PREFIX, buildPreset, cachedPreset, presetAsCorpus, starterPresets } from './presetCorpora';
import { PanelOptionsContext, ToolPill } from './PillMode';
import { QUERY_CONCURRENCY, runPooled } from './pool';
import { TRANSLATIONS, UI_LANG_OPTIONS, UI_LANG_PLANNED, UiLang, adaptStrings, collectionDocs, setCollectionDocs } from './i18n';

/** A trend at a finer resolution for part of the period (auto resolution on zoom). */
interface TrendDetail {
  bucket: TrendBucket;
  from: string;
  to: string;
  series: TrendSeriesItem[];
}

const BUCKET_RANK: Record<TrendBucket, number> = { year: 0, month: 1, week: 2, day: 3 };

/** «auto» starts from years, or from the bucket that fits the chosen dates. */
function resolveBucket(choice: TrendBucketChoice, dates: { from: string; to: string }): TrendBucket {
  if (choice !== 'auto') return choice;
  return dates.from && dates.to ? autoBucket(dates.from, dates.to) : 'year';
}

type TabId = 'overview' | 'concordance' | 'collocations' | 'trends' | 'dispersion' | 'inspect' | 'corpusmap' | 'wordlists';
/** Views of things one keeps (corpora, word lists), not of search results: a search from them runs in the last view of results. */
const isKeepTab = (id: TabId) => id === 'corpusmap' || id === 'wordlists';
/** More expressions than this in one search (a big word list) wait for a choice before Trends or Counts run. */
const SEARCH_GUARD = 50;
/** Every standalone @name as @@name: the list becomes one OR group, so one search instead of one per entry. */
const asOneGroup = (q: string) => q.replace(/(^|[^@\p{L}\p{N}_])@(?=[\p{L}\p{N}_])/gu, '$1@@');

/** The last corpus is remembered; the view is not: every visit starts in Trends (Lars 2026-12-24). */
const LAST_CORPUS_KEY = 'neo-dhlab-last-corpus';
/** The last few corpora searched, newest first: a quick way to flip between them («Sist brukt» in My corpora). */
const RECENT_CORPORA_KEY = 'neo-dhlab-recent-corpora';
const RECENT_CORPORA_MAX = 5;
function loadRecentCorpora(): ActiveCorpus[] {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_CORPORA_KEY) ?? '[]') as ActiveCorpus[];
    return Array.isArray(list)
      ? list.filter((c) => c && typeof c.corpusToken === 'string' && c.corpusToken && typeof c.size === 'number')
      : [];
  } catch {
    return [];
  }
}
const WHOLE_COLLECTION: ActiveCorpus = {
  enabled: false,
  label: 'Hele samlingen',
  corpusToken: null,
  filterIds: [],
  size: 0,
  sourceDescription: '',
};
/**
 * Parses the search text with @name and @@name replaced by word lists. The expressions that came
 * from a list are named by it (the entry's label, or the expression as written): the name is what
 * tables, keys and charts show; the terms sent to the server come from the expanded text.
 */
function parseWithWordLists(text: string, lists: WordList[], windowSize: number, symmetric: boolean) {
  const { text: expanded, labels, errors } = expandWordListsLabeled(text, lists);
  const list = parseMultiSearchQuery(expanded, windowSize, symmetric);
  if (!labels || labels.length !== list.length) return list;
  return list.map((p, i) => {
    const e = errors[i];
    if (e) {
      const parseError =
        e.kind === 'no-entry'
          ? `Ordlista @${e.list} har ingen post som heter «${e.entry}».`
          : e.kind === 'no-words'
            ? `Ordlista @${e.list} har ingen enkeltord å slå sammen til en gruppe, bare søkeuttrykk eller fraser. Skriv @${e.list} alene for å søke på hver post for seg.`
            : `Posten @${e.list}:${e.entry} er et helt søkeuttrykk og må stå alene, uten andre ord ved siden av.`;
      return { ...p, raw: labels[i]!, parseError };
    }
    return labels[i] && !p.parseError ? { ...p, raw: labels[i]! } : p;
  });
}

function loadLastCorpus(): ActiveCorpus {
  try {
    const c = JSON.parse(localStorage.getItem(LAST_CORPUS_KEY) ?? 'null') as ActiveCorpus | null;
    if (c && c.enabled && typeof c.corpusToken === 'string' && c.corpusToken && typeof c.size === 'number') {
      return { ...c, filterIds: [] };
    }
  } catch {
    // fall back to the whole collection
  }
  return WHOLE_COLLECTION;
}

const RECENT_STORAGE_KEY = 'neo_dhlab_recent_queries_v1';
const SAVED_CORPORA_KEY = 'neo_dhlab_saved_corpora_v1';
/** Id on the corpus map for the corpus in use when it is not among the others. */
const ACTIVE_MAP_ID = 'active';

const NO_CORPUS: ActiveCorpus = {
  enabled: false,
  label: '',
  corpusToken: null,
  filterIds: [],
  size: 0,
  sourceDescription: '',
};
/** Most corpora the server takes in one corpusTokens call. */
const MAX_CORPUS_TOKENS = 20;

/** Corpora saved before newspapers came in were built from books. */
const corpusDoctypeOf = (c: { doctype?: string[] }): string[] => c.doctype ?? ['digibok'];
/** A corpus fits the chosen collection when all its types are part of it. */
const fitsDoctype = (corpusTypes: string[], chosen: string[]): boolean =>
  corpusTypes.every((d) => chosen.includes(d));

const THEME_VOLUME_KEY = 'neo_dhlab_theme_volume_v1';
const UI_LANG_KEY = 'neo_dhlab_ui_lang_v1';
const CACHE_ENABLED_KEY = 'neo_dhlab_cache_enabled_v1';
const SEEN_CHANGELOG_KEY = 'neo_dhlab_seen_changelog_v1';

/** NB colour volumes (nb.no/design), light and dark, plus mixes that give the top bar or corpus line another volume. */
type ThemeVolume = 'calm' | 'neutral' | 'peach' | 'nbweb' | 'nbweb-band' | 'loud' | 'dark' | 'dark-neutral' | 'dark-loud' | 'mix-band' | 'mix-strip' | 'mix-night';
/** Whether the options of the panel in view are shown (tile mode). */
const PANEL_OPTIONS_KEY = 'neo-dhlab-panel-options';
const THEME_VOLUMES: ThemeVolume[] = [
  'neutral', 'peach', 'nbweb', 'nbweb-band', 'loud', 'calm', 'dark', 'dark-neutral', 'dark-loud', 'mix-band', 'mix-strip', 'mix-night',
];

/** The arc tab lists a small corpus's own books; otherwise it takes its books from the concordance hits. */
function dispersionUsesCorpusBooks(c: ActiveCorpus): boolean {
  return c.enabled && !!c.corpusToken && c.size > 0 && c.size <= 1000;
}

function loadThemeVolume(): ThemeVolume {
  try {
    const val = localStorage.getItem(THEME_VOLUME_KEY);
    if (val && (THEME_VOLUMES as string[]).includes(val)) return val as ThemeVolume;
  } catch {
    // ignore storage errors
  }
  // «Som nb.no»: grey and white surfaces with the profile colours only as accents, as nb.no itself does;
  // coloured surfaces as well made the page too busy (Lars, 2026-12-13).
  return 'nbweb';
}

function loadCacheEnabled(): boolean {
  try {
    return localStorage.getItem(CACHE_ENABLED_KEY) !== 'off';
  } catch {
    return true;
  }
}

/**
 * The language one has chosen; before that, Norwegian when the browser lists any form of Norwegian among its
 * languages, else English (Lars 2026-12-27). Only a choice is stored.
 */
function loadUiLang(): UiLang {
  try {
    const val = localStorage.getItem(UI_LANG_KEY) as UiLang | null;
    if (val && val in TRANSLATIONS) return val;
  } catch {
    // ignore storage errors
  }
  const browser = navigator.languages?.length ? navigator.languages : [navigator.language ?? ''];
  return browser.some((l) => /^(no|nb|nn)\b/i.test(l)) ? 'no' : 'en';
}

interface SavedCorpusEntry {
  id: string;
  label: string;
  corpusToken: string;
  size: number;
  sourceDescription: string;
  savedAt: string;
  doctype?: string[];
  /** Ids of the corpora it was made from on the corpus map (compare ids: saved, preset or whole collection). */
  parents?: string[];
  op?: MapOp;
  /** The name it had before it was given one of one's own (kept from the first rename). */
  origin?: string;
}

function loadSavedCorpora(): SavedCorpusEntry[] {
  try {
    const raw = localStorage.getItem(SAVED_CORPORA_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore storage errors
  }
  return [];
}

function saveLocalCorpora(list: SavedCorpusEntry[]) {
  try {
    localStorage.setItem(SAVED_CORPORA_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

const DEFAULT_RECENT_QUERIES: string[] = [
  'demokrati, diktatur',
  'demokrati diktatur',
  'demokrati ^diktatur',
  'NEAR(skib storm, 10)',
  '(skib OR skip) storm',
  '"demokrati diktatur"~10',
  '"i forhold til"',
  'krig fred Europa',
  'sjarken og, ^sjarken og',
];

function loadRecentQueries(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return DEFAULT_RECENT_QUERIES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.filter((x): x is string => typeof x === 'string');
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_RECENT_QUERIES;
}

type RequestKind = 'count' | 'trend' | 'compare' | 'concordance';

export const App: React.FC = () => {
  const searchInputId = useId();
  // Word lists offered while an @name is written in the search field.
  const [searchCaret, setSearchCaret] = useState<number | null>(null);
  const [suggestIndex, setSuggestIndex] = useState(0);
  const [suggestClosed, setSuggestClosed] = useState(false);
  const windowSliderId = useId();
  const symmetricCheckId = useId();
  const caseCheckId = useId();

  const [baseUrl] = useState<string>(DEFAULT_BASE_URL);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthMs, setHealthMs] = useState<number | null>(null);
  const caseSensitiveAvailable = health?.caseSensitive === true;
  /** Others on the server right now (from /stats, counts only), so slow answers have an explanation. */
  const [serverLoad, setServerLoad] = useState<ServerLoad | null>(null);
  const [themeVolume, setThemeVolume] = useState<ThemeVolume>(loadThemeVolume);
  const [uiLang, setUiLang] = useState<UiLang>(loadUiLang);
  // The page's language follows the UI language from the start (nb, nn, en), not only after a change.
  useEffect(() => {
    document.documentElement.lang = uiLang === 'no' ? 'nb' : uiLang;
  }, [uiLang]);
  const [doctype, setDoctype] = useState<string[]>(getAppDoctype());
  const chooseDoctype = (next: string[]) => {
    setAppDoctype(next);
    setDoctype(next);
  };
  const [knownDoctypes, setKnownDoctypes] = useState<string[]>([]);
  // knownDoctypes is set after /health, which also updates the collection sizes the strings use.
  const t = useMemo(
    () => adaptStrings(TRANSLATIONS[uiLang], uiLang, doctype),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [uiLang, doctype, knownDoctypes]
  );
  const [cacheEnabled, setCacheEnabled] = useState<boolean>(() => {
    const on = loadCacheEnabled();
    setResponseCacheEnabled(on);
    return on;
  });

  const handleCacheToggle = () => {
    const next = !cacheEnabled;
    setCacheEnabled(next);
    setResponseCacheEnabled(next);
    try {
      localStorage.setItem(CACHE_ENABLED_KEY, next ? 'on' : 'off');
    } catch {
      // ignore storage errors
    }
  };

  /** Experimental tile mode: panels fold into pills (see PillMode.tsx). */

  /** Tile mode: the top bar, tabs and pills hide after a search; the + in the search field brings them back. */
  /** Tile mode: the corpus line or the window options, opened from a chip in the search panel. */
  const [composerSheet, setComposerSheet] = useState<'window' | null>(null);
  /** The + in the search field: pick a corpus file and use it at once. */
  const corpusFileRef = useRef<HTMLInputElement>(null);
  const [corpusUploading, setCorpusUploading] = useState(false);
  const [corpusUploadError, setCorpusUploadError] = useState<string | null>(null);
  /** Shares a corpus token with a short message (share sheet), or copies both to paste into a mail; returns what to tell. */
  const shareCorpusNow = async (c: { label: string; size: number; corpusToken: string; doctype?: string[] }): Promise<string | null> => {
    const unit = t.doctypeName(corpusDoctypeOf(c)[0]).toLowerCase();
    const file = corpusTokenFile(c);
    const text = t.shareCorpusText(c.label, `${c.size.toLocaleString('nb-NO')} ${unit}`, appAddress());
    const outcome = await shareCorpus(file, c.label, text);
    return outcome === 'copied' ? t.shareCorpusCopied : outcome === 'failed' ? t.shareFailed : null;
  };
  // An uploaded table with more columns: offered to split into a corpus per value of one column.
  const [groupUpload, setGroupUpload] = useState<{ fileName: string; table: CorpusTable } | null>(null);
  const [groupUploadBusy, setGroupUploadBusy] = useState(false);
  const [groupUploadError, setGroupUploadError] = useState<string | null>(null);
  const toggleComposerSheet = (sheet: 'window') =>
    setComposerSheet((cur) => (cur === sheet ? null : sheet));
  /** Closing a sheet with × or Escape returns focus to the chip that opened it. */
  const closeComposerSheet = () => {
    const chip = document.querySelector<HTMLElement>('.composer-chip:not(.composer-chip-corpus)');
    setComposerSheet(null);
    chip?.focus();
  };
  /** Tile mode: until the first search the field sits in the middle with a question, like a start page. */
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  /** Where the corpus map was opened from: a pick or a search there goes back to that view. */
  const [mapReturn, setMapReturn] = useState<{ tab: TabId; searched: boolean } | null>(null);
  const hideChromeAfterSearch = () => {
    setHasSearched(true);
    setComposerSheet(null);
    (document.activeElement as HTMLElement | null)?.blur();
  };

  // Keeps the search field above the on-screen keyboard (iOS moves fixed elements unpredictably).
  useEffect(() => {
    const vv = window.visualViewport;
    const root = document.documentElement;
    if (!vv) {
      root.style.removeProperty('--kb-offset');
      return;
    }
    const update = () => {
      const offset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      root.style.setProperty('--kb-offset', `${Math.round(offset)}px`);
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
      root.style.removeProperty('--kb-offset');
    };
  }, []);

  const handleThemeChange = (next: ThemeVolume) => {
    setThemeVolume(next);
    try {
      localStorage.setItem(THEME_VOLUME_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  const handleLangChange = (next: UiLang) => {
    setUiLang(next);
    document.documentElement.lang = next === 'no' ? 'nb' : next;
    try {
      localStorage.setItem(UI_LANG_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  // Corpus context state
  const [corpus, setCorpus] = useState<ActiveCorpus>(loadLastCorpus);
  const [recentCorpora, setRecentCorpora] = useState<ActiveCorpus[]>(loadRecentCorpora);
  const noRecentCorpora = recentCorpora.length === 0;
  useEffect(() => {
    if (!corpus.enabled || !corpus.corpusToken) return;
    setRecentCorpora((prev) => {
      const entry: ActiveCorpus = { ...corpus, filterIds: [] };
      const next = [entry, ...prev.filter((c) => c.corpusToken !== corpus.corpusToken)].slice(0, RECENT_CORPORA_MAX);
      try {
        localStorage.setItem(RECENT_CORPORA_KEY, JSON.stringify(next));
      } catch {
        // not remembered
      }
      return next;
    });
  }, [corpus]);
  useEffect(() => {
    try {
      if (corpus.enabled && corpus.corpusToken) {
        localStorage.setItem(LAST_CORPUS_KEY, JSON.stringify({ ...corpus, filterIds: [] }));
      } else {
        localStorage.removeItem(LAST_CORPUS_KEY);
      }
    } catch {
      // storage full or unavailable: the corpus is simply not remembered
    }
  }, [corpus]);
  // Words in the corpus and books that have metadata but no text yet; fetched in the background.
  const [corpusTextStats, setCorpusTextStats] = useState<CorpusTextStats | null>(null);
  const [corpusDialogOpen, setCorpusDialogOpen] = useState<boolean>(false);
  const [helpDialogOpen, setHelpDialogOpen] = useState<boolean>(false);
  const [changelogOpen, setChangelogOpen] = useState<boolean>(false);
  const [hasUnreadChangelog, setHasUnreadChangelog] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SEEN_CHANGELOG_KEY) !== CURRENT_CHANGELOG_VERSION;
    } catch {
      return false;
    }
  });
  const [updateAvailable, setUpdateAvailable] = useState<boolean>(false);
  const [savedCorpora, setSavedCorpora] = useState<SavedCorpusEntry[]>(loadSavedCorpora);
  const [families, setFamilies] = useState<CorpusFamily[]>(loadFamilies);
  // My corpora and the families live in IndexedDB; until it has answered, nothing is written.
  // Where IndexedDB cannot be used, they stay in localStorage as before.
  const [storeMode, setStoreMode] = useState<'pending' | 'idb' | 'local'>('pending');
  useEffect(() => {
    let cancelled = false;
    void loadStores({ corpora: loadSavedCorpora(), families: loadFamilies() }).then((r) => {
      if (cancelled) return;
      if (r) {
        setSavedCorpora(r.corpora);
        setFamilies(r.families);
        setStoreMode('idb');
      } else {
        setStoreMode('local');
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    if (storeMode === 'idb') {
      void writeAll('corpora', savedCorpora).catch(() => saveLocalCorpora(savedCorpora));
    } else if (storeMode === 'local') {
      saveLocalCorpora(savedCorpora);
    }
  }, [savedCorpora, storeMode]);
  useEffect(() => {
    if (storeMode === 'idb') {
      void writeAll('families', families).catch(() => saveFamilies(families));
    } else if (storeMode === 'local') {
      saveFamilies(families);
    }
  }, [families, storeMode]);
  // Word lists: their own store, loaded once the corpora have answered.
  const [wordLists, setWordLists] = useState<WordList[]>(loadLocalWordLists);
  const [wordListMode, setWordListMode] = useState<'pending' | 'idb' | 'local'>('pending');
  useEffect(() => {
    if (storeMode === 'pending' || wordListMode !== 'pending') return;
    if (storeMode === 'local') {
      setWordListMode('local');
      return;
    }
    void loadWordListStore(loadLocalWordLists()).then((r) => {
      if (r) {
        setWordLists(r);
        setWordListMode('idb');
      } else {
        setWordListMode('local');
      }
    });
  }, [storeMode, wordListMode]);
  useEffect(() => {
    if (wordListMode === 'idb') {
      void writeAll('wordlists', wordLists).catch(() => saveLocalWordLists(wordLists));
    } else if (wordListMode === 'local') {
      saveLocalWordLists(wordLists);
    }
  }, [wordLists, wordListMode]);
  // Ready-made corpora: a tick that redraws once tokens arrive.
  const [presetTick, setPresetTick] = useState(0);
  // With no recent corpora yet, build the starter presets for the quick picker in the background.
  useEffect(() => {
    if (!noRecentCorpora) return;
    for (const p of starterPresets(doctype)) {
      if (!cachedPreset(p.id)) void buildPreset(baseUrl, p).then(() => setPresetTick((n) => n + 1)).catch(() => {});
    }
  }, [noRecentCorpora, doctype, baseUrl]);

  const handleOpenChangelog = () => {
    setChangelogOpen(true);
    setHasUnreadChangelog(false);
    try {
      localStorage.setItem(SEEN_CHANGELOG_KEY, CURRENT_CHANGELOG_VERSION);
    } catch {
      // ignore storage errors
    }
  };

  // Active option tab ABOVE the search input
  // Every visit starts in Trends: they answer fast and show the most at a glance (Lars 2026-12-24).
  const [activeTab, setActiveTab] = useState<TabId>('trends');
  // The last view of search results, where a search from the corpus map or the word lists runs.
  const lastResultTab = useRef<TabId>('trends');
  useEffect(() => {
    if (!isKeepTab(activeTab)) lastResultTab.current = activeTab;
  }, [activeTab]);
  const resultTab = (): TabId => (mapReturn && !isKeepTab(mapReturn.tab) ? mapReturn.tab : lastResultTab.current);

  // Search expression state + recent queries in localStorage
  // The start page opens with an empty field; the placeholder shows the syntax, the history (▽) earlier searches.
  const [queryText, setQueryText] = useState<string>('');
  const wordListToken = searchCaret != null ? wordListTokenAt(queryText, searchCaret) : null;
  const wordListMatches = useMemo(
    () => (wordListToken ? matchingWordLists(wordLists, wordListToken.partial) : []),
    [wordLists, wordListToken?.partial]
  );
  /** Writes the chosen list's @name in place of what was typed, and leaves the caret after it. */
  const pickWordList = (match: WordListMatch) => {
    if (!wordListToken || searchCaret == null) return;
    const insert = `${wordListToken.at}${match.handle}`;
    const next = queryText.slice(0, wordListToken.start) + insert + queryText.slice(searchCaret);
    const caret = wordListToken.start + insert.length;
    setQueryText(next);
    setSuggestClosed(true);
    requestAnimationFrame(() => {
      const el = document.getElementById(searchInputId) as HTMLInputElement | null;
      el?.focus();
      el?.setSelectionRange(caret, caret);
      setSearchCaret(caret);
    });
  };
  const [windowSize, setWindowSize] = useState<number>(5);
  const [symmetric, setSymmetric] = useState<boolean>(true);
  /** Trend periods for newspapers: per year, or per month, week or day between two dates (`bucket`). */
  const [trendBucket, setTrendBucket] = useState<TrendBucketChoice>(
    () => (localStorage.getItem('neo-dhlab-trend-bucket') as TrendBucketChoice | null) ?? 'auto'
  );
  const [trendDates, setTrendDates] = useState<{ from: string; to: string }>(() => {
    try {
      return JSON.parse(localStorage.getItem('neo-dhlab-trend-dates') ?? 'null') ?? { from: '', to: '' };
    } catch {
      return { from: '', to: '' };
    }
  });
  /** The bucket the trend on show was counted in (the choice may have moved on while it loads). */
  const [trendShownBucket, setTrendShownBucket] = useState<TrendBucket>('year');
  /** Periods with no papers: left out («dense») or kept as gaps on a calendar axis. */
  /**
   * Auto resolution (newspapers, one corpus): a zoom asks for the visible span at a finer bucket. The base
   * trend (`trendSeries`) stays; `trendDetail` holds the finer one on show, and fetched spans are cached.
   */
  const [trendDetail, setTrendDetail] = useState<TrendDetail | null>(null);
  /** A resolution picked on the chart's tiles, kept until the view is zoomed out. */
  const [trendLock, setTrendLock] = useState<{ bucket: TrendBucket; span: number } | null>(null);
  /** A span for the chart to show on new data (by dates); `seq` makes each one apply once. */
  const [trendViewRange, setTrendViewRange] = useState<{ from: string; to: string; seq: number } | null>(null);
  /** The span the chart shows now (for the tiles). */
  const [trendVisible, setTrendVisible] = useState<{ from: string; to: string } | null>(null);
  const trendQueryRef = useRef<{ list: ParsedQuery[]; corpus: ActiveCorpus } | null>(null);
  const detailCache = useRef(new Map<string, TrendDetail>());
  const detailAbort = useRef<AbortController | null>(null);
  const viewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const viewSeq = useRef(0);
  /** The same for the comparison's trends. */
  const [compareShownBucket, setCompareShownBucket] = useState<TrendBucket>('year');
  const [trendGaps, setTrendGaps] = useState<TrendGaps>(() =>
    localStorage.getItem('neo-dhlab-trend-gaps') === 'calendar' ? 'calendar' : 'dense'
  );
  /** Count exact forms; only offered when /health says the instance can (`caseSensitive`). */
  const [caseSensitiveWanted, setCaseSensitiveWanted] = useState<boolean>(
    () => localStorage.getItem('neo-dhlab-case-sensitive') === 'on'
  );
  const caseSensitive = caseSensitiveAvailable && caseSensitiveWanted;
  const [recentQueries, setRecentQueries] = useState<string[]>(loadRecentQueries);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);

  // Counting state
  const [countItems, setCountItems] = useState<CountSeriesItem[]>([]);
  const [pendingCountQueries, setPendingCountQueries] = useState<string[]>([]);
  const [countLoading, setCountLoading] = useState<boolean>(false);
  const [countError, setCountError] = useState<string | null>(null);

  // Trend state
  const [trendSeries, setTrendSeries] = useState<TrendSeriesItem[]>([]);
  const [pendingTrendQueries, setPendingTrendQueries] = useState<string[]>([]);
  const [trendLoading, setTrendLoading] = useState<boolean>(false);
  const [trendError, setTrendError] = useState<string | null>(null);
  const [startYear] = useState<number>(1450);
  const [endYear] = useState<number>(2026);

  // Corpus comparison: the same search repeated in several corpora (Telling and Trender only).
  // Ticking two or more corpora is the comparison; it starts empty on every visit.
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareLists, setCompareLists] = useState<{ count: ParsedQuery[]; trend: ParsedQuery[] }>({
    count: [],
    trend: [],
  });
  const [compareCounts, setCompareCounts] = useState<Record<string, CompareCount>>({});
  const [compareTotals, setCompareTotals] = useState<Record<string, CompareTotals>>({});
  const [compareTrends, setCompareTrends] = useState<Record<string, CompareTrend>>({});
  const [compareRan, setCompareRan] = useState<{ count: string; trend: string }>({ count: '', trend: '' });
  const [compareLoading, setCompareLoading] = useState<boolean>(false);
  /** What the corpus map tells when it opens after a corpus bundle was read in from the search field. */
  const [mapNote, setMapNote] = useState<string | null>(null);
  useEffect(() => {
    if (activeTab !== 'corpusmap') setMapNote(null);
  }, [activeTab]);
  const [compareError, setCompareError] = useState<string | null>(null);

  // The server queue is full: calls wait and try again; say so instead of showing an error.
  const [serverBusy, setServerBusy] = useState<ServerBusyInfo | null>(null);
  useEffect(() => onServerBusy(setServerBusy), []);

  const compareChoices = useMemo<CompareCorpus[]>(() => {
    const types = knownDoctypes.length > 0 ? knownDoctypes : ['digibok'];
    const whole: CompareCorpus[] = types.map((d) => ({
      id: `${WHOLE_COLLECTION_PREFIX}${d}`,
      label: TRANSLATIONS[uiLang].wholeCollectionOf(d),
      corpus: {
        enabled: false,
        label: '',
        corpusToken: null,
        filterIds: [],
        size: collectionDocs([d]),
        sourceDescription: '',
      },
      doctype: [d],
      color: '',
    }));
    // Ready-made corpora stand on the map once their token is built (opening the map builds them).
    const presets: CompareCorpus[] = PRESET_CORPORA.flatMap((p) => {
      const built = cachedPreset(p.id);
      if (!built) return [];
      const label = TRANSLATIONS[uiLang].presetCorpusLabel(p.id);
      return [{ id: `${PRESET_ID_PREFIX}${p.id}`, label, corpus: presetAsCorpus(p, built, label), doctype: p.doctype, color: '' }];
    });
    const saved: CompareCorpus[] = savedCorpora.map((sc) => ({
      id: sc.id,
      label: sc.label,
      corpus: {
        enabled: true,
        label: sc.label,
        corpusToken: sc.corpusToken,
        filterIds: [],
        size: sc.size,
        sourceDescription: sc.sourceDescription,
        doctype: corpusDoctypeOf(sc),
      },
      doctype: corpusDoctypeOf(sc),
      color: '',
    }));
    return [...whole, ...presets, ...saved];
  }, [knownDoctypes, savedCorpora, uiLang, presetTick]);

  // Saved corpora without a known document type get it from the server (two cheap /corpus counts),
  // so they are searched in the right collection and placed under the right one on the corpus map.
  useEffect(() => {
    const unknown = savedCorpora.filter((sc) => !sc.doctype || sc.doctype.length === 0);
    if (unknown.length === 0 || knownDoctypes.length === 0) return;
    let cancelled = false;
    void (async () => {
      const found = new Map<string, string[]>();
      for (const sc of unknown) {
        const sizes = await Promise.all(
          knownDoctypes.map((d) =>
            buildCorpusRequest(baseUrl, { query: { and: [{ token: sc.corpusToken }, { k: 'doctype', v: d }] } })
              .then(({ data }) => data.size)
              .catch(() => 0)
          )
        );
        const types = knownDoctypes.filter((_, i) => sizes[i] > 0);
        if (types.length) found.set(sc.id, types);
      }
      if (cancelled || found.size === 0) return;
      setSavedCorpora((prev) => {
        const next = prev.map((x) => (found.has(x.id) ? { ...x, doctype: found.get(x.id) } : x));
        return next;
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [savedCorpora, knownDoctypes, baseUrl]);

  // The corpus map shows every corpus one can pick, with the lines of those made on the map.
  const mapNodes = useMemo<MapNode[]>(() => {
    const made = new Map(savedCorpora.map((sc) => [sc.id, sc]));
    const nodes: MapNode[] = compareChoices.map((choice) => ({
      id: choice.id,
      choice,
      parents: made.get(choice.id)?.parents,
      op: made.get(choice.id)?.op,
      // How it was made, when the name is one's own.
      origin: made.get(choice.id)?.origin,
      renamable: made.has(choice.id),
      removable: made.has(choice.id),
    }));
    // The corpus in use is on the map even when it is neither saved nor a built preset.
    if (corpus.enabled && corpus.corpusToken && !nodes.some((n) => n.choice.corpus.corpusToken === corpus.corpusToken)) {
      const dt = corpusDoctypeOf(corpus);
      nodes.push({
        id: ACTIVE_MAP_ID,
        choice: { id: ACTIVE_MAP_ID, label: corpus.label, corpus, doctype: dt, color: '' },
        renamable: true,
      });
    }
    return nodes;
  }, [compareChoices, savedCorpora, corpus]);
  const mapActiveId: string | null = !corpus.enabled
    ? doctype.length === 1
      ? `${WHOLE_COLLECTION_PREFIX}${doctype[0]}`
      : null
    : (mapNodes.find((n) => n.choice.corpus.enabled && n.choice.corpus.corpusToken === corpus.corpusToken)?.id ?? null);

  const compareCorpora = useMemo<CompareCorpus[]>(
    () =>
      compareIds
        .map((id) => compareChoices.find((c) => c.id === id))
        .filter((c): c is CompareCorpus => Boolean(c))
        .map((c, j) => ({ ...c, color: SERIES_COLORS[j % SERIES_COLORS.length] })),
    [compareIds, compareChoices]
  );
  const compareActive = compareCorpora.length >= 2;


  // Concordance state
  const [selectedConcQuery, setSelectedConcQuery] = useState<ParsedQuery | null>(null);
  const [selectedCollQuery, setSelectedCollQuery] = useState<ParsedQuery | null>(null);
  const [concData, setConcData] = useState<ConcordanceResponse | null>(null);
  const [concMs, setConcMs] = useState<number | null>(null);
  const [concLoading, setConcLoading] = useState<boolean>(false);
  const [concError, setConcError] = useState<string | null>(null);
  const [concOptions, setConcOptions] = useState<{
    limit: number;
    before: number;
    after: number;
  }>({
    limit: 30,
    before: 10,
    after: 10,
  });

  // Bibliografisk metadata-cache (dhlabid -> BookMetadataRow) + valgte bøker for narrativ bue
  const [metadataById, setMetadataById] = useState<Record<number, BookMetadataRow>>({});
  const [dispersionBookIds, setDispersionBookIds] = useState<number[]>([]);
  const [submittedDispParsedList, setSubmittedDispParsedList] = useState<ParsedQuery[]>(
    () => parseMultiSearchQuery('demokrati, diktatur', 5, true)
  );

  const mergeMetadataRows = useCallback((rows: BookMetadataRow[]) => {
    if (!rows || rows.length === 0) return;
    setMetadataById((prev) => {
      const next = { ...prev };
      for (const r of rows) {
        next[r.dhlabid] = { ...next[r.dhlabid], ...r };
      }
      return next;
    });
  }, []);

  // One abort controller per kind of request: a new search of the same kind stops the old one, but
  // opening another view must not stop a trend that is still loading (it would stay «loading» for good).
  const abortRef = useRef<Partial<Record<RequestKind, AbortController>>>({});

  const startNewRequest = (kind: RequestKind) => {
    abortRef.current[kind]?.abort();
    const ctrl = new AbortController();
    abortRef.current[kind] = ctrl;
    return ctrl.signal;
  };

  const rememberQuery = useCallback((q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setRecentQueries((prev) => {
      const next = [clean, ...prev.filter((item) => item !== clean)].slice(0, 15);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const allParsedList = useMemo(
    () =>
      withCaseSensitive(parseWithWordLists(queryText, wordLists, windowSize, symmetric), caseSensitive),
    [queryText, windowSize, symmetric, caseSensitive, wordLists]
  );

  const anyParseError = useMemo(
    () => allParsedList.find((p) => p.parseError)?.parseError ?? null,
    [allParsedList]
  );

  const activeDialect = useMemo(() => {
    if (
      allParsedList.some(
        (p) =>
          p.syntaxDialect === 'fts5' &&
          (/\bWHERE\b/.test(p.raw) ||
            /^\s*\{.+\|.+\}\s*$/.test(p.raw) ||
            /\^\S+/.test(p.raw) ||
            /,\s*\+\d+/.test(p.raw) ||
            /,\s*(?:false|true|asym|sym|ordered|->)\s*\)/i.test(p.raw))
      )
    ) {
      return 'FTS5+';
    }
    if (allParsedList.some((p) => p.syntaxDialect === 'fts5')) return 'FTS5';
    if (allParsedList.some((p) => p.syntaxDialect === 'elastic')) return 'Elastic';
    return null;
  }, [allParsedList]);

  const parsedList = useMemo(
    () => allParsedList.filter((p) => p.terms.length > 0 && !p.parseError),
    [allParsedList]
  );

  const activeConcParsed = useMemo(() => {
    if (selectedConcQuery && selectedConcQuery.terms.length > 0) {
      return selectedConcQuery;
    }
    return (
      submittedDispParsedList[0] ??
      parseMultiSearchQuery('', windowSize, symmetric)[0]
    );
  }, [selectedConcQuery, submittedDispParsedList, symmetric, windowSize]);

  const activeCollParsed = useMemo(() => {
    if (
      selectedCollQuery &&
      submittedDispParsedList.some((p) => p.raw === selectedCollQuery.raw)
    ) {
      return selectedCollQuery;
    }
    return (
      submittedDispParsedList[0] ??
      parseMultiSearchQuery('', windowSize, symmetric)[0]
    );
  }, [selectedCollQuery, submittedDispParsedList, symmetric, windowSize]);

  useEffect(() => {
    checkHealth(baseUrl)
      .then(({ data, clientMs }) => {
        setHealth(data);
        setHealthMs(clientMs);
        if (data.doctypes) {
          setCollectionDocs(
            data.doctypes.filter((d): d is { doctype: string; docs?: number } => typeof d !== 'string')
          );
        }
        return ensureDoctypes(baseUrl, data).then((known) => {
          setKnownDoctypes(known);
          setDoctype(getAppDoctype());
        });
      })
      .catch(() => setHealth(null));
  }, [baseUrl]);

  useEffect(() => {
    setCorpusTextStats(null);
    const token = corpus.enabled ? corpus.corpusToken : null;
    if (!token || corpus.size <= 0 || corpus.size > TEXT_STATS_MAX_BOOKS) return;
    const ctrl = new AbortController();
    fetchCorpusTextStats(baseUrl, token, ctrl.signal)
      .then(setCorpusTextStats)
      .catch(() => {
        // Optional extra: the corpus works without it.
      });
    return () => ctrl.abort();
  }, [baseUrl, corpus.enabled, corpus.corpusToken, corpus.size]);

  // Load from others: every 15 s while the page is visible, and when it comes back into view.
  useEffect(() => {
    let ctrl: AbortController | null = null;
    const poll = () => {
      if (document.visibilityState !== 'visible') return;
      ctrl?.abort();
      ctrl = new AbortController();
      fetchServerLoad(baseUrl, ctrl.signal)
        .then(setServerLoad)
        .catch(() => {
          // optional: the status pill works without it
        });
    };
    poll();
    const intervalId = window.setInterval(poll, 15_000);
    document.addEventListener('visibilitychange', poll);
    return () => {
      ctrl?.abort();
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', poll);
    };
  }, [baseUrl]);

  // Sjekk i bakgrunnen (ved vindusfokus og hvert 5. minutt) om en nyere build er rullet ut på GitHub Pages
  useEffect(() => {
    if (CURRENT_BUILD_ID === 'dev') return;
    let cancelled = false;

    const checkRemoteVersion = async () => {
      try {
        const res = await fetch(`./version.json?t=${Date.now()}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const json = (await res.json()) as { buildId?: string };
        if (
          !cancelled &&
          json.buildId &&
          json.buildId !== CURRENT_BUILD_ID
        ) {
          setUpdateAvailable(true);
        }
      } catch {
        // ignore network errors during background version check
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkRemoteVersion();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    const intervalId = window.setInterval(() => {
      void checkRemoteVersion();
    }, 300_000);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(intervalId);
    };
  }, []);

  // 1. Counting queue: a few expressions at a time, results shown in input order as they come
  const executeCountQueue = useCallback(
    async (list = parsedList, customCorpus = corpus) => {
      if (list.length === 0) return;
      const signal = startNewRequest('count');
      setCountLoading(true);
      setCountError(null);
      setCountItems([]);
      setPendingCountQueries(list.map((p) => p.raw));

      try {
        const done: (CountSeriesItem | undefined)[] = new Array(list.length);
        await runPooled(list, QUERY_CONCURRENCY, async (itemParsed, i) => {
          if (signal.aborted) return;
          const { corpus: effCorpus, extraMs } = await resolveEffectiveCorpus(
            baseUrl,
            itemParsed,
            customCorpus,
            signal
          );
          if (signal.aborted) return;
          const payload = buildNearQueryPayload(itemParsed, effCorpus);
          const { data, clientMs } = await fetchNearCount(baseUrl, payload, signal);
          if (signal.aborted) return;
          done[i] = { parsed: itemParsed, result: data, clientMs: clientMs + extraMs, payload };
          setCountItems(done.filter((x): x is CountSeriesItem => x !== undefined));
          setPendingCountQueries(list.filter((_, j) => done[j] === undefined).map((p) => p.raw));
        });
        if (signal.aborted) return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        setCountError(err instanceof Error ? err.message : String(err));
      } finally {
        if (!signal.aborted) {
          setPendingCountQueries([]);
          setCountLoading(false);
        }
      }
    },
    [baseUrl, corpus, parsedList]
  );

  // 2. Trend queue: a few expressions at a time, series kept in input order (colour follows the expression)
  const executeTrendQueue = useCallback(
    async (
      list = parsedList,
      sYear = startYear,
      eYear = endYear,
      customCorpus = corpus
    ) => {
      if (list.length === 0) return;
      const signal = startNewRequest('trend');
      setTrendLoading(true);
      setTrendError(null);
      setTrendSeries([]);
      setPendingTrendQueries(list.map((p) => p.raw));
      // Months, weeks and days only for newspapers; books have years only.
      const news = (customCorpus.enabled ? corpusDoctypeOf(customCorpus) : doctype).includes('digavis');
      const bucket: TrendBucket = news ? resolveBucket(trendBucket, trendDates) : 'year';
      const datesSet = trendDates.from && trendDates.to;
      // A new search: auto resolution starts over from the whole period.
      trendQueryRef.current = { list, corpus: customCorpus };
      detailAbort.current?.abort();
      detailCache.current.clear();
      setTrendDetail(null);
      setTrendLock(null);
      setTrendViewRange(null);
      // Dated rows are put on one axis when shown (indexPeriods), so the gap choice needs no new search.
      setTrendShownBucket(bucket);

      try {
        const done: (TrendSeriesItem | undefined)[] = new Array(list.length);
        await runPooled(list, QUERY_CONCURRENCY, async (itemParsed, i) => {
          if (signal.aborted) return;
          const { corpus: effCorpus, extraMs } = await resolveEffectiveCorpus(
            baseUrl,
            itemParsed,
            customCorpus,
            signal
          );
          if (signal.aborted) return;
          const payload = buildNearQueryPayload(
            itemParsed,
            effCorpus,
            bucket === 'year'
              ? { startYear: sYear, endYear: eYear }
              : // Without dates the server runs from the corpus' first to its last dated paper.
                { bucket, ...(datesSet ? { startDate: trendDates.from, endDate: trendDates.to } : {}) }
          );
          const { data, clientMs } = await fetchYearTrend(baseUrl, payload, signal);
          if (signal.aborted) return;

          const color = SERIES_COLORS[i % SERIES_COLORS.length];
          done[i] = {
            query: itemParsed.raw,
            color,
            rows: data.rows,
            countMode: data.countMode,
            clientMs: clientMs + extraMs,
            serverMs: data.responseMs,
          };
          setTrendSeries(done.filter((x): x is TrendSeriesItem => x !== undefined));
          setPendingTrendQueries(list.filter((_, j) => done[j] === undefined).map((p) => p.raw));
        });
        if (signal.aborted) return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : String(err);
        // The server allows at most 20,000 periods per line.
        setTrendError(bucket !== 'year' && /at most 20000/.test(msg) ? t.trendTooManyPeriods : msg);
      } finally {
        if (!signal.aborted) {
          setPendingTrendQueries([]);
          setTrendLoading(false);
        }
      }
    },
    [baseUrl, corpus, endYear, parsedList, startYear, trendBucket, trendDates, doctype, t]
  );

  // Dated lines on one axis; leaving out or keeping empty periods is only a matter of showing them.
  const trendView = useMemo(() => {
    const shown = trendDetail?.series ?? trendSeries;
    const { periods, lists } = indexPeriods(shown.map((s) => s.rows), trendDetail?.bucket ?? trendShownBucket, trendGaps);
    return { periods, series: periods ? shown.map((s, i) => ({ ...s, rows: lists[i] })) : shown };
  }, [trendSeries, trendShownBucket, trendGaps, trendDetail]);

  // The whole period of the base trend, as dates (years from their first to their last day).
  const trendBaseRange = useMemo(() => {
    const rows = trendSeries[0]?.rows.filter((r) => r.tokens > 0) ?? [];
    if (rows.length === 0) return null;
    if (trendShownBucket === 'year') {
      return { from: `${rows[0].year}-01-01`, to: `${rows[rows.length - 1].year}-12-31`, label: [String(rows[0].year), String(rows[rows.length - 1].year)] };
    }
    const dates = rows.map((r) => r.date ?? '').filter(Boolean).sort();
    return dates.length > 0 ? { from: dates[0], to: dates[dates.length - 1], label: [dates[0], dates[dates.length - 1]] } : null;
  }, [trendSeries, trendShownBucket]);

  const newsTrendNow = (corpus.enabled ? corpusDoctypeOf(corpus) : doctype).includes('digavis');
  const autoResolution = newsTrendNow && trendBucket === 'auto' && !compareActive && trendSeries.length > 0;
  // The handlers run from timers and chart callbacks: they read the latest state through this ref.
  const autoRef = useRef({ autoResolution, trendDetail, trendLock, trendShownBucket, trendBaseRange });
  autoRef.current = { autoResolution, trendDetail, trendLock, trendShownBucket, trendBaseRange };

  /** Show a span: from the base trend when its bucket is fine enough, else at `want` (cached or fetched). */
  const showTrendSpan = useCallback(
    async (view: { from: string; to: string }, want: TrendBucket) => {
      const { trendDetail: detail, trendShownBucket: baseBucket, trendBaseRange: base } = autoRef.current;
      const put = (d: TrendDetail | null) => {
        setTrendDetail(d);
        setTrendViewRange({ ...view, seq: ++viewSeq.current });
      };
      if (BUCKET_RANK[want] <= BUCKET_RANK[baseBucket]) {
        if (detail) put(null);
        return;
      }
      const span = Math.max(1, daysBetween(view.from, view.to));
      // Data reaching at least a tenth of the span past each side (or to the end of the period) is enough.
      const covers = (d: TrendDetail) =>
        d.bucket === want &&
        (d.from <= addDays(view.from, -span * 0.1) || (base !== null && d.from <= base.from)) &&
        (d.to >= addDays(view.to, span * 0.1) || (base !== null && d.to >= base.to));
      if (detail && covers(detail)) return;
      const cached = [...detailCache.current.values()].find(covers);
      if (cached) {
        put(cached);
        return;
      }
      const q = trendQueryRef.current;
      if (!q) return;
      // Half a span of margin on each side, so a pan does not ask again at once.
      let from = addDays(view.from, -span / 2);
      let to = addDays(view.to, span / 2);
      if (base) {
        if (from < base.from) from = base.from;
        if (to > base.to) to = base.to;
      }
      detailAbort.current?.abort();
      const ctl = new AbortController();
      detailAbort.current = ctl;
      setTrendLoading(true);
      try {
        const series: TrendSeriesItem[] = new Array(q.list.length);
        await runPooled(q.list, QUERY_CONCURRENCY, async (p, i) => {
          const { corpus: eff, extraMs } = await resolveEffectiveCorpus(baseUrl, p, q.corpus, ctl.signal);
          if (ctl.signal.aborted) return;
          const payload = buildNearQueryPayload(p, eff, { bucket: want, startDate: from, endDate: to });
          const { data, clientMs } = await fetchYearTrend(baseUrl, payload, ctl.signal);
          series[i] = {
            query: p.raw,
            color: SERIES_COLORS[i % SERIES_COLORS.length],
            rows: data.rows,
            countMode: data.countMode,
            clientMs: clientMs + extraMs,
            serverMs: data.responseMs,
          };
        });
        if (ctl.signal.aborted) return;
        const d: TrendDetail = { bucket: want, from, to, series };
        detailCache.current.set(`${want}|${from}|${to}`, d);
        put(d);
      } catch (err) {
        if ((err as Error)?.name === 'AbortError' || ctl.signal.aborted) return;
        // The curve on show stays; the error says why the finer one did not come.
        const msg = err instanceof Error ? err.message : String(err);
        setTrendError(/at most 20000/.test(msg) ? t.trendTooManyPeriods : msg);
      } finally {
        if (detailAbort.current === ctl) setTrendLoading(false);
      }
    },
    [baseUrl, t]
  );

  const handleTrendView = useCallback(
    (view: { from: string; to: string }) => {
      setTrendVisible(view);
      if (!autoRef.current.autoResolution) return;
      if (viewTimer.current) clearTimeout(viewTimer.current);
      viewTimer.current = setTimeout(() => {
        const { trendLock: lock } = autoRef.current;
        const span = daysBetween(view.from, view.to);
        // A picked resolution holds for about the span it was picked for; zooming well out or in returns to auto.
        let want = lock?.bucket;
        if (lock && (span > lock.span * 1.5 || span < lock.span / 2)) {
          setTrendLock(null);
          want = undefined;
        }
        void showTrendSpan(view, want ?? autoBucket(view.from, view.to));
      }, 350);
    },
    [showTrendSpan]
  );

  const handleTrendZoomOut = useCallback(
    (range: { from: string; to: string } | null) => {
      if (!autoRef.current.autoResolution) return;
      setTrendLock(null);
      const base = autoRef.current.trendBaseRange;
      if (!range || !base || (range.from <= base.from && range.to >= base.to)) {
        detailAbort.current?.abort();
        setTrendDetail(null);
        setTrendViewRange(range ? { ...range, seq: ++viewSeq.current } : null);
        return;
      }
      const view = { from: range.from < base.from ? base.from : range.from, to: range.to > base.to ? base.to : range.to };
      void showTrendSpan(view, autoBucket(view.from, view.to));
    },
    [showTrendSpan]
  );

  const trendTiles =
    autoResolution && trendVisible ? (
      <>
        {fittingBuckets(trendVisible.from, trendVisible.to).map((b) => {
          const current = (trendDetail?.bucket ?? trendShownBucket) === b;
          return (
            <button
              key={b}
              type="button"
              className="trend-res-tile"
              aria-pressed={current}
              onClick={() => {
                setTrendLock({ bucket: b, span: daysBetween(trendVisible.from, trendVisible.to) });
                void showTrendSpan(trendVisible, b);
              }}
            >
              {t.trendBucket[b]}
              {current && !trendLock && <span className="trend-res-tile-auto">{t.trendAuto}</span>}
            </button>
          );
        })}
      </>
    ) : null;

  // Books (and mixed comparisons) see the choice too, with only years open: dates of release may come later.
  const periodControlFor = (yearsOnly: boolean) => (
    <TrendPeriodControl
      t={t}
      yearsOnly={yearsOnly}
      bucket={trendBucket}
      dates={trendDates}
      onChange={(b, d) => {
        setTrendBucket(b);
        setTrendDates(d);
        try {
          localStorage.setItem('neo-dhlab-trend-bucket', b);
          localStorage.setItem('neo-dhlab-trend-dates', JSON.stringify(d));
        } catch {
          // not remembered
        }
      }}
      gaps={trendGaps}
      onGapsChange={(g) => {
        setTrendGaps(g);
        try {
          localStorage.setItem('neo-dhlab-trend-gaps', g);
        } catch {
          // not remembered
        }
      }}
    />
  );

  // Months, weeks and days are offered when the trend runs over newspapers.
  const newsTrend = (corpus.enabled ? corpusDoctypeOf(corpus) : doctype).includes('digavis');
  // A new period choice redraws the trend on show.
  const periodKey = `${trendBucket}|${trendDates.from}|${trendDates.to}`;
  const lastPeriodKey = useRef(periodKey);
  useEffect(() => {
    if (lastPeriodKey.current === periodKey) return;
    lastPeriodKey.current = periodKey;
    if (activeTab !== 'trends' || parsedList.length === 0) return;
    if (compareActive) void executeCompare('trend', parsedList, compareCorpora);
    else void executeTrendQueue(parsedList, startYear, endYear, corpus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [periodKey]);

  // 2b. The same search in several corpora, a few requests at a time
  const compareSignature = (list: ParsedQuery[], corpora: CompareCorpus[]) =>
    `${list.map((p) => `${p.raw}/${p.window}/${p.symmetric}/${p.caseSensitive ? 'Aa' : ''}`).join('¦')}#${corpora.map((c) => c.id).join(',')}`;

  const executeCompare = useCallback(
    async (kind: 'count' | 'trend', list: ParsedQuery[], corpora: CompareCorpus[]) => {
      if (list.length === 0 || corpora.length < 2) return;
      const signal = startNewRequest('compare');
      setCompareLoading(true);
      setCompareError(null);
      // A year cut: each corpus becomes its AND with the years, built by the server (cached for the session).
      if (corpora.some((c) => c.yearCut)) {
        try {
          corpora = await Promise.all(
            corpora.map(async (c) => {
              if (!c.yearCut) return c;
              const { data } = await buildCorpusRequest(baseUrl, { query: cutCorpusNode(c) });
              return {
                ...c,
                corpus: { ...c.corpus, enabled: true, corpusToken: data.corpusToken, filterIds: [], size: data.size },
              };
            })
          );
        } catch (err) {
          if (!signal.aborted) {
            setCompareError(err instanceof Error ? err.message : String(err));
            setCompareLoading(false);
          }
          return;
        }
        if (signal.aborted) return;
      }
      setCompareLists((prev) => ({ ...prev, [kind]: list }));
      if (kind === 'count') setCompareCounts({});
      else setCompareTrends({});
      // Months, weeks and days when every corpus is newspapers; one shared axis is built when shown.
      const bucket: TrendBucket = corpora.every((c) => c.doctype.includes('digavis'))
        ? resolveBucket(trendBucket, trendDates)
        : 'year';
      const range =
        bucket === 'year'
          ? { startYear, endYear }
          : { bucket, ...(trendDates.from && trendDates.to ? { startDate: trendDates.from, endDate: trendDates.to } : {}) };
      if (kind === 'trend') setCompareShownBucket(bucket);

      const tasks: (() => Promise<void>)[] = [];
      if (kind === 'count') {
        for (const c of corpora) {
          tasks.push(async () => {
            // Totals only feed coverage and per million: for a very large corpus (a whole collection cut to
            // years) they can time out, and then those columns show – while the hits still stand.
            try {
              const tot = await fetchCorpusTotals(
                baseUrl,
                c.corpus.enabled ? c.corpus.corpusToken : null,
                c.doctype,
                signal
              );
              if (!signal.aborted) setCompareTotals((prev) => ({ ...prev, [c.id]: tot }));
            } catch (err) {
              if ((err as Error)?.name === 'AbortError') throw err;
            }
          });
        }
      }
      const countOne = async (p: ParsedQuery, i: number, c: CompareCorpus) => {
        const { corpus: eff, extraMs } = await resolveEffectiveCorpus(baseUrl, p, c.corpus, signal, c.doctype);
        if (signal.aborted) return;
        const payload = { ...buildNearQueryPayload(p, eff), doctype: c.doctype };
        const { data, clientMs } = await fetchNearCount(baseUrl, payload, signal);
        if (!signal.aborted) {
          setCompareCounts((prev) => ({ ...prev, [compareKey(i, c.id)]: { result: data, clientMs: clientMs + extraMs } }));
        }
      };
      const trendOne = async (p: ParsedQuery, i: number, c: CompareCorpus) => {
        const { corpus: eff, extraMs } = await resolveEffectiveCorpus(baseUrl, p, c.corpus, signal, c.doctype);
        if (signal.aborted) return;
        const payload = { ...buildNearQueryPayload(p, eff, range), doctype: c.doctype };
        const { data, clientMs } = await fetchYearTrend(baseUrl, payload, signal);
        if (!signal.aborted) {
          setCompareTrends((prev) => ({
            ...prev,
            [compareKey(i, c.id)]: {
              rows: data.rows,
              countMode: data.countMode,
              clientMs: clientMs + extraMs,
              serverMs: data.responseMs,
            },
          }));
        }
      };
      // Saved corpora of the same collection share one trend call (corpusTokens); whole collections and
      // expressions with corpus-level AND clauses go one by one.
      const trendGroup = async (p: ParsedQuery, i: number, group: CompareCorpus[]) => {
        try {
          const payload = {
            ...buildNearQueryPayload(p, NO_CORPUS, range),
            doctype: group[0].doctype,
          };
          const { data, clientMs } = await fetchYearTrendMulti(
            baseUrl,
            payload,
            group.map((c) => c.corpus.corpusToken as string),
            signal
          );
          if (signal.aborted) return;
          setCompareTrends((prev) => {
            const next = { ...prev };
            for (const r of data.corpora) {
              const c = group[r.corpus];
              if (c) {
                next[compareKey(i, c.id)] = {
                  rows: r.rows,
                  countMode: data.countMode,
                  clientMs,
                  serverMs: data.responseMs,
                };
              }
            }
            return next;
          });
        } catch (err) {
          if ((err as Error)?.name === 'AbortError') throw err;
          // A server without corpusTokens: one call per corpus instead.
          for (const c of group) await trendOne(p, i, c);
        }
      };

      list.forEach((p, i) => {
        if (kind === 'count') {
          corpora.forEach((c) => tasks.push(() => countOne(p, i, c)));
          return;
        }
        const plain = !p.corpusFilterClauses || p.corpusFilterClauses.length === 0;
        const groups = new Map<string, CompareCorpus[]>();
        for (const c of corpora) {
          if (plain && c.corpus.enabled && c.corpus.corpusToken) {
            const k = c.doctype.join(',');
            groups.set(k, [...(groups.get(k) ?? []), c]);
          } else {
            tasks.push(() => trendOne(p, i, c));
          }
        }
        for (const group of groups.values()) {
          for (let k = 0; k < group.length; k += MAX_CORPUS_TOKENS) {
            const chunk = group.slice(k, k + MAX_CORPUS_TOKENS);
            tasks.push(chunk.length === 1 ? () => trendOne(p, i, chunk[0]) : () => trendGroup(p, i, chunk));
          }
        }
      });

      try {
        await runPool(tasks, COMPARE_CONCURRENCY, signal);
        if (!signal.aborted) setCompareRan((prev) => ({ ...prev, [kind]: compareSignature(list, corpora) }));
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : String(err);
        setCompareError(bucket !== 'year' && /at most 20000/.test(msg) ? t.trendTooManyPeriods : msg);
      } finally {
        if (!signal.aborted) setCompareLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [baseUrl, startYear, endYear, trendBucket, trendDates, t]
  );

  // 3. Concordance query
  const executeConcordanceSearch = useCallback(
    async (
      customParsed = activeConcParsed,
      opts = concOptions,
      customCorpus = corpus
    ) => {
      if (!customParsed || customParsed.terms.length === 0) return;
      const signal = startNewRequest('concordance');
      setConcLoading(true);
      setConcError(null);
      try {
        const { corpus: effCorpus, extraMs } = await resolveEffectiveCorpus(
          baseUrl,
          customParsed,
          customCorpus,
          signal
        );
        const { data, clientMs } = await fetchConcordancePublic(
          baseUrl,
          customParsed,
          effCorpus,
          opts,
          signal
        );
        setConcData(data);
        setConcMs(clientMs + extraMs);

        // Hent bibliografiske metadata for alle unike dhlabid i konkordansen (i bolker på opptil 1000)
        const uniqueIds = Array.from(new Set(data.rows.map((r) => r.dhlabid)));
        for (let offset = 0; offset < uniqueIds.length; offset += 1000) {
          const batchIds = uniqueIds.slice(offset, offset + 1000);
          fetchMetadata(
            baseUrl,
            {
              dhlabids: batchIds,
              fields: ['urn', 'title', 'authors', 'year'],
            },
            signal
          )
            .then(({ data: metaRes }) => {
              if (!signal.aborted && metaRes.rows) {
                mergeMetadataRows(metaRes.rows);
              }
            })
            .catch(() => {});
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        setConcError(err instanceof Error ? err.message : String(err));
      } finally {
        setConcLoading(false);
      }
    },
    [activeConcParsed, baseUrl, concOptions, corpus]
  );

  const runForActiveTab = (
    targetList = parsedList,
    tab = activeTab,
    targetCorpus = corpus,
    // False when a single corpus has just been chosen: the comparison in this render's state is already over.
    comparing = compareActive
  ) => {
    setSubmittedDispParsedList(targetList);
    if (comparing && (tab === 'overview' || tab === 'trends')) {
      void executeCompare(tab === 'overview' ? 'count' : 'trend', targetList, compareCorpora);
      return;
    }
    if (tab === 'overview') {
      void executeCountQueue(targetList, targetCorpus);
    } else if (tab === 'trends') {
      void executeTrendQueue(targetList, startYear, endYear, targetCorpus);
    } else if (tab === 'dispersion' && targetList[0] && !dispersionUsesCorpusBooks(targetCorpus)) {
      void executeConcordanceSearch(targetList[0], concOptions, targetCorpus);
    } else if (tab === 'concordance') {
      const targetConc = targetList[0];
      if (targetConc) {
        setSelectedConcQuery(targetConc);
        void executeConcordanceSearch(targetConc, concOptions, targetCorpus);
      }
    }
  };

  useEffect(() => {
    void executeCountQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * A big word list gives one search per entry; Trends and Counts would start hundreds of them.
   * Over SEARCH_GUARD expressions the search waits for «Kjør likevel» or «Som én gruppe» (Lars 2026-12-25).
   */
  const [searchGuard, setSearchGuard] = useState<{ q: string; n: number } | null>(null);
  useEffect(() => {
    // Writing something else takes the question away.
    setSearchGuard((g) => (g && g.q !== queryText ? null : g));
  }, [queryText]);
  const guardSearch = (q: string, list: ParsedQuery[], tab: TabId): boolean => {
    const counted = tab === 'trends' || tab === 'overview';
    if (!counted || list.length <= SEARCH_GUARD) return false;
    setSearchGuard({ q, n: list.length });
    return true;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (guardSearch(queryText, parsedList, isKeepTab(activeTab) ? resultTab() : activeTab)) return;
    setSearchGuard(null);
    setHistoryOpen(false);
    rememberQuery(queryText);
    setSelectedConcQuery(null);
    setSelectedCollQuery(null);
    // A search from the corpus map runs in the view the map was opened from.
    const tab = isKeepTab(activeTab) ? resultTab() : activeTab;
    if (tab !== activeTab) {
      setActiveTab(tab);
      setMapReturn(null);
    }
    if (tab !== 'trends') setTrendSeries([]);
    if (tab !== 'concordance') setConcData(null);
    if (tab !== 'overview') setCountItems([]);
    runForActiveTab(parsedList, tab, corpus);
    hideChromeAfterSearch();
  };

  const handleSelectQuery = (q: string, force = false) => {
    setQueryText(q);
    const nextList = withCaseSensitive(parseWithWordLists(q, wordLists, windowSize, symmetric), caseSensitive).filter(
      (p) => p.terms.length > 0
    );
    const tab = isKeepTab(activeTab) ? resultTab() : activeTab;
    if (!force && guardSearch(q, nextList, tab)) return;
    setSearchGuard(null);
    setHistoryOpen(false);
    rememberQuery(q);
    setSelectedConcQuery(null);
    setSelectedCollQuery(null);
    if (tab !== activeTab) {
      setActiveTab(tab);
      setMapReturn(null);
    }
    if (tab !== 'trends') setTrendSeries([]);
    if (tab !== 'concordance') setConcData(null);
    if (tab !== 'overview') setCountItems([]);
    runForActiveTab(nextList, tab, corpus);
    hideChromeAfterSearch();
  };

  // Only corpora built from the chosen collection are offered; with books and newspapers together, all are.
  // Until the user has recent corpora, the quick picker offers ready-made ones (built in the background).
  const quickStarters =
    recentCorpora.length === 0
      ? starterPresets(doctype).flatMap((p) => {
          const built = cachedPreset(p.id);
          return built ? [presetAsCorpus(p, built, t.presetCorpusLabel(p.id))] : [];
        })
      : [];

  /** Puts a corpus first in «Mine korpus» (at most 25), replacing one with the same token or name. */
  const saveCorpusEntry = (c: Omit<SavedCorpusEntry, 'id' | 'savedAt'>): string => {
    // Unique even when several are saved in one go (a split upload).
    // The same token keeps its id, and where it came from, so the corpus map keeps its lines.
    const existing = savedCorpora.find((x) => x.corpusToken === c.corpusToken);
    const id = existing?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setSavedCorpora((prev) => {
      const entry: SavedCorpusEntry = {
        parents: existing?.parents,
        op: existing?.op,
        ...c,
        // A name of one's own stays when the same corpus is saved again.
        ...(existing?.origin ? { label: existing.label, origin: existing.origin } : {}),
        id,
        savedAt: new Date().toLocaleDateString('nb-NO'),
      };
      const filtered = prev.filter((x) => x.corpusToken !== entry.corpusToken && x.label !== entry.label);
      const next = [entry, ...filtered].slice(0, SAVED_CORPORA_MAX);
      return next;
    });
    return id;
  };


  /** `tab` switches view as the corpus is taken into use (from the corpus map back to the view one came from). */
  // A corpus built for one type switches the search to that type, so nothing in it is cut away unseen
  // (a book corpus searched as newspapers gives an empty answer). Before /health has said which types
  // the instance holds, the corpus' own type is trusted; an instance with one type is never switched.
  const followCorpusDoctype = (c: ActiveCorpus) => {
    if (
      c.enabled &&
      c.doctype &&
      c.doctype.length > 0 &&
      !fitsDoctype(c.doctype, getAppDoctype()) &&
      (knownDoctypes.length === 0 || (knownDoctypes.length > 1 && c.doctype.every((d) => knownDoctypes.includes(d))))
    ) {
      chooseDoctype(c.doctype);
    }
  };
  // The corpus remembered from last time and the collection are stored apart: bring them in line.
  useEffect(() => {
    followCorpusDoctype(corpus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [corpus, knownDoctypes]);

  /** `made` says where a new corpus came from on the corpus map (its parents and the operation). */
  const handleCorpusUpdate = (nextCorpus: ActiveCorpus, tab?: TabId, made?: { parents?: string[]; op?: MapOp }) => {
    followCorpusDoctype(nextCorpus);
    setCorpus(nextCorpus);
    // A single corpus ends a comparison; a family (compareFamily) starts one.
    setCompareIds([]);
    setCompareRan({ count: '', trend: '' });
    setCorpusUploadError(null);
    if (nextCorpus.enabled && nextCorpus.corpusToken && nextCorpus.size > 0 && !nextCorpus.presetId) {
      saveCorpusEntry({
        label: nextCorpus.label,
        corpusToken: nextCorpus.corpusToken,
        size: nextCorpus.size,
        sourceDescription: nextCorpus.sourceDescription,
        doctype: nextCorpus.doctype,
        ...(made ?? {}),
      });
    }
    setTrendSeries([]);
    setConcData(null);
    setCountItems([]);
    if (tab) setActiveTab(tab);
    runForActiveTab(parsedList, tab ?? activeTab, nextCorpus, false);
  };

  /**
   * «Korpus av utsnittet»: the span on show in the trend as a corpus under the one in use. The span is
   * one /corpus call (years, or days as YYYYMMDD timestamps); with only hits, each expression on show
   * gives the documents with hits inside it (/near_query returnCorpus), joined as an OR.
   */
  const makeSliceCorpus = async (r: SliceRequest): Promise<{ label: string; size: number }> => {
    const base = corpus;
    const dt = base.enabled ? corpusDoctypeOf(base) : doctype;
    const baseNode = base.enabled && base.corpusToken ? { token: base.corpusToken } : dt.length === 1 ? { k: 'doctype', v: dt[0] } : { or: dt.map((v) => ({ k: 'doctype', v })) };
    const day = (d: string) => Number(d.replaceAll('-', ''));
    const spanNode =
      r.bucket === 'year'
        ? { k: 'year', from: Number(r.from.slice(0, 4)), to: Number(r.to.slice(0, 4)) }
        : { k: 'timestamp', from: day(r.from), to: day(r.to) };
    const { data: span } = await buildCorpusRequest(baseUrl, { query: { and: [baseNode, spanNode] } });
    if (!span.size) throw new Error(t.sliceEmpty);
    let token = span.corpusToken;
    let size = span.size;
    if (r.onlyHits) {
      const list = (trendQueryRef.current?.list ?? parsedList).filter((p) => r.queries.includes(p.raw));
      const spanCorpus: ActiveCorpus = { enabled: true, label: '', corpusToken: span.corpusToken, filterIds: [], size: span.size, sourceDescription: '', doctype: dt };
      const hits: { corpusToken: string; size: number }[] = [];
      for (const p of list) {
        try {
          hits.push(await corpusFromHits(baseUrl, p, spanCorpus));
        } catch {
          // An expression without hits in the span adds nothing.
        }
      }
      const tokens = hits.map((h) => h.corpusToken);
      if (tokens.length === 0) throw new Error(t.sliceNoHits);
      if (tokens.length === 1) {
        token = hits[0].corpusToken;
        size = hits[0].size;
      } else {
        const { data } = await buildCorpusRequest(baseUrl, { query: { or: tokens.map((tk) => ({ token: tk })) } });
        token = data.corpusToken;
        size = data.size;
      }
    }
    // Only saved, under the corpus in use: nothing is searched and the view stays as it is (Lars 2026-12-26).
    const parent = mapActiveId && mapActiveId !== ACTIVE_MAP_ID ? mapActiveId : null;
    saveCorpusEntry({
      label: r.name,
      corpusToken: token,
      size,
      sourceDescription: r.onlyHits ? t.sliceSourceHits(r.queries.join(', '), r.spanLabel) : t.sliceSourceSpan(r.spanLabel),
      doctype: dt,
      ...(parent ? { parents: [parent] } : {}),
      op: 'refine',
    });
    return { label: r.name, size };
  };

  // The corpus chip opens the corpus map; picking a corpus there goes back to the view one came from.
  const openWordLists = () => {
    setComposerSheet(null);
    setHasSearched(true);
    setActiveTab('wordlists');
  };
  const openCorpusMap = () => {
    for (const p of PRESET_CORPORA) {
      if (!cachedPreset(p.id)) void buildPreset(baseUrl, p).then(() => setPresetTick((n) => n + 1)).catch(() => {});
    }
    if (!isKeepTab(activeTab)) setMapReturn({ tab: activeTab, searched: hasSearched });
    setComposerSheet(null);
    setHasSearched(true);
    setActiveTab('corpusmap');
  };
  const leaveCorpusMap = (nextCorpus?: ActiveCorpus) => {
    const back = mapReturn;
    setMapReturn(null);
    if (!back) {
      if (nextCorpus) handleCorpusUpdate(nextCorpus);
      return;
    }
    setHasSearched(back.searched || parsedList.length > 0);
    if (nextCorpus) handleCorpusUpdate(nextCorpus, back.tab);
    else handleTabSelect(back.tab);
  };

  const handleCorpusFile = async (file: File) => {
    setCorpusUploading(true);
    setCorpusUploadError(null);
    try {
      // A corpus bundle is many corpora: read it in and show them on the map, with none taken into use.
      if (/\.json$/i.test(file.name) && looksLikeCorpusBundle(await file.text())) {
        const { note, places } = await importCorpora(file);
        addMapPlaces(places);
        setMapNote(note);
        openCorpusMap();
        return;
      }
      handleCorpusUpdate(await corpusFromFile(baseUrl, file, t));
      // A table with more columns than the ids: offer to split it into groups to compare.
      try {
        const table = await readCorpusTable(file);
        if (table) {
          setGroupUploadError(null);
          setGroupUpload({ fileName: file.name, table });
        }
      } catch {
        // the whole file is still the corpus
      }
    } catch (err) {
      setCorpusUploadError(err instanceof Error ? err.message : String(err));
    } finally {
      setCorpusUploading(false);
      if (corpusFileRef.current) corpusFileRef.current.value = '';
    }
  };

  /** Makes a corpus per chosen group of an uploaded table, saves them under My corpora and compares them. */
  const buildGroupCorpora = async (column: string, groups: CorpusGroup[]) => {
    if (!groupUpload) return;
    setGroupUploadBusy(true);
    setGroupUploadError(null);
    const base = groupUpload.fileName;
    try {
      const built = await Promise.all(
        groups.map(async (g) => {
          const req: { dhlabids?: number[]; urns?: string[] } = {};
          if (g.dhlabids.length > 0) req.dhlabids = g.dhlabids;
          if (g.urns.length > 0) req.urns = g.urns;
          const { data, clientMs } = await buildCorpusRequest(baseUrl, req);
          return { g, data, clientMs };
        })
      );
      const usable = built.filter((b) => b.data.size > 0);
      if (usable.length < 2) throw new Error(t.uploadNoIds(base));
      const corpora: CompareCorpus[] = usable.map(({ g, data, clientMs }, j) => {
        const label = `${base} · ${column} = ${groupValueLabel(g.value, t)}`;
        const sourceDescription = `Roaring (${clientMs} ms)`;
        // Like a plain upload, the groups carry no collection of their own (an id list is taken as books).
        const id = saveCorpusEntry({ label, corpusToken: data.corpusToken, size: data.size, sourceDescription });
        const groupDoctype = corpusDoctypeOf({});
        return {
          id,
          label,
          corpus: { enabled: true, label, corpusToken: data.corpusToken, filterIds: [], size: data.size, sourceDescription, doctype: groupDoctype },
          doctype: groupDoctype,
          color: SERIES_COLORS[j % SERIES_COLORS.length],
        };
      });
      // The groups are one family, to be edited, hidden or used whole on the map.
      createFamily({ label: `${base} · ${column}`, members: corpora.map((c) => c.id), op: 'upload' });
      setCompareIds(corpora.map((c) => c.id));
      setGroupUpload(null);
      // Leave the start page so the comparison shows (when there are words to search).
      if (parsedList.length > 0) setHasSearched(true);
      const tab = activeTab === 'trends' ? 'trends' : 'overview';
      if (tab !== activeTab) setActiveTab(tab);
      void executeCompare(tab === 'overview' ? 'count' : 'trend', parsedList, corpora);
    } catch (err) {
      setGroupUploadError(err instanceof Error ? err.message : String(err));
    } finally {
      setGroupUploadBusy(false);
    }
  };







  /**
   * Gives a corpus a short name of one's own. The saved entry keeps its first name in `origin`
   * (shown under the name on the map); the corpus in use and the recent list follow the new name.
   */
  const renameCorpus = (id: string, token: string | null, label: string) => {
    const name = label.trim();
    if (!name) return;
    setSavedCorpora((prev) => {
      const next = prev.map((c) =>
        c.id === id ? { ...c, label: name, origin: c.origin ?? c.label } : c
      );
      return next;
    });
    if (!token) return;
    if (corpus.corpusToken === token) setCorpus((c) => ({ ...c, label: name }));
    setRecentCorpora((prev) => {
      const next = prev.map((c) => (c.corpusToken === token ? { ...c, label: name } : c));
      try {
        localStorage.setItem(RECENT_CORPORA_KEY, JSON.stringify(next));
      } catch {
        // not remembered
      }
      return next;
    });
  };

  // ---------- Corpus families ----------
  const updateFamilies = (f: (prev: CorpusFamily[]) => CorpusFamily[]) => setFamilies(f);
  const createFamily = (f: Omit<CorpusFamily, 'id' | 'createdAt'>): string => {
    const id = newFamilyId();
    updateFamilies((prev) => [{ ...f, id, createdAt: new Date().toISOString() }, ...prev]);
    return id;
  };
  /** Compares the members of a family (at most MAX_COMPARE), in the trend view. */
  const compareFamily = (memberIds: string[]) => {
    const corpora: CompareCorpus[] = memberIds
      .map((id) => compareChoices.find((c) => c.id === id))
      .filter((c): c is CompareCorpus => Boolean(c))
      .slice(0, MAX_COMPARE)
      .map((c, j) => ({ ...c, color: SERIES_COLORS[j % SERIES_COLORS.length] }));
    if (corpora.length < 2) return;
    setCompareIds(corpora.map((c) => c.id));
    // The views that take one corpus (concordance, collocations, arcs, documents) use the corpus the
    // family was split from (the periods of a corpus: that corpus), else the first part; not the
    // corpus that happened to be in use before (Lars 2026-12-25).
    const fam = families.find((f) => f.members.length === memberIds.length && f.members.every((m) => memberIds.includes(m)));
    const single = (fam?.parent && compareChoices.find((c) => c.id === fam.parent)) || corpora[0];
    if (single && single.corpus.corpusToken !== corpus.corpusToken) {
      followCorpusDoctype(single.corpus);
      setCorpus(single.corpus);
      setConcData(null);
    }
    setMapReturn(null);
    setActiveTab('trends');
    if (parsedList.length > 0) {
      setHasSearched(true);
      void executeCompare('trend', parsedList, corpora);
    }
  };

  // ---------- Corpus bundle: My corpora and the families as one file ----------
  /** Downloads a bundle of My corpora, or of the given corpora and families only. */
  const exportCorpora = (places: BundlePlaces, only?: { corpora: Set<string>; families: Set<string> }): string => {
    const corpora = savedCorpora.filter((c) => !only || only.corpora.has(c.id));
    const fams = families.filter((f) => !only || only.families.has(f.id));
    const blob = new Blob([JSON.stringify(makeCorpusBundle(corpora, fams, places))], { type: 'application/json' });
    downloadBlob(blob, corpusBundleName());
    return t.corpusBundleSaved(corpora.length, fams.length, blob.size / 1e6);
  };
  /**
   * Reads a bundle in: adds what is new and changes nothing else. Nothing is added when there is no
   * room for all of it, since the oldest corpora would then be pushed out.
   */
  const importCorpora = async (file: File): Promise<{ note: string; places: BundlePlaces }> => {
    let m: BundleMerge;
    try {
      if (storeMode === 'pending') throw new Error(t.corpusBundleNotReady);
      if (file.size > CORPUS_BUNDLE_MAX_BYTES) throw new BundleError('too-big');
      m = mergeCorpusBundle(readCorpusBundle(await file.text()), savedCorpora, families);
    } catch (err) {
      if (err instanceof BundleError) throw new Error(t.corpusBundleProblem[err.problem]);
      throw err;
    }
    const room = SAVED_CORPORA_MAX - savedCorpora.length;
    if (m.corpora.length > room) throw new Error(t.corpusBundleNoRoom(m.corpora.length, room, SAVED_CORPORA_MAX));
    // One token is tried on the server: a bundle from elsewhere may hold tokens it cannot read.
    if (m.corpora.length > 0) await importCorpusToken(baseUrl, m.corpora[0].corpusToken);
    setSavedCorpora((prev) => {
      const tokens = new Set(prev.map((c) => c.corpusToken));
      return [...m.corpora.filter((c) => !tokens.has(c.corpusToken)), ...prev].slice(0, SAVED_CORPORA_MAX);
    });
    updateFamilies((prev) => [...m.families, ...prev]);
    return { note: t.corpusBundleRead(m.corpora.length, m.families.length, m.known), places: m.places };
  };

  const removeSavedCorpus = (id: string) => {
    setSavedCorpora((prev) => {
      const next = prev.filter((c) => c.id !== id);
      return next;
    });
  };

  const handleTabSelect = (nextTab: TabId) => {
    setActiveTab(nextTab);
    if (nextTab === 'dispersion' || nextTab === 'collocations') {
      setSubmittedDispParsedList(parsedList);
      if (nextTab === 'dispersion' && !concData && parsedList[0] && !dispersionUsesCorpusBooks(corpus)) {
        // The arc tab picks books from the concordance hits, so fetch them if there are none yet.
        void executeConcordanceSearch(parsedList[0], concOptions, corpus);
      }
    } else if (compareActive && (nextTab === 'trends' || nextTab === 'overview')) {
      const kind = nextTab === 'overview' ? 'count' : 'trend';
      if (compareRan[kind] !== compareSignature(parsedList, compareCorpora)) {
        void executeCompare(kind, parsedList, compareCorpora);
      }
    } else if (nextTab === 'trends' && trendSeries.length === 0) {
      void executeTrendQueue(parsedList, startYear, endYear, corpus);
    } else if (
      nextTab === 'concordance' &&
      !concData &&
      parsedList[0]
    ) {
      setSubmittedDispParsedList(parsedList);
      void executeConcordanceSearch(parsedList[0], concOptions, corpus);
    } else if (nextTab === 'overview' && countItems.length === 0) {
      void executeCountQueue(parsedList, corpus);
    }
  };


  // The corpora first (what one has), set apart by a line from the views of words in them.
  const tabs: { id: TabId; label: string; icon: string; divider?: boolean }[] = [
    { id: 'corpusmap', label: t.tabCorpusMap, icon: '◈' },
    { id: 'wordlists', label: t.tabWordLists, icon: '❝', divider: true },
    { id: 'overview', label: t.tabCounts, icon: '∑' },
    { id: 'trends', label: t.tabTrends, icon: '📈' },
    { id: 'concordance', label: t.tabConcordance, icon: '≡' },
    { id: 'collocations', label: t.tabCollocations, icon: '◎' },
    { id: 'dispersion', label: t.tabDispersion, icon: '〰' },
    { id: 'inspect', label: t.tabDocuments, icon: '▤' },
  ];

  // The view tile goes into each panel's own top row (ViewTileSlot); while no panel offers one,
  // it stands on a row of its own above the panel.
  const [viewTileSlots, setViewTileSlots] = useState(0);
  const registerViewTileSlot = useCallback(() => {
    setViewTileSlots((n) => n + 1);
    return () => setViewTileSlots((n) => n - 1);
  }, []);
  // Options of the panel in view: one button next to the view tile, remembered across views.
  const [panelOptionsOpen, setPanelOptionsOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(PANEL_OPTIONS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const togglePanelOptions = () =>
    setPanelOptionsOpen((v) => {
      try {
        localStorage.setItem(PANEL_OPTIONS_KEY, v ? '0' : '1');
      } catch {
        // ignore storage errors
      }
      return !v;
    });
  const [panelOptionPills, setPanelOptionPills] = useState(0);
  const registerPanelOptionPill = useCallback(() => {
    setPanelOptionPills((n) => n + 1);
    return () => setPanelOptionPills((n) => n - 1);
  }, []);
  const [panelOptionsHost, setPanelOptionsHost] = useState<HTMLDivElement | null>(null);
  const closePanelOptions = useCallback(() => {
    setPanelOptionsOpen(false);
    try {
      localStorage.setItem(PANEL_OPTIONS_KEY, '0');
    } catch {
      // ignore storage errors
    }
    document.querySelector<HTMLElement>('.panel-options-btn')?.focus();
  }, []);
  const panelOptionsContext = useMemo(
    () => ({
      open: panelOptionsOpen,
      register: registerPanelOptionPill,
      host: panelOptionsHost,
      close: closePanelOptions,
      title: t.panelOptions,
      closeLabel: t.closeBtn,
    }),
    [panelOptionsOpen, registerPanelOptionPill, panelOptionsHost, closePanelOptions, t]
  );
  const panelOptionsButton =
    panelOptionPills > 0 ? (
      <button
        type="button"
        className="panel-options-btn"
        aria-pressed={panelOptionsOpen}
        aria-label={t.panelOptions}
        title={t.panelOptions}
        onClick={togglePanelOptions}
      >
        {/* Sliders: adjust this view (the top bar's settings are for the whole app). */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <line x1="4" y1="7" x2="20" y2="7" />
          <line x1="4" y1="17" x2="20" y2="17" />
          <circle cx="9" cy="7" r="2.4" fill="var(--surface)" />
          <circle cx="15" cy="17" r="2.4" fill="var(--surface)" />
        </svg>
      </button>
    ) : null;
  const viewTile = (
    <ViewSwitcher
      views={tabs}
      active={activeTab}
      onSelect={handleTabSelect}
      label={t.viewSwitch}
      extra={panelOptionsButton}
    />
  );
  const viewTileContext = { tile: viewTile, register: registerViewTileSlot };
  const viewLabel = (id: TabId) => tabs.find((x) => x.id === id)?.label ?? id;

  const isBusy = countLoading || trendLoading || concLoading;


  // The corpus line and the window options: at the top as before, or in the search panel in tile mode.
  const corpusSummary =
    corpus.enabled && corpus.size > 0
      ? `${corpus.label} · ${corpus.size.toLocaleString('nb-NO')}`
      : doctype.map((d) => t.doctypeName(d)).join(' + ');
  const searchOptions = (
              <div className="search-options-row">
                <span className="muted" style={{ fontSize: '0.85rem' }}>
                  {activeDialect && (
                    <span className="badge-mode" style={{ marginInlineEnd: '0.45rem' }}>
                      {activeDialect}
                    </span>
                  )}
                  {anyParseError
                    ? t.fixSyntaxHint
                    : parsedList.length > 1
                    ? `${parsedList.length} ${t.expressionsCount}`
                    : parsedList[0]?.predictedModeLabel}
                </span>

                <fieldset className="window-fieldset">
                  <legend className="visually-hidden">{t.windowLabel}</legend>
                  <div className="slider-wrap">
                    <label htmlFor={windowSliderId}>
                      {t.windowLabel}: <strong>{windowSize}</strong>
                    </label>
                    <input
                      id={windowSliderId}
                      type="range"
                      min={1}
                      max={50}
                      value={windowSize}
                      onChange={(e) => setWindowSize(Number(e.target.value))}
                    />
                  </div>
                  <div className="checkbox-inline">
                    <input
                      type="checkbox"
                      id={symmetricCheckId}
                      checked={symmetric}
                      onChange={(e) => setSymmetric(e.target.checked)}
                    />
                    <label htmlFor={symmetricCheckId}>{t.symmetricLabel}</label>
                  </div>
                </fieldset>
                {caseSensitiveAvailable && (
                  <div className="checkbox-inline case-sensitive-option">
                    <input
                      type="checkbox"
                      id={caseCheckId}
                      checked={caseSensitive}
                      onChange={(e) => {
                        setCaseSensitiveWanted(e.target.checked);
                        localStorage.setItem('neo-dhlab-case-sensitive', e.target.checked ? 'on' : 'off');
                      }}
                    />
                    <label htmlFor={caseCheckId}>{t.caseSensitiveLabel}</label>
                    <span className="muted case-sensitive-note">{t.caseSensitiveNote}</span>
                  </div>
                )}
              </div>
  );

  return (
    <PanelOptionsContext.Provider value={panelOptionsContext}>
    <DarkChartsContext.Provider value={isDarkVolume(themeVolume)}>
    <div className="nb-page" data-volume={themeVolume} data-pills="on"
      data-start={!hasSearched ? 'on' : undefined}
    >
      <header className="nb-header">
        <div className="nb-header__wrapper">
          <a
            href="https://www.nb.no/"
            target="_blank"
            rel="noreferrer"
            className="nb-brand-link"
            aria-label="Nasjonalbiblioteket"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 17 24"
              height="22"
              width="16"
              aria-hidden="true"
              className="nb-brand-logo"
            >
              <path d="M1.4 7.8c.6 0 1.1-.5 1.1-1.1s-.5-1-1.1-1C.8 5.7.3 6.2.3 6.8c0 .5.5 1 1.1 1zM12.2 23.7c.6 0 1.1-.5 1.1-1.1 0-.6-.5-1.1-1.1-1.1-.6 0-1.1.5-1.1 1.1 0 .7.5 1.1 1.1 1.1zM4.1.3v19.8h12.6V.3H4.1zm2.7 7.5c-.6 0-1.1-.5-1.1-1.1s.5-1.1 1.1-1.1c.6 0 1.1.5 1.1 1.1s-.5 1.1-1.1 1.1zm5.3 10.6c-.6 0-1.1-.5-1.1-1.1s.5-1.1 1.1-1.1 1.1.5 1.1 1.1-.5 1.1-1.1 1.1zm0-5.3c-.6 0-1.1-.5-1.1-1.1s.5-1.1 1.1-1.1 1.1.5 1.1 1.1-.5 1.1-1.1 1.1zm0-5.3c-.6 0-1.1-.5-1.1-1.1s.5-1.1 1.1-1.1 1.1.5 1.1 1.1-.5 1.1-1.1 1.1z" />
            </svg>
            <span className="nb-brand-main">Nasjonalbiblioteket</span>
            <span className="nb-brand-sub">{t.brandSub}</span>
          </a>

          <div className="header-right">
            {updateAvailable && (
              <button
                type="button"
                className="update-ready-pill"
                onClick={() => window.location.reload()}
              >
                {t.updateAvailableBtn}
              </button>
            )}

            <ServerStatus
              t={t}
              ok={health?.status === 'ok'}
              ms={health?.status === 'ok' ? healthMs : null}
              others={serverLoad?.others ?? null}
              queued={serverLoad?.queued ?? null}
              lastMinute={serverLoad?.lastMinute ?? null}
              extra={
                knownDoctypes.length <= 1 && !doctype.includes('digibok') ? (
                  <p className="server-status-note" title={baseUrl}>
                    {t.doctypeBadge(doctype.join(', '))}
                  </p>
                ) : undefined
              }
            />
            <div className="lang-globe-wrap" title={t.langLabel}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="15"
                height="15"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="globe-icon"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <select
                aria-label={t.langLabel}
                className="lang-select"
                value={uiLang}
                onChange={(e) => handleLangChange(e.target.value as UiLang)}
              >
                {UI_LANG_OPTIONS.map((l) => (
                  <option key={l.code} value={l.code} title={l.label}>
                    {l.short}
                  </option>
                ))}
                {UI_LANG_PLANNED.map((l) => (
                  <option key={l.short} disabled title={`${l.label} (${t.langComing})`}>
                    {l.short} ({t.langComing})
                  </option>
                ))}
              </select>
            </div>
            <ToolPill
              id="settings"
              label={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="19"
                  height="19"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              }
              title={t.pillSettings}
              caret={false}
              className="header-pill header-gear"
              scope="own"
            >
            <select
              aria-label={t.profileLabel}
              title={t.profileLabel}
              className="volume-select"
              value={themeVolume}
              onChange={(e) =>
                handleThemeChange(e.target.value as ThemeVolume)
              }
            >
              <optgroup label={t.profileGroupLight}>
                <option value="nbweb">{t.profileNbWeb}</option>
                <option value="nbweb-band">{t.profileNbWebBand}</option>
                <option value="peach">{t.profilePeach}</option>
                <option value="mix-band">{t.profileMixBand}</option>
                <option value="neutral">{t.profileNeutral}</option>
                <option value="loud">{t.profileLoud}</option>
                <option value="calm">{t.profileCalm}</option>
              </optgroup>
              <optgroup label={t.profileGroupDark}>
                <option value="dark">{t.profileDark}</option>
                <option value="dark-neutral">{t.profileDarkNeutral}</option>
                <option value="dark-loud">{t.profileDarkLoud}</option>
              </optgroup>
              <optgroup label={t.profileGroupMix}>
                <option value="mix-strip">{t.profileMixStrip}</option>
                <option value="mix-night">{t.profileMixNight}</option>
              </optgroup>
            </select>

            <button
              type="button"
              className="info-header-btn"
              onClick={handleOpenChangelog}
              aria-label={t.whatsNewTitle}
              title={t.whatsNewTitle}
            >
              <span aria-hidden="true">✦</span>
              <span>{t.whatsNewBtn}</span>
              {(hasUnreadChangelog || updateAvailable) && (
                <span className="unread-news-dot" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              className="info-header-btn"
              onClick={() => setHelpDialogOpen(true)}
              aria-label={t.helpTitle}
              title={t.helpTitle}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <span>{t.helpBtn}</span>
            </button>


            <button
              type="button"
              className={`info-header-btn cache-toggle ${cacheEnabled ? '' : 'cache-off'}`}
              onClick={handleCacheToggle}
              aria-pressed={cacheEnabled}
              title={t.cacheToggleHint}
            >
              {cacheEnabled ? t.cacheToggleOn : t.cacheToggleOff}
            </button>

            </ToolPill>

          </div>
        </div>
      </header>

      <div className="app-shell">

      {/* KORPUS-KONTEKST */}

      <CorpusBuilder
        open={corpusDialogOpen}
        baseUrl={baseUrl}
        corpus={corpus}
        t={t}
        onCorpusChange={handleCorpusUpdate}
        onClose={() => setCorpusDialogOpen(false)}
        knownDoctypes={knownDoctypes}
        doctype={doctype}
      />

      <HelpDialog
        open={helpDialogOpen}
        t={t}
        onClose={() => setHelpDialogOpen(false)}
        onTryQuery={handleSelectQuery}
      />

      <ChangelogDialog
        open={changelogOpen}
        lang={uiLang}
        t={t}
        updateAvailable={updateAvailable}
        onReloadForUpdate={() => window.location.reload()}
        onClose={() => setChangelogOpen(false)}
      />

      {/* HOVEDARBEIDSFLATE: SØKEFELT ØVERST -> VENSTRE-RAIL + RESULTATPANEL */}
      <main className="main-workspace">
        <div className="tabs">
          {/* Søkefelt øverst i arbeidsflaten */}
          <search className="inline-search-bar" aria-label="Søk i valgt modus">
            <form onSubmit={handleFormSubmit} className="command-form" data-searched={hasSearched ? 'true' : 'false'}>
              {!hasSearched && (
                <>
                  <h1 className="composer-hello">{t.startPrompt}</h1>
                  <p className="composer-hint muted">{t.wordListStartHint}</p>
                </>
              )}
              {groupUpload && (
                <GroupUploadDialog
                  t={t}
                  fileName={groupUpload.fileName}
                  table={groupUpload.table}
                  maxGroups={MAX_COMPARE}
                  busy={groupUploadBusy}
                  error={groupUploadError}
                  onClose={() => setGroupUpload(null)}
                  onBuild={(column, groups) => void buildGroupCorpora(column, groups)}
                />
              )}
              {composerSheet && (
                <DialogPanel title={t.windowLabel} closeLabel={t.closeBtn} onClose={closeComposerSheet} className="composer-sheet">
                  {searchOptions}
                </DialogPanel>
              )}
              <div className="omnibox-wrapper">
                <label htmlFor={searchInputId} className="visually-hidden">
                  Søkeuttrykk
                </label>
                <div className="omnibox-container composer-box">
                  <input
                    id={searchInputId}
                    name="q"
                    type="search"
                    className="omnibox-input"
                    value={queryText}
                    placeholder={t.searchPlaceholder}
                    // The app keeps its own history (▽); the browser's autofill tinted the field blue.
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="search"
                    onChange={(e) => {
                      setQueryText(e.target.value);
                      setSearchCaret(e.target.selectionStart);
                      setSuggestIndex(0);
                      setSuggestClosed(false);
                    }}
                    onSelect={(e) => setSearchCaret((e.target as HTMLInputElement).selectionStart)}
                    onBlur={() => setSearchCaret(null)}
                    onKeyDown={(e) => {
                      if (!wordListToken || suggestClosed) return;
                      const n = wordListMatches.length + 1;
                      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        setSuggestIndex((i) => (i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n);
                      } else if (e.key === 'Enter' || e.key === 'Tab') {
                        // Enter on a finished name searches as usual.
                        const exact = wordListMatches.some((m) => m.handle === wordListToken.partial);
                        if (e.key === 'Enter' && exact && suggestIndex < wordListMatches.length) return;
                        e.preventDefault();
                        if (suggestIndex < wordListMatches.length) pickWordList(wordListMatches[suggestIndex]);
                        else {
                          setSuggestClosed(true);
                          openWordLists();
                        }
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        setSuggestClosed(true);
                      }
                    }}
                    onPaste={(e) => {
                      // A corpus shared as text («Del» without a share sheet) becomes the corpus, not the query.
                      const pasted = corpusFromPastedText(e.clipboardData.getData('text'));
                      if (!pasted) return;
                      e.preventDefault();
                      setCorpusUploading(true);
                      setCorpusUploadError(null);
                      importPastedCorpus(baseUrl, pasted, t.corpusBadge)
                        .then((c) => handleCorpusUpdate(c))
                        .catch((err) => setCorpusUploadError(err instanceof Error ? err.message : String(err)))
                        .finally(() => setCorpusUploading(false));
                    }}
                  />
                  {searchGuard && (
                    <div className="search-guard" role="alert">
                      <span>{t.searchGuardNote(searchGuard.n)}</span>
                      {/@[\p{L}\p{N}_]/u.test(searchGuard.q) && (
                        <button type="button" className="btn-tiny" onClick={() => handleSelectQuery(asOneGroup(searchGuard.q))}>
                          {t.searchGuardGroup}
                        </button>
                      )}
                      <button type="button" className="btn-tiny" onClick={() => handleSelectQuery(searchGuard.q, true)}>
                        {t.searchGuardRun}
                      </button>
                      <button
                        type="button"
                        className="search-guard-close"
                        aria-label={t.closeBtn}
                        title={t.closeBtn}
                        onClick={() => setSearchGuard(null)}
                      >
                        ×
                      </button>
                    </div>
                  )}
                  {wordListToken && !suggestClosed && (
                    <WordListSuggest
                      t={t}
                      id={`${searchInputId}-lists`}
                      matches={wordListMatches}
                      at={wordListToken.at}
                      active={suggestIndex}
                      onPick={pickWordList}
                      onOpenView={() => {
                        setSuggestClosed(true);
                        openWordLists();
                      }}
                    />
                  )}

                    <div className="composer-tools">
                      <button
                        type="button"
                        className="composer-icon composer-upload"
                        aria-label={corpusUploading ? t.uploadingCorpus : t.uploadCorpusBtn}
                        title={corpusUploading ? t.uploadingCorpus : t.uploadCorpusBtn}
                        aria-busy={corpusUploading}
                        disabled={corpusUploading}
                        onClick={() => corpusFileRef.current?.click()}
                      >
                        {corpusUploading ? (
                          <span className="spinner-mini" aria-hidden="true" />
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            width="22"
                            height="22"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            aria-hidden="true"
                          >
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                          </svg>
                        )}
                      </button>
                      <input
                        ref={corpusFileRef}
                        type="file"
                        accept={CORPUS_FILE_ACCEPT}
                        className="visually-hidden"
                        tabIndex={-1}
                        aria-hidden="true"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleCorpusFile(f);
                        }}
                      />
                      <button
                        type="button"
                        className="composer-chip composer-chip-corpus"
                        aria-expanded={activeTab === 'corpusmap'}
                        // The corpus chip opens the corpus map: corpora, families and comparisons are all chosen there.
                        onClick={openCorpusMap}
                      >
                        {/* A comparison only applies to counts and trends; the other views use the single corpus. */}
                        {compareActive && (activeTab === 'overview' || activeTab === 'trends') ? (
                          <>
                            <span className="pill-label">{t.compareChip}</span>
                            <span className="pill-value compare-chip-value" title={compareCorpora.map((c) => c.label).join(' · ')}>
                              {compareCorpora.map((c) => (
                                <span
                                  key={c.id}
                                  className="compare-swatch"
                                  style={{ background: themedColor(c.color, isDarkVolume(themeVolume)) }}
                                  aria-hidden="true"
                                />
                              ))}
                              {t.compareChipValue(compareCorpora.length)}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="pill-label">{t.corpusBadge}</span>
                            <span className="pill-value">{corpusSummary}</span>
                          </>
                        )}
                      </button>
                      {/* ▾ beside the chip: flip between the last corpora without opening the corpus sheet. */}
                      {!(compareActive && (activeTab === 'overview' || activeTab === 'trends')) && (
                        <QuickCorpusPicker
                          t={t}
                          recent={recentCorpora}
                          starters={quickStarters}
                          activeToken={corpus.enabled ? corpus.corpusToken : null}
                          wholeLabel={t.wholeCollection}
                          unitOf={(c) => t.doctypeName(corpusDoctypeOf(c)[0]).toLowerCase()}
                          onPick={(c) =>
                            handleCorpusUpdate(
                              c
                                ? { ...c, filterIds: [], doctype: corpusDoctypeOf(c) }
                                : {
                                    enabled: false,
                                    label: t.resetCorpus,
                                    corpusToken: null,
                                    filterIds: [],
                                    size: 0,
                                    sourceDescription: '',
                                  },
                            )
                          }
                        />
                      )}
                      <button
                        type="button"
                        className="composer-chip"
                        aria-expanded={composerSheet === 'window'}
                        onClick={() => toggleComposerSheet('window')}
                      >
                        <span className="pill-label">{t.windowLabel}</span>
                        <span className="pill-value" title={symmetric ? t.symmetricLabel : undefined}>
                          {symmetric ? `±${windowSize}` : windowSize}
                        </span>
                        {caseSensitive && (
                          <span className="pill-value" title={t.caseSensitiveLabel}>
                            Aa
                          </span>
                        )}
                      </button>
                      <span className="composer-spacer" />
                      <button
                        type="button"
                        className="composer-icon history-dropdown-btn"
                        aria-label={t.recentSearches}
                        aria-expanded={historyOpen}
                        title={t.recentSearches}
                        onClick={() => setHistoryOpen((v) => !v)}
                      >
                        <svg className="history-triangle" viewBox="0 0 16 14" aria-hidden="true">
                          <path d="M2 2.5 H14 L8 11.5 Z" />
                        </svg>
                      </button>
                      <button
                        type="submit"
                        className="composer-send"
                        disabled={isBusy || parsedList.length === 0 || Boolean(anyParseError)}
                        aria-label={isBusy ? t.searchingBtn : t.searchBtn}
                        title={t.searchBtn}
                      >
                        {isBusy ? (
                          <span className="spinner composer-spinner" aria-hidden="true" />
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            width="26"
                            height="26"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M19 5v6a4 4 0 0 1-4 4H5" />
                            <path d="M9.5 10.5 5 15l4.5 4.5" />
                          </svg>
                        )}
                      </button>
                    </div>
                </div>

                {corpusUploadError && (
                  <div
                    role="alert"
                    className="error-banner"
                    style={{ marginBlockStart: '0.5rem', fontSize: '0.875rem' }}
                  >
                    {corpusUploadError}
                  </div>
                )}

                {anyParseError && (
                  <div
                    role="alert"
                    className="error-banner"
                    style={{ marginBlockStart: '0.5rem', fontSize: '0.875rem' }}
                  >
                    {anyParseError}
                  </div>
                )}

                {/* Dropdown med siste søk fra localStorage */}
                {historyOpen && (
                  <div className="history-menu" role="listbox" aria-label={t.recentSearchesHeader}>
                    <div className="history-menu-header">
                      <span>{t.recentSearchesHeader}</span>
                      <button
                        type="button"
                        className="btn-tiny"
                        onClick={() => setHistoryOpen(false)}
                      >
                        {t.closeBtn}
                      </button>
                    </div>
                    {recentQueries.map((rq) => (
                      <button
                        key={rq}
                        type="button"
                        className="history-item-btn"
                        onClick={() => handleSelectQuery(rq)}
                      >
                        <code>{rq}</code>
                      </button>
                    ))}
                  </div>
                )}
              </div>

            </form>
          </search>

          {/* The active panel; the view is changed from the tile in its own top row. */}
          <ViewTileContext.Provider value={viewTileContext}>
          <div className="workbench-body" ref={trackResultsArea}>
            <div className="workbench-panel-area">
              {/* One options dialog for the view; every option pill of the panel adds a section to its body. */}
              <div className="panel-options-host">
                {panelOptionsOpen && panelOptionPills > 0 && (
                  <DialogPanel
                    title={t.panelOptions}
                    closeLabel={t.closeBtn}
                    onClose={closePanelOptions}
                    className="panel-options-dialog"
                  >
                    <div className="panel-options-sections" ref={setPanelOptionsHost} />
                  </DialogPanel>
                )}
              </div>
              {viewTileSlots === 0 && <div className="panel-head">{viewTile}</div>}
              {serverBusy && (
                <div role="status" aria-live="polite" className="server-busy-banner">
                  <span className="spinner" aria-hidden="true" />
                  {serverBusy.reason === 'warming' ? t.serverWarming : t.serverBusy(serverBusy.waitS)}
                </div>
              )}
              {/* Aktiv fane-resultat */}
              {activeTab === 'overview' && (
                <div role="region" aria-label={viewLabel('overview')}>
                  {compareActive ? (
                    <CompareView
                      t={t}
                      kind="count"
                      list={compareLists.count}
                      corpora={compareCorpora}
                      counts={compareCounts}
                      totals={compareTotals}
                      trends={compareTrends}
                      loading={compareLoading}
                      error={compareError}
                    />
                  ) : (
                  <OverviewTab
                    baseUrl={baseUrl}
                    items={countItems}
                    pendingQueries={pendingCountQueries}
                    corpus={corpus}
                    loading={countLoading}
                    error={countError}
                    t={t}
                    onFetchConcordanceFor={(targetParsed) => {
                      setSelectedConcQuery(targetParsed);
                      setActiveTab('concordance');
                      void executeConcordanceSearch(targetParsed, concOptions, corpus);
                    }}
                    onSelectQuery={handleSelectQuery}
                    onSwitchTab={handleTabSelect}
                  />
                  )}
                </div>
              )}

              {activeTab === 'concordance' && (
                <div role="region" aria-label={viewLabel('concordance')}>
                  <ConcordanceView
                    queryText={activeConcParsed.raw}
                    parsed={activeConcParsed}
                    parsedList={submittedDispParsedList}
                    onSelectParsed={(p) => {
                      setSelectedConcQuery(p);
                      void executeConcordanceSearch(p, concOptions, corpus);
                    }}
                    data={concData}
                    metadataById={metadataById}
                    clientMs={concMs}
                    loading={concLoading}
                    error={concError}
                    limit={concOptions.limit}
                    before={concOptions.before}
                    after={concOptions.after}
                    t={t}
                    onOptionsChange={setConcOptions}
                    onFetch={() =>
                      void executeConcordanceSearch(activeConcParsed, concOptions, corpus)
                    }
                    onOpenDispersionForBook={(dhlabid) => {
                      setSubmittedDispParsedList(parsedList);
                      setDispersionBookIds((prev) =>
                        prev.includes(dhlabid)
                          ? prev
                          : [dhlabid, ...prev].slice(0, 10)
                      );
                      setActiveTab('dispersion');
                    }}
                  />
                </div>
              )}

              {activeTab === 'collocations' && (
                <div role="region" aria-label={viewLabel('collocations')}>
                  <CollocationsView
                    t={t}
                    baseUrl={baseUrl}
                    corpus={corpus}
                    parsed={activeCollParsed}
                    parsedList={submittedDispParsedList}
                    onSelectParsed={(p) => setSelectedCollQuery(p)}
                    wordLists={wordLists}
                    onSaveWordList={(list) => {
                      setWordLists((prev) => [...prev, list]);
                      try {
                        localStorage.setItem('neo-dhlab-wordlist-selected', list.id);
                      } catch {
                        // ignore storage errors
                      }
                    }}
                    onOpenWordLists={openWordLists}
                    parts={compareActive ? compareCorpora : undefined}
                    onInspectInConcordance={(collocateWord) => {
                      const baseTerm =
                        activeCollParsed.anchorWord ??
                        activeCollParsed.terms[0]?.replace(/^\^/, '') ??
                        '';
                      const pairQuery = baseTerm
                        ? `^${baseTerm} ${collocateWord}`
                        : collocateWord;
                      const nextParsed = withCaseSensitive(
                        parseMultiSearchQuery(pairQuery, windowSize, symmetric),
                        caseSensitive
                      )[0];
                      if (nextParsed) {
                        setSelectedConcQuery(nextParsed);
                        setActiveTab('concordance');
                        void executeConcordanceSearch(
                          nextParsed,
                          concOptions,
                          corpus
                        );
                      }
                    }}
                  />
                </div>
              )}

              {activeTab === 'trends' && (
                <div role="region" aria-label={viewLabel('trends')}>
                  {trendError && (
                    <div className="panel-inner">
                      <div role="alert" className="error-banner">
                        {trendError}
                      </div>
                    </div>
                  )}
                  {compareActive ? (
                    <CompareView
                      t={t}
                      kind="trend"
                      list={compareLists.trend}
                      corpora={compareCorpora}
                      counts={compareCounts}
                      totals={compareTotals}
                      trends={compareTrends}
                      loading={compareLoading}
                      error={compareError}
                      bucket={compareShownBucket}
                      gaps={trendGaps}
                      periodControl={periodControlFor(!compareCorpora.every((c) => c.doctype.includes('digavis')))}
                    />
                  ) : (
                    <TrendChart
                      seriesList={trendView.series}
                      pendingQueries={pendingTrendQueries}
                      loading={trendLoading}
                      t={t}
                      periods={trendView.periods}
                      onViewChange={newsTrend ? handleTrendView : undefined}
                      onZoomOut={autoResolution ? handleTrendZoomOut : undefined}
                      viewRange={trendViewRange}
                      resolutionTiles={trendTiles}
                      fullPeriod={
                        trendDetail && trendBaseRange
                          ? { from: trendBaseRange.label[0], to: trendBaseRange.label[1] }
                          : undefined
                      }
                      periodControl={periodControlFor(!newsTrend)}
                      sliceCorpus={{ corpusLabel: corpus.enabled ? corpus.label : t.wholeCollectionOf(doctype[0] ?? 'digibok'), make: makeSliceCorpus }}
                    />
                  )}
                </div>
              )}

              {activeTab === 'dispersion' && (
                <div role="region" aria-label={viewLabel('dispersion')}>
                  <DispersionView
                    t={t}
                    baseUrl={baseUrl}
                    corpus={corpus}
                    parsedList={submittedDispParsedList}
                    selectedBookIds={dispersionBookIds}
                    onSelectedBookIdsChange={setDispersionBookIds}
                    knownMetadata={metadataById}
                    onNewMetadata={mergeMetadataRows}
                    candidateBookIdsFromConcordance={
                      concData
                        ? Array.from(new Set(concData.rows.map((r) => r.dhlabid)))
                        : []
                    }
                  />
                </div>
              )}

              {activeTab === 'wordlists' && (
                <div role="region" aria-label={viewLabel('wordlists')}>
                  <WordListsView t={t} lists={wordLists} onChange={setWordLists} />
                </div>
              )}

              {activeTab === 'corpusmap' && (
                <div role="region" aria-label={viewLabel('corpusmap')}>
                  <CorpusMap
                    t={t}
                    baseUrl={baseUrl}
                    nodes={mapNodes}
                    activeId={mapActiveId}
                    onActivate={(n) => {
                      if (n.id.startsWith(WHOLE_COLLECTION_PREFIX)) {
                        chooseDoctype(n.choice.doctype);
                        leaveCorpusMap(WHOLE_COLLECTION);
                      } else {
                        // Keep the saved type as it is: an unknown type must not be stored as «books».
                        const sc = savedCorpora.find((x) => x.id === n.id);
                        leaveCorpusMap(sc ? { ...n.choice.corpus, doctype: sc.doctype } : n.choice.corpus);
                      }
                    }}
                    onBuild={() => setCorpusDialogOpen(true)}
                    onShare={(n) =>
                      shareCorpusNow({
                        label: n.choice.label,
                        size: n.choice.corpus.size,
                        corpusToken: n.choice.corpus.corpusToken!,
                        doctype: n.choice.doctype,
                      })
                    }
                    onDownload={(n) =>
                      downloadCorpusToken({ label: n.choice.label, size: n.choice.corpus.size, corpusToken: n.choice.corpus.corpusToken! })
                    }
                    onRename={(n, label) => renameCorpus(n.id, n.choice.corpus.corpusToken ?? null, label)}
                    onRemove={(n) => removeSavedCorpus(n.id)}
                    savedCount={savedCorpora.length}
                    savedMax={SAVED_CORPORA_MAX}
                    lang={uiLang}
                    onBack={mapReturn ? () => leaveCorpusMap() : undefined}
                    onExport={exportCorpora}
                    onImport={importCorpora}
                    firstNote={mapNote}
                    families={families}
                    onFamilyCreate={createFamily}
                    onFamilyChange={(id, patch) =>
                      updateFamilies((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)))
                    }
                    onFamilyDissolve={(id) => updateFamilies((prev) => prev.filter((f) => f.id !== id))}
                    onFamilyCompare={compareFamily}
                    onCreate={(c) =>
                      saveCorpusEntry({
                        label: c.label,
                        corpusToken: c.corpusToken,
                        size: c.size,
                        sourceDescription: c.label,
                        doctype: c.doctype,
                        parents: c.parents,
                        op: c.op,
                      })
                    }
                  />
                </div>
              )}

              {activeTab === 'inspect' && (
                <div role="region" aria-label={viewLabel('inspect')}>
                  <InspectCorpusView
                    t={t}
                    baseUrl={baseUrl}
                    corpus={corpus}
                    parsedList={submittedDispParsedList}
                    doctypeKey={doctype.join(',')}
                    doctype={doctype}
                    onCorpusChange={handleCorpusUpdate}
                    onCorpusSave={(c) => saveCorpusEntry(c)}
                  />
                </div>
              )}
            </div>
          </div>
          </ViewTileContext.Provider>
        </div>
      </main>
      </div>
    </div>
    </DarkChartsContext.Provider>
    </PanelOptionsContext.Provider>
  );
};
