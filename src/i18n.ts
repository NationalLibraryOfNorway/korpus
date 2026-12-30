import { NN_STRINGS } from './i18n-nn';

export type UiLang = 'no' | 'nn' | 'en';

export const UI_LANG_OPTIONS: { code: UiLang; label: string; short: string }[] = [
  { code: 'no', label: 'Norsk bokmål', short: 'NOB' },
  { code: 'nn', label: 'Norsk nynorsk', short: 'NNO' },
  { code: 'en', label: 'English', short: 'ENG' },
];

/** Languages planned for the interface: shown in the language menu, not selectable yet. */
export const UI_LANG_PLANNED: { label: string; short: string }[] = [
  { label: 'Davvisámegiella', short: 'SME' },
];

export interface UiStrings {
  brandSub: string;
  profileCalm: string;
  profilePeach: string;
  profileNbWeb: string;
  profileNbWebBand: string;
  profileDark: string;
  profileNeutral: string;
  profileLoud: string;
  profileDarkNeutral: string;
  profileDarkLoud: string;
  profileMixBand: string;
  profileMixStrip: string;
  profileMixNight: string;
  profileLabel: string;
  pillSettings: string;
  pillOptions: string;
  serverStatusTitle: string;
  serverResponse: string;
  serverNoAnswer: string;
  serverOthersLabel: string;
  serverQueuedLabel: string;
  serverLastMinuteLabel: string;
  serverStatusNote: string;
  langComing: string;
  uploadCorpusBtn: string;
  uploadingCorpus: string;
  uploadNoIds: (file: string) => string;
  groupUploadTitle: (file: string) => string;
  groupUploadHint: string;
  groupUploadColumn: string;
  groupUploadValues: (n: number) => string;
  groupUploadOther: string;
  groupUploadUnknown: string;
  groupUploadMake: (n: number) => string;
  groupUploadBusy: string;
  groupUploadSkip: string;
  trendFillAuto: (n: number) => string;
  startPrompt: string;
  viewSwitch: string;
  panelOptions: string;
  serverOthers: (n: number) => string;
  serverQueued: (n: number) => string;
  serverLoadTitle: (others: number, queued: number, perMinute: number) => string;
  profileGroupLight: string;
  profileGroupDark: string;
  profileGroupMix: string;
  whatsNewBtn: string;
  whatsNewTitle: string;
  updateAvailableBtn: string;
  helpBtn: string;
  helpGuideLink: string;
  /** The guide's page: Bokmål (also for Nynorsk) or English. */
  helpGuideHref: string;
  corpusBadge: string;
  compareChip: string;
  compareChipValue: (n: number) => string;
  wholeCollection: string;
  booksUnit: string;
  bookSingularUnit: string;
  wordsUnit: string;
  resetCorpus: string;
  tabCounts: string;
  tabConcordance: string;
  tabCollocations: string;
  tabTrends: string;
  tabDispersion: string;
  tabDocuments: string;
  tabCorpusMap: string;
  tabWordLists: string;
  wordListCount: (n: number) => string;
  wordListNew: string;
  wordListNewName: string;
  wordListUpload: string;
  wordListEmpty: string;
  wordListFormatTitle: string;
  wordListFormat: string;
  wordListEntries: (n: number) => string;
  wordListKind: (k: 'words' | 'forms' | 'weighted' | 'expressions') => string;
  wordListName: string;
  wordListUsage: string;
  wordListUsageEach: string;
  wordListUsageGroup: string;
  wordListUsageGroupPart: string;
  unionNotHere: string;
  wordListUsageEntry: string;
  wordListClash: (h: string) => string;
  wordListEntriesLabel: string;
  wordListSource: (kind: string, corpus?: string, query?: string, measure?: string) => string;
  wordListPreview: string;
  wordListDownload: string;
  wordListDownloadAll: string;
  wordListDownloadTsv: string;
  wordListDownloadTsvTitle: string;
  wordListBadJson: (file: string) => string;
  listEvalEntry: string;
  listEvalEntryAll: string;
  listEvalInQuery: (n: number, words: string) => string;
  wordListDelete: string;
  wordListDeleteConfirm: string;
  wordListCancel: string;
  wordListNoneMatch: string;
  wordListOpenView: string;
  listEvalAgainst: string;
  listEvalNone: string;
  listEvalK: string;
  listEvalOnly: string;
  listEvalNote: (measure: string) => string;
  listEvalFound: (found: number, entries: number) => string;
  listEvalTop: (n: number, k: number) => string;
  listEvalTopTitle: string;
  listEvalPrecision: string;
  listEvalPrecisionTitle: string;
  listEvalRecall: string;
  listEvalRecallTitle: string;
  listEvalMedian: (rank: number) => string;
  listEvalWeight: (share: string, k: number) => string;
  listEvalWeightTitle: string;
  listEvalRhoTitle: string;
  listEvalMissing: (n: number) => string;
  listEvalOnListTitle: string;
  collPartMeasureLower: string;
  collBundle: string;
  collBundleTitle: string;
  collPartTitle: string;
  collPartEmpty: string;
  collPartWhole: string;
  collPartByParts: (n: number) => string;
  collPartMeasure: string;
  collPartTop: string;
  collPartShare: string;
  collPartSpread: string;
  collPartSpreadTitle: string;
  collPartMean: string;
  collPartRunning: (done: number, n: number) => string;
  collPartNote: (rows: number, n: number) => string;
  collPartSizeWarn: (measure: string) => string;
  searchGuardNote: (n: number) => string;
  searchGuardGroup: string;
  searchGuardRun: string;
  collSaveOpen: string;
  collSaveTitle: string;
  collSaveDefaultName: (query: string) => string;
  collSaveTop: string;
  collSaveMeasure: string;
  collSaveSide: string;
  collSaveSideBoth: string;
  collSaveSideBefore: string;
  collSaveSideAfter: string;
  collSaveNote: (n: number, measure: string) => string;
  collSaveButton: string;
  collSaveDone: (handle: string) => string;
  wordListStartHint: string;
  concPageBtn: string;
  concPageBtnTitle: string;
  concPageFinding: string;
  concPageNotFound: string;
  concPageClosed: string;
  concPageCutOnly: string;
  concPageAlt: (hit: string) => string;
  concPageOpenNb: string;
  concPageSteps: string;
  concPagePrev: string;
  concPageNext: string;
  concPageOf: (n: number, total: number, phrase: string) => string;
  concPageTilereflow: string;
  bookReaderTitle: (title: string) => string;
  bookReaderNewTab: string;
  bookReaderAdd: string;
  bookReaderAddTitle: string;
  corpusMapBuild: string;
  corpusMapShare: string;
  corpusMapBuildPetal: string;
  corpusMapContent: string;
  corpusMapContentHint: string;
  corpusMapContentNote: string;
  corpusMapShareHint: string;
  corpusMapBack: string;
  corpusMapUse: string;
  corpusMapRename: string;
  corpusMapRenameSave: string;
  corpusMapRenamed: (label: string) => string;
  corpusMapRemove: string;
  corpusMapRemoveAsk: (label: string) => string;
  corpusMapRemoved: (label: string) => string;
  peptidesLabel: string;
  peptideDedupName: string;
  peptideDedupHint: string;
  peptideDedupAbout: string[];
  dedupSuffix: string;
  dedupTitle: (label: string) => string;
  dedupBooksOnly: string;
  dedupTooLarge: (max: string) => string;
  dedupReading: (read: string, size: string) => string;
  dedupEditions: string;
  dedupKeepNewest: string;
  dedupKeepOldest: string;
  dedupSummary: (before: string, after: string) => string;
  dedupSameUrn: (n: string) => string;
  dedupEditionsRemoved: (n: string, titles: string) => string;
  dedupGroupYears: (years: string, kept: number) => string;
  dedupNone: string;
  dedupUnread: (n: string) => string;
  peptidePeriodsName: string;
  peptidePeriodsHint: string;
  peptidePeriodsAbout: string[];
  peptideGatherName: string;
  peptideGatherHint: string;
  peptideGatherAbout: string[];
  gatherIn: (label: string, n: number) => string;
  gatherOut: (label: string) => string;
  gatherRemove: string;
  gatherTotal: (size: string) => string;
  gatherNeedsTwo: string;
  gatherNameLabel: string;
  gatherOff: string;
  periodsTitle: (label: string) => string;
  periodsReading: string;
  periodsNoYears: string;
  periodsMode: string;
  periodsModeYears: string;
  periodsModeEqual: string;
  periodsStep: string;
  periodsParts: string;
  periodsFrom: string;
  periodsTo: string;
  periodsSummary: (n: number) => string;
  periodsUndated: (n: string) => string;
  periodsTooMany: (n: number, max: number) => string;
  periodsPushOut: (n: number, max: number) => string;
  periodsNameLabel: string;
  periodsMake: (n: number) => string;
  periodsMaking: (done: number, total: number) => string;
  periodsCreated: (n: number, label: string) => string;
  periodsFamilyName: (label: string) => string;
  peptidePressName: string;
  peptidePressHint: string;
  peptidePressAbout: string[];
  pressTitle: (label: string) => string;
  pressNotNews: string;
  pressScheme: string;
  pressCounting: (done: number, total: number) => string;
  pressRestNote: string;
  pressNone: string;
  pressNameLabel: string;
  familyLabel: string;
  familyPicked: (n: number) => string;
  familyDefaultName: (n: number) => string;
  familyMake: string;
  familyCreated: (label: string) => string;
  familyCompareFirst: (n: number) => string;
  familyDissolved: (label: string) => string;
  familyJoined: (corpus: string, family: string) => string;
  familyParts: (n: number) => string;
  familyPartsHint: string;
  familyExplode: string;
  familyCollapse: string;
  familyDelete: string;
  familyDeleteAsk: (label: string, n: number) => string;
  familyDeleteOnly: string;
  familyDeleteAll: string;
  familyDeletedAll: (label: string, n: number) => string;
  corpusMapHide: string;
  corpusMapHiddenNote: (label: string) => string;
  corpusMapShelf: string;
  corpusMapShelfEmpty: string;
  corpusMapResetHeights: string;
  corpusMapFocus: string;
  corpusMapFocusOn: (label: string) => string;
  corpusMapShowAll: string;
  corpusBundle: string;
  corpusBundleHint: string;
  corpusBundleAll: (n: number) => string;
  corpusBundleShown: (n: number) => string;
  corpusBundleImport: string;
  corpusBundleImportHint: string;
  corpusBundleSaved: (corpora: number, families: number, mb: number) => string;
  corpusBundleRead: (corpora: number, families: number, known: number) => string;
  corpusBundleNoRoom: (n: number, room: number, max: number) => string;
  corpusBundleNotReady: string;
  corpusBundleElsewhere: string;
  corpusBundleProblem: Record<'not-a-bundle' | 'newer-version' | 'too-big', string>;
  corpusMapLayout: string;
  corpusMapGraph: string;
  corpusMapGrid: string;
  corpusMapSort: string;
  corpusMapSortName: string;
  corpusMapSortSize: string;
  corpusMapSortAsc: string;
  corpusMapSortDesc: string;
  corpusMapSortTurn: string;
  corpusMapUnhide: (label: string) => string;
  corpusMapStretch: string;
  corpusMapResetScale: string;
  corpusMapView: string;
  corpusMapViews: string;
  corpusMapViewAll: string;
  corpusMapHidden: (n: number) => string;
  corpusMapViewDelete: (name: string) => string;
  corpusMapViewFilter: string;
  corpusMapViewShowAll: string;
  corpusMapViewShowNone: string;
  corpusMapViewName: string;
  corpusMapViewSave: string;
  corpusMapField: Record<'authors' | 'year' | 'subjects' | 'literaryform' | 'lang_doc' | 'publisher' | 'ddc' | 'title' | 'city' | 'weekday', string>;
  corpusMapCountingShort: string;
  corpusMapNoDocs: string;
  corpusMapMake: (n: string) => string;
  corpusMapFrom: string;
  corpusMapTo: string;
  corpusMapCount: string;
  corpusMapTypeHint: string;
  corpusMapMillions: (n: string) => string;
  corpusMapCombineTitle: string;
  corpusMapCounting: string;
  corpusMapOpName: { or: string; and: string; minus: (first: string, second: string) => string };
  corpusMapNameLabel: string;
  corpusMapSave: string;
  corpusMapEmpty: string;
  corpusMapCreated: (label: string, size: number) => string;
  docsEmptyHint: string;
  docsExprLabel: string;
  docsNewSample: string;
  docsLayoutLabel: string;
  docsLayoutList: string;
  docsLayoutCovers: string;
  docsLayoutClusters: string;
  presetCorporaHeader: string;
  recentCorporaHeader: string;
  quickCorpusLabel: string;
  quickCorpusEmpty: string;
  presetCorpusLabel: (id: string) => string;
  docsClusterCount: string;
  docsClustering: string;
  docsClusterHead: (n: number) => string;
  docsClusterMake: string;
  compareLayoutLabel: string;
  compareLayoutByWord: string;
  compareLayoutByCorpus: string;
  compareLayoutHeatmap: string;
  compareHeatTime: string;
  compareHeatTotal: string;
  compareHeatExpr: string;
  compareHeatCell: (expr: string, corpus: string, period: string, perMillion: number, hits: number) => string;
  /** `unit`: the plural of the period (years by default). */
  compareHeatTimeNote: (bin: number, outer: 'word' | 'corpus', unit?: string) => string;
  trendBucketPlural: Record<'month' | 'week' | 'day', string>;
  compareHeatTotalNote: (outer: 'word' | 'corpus') => string;
  compareHeatCorpus: string;
  compareLayoutLines: string;
  comparePanelView: string;
  compareHeatOuterLabel: string;
  compareHeatOuterWord: string;
  compareHeatOuterCorpus: string;
  docsClusterSaved: string;
  docsCorpusSaved: (label: string, size: number) => string;
  docsTypicality: (sim: number) => string;
  docsCorpusClusterLabel: (expr: string, words: string[]) => string;
  docsClustersNote: (docs: number, cols: number, seconds: number) => string;
  docsClustersUnassigned: (n: number) => string;
  docsNoCover: string;
  docsMakeAll: (n: number) => string;
  docsMakePicked: (n: number) => string;
  docsClearPicks: string;
  docsPick: (title: string) => string;
  docsMaking: string;
  docsCorpusAllLabel: (expr: string, within: string | null) => string;
  docsCorpusPickedLabel: (expr: string, n: number) => string;
  docsCorpusMade: (label: string, size: number) => string;
  docsLoading: string;
  docsSummary: (docs: number, shown: number) => string;
  docsTiming: (total: number, pool: number, metadata: number) => string;
  docsNone: string;
  docsNote: string;
  searchPlaceholder: string;
  recentSearches: string;
  recentSearchesHeader: string;
  closeBtn: string;
  searchBtn: string;
  searchingBtn: string;
  countingStatus: string;
  trendLoadingStatus: string;
  windowLabel: string;
  symmetricLabel: string;
  trendPeriodLabel: string;
  trendBucket: Record<'auto' | 'year' | 'month' | 'week' | 'day', string>;
  trendAutoHint: string;
  trendYearsOnly: string;
  trendBucketPoint: Record<'month' | 'week' | 'day', string>;
  trendWeekLabel: (firstDay: string) => string;
  trendPeriodFrom: string;
  trendPeriodTo: string;
  trendPeriodApply: string;
  trendPeriodNote: string;
  trendSmooth: (n: number, bucket: 'month' | 'week' | 'day') => string;
  trendGapsLabel: string;
  trendGaps: Record<'dense' | 'calendar', string>;
  trendGapsHint: Record<'dense' | 'calendar', string>;
  trendTooManyPeriods: string;
  caseSensitiveLabel: string;
  caseSensitiveNote: string;
  expressionsCount: string;
  fixSyntaxHint: string;
  hitsLabel: string;
  booksWithHitsLabel: string;
  responseTimeLabel: string;
  coverageLabel: string;
  intensityLabel: string;
  hitsPerBook: string;
  downloadExcel: string;
  showAsTrends: string;
  comparePairBtn: string;
  compareSpansBtn: string;
  comparingBtn: string;
  resultsCountHeader: string;
  colExpression: string;
  colCountMode: string;
  colHits: string;
  colBooks: string;
  colCoverage: string;
  colIntensity: string;
  colTime: string;
  colConcordance: string;
  showBtn: string;
  useThisQuery: string;
  metricPpm: string;
  metricCohort: string;
  metricCoverage: string;
  metricIntensity: string;
  metricClumping: string;
  metricTotal: string;
  metricCumulative: string;
  smoothingLabel: string;
  smooth1: string;
  smooth3: string;
  smooth5: string;
  smooth11: string;
  showNumbers: string;
  hideNumbers: string;
  calculatingLabel: string;
  yearLabel: string;
  noTrendData: string;
  curveStyleBtn: string;
  curveThicknessLabel: string;
  pointSizeLabel: string;
  fontSizeLabel: string;
  curveAlphaLabel: string;
  curveFillLabel: string;
  curveResetBtn: string;
  exprLabel: string;
  linesCountLabel: string;
  refetchBtn: string;
  fetchingBtn: string;
  loadingConcordance: string;
  colBook: string;
  colLeft: string;
  colHit: string;
  colRight: string;
  colArc: string;
  arcBtnLabel: string;
  arcBtnTitle: (title: string) => string;
  linesFromBooks: (lines: number, books: number) => string;
  // Collocations
  collDirLabel: string;
  collDirBoth: (w: number) => string;
  collDirSplit: (w: number) => string;
  collDirBefore: (w: number) => string;
  collDirAfter: (w: number) => string;
  collWinLabel: string;
  collSampleLabel: string;
  collPerBookLabel: string;
  collPerBook1: string;
  collPerBookN: (n: number) => string;
  collFoldLabel: string;
  collHidePunctLabel: string;
  collExpectedServer: string;
  collExpectedServerHint: string;
  collRefLoading: string;
  collRefNote: string;
  collRefNeedsFold: string;
  collRefError: string;
  collTfidfTitle: string;
  collLocalScore: string;
  collLocalScoreTitle: string;
  collLocalRatio: string;
  collLocalRatioTitle: string;
  collLocalBooks: string;
  collLocalBooksTitle: string;
  collLocalNote: (docs: string) => string;
  collLocalTooLarge: (max: string) => string;
  collFilterPlaceholder: string;
  collLoadingSub: (sample: string, perBook: number, w: number) => string;
  collColWord: string;
  collColWordBefore: string;
  collColWordAfter: string;
  collColCount: string;
  collColShare: string;
  collColDist: (mu0: string) => string;
  collColSd: string;
  collColZ: string;
  collCaptionBefore: (word: string, w: number, mu0: string) => string;
  collCaptionAfter: (word: string, w: number, mu0: string) => string;
  // Narrative arcs (Dispersion)
  dispHeaderTitle: (count: number) => string;
  dispHeaderSub: string;
  dispCorpusHits: (hits: number, total: number) => string;
  dispCorpusNoHits: (total: number) => string;
  dispFilterPlaceholder: string;
  dispAddIdBtn: string;
  dispKeepFirstBtn: string;
  dispAxisLabel: string;
  dispAxisBins: (bins: number) => string;
  dispAxisWindow: (win: number) => string;
  dispPartsLabel: string;
  dispPartsOption: (n: number) => string;
  dispWordsPerWinLabel: string;
  dispMultiBooksLabel: string;
  dispMultiConcat: string;
  dispMultiStack: string;
  dispMultiSum: string;
  dispMetricLabel: string;
  dispMetricPer1k: string;
  dispMetricRaw: string;
  dispSmooth1: string;
  dispSmooth3: string;
  dispSmooth5: string;
  dispSmooth9: string;
  dispSmooth15: string;
  dispLoading: string;
  dispHoverSegment: (seg: number, total: number, pct: number) => string;
  dispPer1kUnit: string;
  dispRawLabel: string;
  dispHoverHint: string;
  dispEmptyHint: string;
  dispViewArc: string;
  dispViewFano: string;
  fanoTitle: string;
  fanoXLabel: string;
  fanoYLabel: string;
  fanoPoissonLabel: string;
  fanoMedianLabel: string;
  fanoTypicalTitle: (word: string, rank: number, count: number, types: number) => string;
  fanoMedianPointTitle: (size: number, fano: string, word: string | null) => string;
  fanoLoading: string;
  fanoTooShort: string;
  fanoMaxBooks: (n: number) => string;
  fanoPointTitle: (word: string, size: number, fano: string, hits: number) => string;
  fanoNote: (baseChunk: number, minCount: number) => string;
  fanoGuideTitle: string;
  fanoGuideIntro: string;
  fanoGuideSections: { title: string; items: string[] }[];
  // CorpusBuilder
  corpusModalTitle: string;
  uploadFileTitle: string;
  uploadFileSub: string;
  chooseFileBtn: string;
  readingBtn: string;
  corpusNameLabel: string;
  corpusNamePlaceholder: string;
  textFilterLabel: string;
  fromYear: string;
  toYear: string;
  yearPlaceholderFrom: string;
  yearPlaceholderTo: string;
  langLabel: string;
  allLangs: string;
  formLabel: string;
  allForms: string;
  authorLabel: string;
  subjectLabel: string;
  ddcLabel: string;
  ddcPlaceholder: string;
  pasteIdsLabel: string;
  copyTokenBtn: string;
  downloadTokenBtn: string;
  shareCorpusTitle: string;
  shareCorpusText: (label: string, size: string, url: string) => string;
  shareCorpusCopied: string;
  shareFigureTitle: string;
  shareFigureText: (url: string) => string;
  shareFigureCopied: string;
  shareFailed: string;
  toggleSeriesHint: string;
  trendStatsToggle: string;
  cachedMs: string;
  cacheToggleOn: string;
  cacheToggleOff: string;
  cacheToggleHint: string;
  zoomDragHint: string;
  zoomResetHint: string;
  zoomShowing: string;
  zoomResetBtn: (from: number | string, to: number | string) => string;
  sliceBtn: string;
  sliceBtnTitle: string;
  sliceTitle: (span: string) => string;
  sliceWhat: string;
  sliceOnlyHits: (exprs: string) => string;
  sliceAllDocs: string;
  sliceHitsNote: string;
  sliceAllNote: string;
  sliceName: string;
  sliceMake: string;
  sliceDone: (label: string, size: string) => string;
  sliceMaking: string;
  sliceEmpty: string;
  sliceNoHits: string;
  sliceSourceHits: (exprs: string, span: string) => string;
  sliceSourceSpan: (span: string) => string;
  trendNoPapers: string;
  trendOutsideCorpus: string;
  trendResolution: string;
  trendAuto: string;
  trendViewLabel: string;
  viewLines: string;
  viewHeatmap: string;
  viewCircles: string;
  viewBreadth: string;
  breadthXLabel: string;
  breadthYLabel: string;
  breadthYLabelNorm: string;
  breadthRandomLabel: string;
  breadthIsoLabel: (lambda: string) => string;
  breadthIsoLabelPpm: (ppm: string) => string;
  breadthNormLabel: string;
  breadthNote: (years: number, minDocs: number, normalize: boolean) => string;
  breadthBinLabel: string;
  breadthBinAuto: (years: number) => string;
  breadthBinYears: (years: number) => string;
  breadthSpeedLabel: string;
  breadthSpeedTitle: (word: string, from: number, to: number, speed: string) => string;
  breadthHoverStats: (coverage: string, intensity: string, ppm: string, clumping: string) => [string, string];
  rowSortLabel: string;
  rowSortInput: string;
  rowSortPeak: string;
  rowSortTotal: string;
  rowScaleLabel: string;
  rowScaleRow: string;
  rowScaleShared: string;
  noBooksLabel: string;
  showCentreLabel: string;
  circleSizeLabel: string;
  metricLabel: string;
  moreOptionsBtn: string;
  downloadMenuBtn: string;
  doctypeBadge: (doctype: string) => string;
  doctypeChoiceLabel: string;
  doctypeName: (doctype: string) => string;
  doctypeAll: string;
  wholeCollectionOf: (doctype: string) => string;
  compareActiveLabel: (n: number) => string;
  compareExprCol: string;
  compareCorpusCol: string;
  compareHitsCol: string;
  compareDocsCol: string;
  compareCoverageCol: string;
  comparePpmCol: string;
  compareCountNote: string;
  serverBusy: (waitS: number) => string;
  serverWarming: string;
  fromDate: string;
  toDate: string;
  datePlaceholderFrom: string;
  datePlaceholderTo: string;
  badDateInput: (input: string) => string;
  newspaperLabel: string;
  namedPeriodLabel: string;
  weekdayLabel: string;
  weekdayChoice: (value: string) => string;
  namedPeriodHint: string;
  noNamedPeriod: string;
  periodName: (period: string) => string;
  periodNeedsYears: string;
  periodsTextLabel: string;
  periodsCount: (n: number) => string;
  tooManyPeriods: (n: number, max: number) => string;
  menuPng: string;
  menuSvg: string;
  menuExcel: string;
  showCentreHint: string;
  centreSummary: (year: number, spread: number) => string;
  importedTokenLabel: string;
  unknownUrnsNote: string;
  cancelBtn: string;
  applyCorpusBtn: string;
  buildingCorpusBtn: string;
  helpTitle: string;
  helpIntro: string;
  helpSec1Title: string;
  helpSec1Desc: string;
  helpSec2Title: string;
  helpSec3Title: string;
  helpSec3Desc: string;
  helpSec4Title: string;
}

/** A corpus name cut short for a button. */
const short = (s: string) => (s.length > 22 ? `${s.slice(0, 21)}…` : s);

export const TRANSLATIONS: Record<UiLang, UiStrings> = {
  no: {
    brandSub: 'DHLAB · Korpusmotor',
    profileCalm: 'Rolig · grå',
    profilePeach: 'Standard · Fersken 20',
    profileNbWeb: 'Som nb.no',
    profileNbWebBand: 'Som nb.no · grå topplinje',
    profileDark: 'Mørk standard · Aubergine',
    profileNeutral: 'Nøytral · hvit',
    profileLoud: 'Høylytt · Fersken 40',
    profileDarkNeutral: 'Mørk nøytral · sort',
    profileDarkLoud: 'Mørk høylytt · Plomme',
    profileMixBand: 'Standard med Aubergine topplinje',
    profileMixStrip: 'Hvit med høylytt korpuslinje',
    profileMixNight: 'Mørk topp, lyst arbeidsområde',
    profileLabel: 'Fargevolum (NBs visuelle profil)',
    pillSettings: 'Innstillinger',
    pillOptions: 'Valg',
    serverStatusTitle: 'Belastning på serveren',
    serverResponse: 'Svartid',
    serverNoAnswer: 'Svarer ikke ennå',
    serverOthersLabel: 'Andre søk som pågår',
    serverQueuedLabel: 'Søk i kø',
    serverLastMinuteLabel: 'Kall siste minutt (alle)',
    serverStatusNote: 'Andre som bruker serveren samtidig, kan gjøre svarene tregere. Hvem de er, vises ikke. Prikken er grønn når alt går unna, gul når søk står i kø.',
    langComing: 'kommer',
    uploadCorpusBtn: 'Last opp korpus (.xlsx, .csv, .txt eller lagret token)',
    uploadingCorpus: 'Leser korpusfila …',
    uploadNoIds: (file) => `Fant ingen gyldige dhlabid eller URN i «${file}».`,
    groupUploadTitle: (file) => `Del opp «${file}»`,
    groupUploadHint:
      'Hele filen er nå korpuset ditt. Vil du heller sammenligne grupper i den, velger du en kolonne: hver verdi blir et eget korpus, lagret under Mine korpus og samlet i en korpusfamilie på kartet, og de sammenlignes i Telling og Trender.',
    groupUploadColumn: 'Grupper etter kolonne',
    groupUploadValues: (n) => `${n.toLocaleString('nb-NO')} ${n === 1 ? 'verdi' : 'verdier'}`,
    groupUploadOther: 'annet',
    groupUploadUnknown: 'ukjent',
    groupUploadMake: (n) => (n < 2 ? 'Velg minst 2 grupper' : `Lag ${n} korpus og sammenlign`),
    groupUploadBusy: 'Lager korpus …',
    groupUploadSkip: 'Nei takk, bruk hele filen',
    trendFillAuto: (n) => `Uten fyll ved mer enn ${n} linjer`,
    startPrompt: 'Hvilke ord vil du se på?',
    viewSwitch: 'Bytt visning',
    panelOptions: 'Valg for visningen',
    serverOthers: (n) => (n === 1 ? '1 annet søk pågår' : `${n} andre søk pågår`),
    serverQueued: (n) => `${n} i kø`,
    serverLoadTitle: (others, queued, perMinute) =>
      `Andre som bruker serveren, kan gjøre svarene tregere. Nå: ${others} søk for andre, ${queued} i kø, ${perMinute} kall siste minutt (alle).`,
    profileGroupLight: 'Lys',
    profileGroupDark: 'Mørk',
    profileGroupMix: 'Blandinger',
    whatsNewBtn: 'Nyheter',
    whatsNewTitle: 'Hva er nytt i Neo-DHLAB',
    updateAvailableBtn: '↻ Ny versjon klar – Oppdater',
    helpBtn: 'Hjelp',
    helpGuideLink: 'Les brukerveiledningen →',
    helpGuideHref: 'help/index.html',
    corpusBadge: 'Korpus',
    compareChip: 'Komp',
    compareChipValue: (n) => `${n} korpus`,
    wholeCollection: 'Hele boksamlingen',
    booksUnit: 'bøker',
    bookSingularUnit: 'bok',
    wordsUnit: 'ord',
    resetCorpus: 'Hele samlingen',
    tabCounts: 'Telling',
    tabConcordance: 'Konkordans',
    tabCollocations: 'Kollokasjoner',
    tabTrends: 'Trender',
    tabDispersion: 'Narrative buer',
    tabDocuments: 'Dokumenter',
    tabCorpusMap: 'Korpuskart',
    tabWordLists: 'Ordlister',
    wordListCount: (n) => (n === 1 ? '1 ordliste' : `${n.toLocaleString('nb-NO')} ordlister`),
    wordListNew: 'Ny ordliste',
    wordListNewName: 'ordliste',
    wordListUpload: 'Last opp …',
    wordListEmpty: 'Ingen ordlister ennå. En ordliste har et navn og brukes i søkefeltet som @navn. Skriv én post per linje:',
    wordListFormatTitle: 'Slik skrives en ordliste',
    wordListFormat: 'sove\ngod morgen\nsove: sover, sov, sovet\nkrig ; 12.4\nfredsavtale = NEAR(fred avtale, 5)\n# linjer med # hoppes over',
    wordListEntries: (n) => (n === 1 ? '1 post' : `${n.toLocaleString('nb-NO')} poster`),
    wordListKind: (k) => ({ words: 'ord', forms: 'med former', weighted: 'vektet', expressions: 'søkeuttrykk' })[k],
    wordListName: 'Navn',
    wordListUsage: 'Skriv dette i søkefeltet:',
    wordListUsageEach: 'hver post for seg',
    wordListUsageGroup: 'alle ordene som én gruppe',
    wordListUsageGroupPart: 'hele lista slått sammen (Telling og Trender)',
    unionNotHere: 'Denne visningen kan ikke slå sammen hele uttrykk eller fraser med OR ennå. Telling og Trender kan. Søk ellers på ett uttrykk om gangen.',
    wordListUsageEntry: 'bare denne posten',
    wordListClash: (h) => `En annen ordliste heter også @${h}. Gi denne et annet navn.`,
    wordListEntriesLabel: 'Poster',
    wordListSource: (kind, corpus, query, measure) =>
      [{ upload: 'Lastet opp', collocations: 'Fra kollokasjoner', cluster: 'Fra en klynge' }[kind] ?? kind, corpus && `korpus: ${corpus}`, query && `søk: ${query}`, measure && `vekt: ${measure}`]
        .filter(Boolean)
        .join(' · '),
    wordListPreview: 'Blir søkt som',
    wordListDownload: 'Last ned (JSON)',
    wordListDownloadAll: 'Last ned alle',
    wordListDownloadTsv: 'TSV for regneark',
    wordListDownloadTsvTitle: 'En tabell med kolonnene label, forms, weight og expression. En post fyller bare de kolonnene den bruker.',
    wordListBadJson: (f) => `Kunne ikke lese ordlister fra ${f}. Fila må være lastet ned herfra som JSON.`,
    listEvalEntry: 'Post',
    listEvalEntryAll: 'hele lista',
    listEvalInQuery: (n, w) => `${n === 1 ? 'Ett ord' : `${n} ord`} på lista er med i selve søket (${w}) og kan derfor ikke stå blant kollokatene. Søk uten ${n === 1 ? 'det' : 'dem'} for å se ${n === 1 ? 'det' : 'dem'} her.`,
    wordListDelete: 'Slett …',
    wordListDeleteConfirm: 'Slett ordlista',
    wordListCancel: 'Avbryt',
    wordListNoneMatch: 'Ingen ordliste heter det.',
    wordListOpenView: 'Åpne ordlister …',
    listEvalAgainst: 'Mot ordliste',
    listEvalNone: 'ingen',
    listEvalK: 'Topp',
    listEvalOnly: 'Bare ordene på lista',
    listEvalNote: (m) => `Ordenes plass følger tabellens rekkefølge; vektene sammenlignes med ${m}.`,
    listEvalFound: (f, e) => `${f} av ${e} poster er blant kollokatene`,
    listEvalTop: (n, k) => `${n} i topp ${k}`,
    listEvalTopTitle: 'Poster på lista som står blant de første kollokatene. En post teller med når ett av ordene i den er kollokat.',
    listEvalPrecision: 'presisjon',
    listEvalPrecisionTitle: 'Andelen av de første kollokatene som står på lista.',
    listEvalRecall: 'dekning',
    listEvalRecallTitle: 'Andelen av listas poster som står blant de første kollokatene.',
    listEvalMedian: (r) => `median plass ${r}`,
    listEvalWeight: (s, k) => `${s} av vekten i topp ${k}`,
    listEvalWeightTitle: 'Hvor stor del av listas samlede vekt som står blant de første kollokatene.',
    listEvalRhoTitle: 'Spearmans rangkorrelasjon mellom listas vekter og målet, over postene som er funnet: 1 er samme rekkefølge, 0 ingen sammenheng, −1 motsatt.',
    listEvalMissing: (n) => `${n} mangler`,
    listEvalOnListTitle: 'Står på ordlista',
    collPartMeasureLower: 'målet du har valgt',
    collBundle: 'Datapakke ⬇',
    collBundleTitle: 'Last ned rådataene bak tabellen som én JSON-fil (format neo-dhlab.collocations, versjon 1): søket, innstillingene, korpuset og alle radene med mål, per side eller per del. Ingen tekst fra samlingen. Kan leses i R, Python eller en egen analyseapp.',
    collPartTitle: 'Kollokasjoner per del',
    collPartEmpty: 'Ingen treff i denne delen; den teller ikke med i spredning og snitt.',
    collPartWhole: 'Hele',
    collPartByParts: (n) => `Per del (${n})`,
    collPartMeasure: 'Mål',
    collPartTop: 'Sterkeste per del',
    collPartShare: 'Per 1000 treff',
    collPartSpread: 'Spredning',
    collPartSpreadTitle: 'Forskjellen mellom høyeste og laveste verdi over delene. Et ord som mangler i en del, teller som 0 (ratio: 1); et ord som er for sjeldent til å måle, og deler uten treff står utenfor.',
    collPartMean: 'Snitt',
    collPartRunning: (d, n) => `Henter del ${Math.min(n, d + 1)} av ${n} …`,
    collPartNote: (r, n) => `${r} ord fra ${n} deler. Raden er foreningen av de sterkeste i hver del; · betyr at ordet ikke er blant kollokatene der (teller som 0), – at det er for sjeldent der til å måle (står utenfor).`,
    collPartSizeWarn: (m) => `${m} vokser med størrelsen på utvalget, så deler av ulik størrelse er ikke helt sammenlignbare. z og Lokal G/φ tåler det bedre.`,
    searchGuardNote: (n) => `Søket blir ${n.toLocaleString('nb-NO')} uttrykk. Det er mange å telle på én gang.`,
    searchGuardGroup: 'Søk som én gruppe (@@)',
    searchGuardRun: 'Kjør likevel',
    collSaveOpen: 'Lagre som ordliste …',
    collSaveTitle: 'Lagre som ordliste',
    collSaveDefaultName: (q) => `kollokater ${q}`,
    collSaveTop: 'Antall ord',
    collSaveMeasure: 'Vekt og rekkefølge',
    collSaveSide: 'Side',
    collSaveSideBoth: 'Begge sider',
    collSaveSideBefore: 'Foran',
    collSaveSideAfter: 'Etter',
    collSaveNote: (n, m) => `${n} ord med høyest ${m}, med ${m} som vekt. Filteret og skjult tegnsetting gjelder; søket og korpuset blir notert på lista.`,
    collSaveButton: 'Lagre ordlista',
    collSaveDone: (h) => `Lagret. Bruk den i søkefeltet som @${h} (hvert ord for seg) eller @@${h} (som én gruppe).`,
    wordListStartHint: 'Skriv @ for å søke med en ordliste.',
    concPageBtn: 'Side',
    concPageBtnTitle: 'Vis treffet på originalsiden',
    concPageFinding: 'Leter etter treffet på siden …',
    concPageNotFound: 'Fant ikke treffet på siden (teksten på siden kan være lest annerledes).',
    concPageClosed: 'Siden kan ikke leses herfra.',
    concPageCutOnly: 'Hele siden kan leses i Nettbiblioteket.',
    concPageAlt: (hit) => `Utsnitt av originalsiden med «${hit}» merket`,
    concPageOpenNb: 'Åpne i Nettbiblioteket',
    concPageSteps: 'Gå mellom treffene i boka',
    concPagePrev: 'Forrige treff',
    concPageNext: 'Neste treff',
    concPageOf: (n, total, phrase) => `«${phrase}»: ${n} av ${total} i boka`,
    concPageTilereflow: 'Les i boka',
    bookReaderTitle: (title) => `Les «${title}» i Tilereflow`,
    bookReaderNewTab: 'Åpne i egen fane',
    bookReaderAdd: 'Legg i leselista',
    bookReaderAddTitle: 'Legger boka i leselista i Tilereflow (åpnes i egen fane)',
    corpusMapBuild: 'Bygg korpus …',
    corpusMapShare: 'Del',
    corpusMapBuildPetal: 'Bygg',
    corpusMapContent: 'Innhold',
    corpusMapContentHint: 'krig, NEAR(skib storm, 10) …',
    corpusMapContentNote: 'Dokumentene som har treff på søkeuttrykket (vindu ±5).',
    corpusMapShareHint: 'Korpuset deles som en liten fil med tokenet, som kan lastes inn igjen med + i søkefeltet.',
    corpusMapBack: 'Tilbake uten å bytte',
    corpusMapUse: 'Bruk i søket',
    corpusMapRename: 'Endre navn',
    corpusMapRenameSave: 'Lagre navnet',
    corpusMapRenamed: (label) => `Korpuset heter nå «${label}».`,
    corpusMapRemove: 'Fjern korpus',
    corpusMapRemoveAsk: (label) => `Fjerne «${label}» fra Mine korpus? Korpus som er laget av det, blir stående.`,
    corpusMapRemoved: (label) => `«${label}» er fjernet fra Mine korpus.`,
    peptidesLabel: 'Peptider: verktøy som gjør noe med et korpus',
    peptideDedupName: 'Dedup',
    peptideDedupHint: 'Dedup: dra et korpus hit, eller dra denne over på et korpus. Klikk for å lese hva den gjør.',
    peptideDedupAbout: [
      'Et peptid er et lite verktøy som gjør noe med et korpus. Dra et korpus hit, eller dra peptidet over på et korpus.',
      'Dedup tar bort dubletter, så hver bok står én gang. Har samme URN flere dhlabid (boka er skannet eller OCR-et på nytt), beholdes den sist OCR-ede. Har samme forfatter og tittel flere utgaver, beholdes den nyeste, eller den eldste om du vil.',
      'Titlene må være like bortsett fra store og små bokstaver og tegnsetting, så «Amtmandens døttre» og «Amtmannens døtre» regnes ennå som to bøker. Bøker uten forfatter slås aldri sammen.',
      'Du ser hva som slås sammen før du sier ok. Resultatet blir et nytt korpus under det gamle, og det gamle står urørt.',
    ],
    dedupSuffix: 'uten dubletter',
    dedupTitle: (label) => `Dedup: ${label}`,
    dedupBooksOnly: 'Dedup gjelder bøker. Aviser har én URN per nummer, så der er det ingen dubletter å ta bort på denne måten.',
    dedupTooLarge: (max) => `Korpuset er for stort til å gå gjennom fra nettleseren (høyst ${max} bøker). Lag et mindre korpus først, for eksempel med blomsten.`,
    dedupReading: (read, size) => `Leser metadata … ${read} av ${size} bøker`,
    dedupEditions: 'Slå sammen utgaver (samme forfatter og tittel)',
    dedupKeepNewest: 'Behold nyeste utgave',
    dedupKeepOldest: 'Behold eldste utgave',
    dedupSummary: (before, after) => `${before} bøker → ${after}`,
    dedupSameUrn: (n) => `${n} med samme URN som en annen (beholder siste OCR)`,
    dedupEditionsRemoved: (n, titles) => `${n} utgaver slått sammen i ${titles} titler`,
    dedupGroupYears: (years, kept) => `${years} → beholder ${kept}`,
    dedupNone: 'Ingen dubletter funnet.',
    dedupUnread: (n) => `${n} bøker kunne ikke leses, så korpuset lages ikke. Prøv et mindre korpus.`,
    peptidePeriodsName: 'Perioder',
    peptidePeriodsHint: 'Perioder: dra et korpus hit, eller dra dette over på et korpus. Klikk for å lese hva det gjør.',
    peptidePeriodsAbout: [
      'Et peptid som deler et korpus inn i perioder av hele år, og lager ett nytt korpus per periode. Det virker på bøker og aviser.',
      'Del enten i perioder av like mange år (hvert 10. år: 1950–1959, 1960–1969 …) eller i et antall like store deler, med omtrent like mange dokumenter i hver.',
      'Dra et korpus hit, eller dra peptidet over på et korpus. Du ser fordelingen over årene og periodene før noe lages. De nye korpusene havner under det gamle på kartet og i «Mine korpus».',
    ],
    peptideGatherName: 'Samle',
    peptideGatherHint: 'Samle: dra det til ett korpus etter et annet, og klikk på det for å lage en familie av dem.',
    peptideGatherAbout: [
      'Et peptid som samler flere korpus til en familie, i stedet for å dele ett.',
      'Dra det til et korpus, så til det neste, og så videre (eller dra korpusene hit). Et korpus det møter igjen, går ut. Mens det holder korpus, står tallet på det.',
      'Klikk på peptidet for å avslutte: lag en familie av korpusene, eller bruk dem i søket med en gang og sammenlign dem. «Slukk» slipper dem uten å lage noe.',
    ],
    gatherIn: (label, n) => `«${label}» er samlet (${n}).`,
    gatherOut: (label) => `«${label}» er tatt ut.`,
    gatherRemove: 'Ta ut',
    gatherTotal: (size) => `${size} dokumenter til sammen`,
    gatherNeedsTwo: 'Samle minst to korpus.',
    gatherNameLabel: 'Navn på familien',
    gatherOff: 'Slukk',
    periodsTitle: (label) => `Del «${label}» i perioder`,
    periodsReading: 'Teller dokumenter per år …',
    periodsNoYears: 'Fant ingen år i korpuset.',
    periodsMode: 'Slik deles det',
    periodsModeYears: 'Hvert n. år',
    periodsModeEqual: 'n like store',
    periodsStep: 'År per periode',
    periodsParts: 'Antall deler',
    periodsFrom: 'Fra år',
    periodsTo: 'Til år',
    periodsSummary: (n) => (n === 1 ? '1 periode' : `${n} perioder`),
    periodsUndated: (n) => `${n} dokumenter uten år kommer ikke med.`,
    periodsTooMany: (n, max) => `${n} perioder er for mange: høyst ${max} om gangen. Velg lengre perioder eller et kortere spenn.`,
    periodsPushOut: (n, max) => `«Mine korpus» holder ${max} korpus: ${n === 1 ? 'det eldste' : `de ${n} eldste`} faller ut.`,
    periodsNameLabel: 'Navn foran årene',
    periodsMake: (n) => (n === 1 ? 'Lag korpuset' : `Lag ${n} korpus`),
    periodsMaking: (done, total) => `Lager ${done} av ${total} …`,
    periodsCreated: (n, label) => `${n} korpus laget av «${label}», under det på kartet og i «Mine korpus».`,
    periodsFamilyName: (label) => `${label} · perioder`,
    peptidePressName: 'Aviser',
    peptidePressHint: 'Aviser: dra et aviskorpus hit, eller dra dette over på et. Klikk for å lese hva det gjør.',
    peptidePressAbout: [
      'Et peptid som deler et aviskorpus etter grupper av aviser, og lager ett korpus per gruppe, samlet i en familie.',
      'Første inndeling er partipressen: høyrepresse, arbeiderpresse, venstrepresse, Senterpartiet, sosialistisk, kristen, næringsliv og uavhengig. «Andre aviser» (resten) kan tas med. Flere inndelinger kommer.',
      'Bindingene er de historiske og endret seg over tid, så les gruppene mot årene. Hvilke aviser som er med i hver gruppe, står i dialogen.',
    ],
    pressTitle: (label) => `Del «${label}» etter aviser`,
    pressNotNews: 'Dette peptidet virker bare på aviskorpus.',
    pressScheme: 'Inndeling',
    pressCounting: (done, total) => `Teller gruppene (${done} av ${total}) …`,
    pressRestNote: 'Alle aviser i korpuset som ikke står i en av gruppene over.',
    pressNone: 'Ingen grupper valgt.',
    pressNameLabel: 'Navn foran gruppene',
    familyLabel: 'Korpusfamilie',
    familyPicked: (n) => `${n} korpus samlet`,
    familyDefaultName: (n) => `Familie på ${n}`,
    familyMake: 'Lag familie',
    familyCreated: (label) => `Familien «${label}» er laget.`,
    familyCompareFirst: (n) => `Sammenligner de ${n} første`,
    familyDissolved: (label) => `Familien «${label}» er oppløst; korpusene står igjen.`,
    familyJoined: (corpus, family) => `«${corpus}» er med i «${family}».`,
    familyParts: (n) => `${n} ${n === 1 ? 'del' : 'deler'}`,
    familyPartsHint: 'Klikk på en del for å søke i den alene.',
    familyExplode: 'Vis delene',
    familyCollapse: 'Samle delene',
    familyDelete: 'Slett',
    familyDeleteAsk: (label, n) => `Slette familien «${label}»? Delene (${n}) kan bli stående i «Mine korpus», eller slettes med den.`,
    familyDeleteOnly: 'Bare familien',
    familyDeleteAll: 'Familien og delene',
    familyDeletedAll: (label, n) => `Familien «${label}» og de ${n} delene er slettet.`,
    corpusMapHide: 'Skjul',
    corpusMapHiddenNote: (label) => `«${label}» og alt laget av det er lagt på hylla over kartet.`,
    corpusMapShelf: 'Skjult:',
    corpusMapShelfEmpty: 'ingen korpus er skjult',
    corpusMapResetHeights: 'Høyde etter størrelse',
    corpusMapFocus: 'Bare denne',
    corpusMapFocusOn: (l) => `Viser bare «${l}» og det som henger sammen med det`,
    corpusMapShowAll: 'Vis alt',
    corpusBundle: 'Korpuspakke:',
    corpusBundleHint: 'Last ned korpusene med navn, familier og plass på kartet som én fil.',
    corpusBundleAll: (n) => `Last ned alle (${n})`,
    corpusBundleShown: (n) => `Last ned de på kartet (${n})`,
    corpusBundleImport: 'Hent inn …',
    corpusBundleImportHint: 'Les inn en korpuspakke. Korpusene du har fra før, endres ikke.',
    corpusBundleSaved: (c, f, mb) => `Lastet ned ${c} korpus${f ? ` og ${f} ${f === 1 ? 'familie' : 'familier'}` : ''} (${mb < 0.1 ? 'under 0,1' : mb.toLocaleString('nb-NO', { maximumFractionDigits: 1 })} MB).`,
    corpusBundleRead: (c, f, k) => !c && !f ? 'Du hadde alt i pakken fra før.' : `Hentet inn ${c} korpus${f ? ` og ${f} ${f === 1 ? 'familie' : 'familier'}` : ''}.${k ? ` ${k} hadde du fra før.` : ''}`,
    corpusBundleNoRoom: (n, room, max) => `Pakken har ${n} nye korpus, men det er bare plass til ${room} til (høyst ${max}). Ingenting er hentet inn.`,
    corpusBundleElsewhere: 'Dette er en korpuspakke med flere korpus. Hent den inn med + i søkefeltet, eller fra valgene på korpuskartet.',
    corpusBundleNotReady: 'Mine korpus er ikke lastet ennå. Prøv igjen om litt.',
    corpusBundleProblem: {
      'not-a-bundle': 'Filen er ikke en korpuspakke, eller den er ødelagt.',
      'newer-version': 'Korpuspakken er laget med en nyere versjon av appen. Last siden på nytt og prøv igjen.',
      'too-big': 'Filen er for stor til å være en korpuspakke (over 100 MB).',
    },
    corpusMapLayout: 'Kartets oppsett',
    corpusMapGraph: 'Graf',
    corpusMapGrid: 'Grid',
    corpusMapSort: 'Sorter etter',
    corpusMapSortName: 'Navn',
    corpusMapSortSize: 'Størrelse',
    corpusMapSortAsc: 'stigende',
    corpusMapSortDesc: 'synkende',
    corpusMapSortTurn: 'Klikk for å snu rekkefølgen',
    corpusMapUnhide: (label) => `Vis «${label}» igjen`,
    corpusMapStretch: 'Dra for å gi størrelsene her mer plass. Dobbeltklikk for å sette tilbake.',
    corpusMapResetScale: 'Like store bånd',
    corpusMapView: 'Visning',
    corpusMapViews: 'Lagrede visninger',
    corpusMapViewAll: 'Alle korpus',
    corpusMapHidden: (n) => `${n} skjult`,
    corpusMapViewDelete: (name) => `Slett visningen «${name}»`,
    corpusMapViewFilter: 'Finn et korpus',
    corpusMapViewShowAll: 'Vis alle',
    corpusMapViewShowNone: 'Skjul alle',
    corpusMapViewName: 'Navn på visningen',
    corpusMapViewSave: 'Lagre visningen',
    corpusMapField: { authors: 'Forfatter', year: 'År', subjects: 'Emne', literaryform: 'Form', lang_doc: 'Språk', publisher: 'Forlag', ddc: 'Dewey', title: 'Avistittel', city: 'By', weekday: 'Ukedag' },
    corpusMapCountingShort: 'Teller …',
    corpusMapNoDocs: 'Ingen dokumenter i dette korpuset.',
    corpusMapMake: (n) => `Lag korpuset (${n})`,
    corpusMapFrom: 'Fra',
    corpusMapTo: 'Til',
    corpusMapCount: 'Tell',
    corpusMapTypeHint: 'Skriv for forslag …',
    corpusMapMillions: (n) => `${n} mill.`,
    corpusMapCombineTitle: 'Kombiner korpus',
    corpusMapCounting: 'Teller felles dokumenter …',
    corpusMapOpName: { or: 'Begge sammen', and: 'Bare felles', minus: (a, b) => `${short(a)} uten ${short(b)}` },
    corpusMapNameLabel: 'Navn på det nye korpuset',
    corpusMapSave: 'Lag korpuset',
    corpusMapEmpty: 'Resultatet ble tomt, så ingen korpus ble laget.',
    corpusMapCreated: (label, size) => `Laget «${label}» med ${size.toLocaleString('nb-NO')} dokumenter.`,
    docsEmptyHint: 'Søk etter noe for å se et utvalg av dokumentene med treff.',
    docsExprLabel: 'Uttrykk',
    docsNewSample: 'Nytt utvalg',
    docsLayoutLabel: 'Vis som',
    docsLayoutList: 'Liste',
    docsLayoutCovers: 'Forsider',
    docsLayoutClusters: 'Klynger',
    presetCorporaHeader: 'Ferdige korpus',
    recentCorporaHeader: 'Sist brukt',
    quickCorpusLabel: 'Bytt korpus raskt',
    quickCorpusEmpty: 'Korpusene du søker i, kommer her.',
    presetCorpusLabel: (id) => `${({ fiction: 'Skjønnlitteratur', nonfiction: 'Faglitteratur', history: 'Historie', social: 'Samfunnsfag', religion: 'Religion', biology: 'Biologi', medicine: 'Medisin', chemistry: 'Kjemi', food: 'Mat og drikke', easter: 'Aviser i påsken', summer: 'Aviser i fellesferien', advent: 'Aviser i advent', christmas: 'Aviser i julen', newyear: 'Aviser ved nyttår' } as Record<string, string>)[id] ?? id} 1950–2025`,
    docsClusterCount: 'Antall klynger',
    docsClustering: 'Grupperer dokumentene etter kollokatene …',
    docsClusterHead: (n) => `${n.toLocaleString('nb-NO')} ${n === 1 ? 'dokument' : 'dokumenter'}`,
    docsClusterMake: 'Lagre klyngen som korpus',
    compareLayoutLabel: 'Oppsett',
    compareLayoutByWord: 'Panel per ord',
    compareLayoutByCorpus: 'Panel per korpus',
    compareLayoutHeatmap: 'Varmekart',
    compareHeatTime: 'Over tid',
    compareHeatTotal: 'Samlet',
    compareHeatExpr: 'Uttrykk',
    compareHeatCell: (expr, corpus, period, pm, hits) =>
      `«${expr}» i ${corpus}${period ? `, ${period}` : ''}: ${pm.toLocaleString('nb-NO', { maximumFractionDigits: 2 })} per million ord (${hits.toLocaleString('nb-NO')} treff)`,
    trendBucketPlural: { month: 'måneder', week: 'uker', day: 'dager' },
    compareHeatTimeNote: (bin, outer, unit = 'år') =>
      `Fargestyrken viser treff per million ord${bin > 1 ? `, i grupper på ${bin} ${unit}` : ''}. ${outer === 'word' ? 'Hvert uttrykk har sin egen skala, felles for korpusene under det.' : 'Hvert korpus har sin egen skala, felles for uttrykkene i det.'} Styrken følger kvadratroten, så lave verdier synes ved siden av en topp. Tomme felt har ingen tekst.`,
    compareHeatTotalNote: (outer) =>
      `Treff per million ord for hele perioden. Fargestyrken er regnet per rad: det sterkeste feltet er ${outer === 'word' ? 'korpuset der uttrykket er vanligst' : 'uttrykket som er vanligst i korpuset'}. Styrken følger kvadratroten.`,
    compareHeatCorpus: 'Korpus',
    compareLayoutLines: 'Linjer',
    comparePanelView: 'I hvert panel',
    compareHeatOuterLabel: 'Grupper etter',
    compareHeatOuterWord: 'Ord',
    compareHeatOuterCorpus: 'Korpus',
    docsClusterSaved: 'Lagret ✓',
    docsCorpusSaved: (label, size) =>
      `Korpuset «${label}» (${size.toLocaleString('nb-NO')} dokumenter) er lagret under «Mine korpus». Velg det der når du vil bruke det.`,
    docsTypicality: (sim) => `typiskhet: ${sim.toLocaleString('nb-NO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    docsCorpusClusterLabel: (expr, words) => `${expr} · ${words.join(', ')}`,
    docsClustersNote: (docs, cols, seconds) =>
      `${docs.toLocaleString('nb-NO')} dokumenter med treff er gruppert etter hvor ofte de bruker de ${cols} sterkeste kollokatene til uttrykket (tf-idf, k-means). Ordene ved hver klynge er de som skiller den mest fra resten, og forsidene er klyngens mest typiske dokumenter: de som ligger nærmest midtpunktet (typiskheten under hver forside er en cosinus mellom 0 og 1, der 1 er midt i klyngen). Korpus av en klynge tar bare dokumentene i utvalget. ${seconds.toLocaleString('nb-NO', { maximumFractionDigits: 1 })} s.`,
    docsClustersUnassigned: (n) =>
      `${n.toLocaleString('nb-NO')} ${n === 1 ? 'dokument har' : 'dokumenter har'} ingen av kollokatene og står utenfor.`,
    docsNoCover: 'Ingen forside',
    docsMakeAll: (n) => `Lag korpus av alle treff (${n.toLocaleString('nb-NO')})`,
    docsMakePicked: (n) => `Lag korpus av ${n} ${n === 1 ? 'valgt' : 'valgte'}`,
    docsClearPicks: 'Tøm valget',
    docsPick: (title) => `Velg «${title}»`,
    docsMaking: 'Lager korpus …',
    docsCorpusAllLabel: (expr, within) => (within ? `${expr} i ${within}` : `Treff på ${expr}`),
    docsCorpusPickedLabel: (expr, n) => `${expr} · ${n} ${n === 1 ? 'valgt' : 'valgte'}`,
    docsCorpusMade: (label, size) =>
      `Korpuset «${label}» (${size.toLocaleString('nb-NO')} dokumenter) er laget, tatt i bruk og lagret under «Mine korpus».`,
    docsLoading: 'Henter dokumenter med treff …',
    docsSummary: (docs, shown) =>
      `${docs.toLocaleString('nb-NO')} dokumenter med treff. Her er ${shown} av dem, tilfeldig valgt.`,
    docsTiming: (total, pool, metadata) =>
      pool > 0
        ? `Hentet på ${total} ms: treffdokumenter ${pool} ms, metadata ${metadata} ms.`
        : `Hentet på ${total} ms (metadata).`,
    docsNone: 'Ingen dokumenter med treff.',
    docsNote:
      'Utvalget trekkes fra opptil 1000 dokumenter med treff. Tittelen lenker til dokumentet i Nettbiblioteket, med søket markert. Teksten i treffene ser du under Konkordans.',
    searchPlaceholder: 'Søk: demokrati, diktatur eller NEAR(skib storm, 10)',
    recentSearches: 'Siste søk ▾',
    recentSearchesHeader: 'Siste søk (lagret i nettleseren)',
    closeBtn: 'Lukk',
    searchBtn: 'Søk',
    searchingBtn: 'Søker…',
    countingStatus: 'Teller …',
    trendLoadingStatus: 'Henter tidsserien …',
    windowLabel: 'Vindu',
    symmetricLabel: 'Symmetrisk',
    trendPeriodLabel: 'Periode',
    trendBucket: { auto: 'Auto', year: 'År', month: 'Måned', week: 'Uke', day: 'Dag' },
    trendYearsOnly: 'Bøker telles per år. Måned, uke og dag gjelder aviser, som har dato; for bøker kan det komme med utgivelsesdatoer.',
    trendAutoHint: 'Følger zoomen: år for lange spenn, måneder for et tiår, uker for et år, dager for noen uker',
    trendBucketPoint: { month: 'Måned', week: 'Uke', day: 'Dag' },
    trendWeekLabel: (d) => `uke fra ${d}`,
    trendPeriodFrom: 'Fra',
    trendPeriodTo: 'Til',
    trendPeriodApply: 'Bruk datoene',
    trendPeriodNote: 'Bare aviser. Uten datoer går linjen over hele korpuset; dager krever som regel datoer (høyst 20 000 perioder).',
    trendGapsLabel: 'Perioder uten aviser',
    trendGaps: { dense: 'Hopp over', calendar: 'Vis som hull' },
    trendGapsHint: {
      dense: 'Linjen går rett fra periode til periode med aviser, f.eks. fra påske til påske',
      calendar: 'Aksen følger kalenderen, og linjen brytes der korpuset ikke har aviser',
    },
    trendSmooth: (n, b) => {
      const [sg, pl] = { month: ['måned', 'måneder'], week: ['uke', 'uker'], day: ['dag', 'dager'] }[b];
      return n <= 1 ? `Ingen (1 ${sg})` : `Snitt over ${n} ${pl}`;
    },
    trendTooManyPeriods: 'For mange perioder for én linje (høyst 20 000). Velg uke eller måned, eller sett datoer i valgene.',
    caseSensitiveLabel: 'Skill mellom store og små bokstaver',
    caseSensitiveNote: 'Gjelder telling, trender og konkordans. Første ord i en setning har alltid stor bokstav.',
    expressionsCount: 'uttrykk (komma-separert)',
    fixSyntaxHint: 'Rett syntaksfeilen over for å kjøre søket',
    hitsLabel: 'Antall treff',
    booksWithHitsLabel: 'Bøker med treff',
    responseTimeLabel: 'Svartid',
    coverageLabel: 'Dekning',
    intensityLabel: 'Intensitet',
    hitsPerBook: 'treff/bok',
    downloadExcel: 'Last ned Excel (.xlsx)',
    showAsTrends: 'Vis som trendkurver →',
    comparePairBtn: 'Sammenlign Par vs. Anker',
    compareSpansBtn: 'Sammenlign Spenn vs. ^anker',
    comparingBtn: 'Sammenligner…',
    resultsCountHeader: 'Resultater',
    colExpression: 'Søkeuttrykk',
    colCountMode: 'Tellemåte',
    colHits: 'Treff',
    colBooks: 'Bøker',
    colCoverage: 'Dekning (doc/N)',
    colIntensity: 'Intensitet (treff/bok)',
    colTime: 'Tid',
    colConcordance: 'Konkordans',
    showBtn: 'Vis →',
    useThisQuery: 'Bruk dette søket',
    metricPpm: 'Per million ord',
    metricCohort: 'Kohort (%)',
    metricCoverage: 'Dekning (andel bøker %)',
    metricIntensity: 'Intensitet (treff/bok)',
    metricClumping: 'Klumping (× tilfeldig)',
    metricTotal: 'Absolutt antall',
    metricCumulative: 'Kumulativ',
    smoothingLabel: 'Glatting',
    smooth1: 'Ingen (1 år)',
    smooth3: '3-års snitt',
    smooth5: '5-års snitt',
    smooth11: '11-års snitt',
    showNumbers: 'Vis talltabell',
    hideNumbers: 'Skjul talltabell',
    calculatingLabel: 'Beregner',
    yearLabel: 'År',
    noTrendData: 'Fant ingen tall for dette søket i dette korpuset.',
    curveStyleBtn: 'Kurvestil ▾',
    curveThicknessLabel: 'Tykkelse:',
    pointSizeLabel: 'Punktstørrelse:',
    fontSizeLabel: 'Skriftstørrelse:',
    curveAlphaLabel: 'Alpha (dekkevne):',
    curveFillLabel: 'Fyll under kurve',
    curveResetBtn: 'Nullstill',
    exprLabel: 'Uttrykk:',
    linesCountLabel: 'Antall linjer',
    refetchBtn: 'Hent på nytt',
    fetchingBtn: 'Henter…',
    loadingConcordance: 'Henter konkordanslinjer…',
    colBook: 'Bok (Nettbiblioteket)',
    colLeft: 'Venstre kontekst',
    colHit: 'Treff',
    colRight: 'Høyre kontekst',
    colArc: 'Bue',
    arcBtnLabel: '📈 Bue',
    arcBtnTitle: (title) => `Vis narrativ bue i «${title}»`,
    linesFromBooks: (lines, books) => `${lines} linjer fra ${books} bøker`,
    // Collocations
    collDirLabel: 'Retning:',
    collDirBoth: (w) => `Begge sider (±${w} ord)`,
    collDirSplit: (w) => `Foran | Etter (−${w} | +${w})`,
    collDirBefore: (w) => `Kun foran (−${w} ord)`,
    collDirAfter: (w) => `Kun etter (+${w} ord)`,
    collWinLabel: 'Vindu (lengde):',
    collSampleLabel: 'Utvalg (treff):',
    collPerBookLabel: 'Treff/bok:',
    collPerBook1: '1 (flest bøker)',
    collPerBookN: (n) => `${n} pr. bok`,
    collFoldLabel: 'Slå sammen A/a',
    collHidePunctLabel: 'Skjul tegn',
    collExpectedServer: 'G fra utvalget (tregt)',
    collExpectedServerHint:
      'Serveren regner ut forventet antall fra dokumentene i utvalget. Det tar tid: første kall over aviser kan ta 20–30 s, bøker 5–10 s.',
    collRefLoading: 'Henter referansetall for G, ratio og tf-idf …',
    collRefNote: 'G, ratio og tf-idf er regnet mot hele samlingen.',
    collRefNeedsFold: 'G, ratio og tf-idf mot hele samlingen krever «Slå sammen A/a».',
    collRefError: 'Fikk ikke hentet referansetall, så G, ratio og tf-idf mangler.',
    collTfidfTitle: 'tf-idf: antall · ln(dokumenter i samlingen / dokumenter med ordet)',
    collLocalScore: 'Lokal G/φ',
    collLocalScoreTitle:
      'Lokal tiltrekning: står ordet ved søkeordet oftere enn ellers i de samme dokumentene? Log-likelihood G mot dokumentenes egne tall, delt på spredningen φ, som demper mønstre fra få dokumenter.',
    collLocalRatio: 'Lokal ratio',
    collLocalRatioTitle: 'Forekomster i vinduene / forventet hvis ordet lå tilfeldig i de samme dokumentene',
    collLocalBooks: 'Dok. (forv.)',
    collLocalBooksTitle: 'Dokumenter med ordet i et vindu, og hvor mange det ville vært ved tilfeldighet',
    collLocalNote: (docs) => `lokale mål mot de samme ${docs} dokumentene`,
    collLocalTooLarge: (max) => `lokale mål bare for utvalg opp til ${max} treff`,
    collFilterPlaceholder: 'Filtrer kollokat…',
    collLoadingSub: (sample, perBook, w) =>
      `Utvalg: opptil ${sample} treff (maks ${perBook} pr. bok, vindu ±${w} ord)`,
    collColWord: 'Kollokat (ord)',
    collColWordBefore: 'Ord foran',
    collColWordAfter: 'Ord etter',
    collColCount: 'Antall',
    collColShare: 'Andel',
    collColDist: (mu0) => `Avstand (dist, μ₀=${mu0})`,
    collColSd: 'Spredning (sd)',
    collColZ: 'Nærhets-z (z)',
    collCaptionBefore: (word, w, mu0) =>
      `← Foran «${word}» (−${w} ord · μ₀=${mu0})`,
    collCaptionAfter: (word, w, mu0) =>
      `Etter «${word}» → (+${w} ord · μ₀=${mu0})`,
    // Narrative arcs (Dispersion)
    dispHeaderTitle: (count) => `Narrative buer · Bøker (${count}/10):`,
    dispCorpusHits: (hits, total) =>
      `Viser ${hits.toLocaleString('nb-NO')} av ${total.toLocaleString('nb-NO')} bøker i korpuset, de som har treff på søket.`,
    dispCorpusNoHits: (total) =>
      `Ingen av de ${total.toLocaleString('nb-NO')} bøkene i korpuset har treff på søket.`,
    dispHeaderSub:
      'Narrativ bue gjennom teksten – velg 1–10 bøker fra korpuset eller klikk «📈 Bue» i Konkordans',
    dispFilterPlaceholder: 'Filtrer tittel/forfatter eller dhlabid…',
    dispAddIdBtn: '+ Legg til ID',
    dispKeepFirstBtn: 'Behold kun første',
    dispAxisLabel: 'Tekstakse:',
    dispAxisBins: (bins) => `Relativ posisjon (0–100 % i ${bins} deler)`,
    dispAxisWindow: (win) => `Faste tekstvinduer (${win} ord)`,
    dispPartsLabel: 'Deler:',
    dispPartsOption: (n) => `${n} deler`,
    dispWordsPerWinLabel: 'Ord/vindu:',
    dispMultiBooksLabel: 'Flere bøker:',
    dispMultiConcat: 'Etter hverandre (forfatterskap / tidslinje)',
    dispMultiStack: 'Under hverandre (én bue per bok)',
    dispMultiSum: 'Oppå hverandre (samlet 0–100 % profil)',
    dispMetricLabel: 'Mål:',
    dispMetricPer1k: 'Pr. 1 000 ord',
    dispMetricRaw: 'Antall treff i del/vindu',
    dispSmooth1: 'Ingen (1)',
    dispSmooth3: '±1 del (3)',
    dispSmooth5: '±2 deler (5)',
    dispSmooth9: '±4 deler (9)',
    dispSmooth15: 'Grov bue (±7)',
    dispLoading: 'Beregner narrativ bue gjennom teksten…',
    dispHoverSegment: (seg, total, pct) =>
      `Del ${seg} / ${total} (${pct} % ut i forløpet):`,
    dispPer1kUnit: 'pr. 1k ord',
    dispRawLabel: 'rå',
    dispHoverHint:
      'Hold pekeren over den narrative buen for å se tetthet gjennom teksten.',
    dispViewArc: 'Bue',
    dispViewFano: 'Fano: bok',
    fanoTitle: 'Fano-kurve',
    fanoXLabel: 'ord per bolk (log) →',
    fanoYLabel: 'Fano: varians / snitt (log) →',
    fanoPoissonLabel: 'tilfeldig (1)',
    fanoMedianLabel: 'typisk ord',
    fanoMedianPointTitle: (size, fano, word) =>
      `Median med bolker på ${size.toLocaleString('nb-NO')} ord: Fano ${fano}` + (word ? `. Nærmest medianen her: «${word}»` : ''),
    fanoTypicalTitle: (word, rank, count, types) =>
      `Linja er medianen av Fano for bokas ${types.toLocaleString('nb-NO')} ordtyper med minst 20 forekomster, regnet for hver bolkstørrelse. ` +
      `Hver ordtype teller én gang, uansett frekvens. Ordet som følger linja best, er «${word}» ` +
      `(${count.toLocaleString('nb-NO')} forekomster, nr. ${rank.toLocaleString('nb-NO')} i frekvens i boka).`,
    fanoLoading: 'Henter ordsekker per bolk …',
    fanoTooShort: 'Noen bøker er for korte til Fano-kurve (trenger minst 8 bolker på 300 ord).',
    fanoMaxBooks: (n) => `Viser de ${n} første bøkene.`,
    fanoPointTitle: (word, size, fano, hits) =>
      `${word}: Fano ${fano} med bolker på ${size.toLocaleString('nb-NO')} ord (${hits.toLocaleString('nb-NO')} treff i boka)`,
    fanoGuideTitle: 'Slik leser du Fano-figuren',
    fanoGuideIntro:
      'Fano leter etter signal mot støy. Figuren svarer på to spørsmål: kommer treffene i klumper, og hvor lange er i så fall klumpene, målt i ord? ' +
      'Buen viser hvor i boka ordet står; Fano viser hvordan det kommer, spredt eller i klumper.',
    fanoGuideSections: [
      {
        title: 'De tre referansene',
        items: [
          'Stiplet linje ved 1: ren støy. Treffene er strødd tilfeldig, uavhengig av hverandre.',
          'Grått bånd og «typisk ord»: bokas egen grunntekstur. Nesten alle ord i ekte tekst klumper litt, så sammenlign søkeordet med båndet, ikke med 1.',
          'Søkeordets kurve: signalet.',
        ],
      },
      {
        title: 'Høyden: hvor sterkt ordet klumper',
        items: [
          'Fano kan leses omtrent som hvor mange treff som kommer sammen. Ligger kurven på 5, kommer treffene i grupper på rundt fem.',
          'Inne i båndet oppfører ordet seg som grammatikk. Over båndet er det noe tematisk eller episodisk ved det.',
        ],
      },
      {
        title: 'Formen: hvor lange klumpene er',
        items: [
          'Flat ved 1: ingen struktur, ordet er jevnt fordelt på alle skalaer.',
          'Stiger og flater ut: episoder. Der kurven flater ut, er bolkene større enn episodene, så knekkpunktet viser omtrent hvor lange de er.',
          'Stiger og faller igjen: episoder av en bestemt lengde, spredt jevnt nok over boka til at store bolker jevner dem ut.',
          'Stiger hele veien: en trend gjennom boka, for eksempel at ordet hører til én del eller blir vanligere mot slutten. Se på buen.',
          'Under 1: treffene kommer jevnere enn tilfeldig, i en fast rytme.',
        ],
      },
      {
        title: 'Når figuren ikke kan leses',
        items: [
          'Få treff: med under 20–30 treff er kurven mest støy. Antall treff står når du holder pekeren over et punkt.',
          'Store bolker: til høyre i figuren er det få bolker (ned til 8), så verdiene kan hoppe uten at det betyr noe. Les formen til venstre og i midten tryggest.',
          'Fano sier ikke hvor i boka klumpene ligger, bare at de finnes og hvor store de er.',
        ],
      },
    ],
    fanoNote: (baseChunk, minCount) =>
      `Boka deles i bolker på ${baseChunk} ord, og nabobolker slås sammen til større bolker. Fano er variansen delt på snittet av antall treff per bolk: ` +
      '1 betyr tilfeldig spredning, høyere betyr at ordet klumper seg. Det grå båndet er den midterste halvdelen av bokas egne ord ' +
      `(med minst ${minCount} forekomster), og den grå linja er medianen, regnet for hver bolkstørrelse. Ved linja står det ordet som følger den best; hold musa over linja for frekvens og rang. ` +
      'En kurve som stiger og flater ut, viser episoder av den lengden; en kurve som stiger hele veien, viser en trend gjennom boka; under 1 betyr jevn rytme.',
    dispEmptyHint:
      'Velg en bok fra listen over (eller klikk «📈 Bue» på en linje i Konkordans) for å se den narrative buen gjennom teksten.',
    // CorpusBuilder
    corpusModalTitle: 'Definer korpus',
    uploadFileTitle: 'Last opp korpusfil (.xlsx eller .csv)',
    uploadFileSub: 'Konverterer kolonnen dhlabid eller urn til Roaring-bitmap, eller leser inn en lagret Roaring-token (.token.json / .txt)',
    chooseFileBtn: 'Velg fil…',
    readingBtn: 'Leser…',
    corpusNameLabel: 'Navn på korpus (lagres automatisk under «Mine korpus»)',
    corpusNamePlaceholder:
      'f.eks. Skibsvrag, Ibsen-drama eller Avhandlinger 1990',
    textFilterLabel:
      'Begrens på søkeuttrykk i teksten (enkeltord, nærhetssøk eller frase)',
    fromYear: 'Fra år',
    toYear: 'Til år',
    yearPlaceholderFrom: 'Alle (f.eks. 1650 / 1800)',
    yearPlaceholderTo: 'Alle (f.eks. 1850 / 2026)',
    langLabel: 'Språk',
    allLangs: 'Alle språk',
    formLabel: 'Litterær form',
    allForms: 'Alle former',
    authorLabel: 'Forfatter (starter med)',
    subjectLabel: 'Emneord (starter med)',
    ddcLabel: 'Dewey / DDK (starter med)',
    ddcPlaceholder: '641 (mat) / 839.82 / 948.1',
    pasteIdsLabel: 'Eller lim inn dhlabid / URN eller en Roaring-token direkte (valgfritt)',
    copyTokenBtn: 'Kopier Roaring-token',
    downloadTokenBtn: 'Last ned token',
    shareCorpusTitle: 'Del korpuset',
    shareCorpusText: (label, size, url) =>
      `Korpuset «${label}» (${size}) fra DHLAB Korpusmotor. Åpne ${url} og last opp fila med + i søkefeltet, eller lim inn denne meldingen der.`,
    shareCorpusCopied: 'Korpuset er kopiert. Lim det inn i en e-post eller melding; mottakeren limer det inn i søkefeltet i appen.',
    shareFigureTitle: 'Del figuren',
    shareFigureText: (url) => `Fra DHLAB Korpusmotor: ${url}`,
    shareFigureCopied: 'Figuren er kopiert som bilde.',
    shareFailed: 'Delingen virket ikke i denne nettleseren. Bruk nedlasting i stedet.',
    toggleSeriesHint: 'Klikk for å skjule eller vise kurven',
    trendStatsToggle: 'Vis tall for hvert uttrykk (treff, dokumenter, tid)',
    cachedMs: 'cache',
    cacheToggleOn: 'Cache på',
    cacheToggleOff: 'Cache av',
    cacheToggleHint:
      'Med cache på vises svar på søk du har gjort før i økten, med en gang. Slå den av for å hente alle svar på nytt fra serveren, for eksempel for å måle svartid.',
    zoomDragHint: 'Dra i grafen for å zoome inn på en periode. Knip med to fingre (eller på styreflata) for å zoome inn og ut.',
    zoomResetHint: 'Dra eller knip for å zoome (på berøringsskjerm flytter én finger perioden), dobbeltklikk eller dobbelttrykk for hele perioden',
    zoomShowing: 'Viser',
    zoomResetBtn: (from, to) => `Hele perioden (${from}–${to})`,
    sliceBtn: 'Korpus av utsnittet …',
    sliceBtnTitle: 'Lag et korpus av det du ser: dokumentene i den viste perioden, gjerne bare de med treff på uttrykkene som vises',
    sliceTitle: (span) => `Korpus av utsnittet ${span}`,
    sliceWhat: 'Hvilke dokumenter',
    sliceOnlyHits: (exprs) => `Bare dokumenter med treff på ${exprs}`,
    sliceAllDocs: 'Alle dokumenter i perioden',
    sliceHitsNote: 'Linjer du har skrudd av, er ikke med. Flere uttrykk slås sammen (ELLER). I et korpus laget av et ord har nesten alle dokumentene ordet, så bruk andre ord i Trender der; kollokasjoner, konkordans og dokumenter virker som vanlig.',
    sliceAllNote: 'Hele perioden i korpuset du bruker, uansett treff. Godt som referanse å holde et treffkorpus opp mot.',
    sliceName: 'Navn',
    sliceMake: 'Lag korpuset',
    sliceDone: (label, size) => `«${label}» (${size} dokumenter) er lagret i «Mine korpus», under korpuset det er laget av på korpuskartet. Ingenting er søkt; ta det i bruk når du vil.`,
    sliceMaking: 'Lager …',
    sliceEmpty: 'Ingen dokumenter i perioden.',
    sliceNoHits: 'Ingen dokumenter med treff i perioden.',
    sliceSourceHits: (exprs, span) => `Dokumenter med treff på ${exprs}, ${span}`,
    sliceSourceSpan: (span) => `Alle dokumenter, ${span}`,
    trendNoPapers: 'ingen aviser i korpuset',
    trendOutsideCorpus: 'utenfor korpusets år',
    trendResolution: 'Oppløsning',
    trendAuto: 'auto',
    trendViewLabel: 'Visning',
    viewLines: 'Linjer',
    viewHeatmap: 'Varmekart',
    viewCircles: 'Sirkler',
    viewBreadth: 'Bredde og dybde',
    breadthXLabel: 'Dekning: andel bøker med treff (log) →',
    breadthYLabel: 'Intensitet: treff per bok med treff (log) →',
    breadthYLabelNorm: 'Intensitet: treff per million ord i bøker med treff (log) →',
    breadthRandomLabel: 'tilfeldig spredning',
    breadthIsoLabel: (lambda) => `${lambda} treff/bok`,
    breadthIsoLabelPpm: (ppm) => `${ppm} per mill.`,
    breadthNormLabel: 'Juster for boklengde',
    breadthSpeedLabel: 'Fart: hvor langt ordet flytter seg per tiår (1 = tidobling)',
    breadthSpeedTitle: (word, from, to, speed) => `${word}, ${from}–${to}: ${speed} per tiår`,
    breadthBinLabel: 'Periode',
    breadthBinAuto: (years) => `Automatisk (${years} år)`,
    breadthBinYears: (years) => `${years} år`,
    breadthHoverStats: (coverage, intensity, ppm, clumping) => [
      `dekning ${coverage} %, intensitet ${intensity} treff/bok`,
      `${ppm} per million ord, klumping ${clumping}×`,
    ],
    breadthNote: (years, minDocs, normalize) =>
      `Hvert punkt er ${years === 1 ? 'ett år' : `${years} år`} (bare perioder med minst ${minDocs} bøker med treff); åpen ring = første, stor prikk = siste. ` +
      'Bortover: ordet når flere bøker. Oppover: det brukes mer i bøkene der det står. ' +
      'Lange streker betyr stor endring, ikke lang tid; stiplet strek = perioder uten nok bøker er hoppet over. ' +
      (normalize
        ? 'Intensiteten er delt på gjennomsnittlig boklengde i perioden, så skrå linjer viser lik frekvens per million ord. ' +
          'Hold pekeren over et punkt for tall og klumping.'
        : 'Skrå linjer: like mange treff per bok i korpuset (ikke justert for boklengde). ' +
          'Stiplet kurve: tilfeldig spredning; jo høyere over den, desto mer klumper ordet seg. ' +
          'Hold pekeren over et punkt for tall.'),
    rowSortLabel: 'Rekkefølge',
    rowSortInput: 'Som skrevet',
    rowSortPeak: 'Etter tyngdepunkt i tid',
    rowSortTotal: 'Etter treff',
    rowScaleLabel: 'Skala',
    rowScaleRow: 'Hvert ord for seg',
    rowScaleShared: 'Felles',
    noBooksLabel: 'ingen bøker',
    showCentreLabel: 'Tyngdepunkt',
    circleSizeLabel: 'Sirkelstørrelse',
    metricLabel: 'Målestokk',
    moreOptionsBtn: 'Flere valg',
    downloadMenuBtn: 'Last ned',
    doctypeBadge: (d) => (d === 'digavis' ? 'Aviser' : d),
    doctypeChoiceLabel: 'Søk i',
    doctypeName: (d) => ({ digibok: 'Bøker', digavis: 'Aviser' })[d] ?? d,
    doctypeAll: 'Bøker og aviser',
    wholeCollectionOf: (d) => ({ digibok: 'Alle bøker', digavis: 'Alle aviser' })[d] ?? `Alle: ${d}`,
    serverBusy: (s) => `Mange bruker tjenesten nå. Prøver igjen om ${s} s …`,
    serverWarming: 'Korpusmotoren varmer opp etter en omstart. Søket kjøres når den er klar …',
    compareActiveLabel: (n) => `Sammenligner ${n} korpus`,
    compareExprCol: 'Uttrykk',
    compareCorpusCol: 'Korpus',
    compareHitsCol: 'Treff',
    compareDocsCol: 'Dokumenter med treff',
    compareCoverageCol: 'Dekning',
    comparePpmCol: 'Per million ord',
    compareCountNote:
      'Dekning og per million ord regnes ut fra hvert korpus sine egne dokumenter og ord, så korpus av ulik størrelse og type kan sammenlignes direkte. Stolpen viser per million ord i forhold til det høyeste korpuset for uttrykket.',
    fromDate: 'Fra (år eller dato)',
    toDate: 'Til (år eller dato)',
    datePlaceholderFrom: '1990 eller 1990-05-01',
    datePlaceholderTo: '1990 eller 1990-05-31',
    badDateInput: (s) => `Forstår ikke «${s}». Skriv et år (1990) eller en dato (1990-05-17, 17.05.1990 eller 19900517).`,
    newspaperLabel: 'Avis (starter med)',
    namedPeriodLabel: 'Periode hvert år',
    weekdayLabel: 'Ukedag',
    weekdayChoice: (w) =>
      ({
        '': 'Alle dager',
        '1-5': 'Hverdager (man.–fre.)',
        '6-7': 'Helg (lør.–søn.)',
        '1': 'Mandag',
        '2': 'Tirsdag',
        '3': 'Onsdag',
        '4': 'Torsdag',
        '5': 'Fredag',
        '6': 'Lørdag',
        '7': 'Søndag',
      })[w] ?? w,
    namedPeriodHint: 'Gjentas for hvert år fra og med Fra til og med Til.',
    noNamedPeriod: 'Hele året',
    periodName: (p) =>
      ({
        easter: 'Påske (palmesøndag–2. påskedag)',
        whitsun: 'Pinse (lørdag–2. pinsedag)',
        may17: '17. mai (16.–18. mai)',
        summer: 'Fellesferie (uke 28–30)',
        christmas: 'Jul (24.–31. desember)',
        newyear: 'Nyttår (31. des.–2. jan.)',
      })[p] ?? p,
    periodNeedsYears: 'Skriv årene perioden skal gjentas over i Fra og Til, for eksempel 1950 og 2000.',
    periodsTextLabel: 'Flere perioder (skill med ; eller linjeskift)',
    periodsCount: (n) => `${n} ${n === 1 ? 'periode' : 'perioder'}`,
    tooManyPeriods: (n, max) => `${n} perioder er for mange i ett korpus (høyst ${max}). Del opp årene.`,
    menuPng: 'Bilde (PNG)',
    menuSvg: 'Vektorgrafikk (SVG)',
    menuExcel: 'Regneark (Excel)',
    showCentreHint:
      'Loddrett strek: året der ordets bruk balanserer. Vannrett strek: spredning (standardavvik) i år på hver side.',
    centreSummary: (year, spread) => `tyngdepunkt ${year} ± ${spread} år`,
    importedTokenLabel: 'Importert token',
    unknownUrnsNote: 'URN-er ikke i samlingen',
    cancelBtn: 'Avbryt',
    applyCorpusBtn: 'Bruk korpus',
    buildingCorpusBtn: 'Bygger korpus…',
    helpTitle: 'Om DHLAB Korpusmotor',
    helpIntro:
      'Korpusmotoren søker i hele Nasjonalbibliotekets digitaliserte boksamling (713 913 bøker og 38,5 milliarder ord). Alle tellinger og trender beregnes eksakt uten utvalg ved hjelp av Roaring-bitmaps og arena-indekser.',
    helpSec1Title: '1. Bygge og bruke korpus («korpus i lomma»)',
    helpSec1Desc:
      'Klikk på «Definer korpus…» øverst for å avgrense hvilke bøker det søkes i (fra Excel/CSV med dhlabid/urn, fra katalogmetadata eller fra et søkeuttrykk i teksten). Korpuset lagres i nettleseren under «Mine korpus ▾».',
    helpSec2Title: '2. Søkesyntaks (klikk på et eksempel for å prøve)',
    helpSec3Title: '3. FTS5- og Elastic-syntaks',
    helpSec3Desc:
      'Søkemotoren forstår også FTS5-uttrykk (fra notebooks) og Elastic-nærhet (fra Nettbiblioteket). Dialekter kan ikke blandes i samme søk:',
    helpSec4Title: '4. Måltall i Trender og Telling',
  },
  nn: NN_STRINGS,
  en: {
    brandSub: 'DHLAB · Corpus Engine',
    profileCalm: 'Calm · grey',
    profilePeach: 'Standard · Peach 20',
    profileNbWeb: 'Like nb.no',
    profileNbWebBand: 'Like nb.no · grey top bar',
    profileDark: 'Dark standard · Aubergine',
    profileNeutral: 'Neutral · white',
    profileLoud: 'Loud · Peach 40',
    profileDarkNeutral: 'Dark neutral · black',
    profileDarkLoud: 'Dark loud · Plum',
    profileMixBand: 'Standard with an Aubergine top bar',
    profileMixStrip: 'White with a loud corpus line',
    profileMixNight: 'Dark top, light work area',
    profileLabel: 'Colour volume (NB visual profile)',
    pillSettings: 'Settings',
    pillOptions: 'Options',
    serverStatusTitle: 'Load on the server',
    serverResponse: 'Response time',
    serverNoAnswer: 'Not answering yet',
    serverOthersLabel: 'Other searches running',
    serverQueuedLabel: 'Searches in the queue',
    serverLastMinuteLabel: 'Calls in the last minute (all)',
    serverStatusNote: 'Others using the server at the same time can slow down the answers. Who they are is not shown. The dot is green when all goes through, amber when searches are queued.',
    langComing: 'coming',
    uploadCorpusBtn: 'Upload a corpus (.xlsx, .csv, .txt or a saved token)',
    uploadingCorpus: 'Reading the corpus file …',
    uploadNoIds: (file) => `No valid dhlabid or URN found in "${file}".`,
    groupUploadTitle: (file) => `Split «${file}»`,
    groupUploadHint:
      'The whole file is now your corpus. To compare groups in it instead, pick a column: each value becomes a corpus of its own, saved under My corpora and gathered in a corpus family on the map, and they are compared in Counts and Trends.',
    groupUploadColumn: 'Group by column',
    groupUploadValues: (n) => `${n.toLocaleString('en-GB')} ${n === 1 ? 'value' : 'values'}`,
    groupUploadOther: 'other',
    groupUploadUnknown: 'unknown',
    groupUploadMake: (n) => (n < 2 ? 'Choose at least 2 groups' : `Make ${n} corpora and compare`),
    groupUploadBusy: 'Making corpora …',
    groupUploadSkip: 'No thanks, use the whole file',
    trendFillAuto: (n) => `No fill with more than ${n} lines`,
    startPrompt: 'Which words would you like to look at?',
    viewSwitch: 'Change view',
    panelOptions: 'Options for this view',
    serverOthers: (n) => (n === 1 ? '1 other search running' : `${n} other searches running`),
    serverQueued: (n) => `${n} queued`,
    serverLoadTitle: (others, queued, perMinute) =>
      `Others using the server can make answers slower. Now: ${others} searches for others, ${queued} queued, ${perMinute} requests in the last minute (everyone).`,
    profileGroupLight: 'Light',
    profileGroupDark: 'Dark',
    profileGroupMix: 'Mixes',
    whatsNewBtn: "What's new",
    whatsNewTitle: "What's new in Neo-DHLAB",
    updateAvailableBtn: '↻ Update ready – Reload',
    helpBtn: 'Help',
    helpGuideLink: 'Read the user guide →',
    helpGuideHref: 'help/en.html',
    corpusBadge: 'Corpus',
    compareChip: 'Comp',
    compareChipValue: (n) => `${n} corpora`,
    wholeCollection: 'Entire book collection',
    booksUnit: 'books',
    bookSingularUnit: 'book',
    wordsUnit: 'words',
    resetCorpus: 'Entire collection',
    tabCounts: 'Counts',
    tabConcordance: 'Concordance',
    tabCollocations: 'Collocations',
    tabTrends: 'Trends',
    tabDispersion: 'Narrative arcs',
    tabDocuments: 'Documents',
    tabCorpusMap: 'Corpus map',
    tabWordLists: 'Word lists',
    wordListCount: (n) => (n === 1 ? '1 word list' : `${n.toLocaleString('en-GB')} word lists`),
    wordListNew: 'New word list',
    wordListNewName: 'word list',
    wordListUpload: 'Upload …',
    wordListEmpty: 'No word lists yet. A word list has a name and is used in the search field as @name. Write one entry per line:',
    wordListFormatTitle: 'How to write a word list',
    wordListFormat: 'sleep\ngood morning\nsleep: sleeps, slept, sleeping\nwar ; 12.4\npeace deal = NEAR(peace deal, 5)\n# lines starting with # are skipped',
    wordListEntries: (n) => (n === 1 ? '1 entry' : `${n.toLocaleString('en-GB')} entries`),
    wordListKind: (k) => ({ words: 'words', forms: 'with forms', weighted: 'weighted', expressions: 'expressions' })[k],
    wordListName: 'Name',
    wordListUsage: 'Write this in the search field:',
    wordListUsageEach: 'each entry on its own',
    wordListUsageGroup: 'all the words as one group',
    wordListUsageGroupPart: 'the whole list put together (Counts and Trends)',
    unionNotHere: 'This view cannot put whole expressions or phrases together with OR yet. Counts and Trends can. Otherwise, search for one expression at a time.',
    wordListUsageEntry: 'this entry only',
    wordListClash: (h) => `Another word list is also called @${h}. Give this one another name.`,
    wordListEntriesLabel: 'Entries',
    wordListSource: (kind, corpus, query, measure) =>
      [{ upload: 'Uploaded', collocations: 'From collocations', cluster: 'From a cluster' }[kind] ?? kind, corpus && `corpus: ${corpus}`, query && `search: ${query}`, measure && `weight: ${measure}`]
        .filter(Boolean)
        .join(' · '),
    wordListPreview: 'Searched as',
    wordListDownload: 'Download (JSON)',
    wordListDownloadAll: 'Download all',
    wordListDownloadTsv: 'TSV for spreadsheets',
    wordListDownloadTsvTitle: 'A table with the columns label, forms, weight and expression. An entry fills only the columns it uses.',
    wordListBadJson: (f) => `Could not read word lists from ${f}. The file must have been downloaded from here as JSON.`,
    listEvalEntry: 'Entry',
    listEvalEntryAll: 'the whole list',
    listEvalInQuery: (n, w) => `${n === 1 ? 'One word' : `${n} words`} on the list ${n === 1 ? 'is' : 'are'} part of the search itself (${w}) and cannot be among the collocates. Search without ${n === 1 ? 'it' : 'them'} to see ${n === 1 ? 'it' : 'them'} here.`,
    wordListDelete: 'Delete …',
    wordListDeleteConfirm: 'Delete the word list',
    wordListCancel: 'Cancel',
    wordListNoneMatch: 'No word list has that name.',
    wordListOpenView: 'Open word lists …',
    listEvalAgainst: 'Against word list',
    listEvalNone: 'none',
    listEvalK: 'Top',
    listEvalOnly: 'Only the list’s words',
    listEvalNote: (m) => `A word’s place follows the table’s order; the weights are compared with ${m}.`,
    listEvalFound: (f, e) => `${f} of ${e} entries are among the collocates`,
    listEvalTop: (n, k) => `${n} in the top ${k}`,
    listEvalTopTitle: 'Entries on the list among the first collocates. An entry counts when one of its words is a collocate.',
    listEvalPrecision: 'precision',
    listEvalPrecisionTitle: 'The share of the first collocates that are on the list.',
    listEvalRecall: 'recall',
    listEvalRecallTitle: 'The share of the list’s entries among the first collocates.',
    listEvalMedian: (r) => `median rank ${r}`,
    listEvalWeight: (s, k) => `${s} of the weight in the top ${k}`,
    listEvalWeightTitle: 'How much of the list’s total weight stands among the first collocates.',
    listEvalRhoTitle: 'Spearman’s rank correlation between the list’s weights and the measure, over the entries found: 1 is the same order, 0 no relation, −1 the opposite.',
    listEvalMissing: (n) => `${n} missing`,
    listEvalOnListTitle: 'On the word list',
    collPartMeasureLower: 'the measure you chose',
    collBundle: 'Data bundle ⬇',
    collBundleTitle: 'Download the raw data behind the table as one JSON file (format neo-dhlab.collocations, version 1): the search, the settings, the corpus and every row with its measures, per side or per part. No text from the collection. Readable in R, Python or a dedicated analysis app.',
    collPartTitle: 'Collocations per part',
    collPartEmpty: 'No hits in this part; it is left out of spread and mean.',
    collPartWhole: 'Whole',
    collPartByParts: (n) => `Per part (${n})`,
    collPartMeasure: 'Measure',
    collPartTop: 'Strongest per part',
    collPartShare: 'Per 1000 hits',
    collPartSpread: 'Spread',
    collPartSpreadTitle: 'The difference between the highest and lowest value across the parts. A word missing from a part counts as 0 (ratio: 1); a word too rare to measure, and parts without hits, are left out.',
    collPartMean: 'Mean',
    collPartRunning: (d, n) => `Fetching part ${Math.min(n, d + 1)} of ${n} …`,
    collPartNote: (r, n) => `${r} words from ${n} parts. The rows are the union of the strongest in each part; · means the word is not among the collocates there (counts as 0), – that it is too rare there to measure (left out).`,
    collPartSizeWarn: (m) => `${m} grows with the size of the sample, so parts of different size are not fully comparable. z and local G/φ hold up better.`,
    searchGuardNote: (n) => `The search makes ${n.toLocaleString('en-GB')} expressions. That is a lot to count at once.`,
    searchGuardGroup: 'Search as one group (@@)',
    searchGuardRun: 'Run anyway',
    collSaveOpen: 'Save as word list …',
    collSaveTitle: 'Save as word list',
    collSaveDefaultName: (q) => `collocates ${q}`,
    collSaveTop: 'Number of words',
    collSaveMeasure: 'Weight and order',
    collSaveSide: 'Side',
    collSaveSideBoth: 'Both sides',
    collSaveSideBefore: 'Before',
    collSaveSideAfter: 'After',
    collSaveNote: (n, m) => `${n} words with the highest ${m}, weighted by ${m}. The filter and hidden punctuation apply; the search and the corpus are noted on the list.`,
    collSaveButton: 'Save the word list',
    collSaveDone: (h) => `Saved. Use it in the search field as @${h} (each word on its own) or @@${h} (as one group).`,
    wordListStartHint: 'Type @ to search with a word list.',
    concPageBtn: 'Page',
    concPageBtnTitle: 'Show the hit on the original page',
    concPageFinding: 'Looking for the hit on the page …',
    concPageNotFound: 'Could not find the hit on the page (the page text may read differently).',
    concPageClosed: 'The page cannot be read from here.',
    concPageCutOnly: 'The whole page can be read at the National Library.',
    concPageAlt: (hit) => `Cut from the original page with «${hit}» marked`,
    concPageOpenNb: 'Open in the National Library',
    concPageSteps: 'Step between the hits in the book',
    concPagePrev: 'Previous hit',
    concPageNext: 'Next hit',
    concPageOf: (n, total, phrase) => `«${phrase}»: ${n} of ${total} in the book`,
    concPageTilereflow: 'Read in the book',
    bookReaderTitle: (title) => `Read «${title}» in Tilereflow`,
    bookReaderNewTab: 'Open in a new tab',
    bookReaderAdd: 'Add to reading list',
    bookReaderAddTitle: 'Adds the book to the reading list in Tilereflow (opens in a new tab)',
    corpusMapBuild: 'Build corpus …',
    corpusMapShare: 'Share',
    corpusMapBuildPetal: 'Build',
    corpusMapContent: 'Content',
    corpusMapContentHint: 'war, NEAR(ship storm, 10) …',
    corpusMapContentNote: 'The documents with hits for the search expression (window ±5).',
    corpusMapShareHint: 'The corpus is shared as a small file with its token, which can be loaded again with + in the search field.',
    corpusMapBack: 'Back without changing',
    corpusMapUse: 'Use in search',
    corpusMapRename: 'Rename',
    corpusMapRenameSave: 'Save the name',
    corpusMapRenamed: (label) => `The corpus is now called «${label}».`,
    corpusMapRemove: 'Remove corpus',
    corpusMapRemoveAsk: (label) => `Remove «${label}» from My corpora? Corpora made from it stay.`,
    corpusMapRemoved: (label) => `«${label}» has been removed from My corpora.`,
    peptidesLabel: 'Peptides: tools that do something to a corpus',
    peptideDedupName: 'Dedup',
    peptideDedupHint: 'Dedup: drag a corpus here, or drag this onto a corpus. Click to read what it does.',
    peptideDedupAbout: [
      'A peptide is a small tool that does something to a corpus. Drag a corpus here, or drag the peptide onto a corpus.',
      'Dedup removes duplicates, so each book stands once. When one URN has several dhlabids (the book was scanned or OCR\'d again), the latest OCR is kept. When the same author and title come in several editions, the newest is kept, or the oldest if you like.',
      'Titles must be the same apart from case and punctuation, so «Amtmandens døttre» and «Amtmannens døtre» still count as two books. Books without an author are never merged.',
      'You see what is merged before you say OK. The result is a new corpus under the old one, which stays as it was.',
    ],
    dedupSuffix: 'without duplicates',
    dedupTitle: (label) => `Dedup: ${label}`,
    dedupBooksOnly: 'Dedup is for books. Newspapers have one URN per issue, so there are no duplicates to remove this way.',
    dedupTooLarge: (max) => `The corpus is too large to go through from the browser (at most ${max} books). Make a smaller corpus first, for instance with the flower.`,
    dedupReading: (read, size) => `Reading metadata … ${read} of ${size} books`,
    dedupEditions: 'Merge editions (same author and title)',
    dedupKeepNewest: 'Keep the newest edition',
    dedupKeepOldest: 'Keep the oldest edition',
    dedupSummary: (before, after) => `${before} books → ${after}`,
    dedupSameUrn: (n) => `${n} with the same URN as another (the latest OCR is kept)`,
    dedupEditionsRemoved: (n, titles) => `${n} editions merged in ${titles} titles`,
    dedupGroupYears: (years, kept) => `${years} → keeps ${kept}`,
    dedupNone: 'No duplicates found.',
    dedupUnread: (n) => `${n} books could not be read, so the corpus is not made. Try a smaller corpus.`,
    peptidePeriodsName: 'Periods',
    peptidePeriodsHint: 'Periods: drag a corpus here, or drag this onto a corpus. Click to read what it does.',
    peptidePeriodsAbout: [
      'A peptide that cuts a corpus into periods of whole years and makes one new corpus per period. It works on books and newspapers.',
      'Cut either into periods of the same number of years (every 10 years: 1950–1959, 1960–1969 …) or into a number of equal parts, with about as many documents in each.',
      'Drag a corpus here, or drag the peptide onto a corpus. You see the spread over the years and the periods before anything is made. The new corpora go under the old one on the map and into My corpora.',
    ],
    peptideGatherName: 'Gather',
    peptideGatherHint: 'Gather: drag it to one corpus after another, then click it to make a family of them.',
    peptideGatherAbout: [
      'A peptide that gathers several corpora into a family, instead of splitting one.',
      'Drag it to a corpus, then to the next, and so on (or drag the corpora here). A corpus it meets again goes out. While it holds corpora, it shows how many.',
      'Click the peptide to finish: make a family of the corpora, or use them in the search at once and compare them. “Put out” lets them go without making anything.',
    ],
    gatherIn: (label, n) => `“${label}” is gathered (${n}).`,
    gatherOut: (label) => `“${label}” is taken out.`,
    gatherRemove: 'Take out',
    gatherTotal: (size) => `${size} documents in all`,
    gatherNeedsTwo: 'Gather at least two corpora.',
    gatherNameLabel: 'Name of the family',
    gatherOff: 'Put out',
    periodsTitle: (label) => `Cut “${label}” into periods`,
    periodsReading: 'Counting documents per year …',
    periodsNoYears: 'No years found in the corpus.',
    periodsMode: 'How to cut',
    periodsModeYears: 'Every n years',
    periodsModeEqual: 'n equal parts',
    periodsStep: 'Years per period',
    periodsParts: 'Number of parts',
    periodsFrom: 'From year',
    periodsTo: 'To year',
    periodsSummary: (n) => (n === 1 ? '1 period' : `${n} periods`),
    periodsUndated: (n) => `${n} documents without a year are left out.`,
    periodsTooMany: (n, max) => `${n} periods are too many: at most ${max} at a time. Pick longer periods or a shorter span.`,
    periodsPushOut: (n, max) => `My corpora holds ${max} corpora: the ${n === 1 ? 'oldest one' : `${n} oldest`} will drop out.`,
    periodsNameLabel: 'Name before the years',
    periodsMake: (n) => (n === 1 ? 'Make the corpus' : `Make ${n} corpora`),
    periodsMaking: (done, total) => `Making ${done} of ${total} …`,
    periodsCreated: (n, label) => `${n} corpora made from “${label}”, under it on the map and in My corpora.`,
    periodsFamilyName: (label) => `${label} · periods`,
    peptidePressName: 'Newspapers',
    peptidePressHint: 'Newspapers: drag a newspaper corpus here, or drag this onto one. Click to read what it does.',
    peptidePressAbout: [
      'A peptide that splits a newspaper corpus by groups of papers, making one corpus per group, gathered in a family.',
      'The first grouping is the party press: conservative, labour, liberal (Venstre), Centre Party, socialist, Christian, business and independent. «Other papers» (the rest) can be added. More groupings will come.',
      'The ties are the historical ones and changed over time, so read the groups against the years. The dialog lists the papers in each group.',
    ],
    pressTitle: (label) => `Split «${label}» by newspapers`,
    pressNotNews: 'This peptide works on newspaper corpora only.',
    pressScheme: 'Grouping',
    pressCounting: (done, total) => `Counting the groups (${done} of ${total}) …`,
    pressRestNote: 'Every paper in the corpus that is not in one of the groups above.',
    pressNone: 'No groups chosen.',
    pressNameLabel: 'Name before the groups',
    familyLabel: 'Corpus family',
    familyPicked: (n) => `${n} corpora gathered`,
    familyDefaultName: (n) => `Family of ${n}`,
    familyMake: 'Make family',
    familyCreated: (label) => `The family “${label}” is made.`,
    familyCompareFirst: (n) => `Compares the first ${n}`,
    familyDissolved: (label) => `The family “${label}” is dissolved; the corpora remain.`,
    familyJoined: (corpus, family) => `“${corpus}” is in “${family}”.`,
    familyParts: (n) => `${n} ${n === 1 ? 'part' : 'parts'}`,
    familyPartsHint: 'Click a part to search it on its own.',
    familyExplode: 'Show the parts',
    familyCollapse: 'Gather the parts',
    familyDelete: 'Delete',
    familyDeleteAsk: (label, n) => `Delete the family “${label}”? Its ${n} parts can stay in My corpora, or go with it.`,
    familyDeleteOnly: 'Only the family',
    familyDeleteAll: 'Family and parts',
    familyDeletedAll: (label, n) => `The family “${label}” and its ${n} parts are deleted.`,
    corpusMapHide: 'Hide',
    corpusMapHiddenNote: (label) => `“${label}” and everything made from it are on the shelf above the map.`,
    corpusMapShelf: 'Hidden:',
    corpusMapShelfEmpty: 'no corpora are hidden',
    corpusMapResetHeights: 'Height by size',
    corpusMapFocus: 'Only this',
    corpusMapFocusOn: (l) => `Showing only «${l}» and what hangs together with it`,
    corpusMapShowAll: 'Show all',
    corpusBundle: 'Corpus bundle:',
    corpusBundleHint: 'Download the corpora with their names, families and places on the map as one file.',
    corpusBundleAll: (n) => `Download all (${n})`,
    corpusBundleShown: (n) => `Download those on the map (${n})`,
    corpusBundleImport: 'Read in …',
    corpusBundleImportHint: 'Read in a corpus bundle. The corpora you already have are not changed.',
    corpusBundleSaved: (c, f, mb) => `Downloaded ${c} ${c === 1 ? 'corpus' : 'corpora'}${f ? ` and ${f} ${f === 1 ? 'family' : 'families'}` : ''} (${mb < 0.1 ? 'under 0.1' : mb.toFixed(1)} MB).`,
    corpusBundleRead: (c, f, k) => !c && !f ? 'You already had everything in the bundle.' : `Read in ${c} ${c === 1 ? 'corpus' : 'corpora'}${f ? ` and ${f} ${f === 1 ? 'family' : 'families'}` : ''}.${k ? ` You already had ${k}.` : ''}`,
    corpusBundleNoRoom: (n, room, max) => `The bundle has ${n} new corpora, but there is only room for ${room} more (at most ${max}). Nothing was read in.`,
    corpusBundleElsewhere: 'This is a corpus bundle with several corpora. Read it in with + in the search field, or from the options on the corpus map.',
    corpusBundleNotReady: 'My corpora have not loaded yet. Try again in a moment.',
    corpusBundleProblem: {
      'not-a-bundle': 'The file is not a corpus bundle, or it is damaged.',
      'newer-version': 'The corpus bundle was made with a newer version of the app. Reload the page and try again.',
      'too-big': 'The file is too large to be a corpus bundle (over 100 MB).',
    },
    corpusMapLayout: 'Map layout',
    corpusMapGraph: 'Graph',
    corpusMapGrid: 'Grid',
    corpusMapSort: 'Sort by',
    corpusMapSortName: 'Name',
    corpusMapSortSize: 'Size',
    corpusMapSortAsc: 'ascending',
    corpusMapSortDesc: 'descending',
    corpusMapSortTurn: 'Click to turn the order',
    corpusMapUnhide: (label) => `Show “${label}” again`,
    corpusMapStretch: 'Drag to give the sizes here more room. Double-click to reset.',
    corpusMapResetScale: 'Even bands',
    corpusMapView: 'View',
    corpusMapViews: 'Saved views',
    corpusMapViewAll: 'All corpora',
    corpusMapHidden: (n) => `${n} hidden`,
    corpusMapViewDelete: (name) => `Delete the view «${name}»`,
    corpusMapViewFilter: 'Find a corpus',
    corpusMapViewShowAll: 'Show all',
    corpusMapViewShowNone: 'Hide all',
    corpusMapViewName: 'Name of the view',
    corpusMapViewSave: 'Save the view',
    corpusMapField: { authors: 'Author', year: 'Year', subjects: 'Subject', literaryform: 'Form', lang_doc: 'Language', publisher: 'Publisher', ddc: 'Dewey', title: 'Newspaper', city: 'Town', weekday: 'Weekday' },
    corpusMapCountingShort: 'Counting …',
    corpusMapNoDocs: 'No documents in this corpus.',
    corpusMapMake: (n) => `Make the corpus (${n})`,
    corpusMapFrom: 'From',
    corpusMapTo: 'To',
    corpusMapCount: 'Count',
    corpusMapTypeHint: 'Type for suggestions …',
    corpusMapMillions: (n) => `${n} M`,
    corpusMapCombineTitle: 'Combine corpora',
    corpusMapCounting: 'Counting shared documents …',
    corpusMapOpName: { or: 'Both together', and: 'Shared only', minus: (a, b) => `${short(a)} without ${short(b)}` },
    corpusMapNameLabel: 'Name of the new corpus',
    corpusMapSave: 'Make the corpus',
    corpusMapEmpty: 'The result was empty, so no corpus was made.',
    corpusMapCreated: (label, size) => `Made «${label}» with ${size.toLocaleString('en-GB')} documents.`,
    docsEmptyHint: 'Search for something to see a sample of the documents with hits.',
    docsExprLabel: 'Expression',
    docsNewSample: 'New sample',
    docsLayoutLabel: 'Show as',
    docsLayoutList: 'List',
    docsLayoutCovers: 'Covers',
    docsLayoutClusters: 'Clusters',
    presetCorporaHeader: 'Ready-made corpora',
    recentCorporaHeader: 'Recently used',
    quickCorpusLabel: 'Switch corpus quickly',
    quickCorpusEmpty: 'Corpora you search in will show here.',
    presetCorpusLabel: (id) => `${({ fiction: 'Fiction', nonfiction: 'Non-fiction', history: 'History', social: 'Social sciences', religion: 'Religion', biology: 'Biology', medicine: 'Medicine', chemistry: 'Chemistry', food: 'Food and drink', easter: 'Newspapers at Easter', summer: 'Newspapers in the summer holiday', advent: 'Newspapers in Advent', christmas: 'Newspapers at Christmas', newyear: 'Newspapers at New Year' } as Record<string, string>)[id] ?? id} 1950–2025`,
    docsClusterCount: 'Number of clusters',
    docsClustering: 'Grouping the documents by collocates …',
    docsClusterHead: (n) => `${n.toLocaleString('en-GB')} ${n === 1 ? 'document' : 'documents'}`,
    docsClusterMake: 'Save the cluster as a corpus',
    compareLayoutLabel: 'Layout',
    compareLayoutByWord: 'Panel per word',
    compareLayoutByCorpus: 'Panel per corpus',
    compareLayoutHeatmap: 'Heatmap',
    compareHeatTime: 'Over time',
    compareHeatTotal: 'Overall',
    compareHeatExpr: 'Expression',
    compareHeatCell: (expr, corpus, period, pm, hits) =>
      `"${expr}" in ${corpus}${period ? `, ${period}` : ''}: ${pm.toLocaleString('en-GB', { maximumFractionDigits: 2 })} per million words (${hits.toLocaleString('en-GB')} hits)`,
    trendBucketPlural: { month: 'months', week: 'weeks', day: 'days' },
    compareHeatTimeNote: (bin, outer, unit = 'years') =>
      `Colour strength shows hits per million words${bin > 1 ? `, in groups of ${bin} ${unit}` : ''}. ${outer === 'word' ? 'Each expression has its own scale, shared by the corpora under it.' : 'Each corpus has its own scale, shared by the expressions in it.'} Strength follows the square root, so low values show next to a peak. Blank cells have no text.`,
    compareHeatTotalNote: (outer) =>
      `Hits per million words for the whole period. Colour strength is per row: the strongest cell is ${outer === 'word' ? 'the corpus where the expression is most common' : 'the expression most common in the corpus'}. Strength follows the square root.`,
    compareHeatCorpus: 'Corpus',
    compareLayoutLines: 'Lines',
    comparePanelView: 'In each panel',
    compareHeatOuterLabel: 'Group by',
    compareHeatOuterWord: 'Word',
    compareHeatOuterCorpus: 'Corpus',
    docsClusterSaved: 'Saved ✓',
    docsCorpusSaved: (label, size) =>
      `The corpus "${label}" (${size.toLocaleString('en-GB')} documents) is saved under "My corpora". Pick it there when you want to use it.`,
    docsTypicality: (sim) => `typicality: ${sim.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    docsCorpusClusterLabel: (expr, words) => `${expr} · ${words.join(', ')}`,
    docsClustersNote: (docs, cols, seconds) =>
      `${docs.toLocaleString('en-GB')} documents with hits are grouped by how often they use the expression's ${cols} strongest collocates (tf-idf, k-means). The words by each cluster are those that set it most apart from the rest, and the covers are the cluster's most typical documents: those closest to its centre (the typicality under each cover is a cosine between 0 and 1, where 1 is the middle of the cluster). A corpus of a cluster holds only the documents in the sample. ${seconds.toLocaleString('en-GB', { maximumFractionDigits: 1 })} s.`,
    docsClustersUnassigned: (n) =>
      `${n.toLocaleString('en-GB')} ${n === 1 ? 'document has' : 'documents have'} none of the collocates and are left out.`,
    docsNoCover: 'No cover',
    docsMakeAll: (n) => `Make a corpus of all hits (${n.toLocaleString('en-GB')})`,
    docsMakePicked: (n) => `Make a corpus of ${n} picked`,
    docsClearPicks: 'Clear the picks',
    docsPick: (title) => `Pick "${title}"`,
    docsMaking: 'Making the corpus …',
    docsCorpusAllLabel: (expr, within) => (within ? `${expr} in ${within}` : `Hits for ${expr}`),
    docsCorpusPickedLabel: (expr, n) => `${expr} · ${n} picked`,
    docsCorpusMade: (label, size) =>
      `The corpus "${label}" (${size.toLocaleString('en-GB')} documents) is made, in use and saved under "My corpora".`,
    docsLoading: 'Fetching documents with hits …',
    docsSummary: (docs, shown) =>
      `${docs.toLocaleString('en-GB')} documents with hits. Here are ${shown} of them, picked at random.`,
    docsTiming: (total, pool, metadata) =>
      pool > 0
        ? `Fetched in ${total} ms: documents with hits ${pool} ms, metadata ${metadata} ms.`
        : `Fetched in ${total} ms (metadata).`,
    docsNone: 'No documents with hits.',
    docsNote:
      'The sample is drawn from up to 1000 documents with hits. The title links to the document in Nettbiblioteket, with the search highlighted. The text around the hits is under Concordance.',
    searchPlaceholder: 'Search: demokrati, diktatur or NEAR(skib storm, 10)',
    recentSearches: 'Recent ▾',
    recentSearchesHeader: 'Recent searches (saved in browser)',
    closeBtn: 'Close',
    searchBtn: 'Search',
    searchingBtn: 'Searching…',
    countingStatus: 'Counting …',
    trendLoadingStatus: 'Fetching the time series …',
    windowLabel: 'Window',
    symmetricLabel: 'Symmetric',
    trendPeriodLabel: 'Period',
    trendBucket: { auto: 'Auto', year: 'Year', month: 'Month', week: 'Week', day: 'Day' },
    trendYearsOnly: 'Books are counted per year. Month, week and day are for newspapers, which have dates; books may get them with release dates.',
    trendAutoHint: 'Follows the zoom: years for long spans, months for a decade, weeks for a year, days for a few weeks',
    trendBucketPoint: { month: 'Month', week: 'Week', day: 'Day' },
    trendWeekLabel: (d) => `week from ${d}`,
    trendPeriodFrom: 'From',
    trendPeriodTo: 'To',
    trendPeriodApply: 'Use the dates',
    trendPeriodNote: 'Newspapers only. Without dates the line runs over the whole corpus; days usually need dates (at most 20,000 periods).',
    trendGapsLabel: 'Periods without papers',
    trendGaps: { dense: 'Skip', calendar: 'Show as gaps' },
    trendGapsHint: {
      dense: 'The line runs straight from period to period with papers, e.g. from Easter to Easter',
      calendar: 'The axis follows the calendar, and the line breaks where the corpus has no papers',
    },
    trendSmooth: (n, b) => {
      const [sg, pl] = { month: ['month', 'months'], week: ['week', 'weeks'], day: ['day', 'days'] }[b];
      return n <= 1 ? `None (1 ${sg})` : `${n}-${sg} mean`;
    },
    trendTooManyPeriods: 'Too many periods for one line (at most 20,000). Pick week or month, or set dates in the options.',
    caseSensitiveLabel: 'Match case',
    caseSensitiveNote: 'Applies to counts, trends and the concordance. The first word of a sentence always has a capital letter.',
    expressionsCount: 'expressions (comma-separated)',
    fixSyntaxHint: 'Fix the syntax error above to run the search',
    hitsLabel: 'Total matches',
    booksWithHitsLabel: 'Books with matches',
    responseTimeLabel: 'Response time',
    coverageLabel: 'Coverage',
    intensityLabel: 'Intensity',
    hitsPerBook: 'hits/book',
    downloadExcel: 'Download Excel (.xlsx)',
    showAsTrends: 'View as trend lines →',
    comparePairBtn: 'Compare Pairs vs. Anchor',
    compareSpansBtn: 'Compare Spans vs. ^anchor',
    comparingBtn: 'Comparing…',
    resultsCountHeader: 'Results',
    colExpression: 'Query',
    colCountMode: 'Count mode',
    colHits: 'Matches',
    colBooks: 'Books',
    colCoverage: 'Coverage (doc/N)',
    colIntensity: 'Intensity (hits/book)',
    colTime: 'Time',
    colConcordance: 'Concordance',
    showBtn: 'View →',
    useThisQuery: 'Use this query',
    metricPpm: 'Per million words',
    metricCohort: 'Cohort (%)',
    metricCoverage: 'Coverage (% books)',
    metricIntensity: 'Intensity (hits/book)',
    metricClumping: 'Clumping (× random)',
    metricTotal: 'Absolute count',
    metricCumulative: 'Cumulative',
    smoothingLabel: 'Smoothing',
    smooth1: 'None (1 yr)',
    smooth3: '3-yr mean',
    smooth5: '5-yr mean',
    smooth11: '11-yr mean',
    showNumbers: 'Show table',
    hideNumbers: 'Hide table',
    calculatingLabel: 'Computing',
    yearLabel: 'Year',
    noTrendData: 'No counts found for this query in this corpus.',
    curveStyleBtn: 'Curve style ▾',
    curveThicknessLabel: 'Thickness:',
    pointSizeLabel: 'Point size:',
    fontSizeLabel: 'Font size:',
    curveAlphaLabel: 'Alpha (opacity):',
    curveFillLabel: 'Fill area under curve',
    curveResetBtn: 'Reset',
    exprLabel: 'Query:',
    linesCountLabel: 'Lines',
    refetchBtn: 'Refresh',
    fetchingBtn: 'Loading…',
    loadingConcordance: 'Loading concordance lines…',
    colBook: 'Book (NB Digital Library)',
    colLeft: 'Left context',
    colHit: 'Match',
    colRight: 'Right context',
    colArc: 'Arc',
    arcBtnLabel: '📈 Arc',
    arcBtnTitle: (title) =>
      `View narrative arc in "${title}"`,
    linesFromBooks: (lines, books) => `${lines} lines from ${books} books`,
    // Collocations
    collDirLabel: 'Direction:',
    collDirBoth: (w) => `Both sides (±${w} words)`,
    collDirSplit: (w) => `Before | After (−${w} | +${w})`,
    collDirBefore: (w) => `Before only (−${w} words)`,
    collDirAfter: (w) => `After only (+${w} words)`,
    collWinLabel: 'Window (length):',
    collSampleLabel: 'Sample (matches):',
    collPerBookLabel: 'Hits/book:',
    collPerBook1: '1 (most books)',
    collPerBookN: (n) => `${n} per book`,
    collFoldLabel: 'Fold case (A/a)',
    collHidePunctLabel: 'Hide punctuation',
    collExpectedServer: 'G from the sample (slow)',
    collExpectedServerHint:
      'The server computes the expected count from the documents in the sample. It takes time: the first call over newspapers can take 20–30 s, books 5–10 s.',
    collRefLoading: 'Fetching reference counts for G, ratio and tf-idf …',
    collRefNote: 'G, ratio and tf-idf are computed against the whole collection.',
    collRefNeedsFold: 'G, ratio and tf-idf against the whole collection need "Fold case (A/a)".',
    collRefError: 'Could not fetch reference counts, so G, ratio and tf-idf are missing.',
    collTfidfTitle: 'tf-idf: count · ln(documents in the collection / documents with the word)',
    collLocalScore: 'Local G/φ',
    collLocalScoreTitle:
      'Local attraction: does the word occur next to the search word more often than elsewhere in the same documents? Log-likelihood G against the documents\' own counts, divided by the spread φ, which damps patterns from a few documents.',
    collLocalRatio: 'Local ratio',
    collLocalRatioTitle: 'Occurrences in the windows / expected if the word were placed at random in the same documents',
    collLocalBooks: 'Docs (exp.)',
    collLocalBooksTitle: 'Documents with the word in a window, and how many there would be by chance',
    collLocalNote: (docs) => `local measures against the same ${docs} documents`,
    collLocalTooLarge: (max) => `local measures only for samples up to ${max} hits`,
    collFilterPlaceholder: 'Filter collocate…',
    collLoadingSub: (sample, perBook, w) =>
      `Sample: up to ${sample} matches (max ${perBook} per book, window ±${w} words)`,
    collColWord: 'Collocate (word)',
    collColWordBefore: 'Word before',
    collColWordAfter: 'Word after',
    collColCount: 'Count',
    collColShare: 'Share',
    collColDist: (mu0) => `Distance (dist, μ₀=${mu0})`,
    collColSd: 'Spread (sd)',
    collColZ: 'Proximity z (z)',
    collCaptionBefore: (word, w, mu0) =>
      `← Before "${word}" (−${w} words · μ₀=${mu0})`,
    collCaptionAfter: (word, w, mu0) =>
      `After "${word}" → (+${w} words · μ₀=${mu0})`,
    // Narrative arcs (Dispersion)
    dispHeaderTitle: (count) => `Narrative arcs · Books (${count}/10):`,
    dispCorpusHits: (hits, total) =>
      `Showing ${hits.toLocaleString('en-GB')} of ${total.toLocaleString('en-GB')} books in the corpus, the ones with hits for the search.`,
    dispCorpusNoHits: (total) =>
      `None of the ${total.toLocaleString('en-GB')} books in the corpus has hits for the search.`,
    dispHeaderSub:
      'Narrative arc across the text – select 1–10 books from the corpus or click "📈 Arc" in Concordance',
    dispFilterPlaceholder: 'Filter title/author or dhlabid…',
    dispAddIdBtn: '+ Add ID',
    dispKeepFirstBtn: 'Keep first only',
    dispAxisLabel: 'Text axis:',
    dispAxisBins: (bins) => `Relative position (0–100% in ${bins} bins)`,
    dispAxisWindow: (win) => `Fixed text windows (${win} words)`,
    dispPartsLabel: 'Bins:',
    dispPartsOption: (n) => `${n} bins`,
    dispWordsPerWinLabel: 'Words/win:',
    dispMultiBooksLabel: 'Multiple books:',
    dispMultiConcat: 'Sequential (authorship / timeline)',
    dispMultiStack: 'Stacked (one arc per book)',
    dispMultiSum: 'Superimposed (combined 0–100% profile)',
    dispMetricLabel: 'Metric:',
    dispMetricPer1k: 'Per 1,000 words',
    dispMetricRaw: 'Raw matches per segment',
    dispSmooth1: 'None (1)',
    dispSmooth3: '±1 bin (3)',
    dispSmooth5: '±2 bins (5)',
    dispSmooth9: '±4 bins (9)',
    dispSmooth15: 'Broad arc (±7)',
    dispLoading: 'Computing narrative arc across the text…',
    dispHoverSegment: (seg, total, pct) =>
      `Segment ${seg} / ${total} (${pct}% through text):`,
    dispPer1kUnit: 'per 1k words',
    dispRawLabel: 'raw',
    dispHoverHint:
      'Hover over the narrative arc to inspect density across the text.',
    dispViewArc: 'Arc',
    dispViewFano: 'Fano: book',
    fanoTitle: 'Fano curve',
    fanoXLabel: 'words per chunk (log) →',
    fanoYLabel: 'Fano: variance / mean (log) →',
    fanoPoissonLabel: 'random (1)',
    fanoMedianLabel: 'typical word',
    fanoMedianPointTitle: (size, fano, word) =>
      `Median with chunks of ${size.toLocaleString('en-GB')} words: Fano ${fano}` + (word ? `. Closest to the median here: "${word}"` : ''),
    fanoTypicalTitle: (word, rank, count, types) =>
      `The line is the median Fano of the book's ${types.toLocaleString('en-GB')} word types with at least 20 occurrences, computed for each chunk size. ` +
      `Each word type counts once, whatever its frequency. The word that follows the line best is "${word}" ` +
      `(${count.toLocaleString('en-GB')} occurrences, rank ${rank.toLocaleString('en-GB')} by frequency in the book).`,
    fanoLoading: 'Fetching word bags per chunk …',
    fanoTooShort: 'Some books are too short for a Fano curve (needs at least 8 chunks of 300 words).',
    fanoMaxBooks: (n) => `Showing the first ${n} books.`,
    fanoPointTitle: (word, size, fano, hits) =>
      `${word}: Fano ${fano} with chunks of ${size.toLocaleString('en-GB')} words (${hits.toLocaleString('en-GB')} hits in the book)`,
    fanoGuideTitle: 'How to read the Fano chart',
    fanoGuideIntro:
      'Fano looks for signal against noise. The chart answers two questions: do the hits come in clumps, and if so, how long are the clumps, in words? ' +
      'The arc shows where in the book a word occurs; Fano shows how it comes, spread out or in clumps.',
    fanoGuideSections: [
      {
        title: 'The three references',
        items: [
          'Dashed line at 1: pure noise. The hits are scattered at random, independently of each other.',
          'Grey band and "typical word": the book\'s own background texture. Almost every word in real text clumps a little, so compare the search word with the band, not with 1.',
          'The search word\'s curve: the signal.',
        ],
      },
      {
        title: 'Height: how strongly the word clumps',
        items: [
          'Fano can be read roughly as how many hits come together. A curve at 5 means the hits come in groups of about five.',
          'Inside the band the word behaves like grammar. Above the band there is something thematic or episodic about it.',
        ],
      },
      {
        title: 'Shape: how long the clumps are',
        items: [
          'Flat at 1: no structure, the word is evenly spread at every scale.',
          'Rises and levels off: episodes. Where the curve levels off, the chunks have grown larger than the episodes, so the bend shows roughly how long they are.',
          'Rises and falls again: episodes of a certain length, spread evenly enough through the book that large chunks even them out.',
          'Keeps rising: a trend through the book, for example a word that belongs to one part or grows more common towards the end. Look at the arc.',
          'Below 1: the hits come more evenly than chance, in a steady rhythm.',
        ],
      },
      {
        title: 'When the chart cannot be read',
        items: [
          'Few hits: with fewer than 20–30 hits the curve is mostly noise. The number of hits shows when you hover over a point.',
          'Large chunks: on the right of the chart there are few chunks (down to 8), so values can jump without meaning anything. Read the shape on the left and in the middle with most confidence.',
          'Fano does not say where in the book the clumps are, only that they exist and how large they are.',
        ],
      },
    ],
    fanoNote: (baseChunk, minCount) =>
      `The book is split into chunks of ${baseChunk} words, and neighbouring chunks are joined into larger ones. Fano is the variance divided by the mean of the hits per chunk: ` +
      '1 means random spread, higher means the word clumps. The grey band is the middle half of the book\'s own words ' +
      `(with at least ${minCount} occurrences), and the grey line is their median, computed for each chunk size. The word that follows it best is shown by the line; hover the line for its frequency and rank. ` +
      'A curve that rises and flattens shows episodes of that length; one that keeps rising shows a trend through the book; below 1 means an even rhythm.',
    dispEmptyHint:
      'Select a book above (or click "📈 Arc" on a line in Concordance) to view its narrative arc across the text.',
    // CorpusBuilder
    corpusModalTitle: 'Define corpus',
    uploadFileTitle: 'Upload corpus file (.xlsx or .csv)',
    uploadFileSub: 'Converts dhlabid or urn column into a Roaring bitmap, or loads a saved Roaring token (.token.json / .txt)',
    chooseFileBtn: 'Choose file…',
    readingBtn: 'Reading…',
    corpusNameLabel: 'Corpus name (saved automatically under "My corpora")',
    corpusNamePlaceholder:
      'e.g. Shipwrecks, Ibsen plays, or 1990s dissertations',
    textFilterLabel:
      'Restrict by text search expression (word, proximity, or phrase)',
    fromYear: 'From year',
    toYear: 'To year',
    yearPlaceholderFrom: 'All (e.g. 1650 / 1800)',
    yearPlaceholderTo: 'All (e.g. 1850 / 2026)',
    langLabel: 'Language',
    allLangs: 'All languages',
    formLabel: 'Literary form',
    allForms: 'All forms',
    authorLabel: 'Author (starts with)',
    subjectLabel: 'Subject (starts with)',
    ddcLabel: 'Dewey / DDC (starts with)',
    ddcPlaceholder: '641 (food) / 839.82 / 948.1',
    pasteIdsLabel: 'Or paste dhlabid / URN or a Roaring token directly (optional)',
    copyTokenBtn: 'Copy Roaring token',
    downloadTokenBtn: 'Download token',
    shareCorpusTitle: 'Share the corpus',
    shareCorpusText: (label, size, url) =>
      `The corpus «${label}» (${size}) from the DHLAB Corpus Engine. Open ${url} and upload the file with + in the search field, or paste this message there.`,
    shareCorpusCopied: 'The corpus is copied. Paste it into a mail or message; the recipient pastes it into the search field of the app.',
    shareFigureTitle: 'Share the figure',
    shareFigureText: (url) => `From the DHLAB Corpus Engine: ${url}`,
    shareFigureCopied: 'The figure is copied as a picture.',
    shareFailed: 'Sharing did not work in this browser. Use download instead.',
    toggleSeriesHint: 'Click to hide or show the line',
    trendStatsToggle: 'Show numbers for each expression (hits, documents, time)',
    cachedMs: 'cached',
    cacheToggleOn: 'Cache on',
    cacheToggleOff: 'Cache off',
    cacheToggleHint:
      'With the cache on, answers to searches you have already run in this session appear at once. Turn it off to fetch every answer from the server again, for example to measure response times.',
    zoomDragHint: 'Drag across the chart to zoom in on a period. Pinch with two fingers (or on the trackpad) to zoom in and out.',
    zoomResetHint: 'Drag or pinch to zoom (on touch screens one finger moves the period), double-click or double-tap for the full period',
    zoomShowing: 'Showing',
    zoomResetBtn: (from, to) => `Full period (${from}–${to})`,
    sliceBtn: 'Corpus from this view …',
    sliceBtnTitle: 'Make a corpus of what you see: the documents in the period on show, by default only those with hits on the expressions shown',
    sliceTitle: (span) => `Corpus from the view ${span}`,
    sliceWhat: 'Which documents',
    sliceOnlyHits: (exprs) => `Only documents with hits on ${exprs}`,
    sliceAllDocs: 'Every document in the period',
    sliceHitsNote: 'Lines you have switched off are left out. Several expressions are joined (OR). In a corpus made from a word almost every document has it, so use other words in Trends there; collocations, concordance and documents work as usual.',
    sliceAllNote: 'The whole period in the corpus in use, hits or not. Good as a reference to hold a hits corpus against.',
    sliceName: 'Name',
    sliceMake: 'Make the corpus',
    sliceDone: (label, size) => `«${label}» (${size} documents) is saved in «My corpora», under the corpus it was made from on the corpus map. Nothing has been searched; use it when you like.`,
    sliceMaking: 'Making …',
    sliceEmpty: 'No documents in the period.',
    sliceNoHits: 'No documents with hits in the period.',
    sliceSourceHits: (exprs, span) => `Documents with hits on ${exprs}, ${span}`,
    sliceSourceSpan: (span) => `Every document, ${span}`,
    trendNoPapers: 'no papers in the corpus',
    trendOutsideCorpus: 'outside the corpus\' years',
    trendResolution: 'Resolution',
    trendAuto: 'auto',
    trendViewLabel: 'View',
    viewLines: 'Lines',
    viewHeatmap: 'Heatmap',
    viewCircles: 'Circles',
    viewBreadth: 'Breadth and depth',
    breadthXLabel: 'Coverage: share of books with a hit (log) →',
    breadthYLabel: 'Intensity: hits per book with a hit (log) →',
    breadthYLabelNorm: 'Intensity: hits per million words in books with a hit (log) →',
    breadthRandomLabel: 'random spread',
    breadthIsoLabel: (lambda) => `${lambda} hits/book`,
    breadthIsoLabelPpm: (ppm) => `${ppm} per mill.`,
    breadthNormLabel: 'Adjust for book length',
    breadthSpeedLabel: 'Speed: how far the word moves per decade (1 = tenfold)',
    breadthSpeedTitle: (word, from, to, speed) => `${word}, ${from}–${to}: ${speed} per decade`,
    breadthBinLabel: 'Period',
    breadthBinAuto: (years) => `Automatic (${years} years)`,
    breadthBinYears: (years) => `${years} years`,
    breadthHoverStats: (coverage, intensity, ppm, clumping) => [
      `coverage ${coverage} %, intensity ${intensity} hits/book`,
      `${ppm} per million words, clumping ${clumping}×`,
    ],
    breadthNote: (years, minDocs, normalize) =>
      `Each point is ${years === 1 ? 'one year' : `${years} years`} (only periods with at least ${minDocs} books with a hit); open ring = first, large dot = last. ` +
      'Across: the word reaches more books. Up: it is used more in the books it is in. ' +
      'Long segments mean large change, not long time; a dashed segment skips periods with too few books. ' +
      (normalize
        ? 'Intensity is divided by the mean book length of the period, so diagonals show equal frequency per million words. ' +
          'Hover over a point for numbers and clumping.'
        : 'Diagonals: equal hits per book in the corpus (not adjusted for book length). ' +
          'Dashed curve: random spread; the higher above it, the more the word clumps. ' +
          'Hover over a point for numbers.'),
    rowSortLabel: 'Order',
    rowSortInput: 'As entered',
    rowSortPeak: 'By centre of gravity in time',
    rowSortTotal: 'By hits',
    rowScaleLabel: 'Scale',
    rowScaleRow: 'Each word on its own',
    rowScaleShared: 'Shared',
    noBooksLabel: 'no books',
    showCentreLabel: 'Centre of gravity',
    circleSizeLabel: 'Circle size',
    metricLabel: 'Measure',
    moreOptionsBtn: 'More options',
    downloadMenuBtn: 'Download',
    doctypeBadge: (d) => (d === 'digavis' ? 'Newspapers' : d),
    doctypeChoiceLabel: 'Search in',
    doctypeName: (d) => ({ digibok: 'Books', digavis: 'Newspapers' })[d] ?? d,
    doctypeAll: 'Books and newspapers',
    wholeCollectionOf: (d) => ({ digibok: 'All books', digavis: 'All newspapers' })[d] ?? `All: ${d}`,
    serverBusy: (s) => `Many people are using the service right now. Trying again in ${s} s …`,
    serverWarming: 'The corpus engine is warming up after a restart. The search runs when it is ready …',
    compareActiveLabel: (n) => `Comparing ${n} corpora`,
    compareExprCol: 'Expression',
    compareCorpusCol: 'Corpus',
    compareHitsCol: 'Hits',
    compareDocsCol: 'Documents with hits',
    compareCoverageCol: 'Coverage',
    comparePpmCol: 'Per million words',
    compareCountNote:
      "Coverage and per million words are computed from each corpus's own documents and words, so corpora of different size and type can be compared directly. The bar shows per million words relative to the highest corpus for the expression.",
    fromDate: 'From (year or date)',
    toDate: 'To (year or date)',
    datePlaceholderFrom: '1990 or 1990-05-01',
    datePlaceholderTo: '1990 or 1990-05-31',
    badDateInput: (s) => `Cannot read “${s}”. Give a year (1990) or a date (1990-05-17, 17.05.1990 or 19900517).`,
    newspaperLabel: 'Newspaper (starts with)',
    namedPeriodLabel: 'Period each year',
    weekdayLabel: 'Weekday',
    weekdayChoice: (w) =>
      ({
        '': 'Every day',
        '1-5': 'Weekdays (Mon–Fri)',
        '6-7': 'Weekend (Sat–Sun)',
        '1': 'Monday',
        '2': 'Tuesday',
        '3': 'Wednesday',
        '4': 'Thursday',
        '5': 'Friday',
        '6': 'Saturday',
        '7': 'Sunday',
      })[w] ?? w,
    namedPeriodHint: 'Repeated for every year from From to To.',
    noNamedPeriod: 'Whole year',
    periodName: (p) =>
      ({
        easter: 'Easter (Palm Sunday–Easter Monday)',
        whitsun: 'Whitsun (Saturday–Whit Monday)',
        may17: '17 May (16–18 May)',
        summer: 'Summer holiday (weeks 28–30)',
        christmas: 'Christmas (24–31 December)',
        newyear: 'New Year (31 Dec–2 Jan)',
      })[p] ?? p,
    periodNeedsYears: 'Give the years the period repeats over in From and To, for example 1950 and 2000.',
    periodsTextLabel: 'More periods (separate with ; or new lines)',
    periodsCount: (n) => `${n} ${n === 1 ? 'period' : 'periods'}`,
    tooManyPeriods: (n, max) => `${n} periods are too many for one corpus (at most ${max}). Split the years.`,
    menuPng: 'Image (PNG)',
    menuSvg: 'Vector graphics (SVG)',
    menuExcel: 'Spreadsheet (Excel)',
    showCentreHint:
      'Vertical tick: the year where the word’s use balances. Horizontal bar: spread (standard deviation) in years on each side.',
    centreSummary: (year, spread) => `centre ${year} ± ${spread} yrs`,
    importedTokenLabel: 'Imported token',
    unknownUrnsNote: 'URNs not in the collection',
    cancelBtn: 'Cancel',
    applyCorpusBtn: 'Apply corpus',
    buildingCorpusBtn: 'Building…',
    helpTitle: 'About DHLAB Corpus Engine',
    helpIntro:
      'Searches the National Library of Norway’s digitized book collection (713,913 books and 38.5 billion words). All counts and trends are computed exactly without sampling using Roaring bitmaps and arena indices.',
    helpSec1Title: '1. Building and using corpora ("corpus in your pocket")',
    helpSec1Desc:
      'Click "Define corpus…" at the top to restrict which books are searched (from Excel/CSV with dhlabid/urn, catalogue metadata, or a text query). Your corpora are saved in the browser under "My corpora ▾".',
    helpSec2Title: '2. Query syntax (click an example to try it)',
    helpSec3Title: '3. FTS5 and Elastic syntax',
    helpSec3Desc:
      'Also supports FTS5 expressions (from notebooks) and Elastic proximity. Dialects cannot be mixed within the same query:',
    helpSec4Title: '4. Metrics in Trends and Counts',
  },
};

/** Size of each document collection, for the «whole collection» label and coverage. */
export const COLLECTION_SIZES: Record<string, { docs: number; billionTokens: number }> = {
  digibok: { docs: 713913, billionTokens: 38.5 },
  digavis: { docs: 5259070, billionTokens: 134 },
};

/**
 * Document counts from /health `doctypes`, which also covers types the app has no fixed size for. Word totals are
 * not in /health, so those stay fixed.
 */
export function setCollectionDocs(counts: { doctype: string; docs?: number }[]): void {
  for (const { doctype, docs } of counts) {
    if (typeof docs !== 'number' || docs <= 0) continue;
    COLLECTION_SIZES[doctype] = { docs, billionTokens: COLLECTION_SIZES[doctype]?.billionTokens ?? 0 };
  }
}

export function collectionDocs(doctype: string[]): number {
  return doctype.reduce((n, d) => n + (COLLECTION_SIZES[d]?.docs ?? 0), 0) || COLLECTION_SIZES.digibok.docs;
}

type Swap = [RegExp, string];

/** A whole word, not part of a longer word (works for æ, ø, å). */
const w = (word: string, flags = 'gu') => new RegExp(`(?<!\\p{L})${word}(?!\\p{L})`, flags);

function nounSwaps(lang: UiLang, doctype: string[]): Swap[] {
  const news = doctype.length === 1 && doctype[0] === 'digavis';
  const size = doctype.length === 1 ? COLLECTION_SIZES[doctype[0]] : undefined;
  const docs = collectionDocs(doctype);
  const tokens = size?.billionTokens ?? doctype.reduce((n, d) => n + (COLLECTION_SIZES[d]?.billionTokens ?? 0), 0);
  if (lang === 'nn') {
    const [sg, def, pl, plDef, coll] = news
      ? ['avis', 'avisa', 'aviser', 'avisene', 'avissamlinga']
      : ['dokument', 'dokumentet', 'dokument', 'dokumenta', 'samlinga'];
    const cap = (x: string) => x[0].toUpperCase() + x.slice(1);
    return [
      [w('boksamlinga'), coll], [w('Boksamlinga'), cap(coll)],
      [w('bøkene'), plDef], [w('Bøkene'), cap(plDef)],
      [w('bøker'), pl], [w('Bøker'), cap(pl)],
      [w('boka'), def], [w('Boka'), cap(def)],
      [w('bok'), sg], [w('Bok'), cap(sg)],
      [/713 913/g, docs.toLocaleString('nb-NO')],
      ...(tokens > 0 ? [[/38,5 (mrd\.|milliardar)/g, `${tokens.toLocaleString('nb-NO')} $1`] as Swap] : []),
    ];
  }
  if (lang === 'no') {
    const [sg, def, defGen, pl, plDef, coll] = news
      ? ['avis', 'avisa', 'avisas', 'aviser', 'avisene', 'avissamlingen']
      : ['dokument', 'dokumentet', 'dokumentets', 'dokumenter', 'dokumentene', 'samlingen'];
    const cap = (x: string) => x[0].toUpperCase() + x.slice(1);
    return [
      [w('boksamlingen'), coll], [w('Boksamlingen'), cap(coll)],
      [w('bøkene'), plDef], [w('Bøkene'), cap(plDef)],
      [w('bøker'), pl], [w('Bøker'), cap(pl)],
      [w('bokas'), defGen], [w('boka'), def], [w('Boka'), cap(def)], [w('boken'), def],
      [w('bok'), sg], [w('Bok'), cap(sg)],
      [/713 913/g, docs.toLocaleString('nb-NO')],
      ...(tokens > 0 ? [[/38,5 (mrd\.|milliarder)/g, `${tokens.toLocaleString('nb-NO')} $1`] as Swap] : []),
    ];
  }
  const [sg, pl] = news ? ['newspaper', 'newspapers'] : ['document', 'documents'];
  const cap = (x: string) => x[0].toUpperCase() + x.slice(1);
  return [
    [w('books'), pl], [w('Books'), cap(pl)],
    [w('book'), sg], [w('Book'), cap(sg)],
    [/713,913/g, docs.toLocaleString('en-GB')],
    ...(tokens > 0 ? [[/38\.5( billion|B)/g, `${tokens.toLocaleString('en-GB')}$1`] as Swap] : []),
  ];
}

/**
 * The UI strings with «bok/bøker» swapped for the collection being searched: «avis/aviser» on a newspaper
 * instance, «dokument/dokumenter» when several document types are searched. Books leave the strings as they are.
 */
/** Strings that name the document types themselves, and so must not be swapped. */
const KEEP_KEYS = new Set([
  'doctypeName',
  // Dedup is about books, whatever collection is searched.
  'peptideDedupHint',
  'peptideDedupAbout',
  'dedupBooksOnly',
  'dedupTooLarge',
  'dedupReading',
  'dedupSummary',
  'dedupUnread',
  'peptidePeriodsAbout',
  'periodsUndated',
  'trendYearsOnly',
  'trendPeriodNote',
  'trendGapsHint',
  'trendNoPapers',
  'doctypeAll',
  'doctypeChoiceLabel',
  'wholeCollectionOf',
  'presetCorpusLabel',
]);

export function adaptStrings(t: UiStrings, lang: UiLang, doctype: string[]): UiStrings {
  if (doctype.length === 1 && doctype[0] === 'digibok') return t;
  const swaps = nounSwaps(lang, doctype);
  const swap = (text: string) => swaps.reduce((acc, [re, to]) => acc.replace(re, to), text);
  const map = (v: unknown): unknown => {
    if (typeof v === 'string') return swap(v);
    if (typeof v === 'function') {
      return (...args: unknown[]) => map((v as (...a: unknown[]) => unknown)(...args));
    }
    if (Array.isArray(v)) return v.map(map);
    if (v && typeof v === 'object') {
      return Object.fromEntries(
        Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, KEEP_KEYS.has(k) ? x : map(x)])
      );
    }
    return v;
  };
  return map(t) as UiStrings;
}
