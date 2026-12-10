(function () {
  "use strict";

  const STORAGE_KEY = "lemu_prisopslag_rates_v1";
  const LIBRARY_OVERLAY_KEY = "lemu_prisopslag_lib_overlay_v1";
  const GITHUB_CONFIG_KEY = "lemu_prisopslag_gh_v1";
  const THEME_STORAGE_KEY = "lemu_prisopslag_theme_v1";
  const LIBRARY_FILE_PATH = "bibliotek.json";

  const SUPPLIERS = {
    lemu: {
      name: "Lemu.dk",
      buildUrl: (q) => "https://www.lemu.dk/da/soegning?query=" + encodeURIComponent(q.trim())
    },
    hatten: {
      name: "Hatten.dk",
      buildUrl: (q) => "https://www.hatten.dk/search?q=" + encodeURIComponent(q.trim())
    },
    dacapo: {
      name: "Dacapo",
      buildUrl: (q) => {
        const clean = q.trim();
        return clean
          ? "https://dacapo.com/da/products/search/" + encodeURIComponent(clean)
          : "https://dacapo.com/da/";
      }
    },
    inox: {
      name: "INOX.dk",
      buildUrl: (q) => "https://www.inox.dk/da-dk/search?q=" + encodeURIComponent(q.trim())
    }
  };

  /**
   * Standard materialekvaliteter, massefylder (kg/dm³), vejledende kg-priser (ekskl. moms),
   * Lemu-søgetags og kendte Lemu-varenumre for standardplader.
   */
  const MATERIALS = [
    {
      id: "s235",
      name: "Sort stål (DC01 / S235)",
      shortName: "Sort stål / S235",
      density: 7.85,
      defaultPlateRate: 8.40,
      defaultTubeRate: 10.16,
      plateOnly: false,
      lemuTubeTag: "",
      lemuPlateTag: "S235",
      color: "#94a3b8",
      plateItems: {
        "1": "JFKF361",
        "1.5": "JFKF3615",
        "2": "JPM4362",
        "3": "JPM4363",
        "4": "JPM4364",
        "5": "JPM4365",
        "6": "JPM4366",
        "8": "JPM4368",
        "10": "JPM43610",
        "12": "JPM43612"
      },
      internalPlateItems: {
        "1": [{ code: "90000010", variant: "DC01", desc: "PLADE 1 MM DC01AM" }],
        "1.25": [{ code: "90000091", variant: "SPO", desc: "SPO PLADE 1,25 mm" }],
        "1.5": [{ code: "90000015", variant: "DC01", desc: "PLADE 1,5 MM DC 01 AM" }],
        "2": [{ code: "90000020", variant: "DC01", desc: "PLADE 2 MM DC01 AM" }],
        "2.5": [{ code: "90000025", variant: "DC01", desc: "PLADE 2,50 MM DC01 AM" }],
        "3": [{ code: "90000030", variant: "DC01", desc: "Plade DC01AM 2,99 mm" }],
        "4": [{ code: "90000040", variant: "S235 dec.", desc: "S235JR/S240 decaperede 4,0 mm" }],
        "5": [{ code: "90000050", variant: "S235 dec.", desc: "S235JR/S240 decaperede 5,0 mm" }],
        "6": [{ code: "90000060", variant: "S235 dec.", desc: "S235JR/S240 decaperede 6,0 mm" }],
        "8": [
          { code: "90000080", variant: "S235 dec.", desc: "S235JR/S240 decaperede 8,0 mm" },
          { code: "90000070", variant: "S420MCD", desc: "Varmtvalsede decaperede 8 mm plade S420MCD" }
        ],
        "10": [{ code: "90000001", variant: "S235 dec.", desc: "S235JR/S240 decaperede 10,0 mm" }],
        "12": [{ code: "90000009", variant: "S235 dec.", desc: "S235JR/S240 decaperede 12,0 mm" }],
        "15": [{ code: "92000150", variant: "Decaperet", desc: "15,0 mm Varmtvalsede decaperede plade" }],
        "20": [{ code: "90000002", variant: "RAEX 250C", desc: "PLADE 20 MM RAEX 250 C LASER" }]
      }
    },
    {
      id: "s355",
      name: "Konstruktionsstål (S355)",
      shortName: "S355",
      density: 7.85,
      defaultPlateRate: 8.70,
      defaultTubeRate: 10.85,
      plateOnly: false,
      lemuTubeTag: "S355",
      lemuPlateTag: "S355",
      color: "#38bdf8",
      plateItems: {
        "3": "JPR4363",
        "4": "JPR4364",
        "5": "JPR4365",
        "6": "JPR4366",
        "8": "JPR4368",
        "10": "JPR43610",
        "12": "JPR43612",
        "15": "JPR43615",
        "20": "JPR43620"
      },
      internalPlateItems: {
        "2": [{ code: "92000002", variant: "St.52/S355", desc: "SPO PLADE 2 MM St.52 S355" }],
        "3": [
          { code: "90000041", variant: "St.52/S355", desc: "SPO PLADE 3 MM St.52 S355" },
          { code: "90000207", variant: "S355J2C+N", desc: "3,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)" }
        ],
        "4": [{ code: "90000208", variant: "S355J2C+N", desc: "4,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)" }],
        "5": [
          { code: "90000057", variant: "S355 dec.", desc: "PLADE 5 MM S355 Decaperet" },
          { code: "90000209", variant: "S355J2C+N", desc: "5,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)" }
        ],
        "6": [
          { code: "90000073", variant: "S355 MC", desc: "Varmtvalsede decaperede 6mm S355 MC Laser" },
          { code: "90000210", variant: "S355J2C+N", desc: "6,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)" }
        ],
        "8": [
          { code: "90000082", variant: "St.52/S355", desc: "SPO PLADE 8 MM St.52" },
          { code: "90000211", variant: "S355J2C+N", desc: "8,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)" }
        ],
        "10": [
          { code: "90000092", variant: "S355 MC", desc: "10 MM Varmtvalsede dec. S355 MC" },
          { code: "90000212", variant: "S355J2C+N", desc: "10,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)" }
        ],
        "12": [
          { code: "92000012", variant: "St.52/S355", desc: "PLADE 12 MM stål 52" },
          { code: "90000215", variant: "S355J2C+N", desc: "12,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)" }
        ],
        "15": [
          { code: "92000015", variant: "St.52/S355", desc: "PLADE 15 MM stål 52" },
          { code: "90000213", variant: "S355J2C+N", desc: "15,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)" }
        ],
        "20": [
          { code: "92000020", variant: "St.52/S355", desc: "PLADE 20 MM stål 52 S355J2" },
          { code: "90000216", variant: "S355J2C+N", desc: "20,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)" }
        ],
        "25": [
          { code: "90000069", variant: "St.52/S355", desc: "SPO PLADE 25 MM" },
          { code: "90000217", variant: "S355J2C+N", desc: "25,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)" }
        ],
        "30": [{ code: "92000030", variant: "St.52/S355", desc: "Varmtvalsede plader 30 mm S355" }]
      }
    },
    {
      id: "varmgalv",
      name: "Varmgalvaniseret stål",
      shortName: "Varmgalv.",
      density: 7.85,
      defaultPlateRate: 9.18,
      defaultTubeRate: 12.20,
      plateOnly: false,
      lemuTubeTag: "galvaniseret",
      lemuPlateTag: "galvaniseret",
      color: "#cbd5e1",
      plateItems: {
        "1": "JLV361Z",
        "1.5": "JLV 3615",
        "2": "JLV 362",
        "3": "JLV 363"
      },
      internalPlateItems: {
        "0.5": [{ code: "90000181", variant: "DX51D+Z275", desc: "Varmgalvaniserede finplade 0,5 DX51D+Z275" }],
        "0.6": [{ code: "90000088", variant: "DX51D+Z275", desc: "Varmtgalvaniserede finplader 0,60 mm DX51D+Z275" }],
        "0.7": [{ code: "90000162", variant: "DX51D+Z275", desc: "Varmgalvaniserede finplade 0,70 DX51D+Z275" }],
        "0.9": [{ code: "90000167", variant: "DX51D+Z275", desc: "Varmgalvaniserede finplade 0,90 DX51D+Z275" }],
        "1": [{ code: "90000052", variant: "DX51D+Z275", desc: "Varmgalvaniserede finplade 1 mm DX51D EL S250GD+Z275" }],
        "1.25": [{ code: "90000071", variant: "DX51D+Z275", desc: "Varmgalvaniserede finplade 1,25 DX51D+Z275" }],
        "1.5": [{ code: "90000058", variant: "DX51D+Z275", desc: "Varmgalvaniserede finplade 1,5 mm DX51D+Z275" }],
        "2": [{ code: "90000024", variant: "DX51D+Z275", desc: "Varmgalvaniserede finplade 2,0 DX51D+Z275" }],
        "2.5": [{ code: "90000059", variant: "DX51D+Z275", desc: "Varmgalvaniserede finplade 2,5 DX51D+Z275" }],
        "3": [{ code: "90000099", variant: "DX51D+Z275", desc: "Varmgalvaniserede finplade 3,0 DX51D+Z275" }],
        "4": [{ code: "90000121", variant: "DX51D+Z275", desc: "Varmgalvaniserede finplade 4,0 DX51D+Z275" }],
        "5": [{ code: "90000125", variant: "DX51D+Z275", desc: "Varmtgalvaniserede finplade 5,00 mm DX51D+Z275" }]
      }
    },
    {
      id: "elgalv",
      name: "Elgalvaniseret plade",
      shortName: "Elgalv.",
      density: 7.85,
      defaultPlateRate: 10.75,
      defaultTubeRate: null,
      plateOnly: true,
      lemuTubeTag: null,
      lemuPlateTag: "elgalvaniseret plade",
      color: "#a5b4fc",
      plateItems: {
        "0.75": "JLE 2107",
        "0.9": "JLE 2109",
        "1": "JLE 361",
        "1.25": "JLE 2112",
        "1.5": "JLE 3615",
        "2": "JLE 782",
        "3": "JLE 783"
      },
      internalPlateItems: {}
    },
    {
      id: "rf304",
      name: "Rustfri stål (304 / EN 1.4301)",
      shortName: "Rustfri 304",
      density: 7.93,
      defaultPlateRate: 22.84,
      defaultTubeRate: 26.30,
      plateOnly: false,
      lemuTubeTag: "1.4301",
      lemuPlateTag: "1.4301",
      color: "#2dd4bf",
      plateItems: {
        "1": "RAKB211",
        "1.5": "RAKB3615",
        "2": "RAKB362",
        "3": "RAKB363",
        "4": "RAKB364",
        "5": "RAKB365",
        "8": "RAVB368",
        "10": "RAVB3610"
      },
      internalPlateItems: {
        "0.7": [{ code: "90030207", variant: "Bejdset", desc: "Rustfrie stålplader 0,7 mm. EN 1.4301 bejdset" }],
        "0.8": [{ code: "90030208", variant: "EN 1.4301", desc: "Rustfri stålplade 0,8mm. EN 1.4301" }],
        "1": [
          { code: "90030101", variant: "Bejdset", desc: "Rustfri stålplade 1mm. 304 Bejdset" },
          { code: "90030100", variant: "Slebet", desc: "Rustfri stålplade 1mm. slebet" }
        ],
        "1.5": [
          { code: "90030215", variant: "Bejdset 2B", desc: "Rustfri stålplade 1,5mm. 1,4301 2B" },
          { code: "90030150", variant: "Slebet", desc: "Rustfri stålpl 1.5mm. slebet" }
        ],
        "2": [
          { code: "90030220", variant: "Bejdset 2B", desc: "Rustfri stålplade 2.0mm. 304 bejdset 2B" },
          { code: "90030200", variant: "Slebet", desc: "Rustfri stålplade 2mm. slebet" }
        ],
        "2.5": [
          { code: "90030250", variant: "Standard", desc: "Rustfri stålplade 2.5mm." },
          { code: "90030223", variant: "Slebet", desc: "Rustfri stålplade 2.5mm. Slebet" }
        ],
        "3": [
          { code: "90030300", variant: "Bejdset 2B", desc: "Rustfri stålplade 3.0 mm Bejdset 2B" },
          { code: "90030302", variant: "Slebet", desc: "Rustfri stålplade 3 mm. slebet" }
        ],
        "4": [
          { code: "90030400", variant: "Bejdset 2B", desc: "Rustfri stålplade 4.0mm. 304 bejset 2B" },
          { code: "90030159", variant: "Slebet K240", desc: "Rustfri Koldtvalset stålplade 4 mm Slebet K240 EN 1.4301 / 1.4307, Med folie" }
        ],
        "5": [
          { code: "90030105", variant: "Standard", desc: "Rustfri stålplade 5 mm" },
          { code: "90030158", variant: "Slebet K240", desc: "Rustfri Koldtvalset stålplade 5 mm Slebet K240 EN 1.4301 / 1.4307, Med folie" }
        ],
        "6": [
          { code: "90030600", variant: "Bejdset 2B", desc: "Rustfri stålplade 6.0mm 304 bejdset 2B" },
          { code: "90030306", variant: "Slebet K240", desc: "Rustfri Koldtvalset stålplade 6 mm Slebet K240 EN 1.4301 / 1.4307, Med folie" }
        ],
        "8": [{ code: "90030800", variant: "304", desc: "Rustfri stålplade 8.0mm. 304" }],
        "10": [{ code: "90030110", variant: "Bejdset", desc: "Rustfri stålplade 10 mm 304 bejset" }],
        "12": [{ code: "90030113", variant: "EN 1.4301", desc: "Rustfri stålplade 12 mm EN 1.4301" }],
        "15": [{ code: "90030149", variant: "Varmvalset", desc: "Rustfri stålplade varmvalsede 15,00 mm" }],
        "20": [{ code: "90030237", variant: "304", desc: "Rustfrie stålplade 20mm" }]
      }
    },
    {
      id: "rf316",
      name: "Rustfri syrefast (316 / EN 1.4404)",
      shortName: "Syrefast 316",
      density: 7.93,
      defaultPlateRate: 35.37,
      defaultTubeRate: 41.80,
      plateOnly: false,
      lemuTubeTag: "1.4404",
      lemuPlateTag: "1.4404",
      color: "#34d399",
      plateItems: {
        "1.5": "RBKR3615",
        "2": "RBKR362",
        "3": "RBKR363",
        "4": "RBKR364",
        "5": "RBKR365",
        "8": "RBKR368"
      },
      internalPlateItems: {
        "0.5": [{ code: "90030203", variant: "316L", desc: "Rustfri stålplade 0,5mm. 316l (SYREFAST)" }],
        "0.8": [{ code: "90030234", variant: "EN 1.4404", desc: "Rustfri stålplade 0,8mm. EN 1.4404" }],
        "1": [
          { code: "90030115", variant: "Bejdset", desc: "Rustfri stålplade 1mm. bejdset AISI 316" },
          { code: "90030114", variant: "Slebet", desc: "Rustfri stålplade 1mm. slebet AISI 316" }
        ],
        "1.25": [{ code: "90030127", variant: "316", desc: "Rustfri stålpl 1.25mm. 316" }],
        "1.5": [
          { code: "90030151", variant: "Bejdset", desc: "Rustfri stålpl 1.5mm. bejset Syrefast 316" },
          { code: "90030227", variant: "Slebet", desc: "Rustfri stålplader 1,5 mm EN1.4404/316 Slebet" }
        ],
        "2": [{ code: "90030221", variant: "316", desc: "Rustfri stålplade 2.0mm. syrefast (316)" }],
        "2.5": [{ code: "90030224", variant: "316", desc: "Rustfri stålplade 2.5mm. syrefast (316)" }],
        "3": [
          { code: "90030409", variant: "m. folie", desc: "Rustfri stålplade 3.0mm syrefast med folie" },
          { code: "90030307", variant: "Varmvalset", desc: "Rustfri varmvalset plade 3.0 mm syrefast" }
        ],
        "4": [
          { code: "90030405", variant: "Standard", desc: "Rustfri stålplade 4.0mm syrefast" },
          { code: "90030408", variant: "m. folie", desc: "Rustfri stålplade 4.0mm syrefast med folie" }
        ],
        "5": [{ code: "90030129", variant: "316", desc: "Rustfri stålplade 5 mm Syrefast 316" }],
        "8": [{ code: "90030802", variant: "316", desc: "Rustfri stålplade 8.0mm. Syrefast 316" }]
      }
    },
    {
      id: "alu",
      name: "Aluminium (AlMg3 / EN AW-6060)",
      shortName: "Aluminium",
      density: 2.70,
      defaultPlateRate: 34.25,
      defaultTubeRate: 39.50,
      plateOnly: false,
      lemuTubeTag: "aluminium",
      lemuPlateTag: "aluminium",
      color: "#7dd3fc",
      plateItems: {
        "1.5": "APP73615",
        "2": "APP7V362",
        "3": "APP7V363",
        "4": "APP7V364",
        "5": "APP7V365",
        "10": "APP7V3610"
      },
      internalPlateItems: {
        "0.5": [{ code: "90000309", variant: "AlMg3", desc: "ALUPLADE 0,5 MM Almg-3" }],
        "1": [{ code: "90000310", variant: "AlMg3", desc: "ALUPLADE 1,0 MM 5754 H22/32 Almg 3" }],
        "1.5": [{ code: "90000315", variant: "AlMg3", desc: "ALUPLADE 1,5 MM 5754 H22/32 Almg 3" }],
        "2": [
          { code: "90000320", variant: "AlMg3", desc: "ALUPLADE 2 MM 5754 H22/32 ALMG 3" },
          { code: "90000323", variant: "AlMg2", desc: "ALUPLADE 2 MM ALMG 2" }
        ],
        "3": [{ code: "90000331", variant: "AlMg3", desc: "ALUPLADE 3 MM ALMG-3" }],
        "4": [{ code: "90000340", variant: "AlMg3", desc: "ALUPLADE 4 MM ALMG-3" }],
        "5": [{ code: "90000342", variant: "AlMg3", desc: "ALUPLADE 5 MM almg3" }],
        "10": [{ code: "90000345", variant: "Til laser", desc: "ALUPLADE 10 MM til laser" }],
        "15": [{ code: "90000353", variant: "AlMg3", desc: "ALUPLADE 15 mm 5754 H111" }],
        "20": [{ code: "90000356", variant: "AW-6082", desc: "ALUPLADE 20 MM EN AW-6082" }]
      }
    }
  ];

  // Regler for genkendelse af materiale-nøgleord i søgetekst
  const MATERIAL_KEYWORDS = [
    { regex: /(?:^|[\s,;])(s355j2c(?:\+n)?|j2c|s355|st\.?\s*52)(?=$|[\s,;])/gi, ids: ["s355"], label: "S355" },
    { regex: /(?:^|[\s,;])(s235|dc01|sort)(?=$|[\s,;])/gi, ids: ["s235"], label: "Sort stål / S235" },
    { regex: /(?:^|[\s,;])(elgalv(?:aniseret)?|zincor)(?=$|[\s,;])/gi, ids: ["elgalv"], label: "Elgalvaniseret" },
    { regex: /(?:^|[\s,;])(varmgalv(?:aniseret)?)(?=$|[\s,;])/gi, ids: ["varmgalv"], label: "Varmgalvaniseret" },
    { regex: /(?:^|[\s,;])(galv(?:aniseret)?)(?=$|[\s,;])/gi, ids: ["varmgalv", "elgalv"], label: "Galvaniseret" },
    { regex: /(?:^|[\s,;])(syrefast|316l?|1[.,]4404)(?=$|[\s,;])/gi, ids: ["rf316"], label: "Syrefast 316" },
    { regex: /(?:^|[\s,;])(304|1[.,]4301)(?=$|[\s,;])/gi, ids: ["rf304"], label: "Rustfri 304" },
    { regex: /(?:^|[\s,;])(rustfri[t]?|rf)(?=$|[\s,;])/gi, ids: ["rf304", "rf316"], label: "Rustfri" },
    { regex: /(?:^|[\s,;])(alu(?:minium)?|almg3|aw-?6060|6060)(?=$|[\s,;])/gi, ids: ["alu"], label: "Aluminium" }
  ];

  const FILLER_WORDS_RE = /\b(firkantrør|firkantroer|profilrør|profilroer|rundrør|rundroer|rundt|rund|rør|roer|rhs|shs|chs|stålplade|metalplade|aluplade|plader|plade|pl|tykkelse|stål|staal|jern|aisi|en|dia|diameter)\b/gi;

  // State
  const state = {
    query: "",
    barLength: 6,
    modeOverride: null, // 'square_tube' | 'plate' | null
    rates: loadRates(),
    pricesOpen: false,
    libraryOpen: false,
    ghSettingsOpen: false,
    libraryFilter: "",
    libraryTab: "all", // 'all' | 'plate' | 'tube' | 'local'
    librarySource: "Indbygget standard",
    baseLibraryItems: [],
    libraryOverlay: loadLibraryOverlay(),
    ghConfig: loadGithubConfig(),
    modalContext: null
  };

  // DOM references
  const dom = {
    searchInput: document.getElementById("search-input"),
    clearSearchBtn: document.getElementById("clear-search-btn"),
    mainLemuLink: document.getElementById("main-lemu-link"),
    mainHattenLink: document.getElementById("main-hatten-link"),
    mainDacapoLink: document.getElementById("main-dacapo-link"),
    mainInoxLink: document.getElementById("main-inox-link"),
    quickChips: Array.from(document.querySelectorAll(".chip")),
    barLengthControl: document.getElementById("bar-length-control"),
    barLengthBtns: Array.from(document.querySelectorAll(".seg-btn[data-length]")),
    statusBar: document.getElementById("status-bar"),
    statusTypePill: document.getElementById("status-type-pill"),
    statusSummary: document.getElementById("status-summary"),
    statusFilterPill: document.getElementById("status-filter-pill"),
    switchModeBtn: document.getElementById("switch-mode-btn"),
    statusLemuQuery: document.getElementById("status-lemu-query"),
    emptyState: document.getElementById("empty-state"),
    errorState: document.getElementById("error-state"),
    errorTitle: document.getElementById("error-title"),
    errorMessage: document.getElementById("error-message"),
    fallbackState: document.getElementById("fallback-state"),
    fallbackDesc: document.getElementById("fallback-desc"),
    fallbackButtons: document.getElementById("fallback-buttons"),
    resultsTableWrap: document.getElementById("results-table-wrap"),
    resultsThead: document.getElementById("results-thead"),
    resultsTbody: document.getElementById("results-tbody"),
    resultsFootnote: document.getElementById("results-footnote"),
    toggleLibraryBtn: document.getElementById("toggle-library-btn"),
    libraryCountBadge: document.getElementById("library-count-badge"),
    libraryUnsyncedBadge: document.getElementById("library-unsynced-badge"),
    libraryPanel: document.getElementById("library-panel"),
    libraryStatusText: document.getElementById("library-status-text"),
    pushGithubBtn: document.getElementById("push-github-btn"),
    downloadLibraryJsonBtn: document.getElementById("download-library-json-btn"),
    exportLibraryCsvBtn: document.getElementById("export-library-csv-btn"),
    importLibraryBtn: document.getElementById("import-library-btn"),
    importLibraryFile: document.getElementById("import-library-file"),
    toggleGhSettingsBtn: document.getElementById("toggle-gh-settings-btn"),
    ghSettingsBox: document.getElementById("gh-settings-box"),
    ghRepoInput: document.getElementById("gh-repo-input"),
    ghBranchInput: document.getElementById("gh-branch-input"),
    ghTokenInput: document.getElementById("gh-token-input"),
    saveGhSettingsBtn: document.getElementById("save-gh-settings-btn"),
    clearGhSettingsBtn: document.getElementById("clear-gh-settings-btn"),
    libraryFilterInput: document.getElementById("library-filter-input"),
    libraryTabBtns: Array.from(document.querySelectorAll(".lib-tab-btn")),
    libraryTableBody: document.getElementById("library-table-body"),
    togglePricesBtn: document.getElementById("toggle-prices-btn"),
    customRatesBadge: document.getElementById("custom-rates-badge"),
    pricesPanel: document.getElementById("prices-panel"),
    installPwaBtn: document.getElementById("install-pwa-btn"),
    toggleThemeBtn: document.getElementById("toggle-theme-btn"),
    themeIconMoon: document.getElementById("theme-icon-moon"),
    themeIconSun: document.getElementById("theme-icon-sun"),
    metaThemeColor: document.getElementById("meta-theme-color"),
    ratesEditorBody: document.getElementById("rates-editor-body"),
    exportRatesBtn: document.getElementById("export-rates-btn"),
    importRatesBtn: document.getElementById("import-rates-btn"),
    importRatesFile: document.getElementById("import-rates-file"),
    resetRatesBtn: document.getElementById("reset-rates-btn"),
    saveItemModal: document.getElementById("save-item-modal"),
    modalContext: document.getElementById("modal-context"),
    modalCloseBtn: document.getElementById("modal-close-btn"),
    modalCancelBtn: document.getElementById("modal-cancel-btn"),
    saveItemForm: document.getElementById("save-item-form"),
    modalCodeInput: document.getElementById("modal-code-input"),
    modalVariantInput: document.getElementById("modal-variant-input"),
    modalLemuInput: document.getElementById("modal-lemu-input"),
    modalDescInput: document.getElementById("modal-desc-input"),
    modalError: document.getElementById("modal-error"),
    modalSubmitBtn: document.getElementById("modal-submit-btn"),
    toast: document.getElementById("toast")
  };

  // Number formatters (Danish)
  const fmt2 = new Intl.NumberFormat("da-DK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const fmtRateInput = new Intl.NumberFormat("da-DK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: false
  });

  const fmtDim = new Intl.NumberFormat("da-DK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    useGrouping: false
  });

  // Dynamiske opslagsindeks over biblioteket (opbygges ud fra bibliotek.json + lokale tilføjelser)
  let CODE_LOOKUP = new Map();
  let DIM_LOOKUP = new Map();
  let ACTIVE_LIBRARY = [];

  function normalizeCodeKey(str) {
    return String(str || "").replace(/\s+/g, "").toUpperCase();
  }

  function normalizeDimKey(type, rawKey) {
    const str = String(rawKey || "").trim().replace(/,/g, ".");
    if (type === "plate") {
      const n = Number(str);
      return Number.isFinite(n) && n > 0 ? String(n) : str;
    }
    if (type === "square_tube") {
      const parts = str.split(/[x×*]/i).map((p) => Number(p.trim()));
      if (parts.length === 3 && parts.every((n) => Number.isFinite(n) && n > 0)) {
        const h = Math.max(parts[0], parts[1]);
        const w = Math.min(parts[0], parts[1]);
        return `${h}x${w}x${parts[2]}`;
      }
      return str;
    }
    if (type === "round_tube") {
      const parts = str.split(/[x×*]/i).map((p) => Number(p.trim()));
      if (parts.length === 2 && parts.every((n) => Number.isFinite(n) && n > 0)) {
        return `${parts[0]}x${parts[1]}`;
      }
      return str;
    }
    return str;
  }

  function getDimKeyFromParsed(parsed) {
    if (parsed.kind === "plate") {
      return normalizeDimKey("plate", parsed.thickness);
    }
    if (parsed.kind === "square_tube") {
      return normalizeDimKey("square_tube", `${parsed.height}x${parsed.width}x${parsed.thickness}`);
    }
    if (parsed.kind === "round_tube") {
      return normalizeDimKey("round_tube", `${parsed.diameter}x${parsed.thickness}`);
    }
    return "";
  }

  function formatDimKeyLabel(type, dimKey) {
    if (type === "plate") {
      return `${fmtDim.format(Number(dimKey))} mm plade`;
    }
    if (type === "square_tube") {
      const parts = dimKey.split("x").map(Number);
      if (parts.length === 3 && parts.every(Number.isFinite)) {
        return `${fmtDim.format(parts[0])}×${fmtDim.format(parts[1])}×${fmtDim.format(parts[2])} firkantrør`;
      }
    }
    if (type === "round_tube") {
      const parts = dimKey.split("x").map(Number);
      if (parts.length === 2 && parts.every(Number.isFinite)) {
        return `Ø${fmtDim.format(parts[0])}×${fmtDim.format(parts[1])} rør`;
      }
    }
    return dimKey;
  }

  function getBuiltinSeedLibrary() {
    return [{"code":"90000010","type":"plate","materialId":"s235","dimKey":"1","variant":"DC01","desc":"PLADE 1 MM DC01AM","lemuCode":""},{"code":"90000091","type":"plate","materialId":"s235","dimKey":"1.25","variant":"SPO","desc":"SPO PLADE 1,25 mm","lemuCode":""},{"code":"90000015","type":"plate","materialId":"s235","dimKey":"1.5","variant":"DC01","desc":"PLADE 1,5 MM DC 01 AM","lemuCode":""},{"code":"90000020","type":"plate","materialId":"s235","dimKey":"2","variant":"DC01","desc":"PLADE 2 MM DC01 AM","lemuCode":""},{"code":"90000025","type":"plate","materialId":"s235","dimKey":"2.5","variant":"DC01","desc":"PLADE 2,50 MM DC01 AM","lemuCode":""},{"code":"90000030","type":"plate","materialId":"s235","dimKey":"3","variant":"DC01","desc":"Plade DC01AM 2,99 mm","lemuCode":""},{"code":"90000040","type":"plate","materialId":"s235","dimKey":"4","variant":"S235 dec.","desc":"S235JR/S240 decaperede 4,0 mm","lemuCode":""},{"code":"90000050","type":"plate","materialId":"s235","dimKey":"5","variant":"S235 dec.","desc":"S235JR/S240 decaperede 5,0 mm","lemuCode":""},{"code":"90000060","type":"plate","materialId":"s235","dimKey":"6","variant":"S235 dec.","desc":"S235JR/S240 decaperede 6,0 mm","lemuCode":""},{"code":"90000080","type":"plate","materialId":"s235","dimKey":"8","variant":"S235 dec.","desc":"S235JR/S240 decaperede 8,0 mm","lemuCode":""},{"code":"90000070","type":"plate","materialId":"s235","dimKey":"8","variant":"S420MCD","desc":"Varmtvalsede decaperede 8 mm plade S420MCD","lemuCode":""},{"code":"90000001","type":"plate","materialId":"s235","dimKey":"10","variant":"S235 dec.","desc":"S235JR/S240 decaperede 10,0 mm","lemuCode":""},{"code":"90000009","type":"plate","materialId":"s235","dimKey":"12","variant":"S235 dec.","desc":"S235JR/S240 decaperede 12,0 mm","lemuCode":""},{"code":"92000150","type":"plate","materialId":"s235","dimKey":"15","variant":"Decaperet","desc":"15,0 mm Varmtvalsede decaperede plade","lemuCode":""},{"code":"90000002","type":"plate","materialId":"s235","dimKey":"20","variant":"RAEX 250C","desc":"PLADE 20 MM RAEX 250 C LASER","lemuCode":""},{"code":"90000207","type":"plate","materialId":"s355","dimKey":"3","variant":"S355J2C+N","desc":"3,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)","lemuCode":""},{"code":"90000041","type":"plate","materialId":"s355","dimKey":"3","variant":"St.52/S355","desc":"SPO PLADE 3 MM St.52 S355","lemuCode":""},{"code":"90000208","type":"plate","materialId":"s355","dimKey":"4","variant":"S355J2C+N","desc":"4,0 mm Varmtvalsede plade S355J2C+ N (Si 0,15-0,25%)","lemuCode":""},{"code":"90000209","type":"plate","materialId":"s355","dimKey":"5","variant":"S355J2C+N","desc":"5,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)","lemuCode":""},{"code":"90000057","type":"plate","materialId":"s355","dimKey":"5","variant":"S355 dec.","desc":"PLADE 5 MM S355 Decaperet","lemuCode":""},{"code":"90000210","type":"plate","materialId":"s355","dimKey":"6","variant":"S355J2C+N","desc":"6,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)","lemuCode":""},{"code":"90000073","type":"plate","materialId":"s355","dimKey":"6","variant":"S355 MC","desc":"Varmtvalsede decaperede 6mm S355 MC Laser","lemuCode":""},{"code":"90000211","type":"plate","materialId":"s355","dimKey":"8","variant":"S355J2C+N","desc":"8,0 mm Varmtvalsede plade S355J2C+N (Si 0,15-0,25%)","lemuCode":""},{"code":"90000082","type":"plate","materialId":"s355","dimKey":"8","variant":"St.52/S355","desc":"SPO PLADE 8 MM St.52","lemuCode":""},{"code":"90000212","type":"plate","materialId":"s355","dimKey":"10","variant":"S355J2C+N","desc":"10,0 mm Varmtvalsede plade S355J2C+ N (Si 0,15-0,25%)","lemuCode":""},{"code":"90000092","type":"plate","materialId":"s355","dimKey":"10","variant":"S355 MC","desc":"10 MM Varmtvalsede dec. S355 MC","lemuCode":""},{"code":"90000213","type":"plate","materialId":"s355","dimKey":"15","variant":"S355J2C+N","desc":"15,0 mm Varmtvalsede plade S355J2C+ N (Si 0,15-0,25%)","lemuCode":""},{"code":"92000015","type":"plate","materialId":"s355","dimKey":"15","variant":"St.52/S355","desc":"PLADE 15 MM stål 52","lemuCode":""},{"code":"90000215","type":"plate","materialId":"s355","dimKey":"12","variant":"S355J2C+N","desc":"12,0 mm Varmtvalsede plade S355J2C+ N (Si 0,15-0,25%)","lemuCode":""},{"code":"92000012","type":"plate","materialId":"s355","dimKey":"12","variant":"St.52/S355","desc":"PLADE 12 MM stål 52","lemuCode":""},{"code":"90000216","type":"plate","materialId":"s355","dimKey":"20","variant":"S355J2C+N","desc":"20,0 mm Varmtvalsede plade S355J2C+ N (Si 0,15-0,25%)","lemuCode":""},{"code":"92000020","type":"plate","materialId":"s355","dimKey":"20","variant":"St.52/S355","desc":"PLADE 20 MM stål 52 S355J2","lemuCode":""},{"code":"90000217","type":"plate","materialId":"s355","dimKey":"25","variant":"S355J2C+N","desc":"25,0 mm Varmtvalsede plade S355J2C+ N (Si 0,15-0,25%)","lemuCode":""},{"code":"90000069","type":"plate","materialId":"s355","dimKey":"25","variant":"St.52/S355","desc":"SPO PLADE 25 MM","lemuCode":""},{"code":"92000002","type":"plate","materialId":"s355","dimKey":"2","variant":"St.52/S355","desc":"SPO PLADE 2 MM St.52 S355","lemuCode":""},{"code":"92000030","type":"plate","materialId":"s355","dimKey":"30","variant":"St.52/S355","desc":"Varmtvalsede plader 30 mm S355","lemuCode":""},{"code":"90000181","type":"plate","materialId":"varmgalv","dimKey":"0.5","variant":"DX51D+Z275","desc":"Varmgalvaniserede finplade 0,5 DX51D+Z275","lemuCode":""},{"code":"90000088","type":"plate","materialId":"varmgalv","dimKey":"0.6","variant":"DX51D+Z275","desc":"Varmtgalvaniserede finplader 0,60 mm DX51D+Z27","lemuCode":""},{"code":"90000162","type":"plate","materialId":"varmgalv","dimKey":"0.7","variant":"DX51D+Z275","desc":"Varmgalvaniserede finplade 0,70 DX51D+Z275","lemuCode":""},{"code":"90000167","type":"plate","materialId":"varmgalv","dimKey":"0.9","variant":"DX51D+Z275","desc":"Varmgalvaniserede finplade 0,90 DX51D+Z275","lemuCode":""},{"code":"90000052","type":"plate","materialId":"varmgalv","dimKey":"1","variant":"DX51D+Z275","desc":"Varmgalvaniserede finplade 1 mm DX51D EL S250GD+Z275","lemuCode":""},{"code":"90000071","type":"plate","materialId":"varmgalv","dimKey":"1.25","variant":"DX51D+Z275","desc":"Varmgalvaniserede finplade 1,25 DX51D+Z275","lemuCode":""},{"code":"90000058","type":"plate","materialId":"varmgalv","dimKey":"1.5","variant":"DX51D+Z275","desc":"Varmgalvaniserede finplade 1,5 mm DX51D+Z275","lemuCode":""},{"code":"90000024","type":"plate","materialId":"varmgalv","dimKey":"2","variant":"DX51D+Z275","desc":"Varmgalvaniserede finplade 2,0 DX51D+Z275","lemuCode":""},{"code":"90000059","type":"plate","materialId":"varmgalv","dimKey":"2.5","variant":"DX51D+Z275","desc":"Varmgalvaniserede finplade 2,5 DX51D+Z275","lemuCode":""},{"code":"90000099","type":"plate","materialId":"varmgalv","dimKey":"3","variant":"DX51D+Z275","desc":"Varmgalvaniserede finplade 3,0 DX51D+Z27","lemuCode":""},{"code":"90000121","type":"plate","materialId":"varmgalv","dimKey":"4","variant":"DX51D+Z275","desc":"Varmgalvaniserede finplade 4,0 DX51D+Z275","lemuCode":""},{"code":"90000125","type":"plate","materialId":"varmgalv","dimKey":"5","variant":"DX51D+Z275","desc":"Varmtgalvaniserede finplade 5,00 mm DX51D+Z275","lemuCode":""},{"code":"90030207","type":"plate","materialId":"rf304","dimKey":"0.7","variant":"Bejdset","desc":"Rustfrie stålplader 0,7 mm. EN 1.4301 bejdset","lemuCode":""},{"code":"90030208","type":"plate","materialId":"rf304","dimKey":"0.8","variant":"EN 1.4301","desc":"Rustfri stålplade 0,8mm. EN 1.4301","lemuCode":""},{"code":"90030100","type":"plate","materialId":"rf304","dimKey":"1","variant":"Slebet","desc":"Rustfri stålplade 1mm. slebet","lemuCode":""},{"code":"90030101","type":"plate","materialId":"rf304","dimKey":"1","variant":"Bejdset","desc":"Rustfri stålplade 1mm. 304 Bejdset","lemuCode":""},{"code":"90030215","type":"plate","materialId":"rf304","dimKey":"1.5","variant":"Bejdset 2B","desc":"Rustfri stålplade 1,5mm. 1,4301 2B","lemuCode":""},{"code":"90030150","type":"plate","materialId":"rf304","dimKey":"1.5","variant":"Slebet","desc":"Rustfri stålpl 1.5mm. slebet","lemuCode":""},{"code":"90030200","type":"plate","materialId":"rf304","dimKey":"2","variant":"Slebet","desc":"Rustfri stålplade 2mm. slebet","lemuCode":""},{"code":"90030220","type":"plate","materialId":"rf304","dimKey":"2","variant":"Bejdset 2B","desc":"Rustfri stålplade 2.0mm. 304 bejdset 2B","lemuCode":""},{"code":"90030250","type":"plate","materialId":"rf304","dimKey":"2.5","variant":"","desc":"Rustfri stålplade 2.5mm.","lemuCode":""},{"code":"90030223","type":"plate","materialId":"rf304","dimKey":"2.5","variant":"Slebet","desc":"Rustfri stålplade 2.5mm. Slebet","lemuCode":""},{"code":"90030300","type":"plate","materialId":"rf304","dimKey":"3","variant":"Bejdset 2B","desc":"Rustfri stålplade 3.0 mm Bejdset 2B","lemuCode":""},{"code":"90030302","type":"plate","materialId":"rf304","dimKey":"3","variant":"Slebet","desc":"Rustfri stålplade 3 mm. slebet","lemuCode":""},{"code":"90030400","type":"plate","materialId":"rf304","dimKey":"4","variant":"Bejdset 2B","desc":"Rustfri stålplade 4.0mm. 304 bejset 2B","lemuCode":""},{"code":"90030159","type":"plate","materialId":"rf304","dimKey":"4","variant":"Slebet K240","desc":"Rustfri Koldtvalset stålplade 4 mm Slebet K240 EN 1.4301 / 1.4307, Med folie","lemuCode":""},{"code":"90030105","type":"plate","materialId":"rf304","dimKey":"5","variant":"","desc":"Rustfri stålplade 5 mm","lemuCode":""},{"code":"90030158","type":"plate","materialId":"rf304","dimKey":"5","variant":"Slebet K240","desc":"Rustfri Koldtvalset stålplade 5 mm Slebet K240 EN 1.4301 / 1.4307, Med folie","lemuCode":""},{"code":"90030600","type":"plate","materialId":"rf304","dimKey":"6","variant":"Bejdset 2B","desc":"Rustfri stålplade 6.0mm 304 bejdset 2B","lemuCode":""},{"code":"90030306","type":"plate","materialId":"rf304","dimKey":"6","variant":"Slebet K240","desc":"Rustfri Koldtvalset stålplade 6 mm Slebet K240 EN 1.4301 / 1.4307, Med folie","lemuCode":""},{"code":"90030800","type":"plate","materialId":"rf304","dimKey":"8","variant":"304","desc":"Rustfri stålplade 8.0mm. 304","lemuCode":""},{"code":"90030110","type":"plate","materialId":"rf304","dimKey":"10","variant":"Bejdset","desc":"Rustfri stålplade 10 mm 304 bejset","lemuCode":""},{"code":"90030113","type":"plate","materialId":"rf304","dimKey":"12","variant":"EN 1.4301","desc":"Rustfri stålplade 12 mm EN 1.4301","lemuCode":""},{"code":"90030149","type":"plate","materialId":"rf304","dimKey":"15","variant":"Varmvalset","desc":"Rustfri stålplade varmvalsede 15,00 mm","lemuCode":""},{"code":"90030237","type":"plate","materialId":"rf304","dimKey":"20","variant":"","desc":"Rustfrie stålplade 20mm","lemuCode":""},{"code":"90030203","type":"plate","materialId":"rf316","dimKey":"0.5","variant":"316L","desc":"Rustfri stålplade 0,5mm. 316l (SYREFAST)","lemuCode":""},{"code":"90030234","type":"plate","materialId":"rf316","dimKey":"0.8","variant":"EN 1.4404","desc":"Rustfri stålplade 0,8mm. EN 1.4404","lemuCode":""},{"code":"90030115","type":"plate","materialId":"rf316","dimKey":"1","variant":"Bejdset","desc":"Rustfri stålplade 1mm. bejdset AISI 316","lemuCode":""},{"code":"90030114","type":"plate","materialId":"rf316","dimKey":"1","variant":"Slebet","desc":"Rustfri stålplade 1mm. slebet AISI 316","lemuCode":""},{"code":"90030127","type":"plate","materialId":"rf316","dimKey":"1.25","variant":"316","desc":"Rustfri stålpl 1.25mm. 316","lemuCode":""},{"code":"90030151","type":"plate","materialId":"rf316","dimKey":"1.5","variant":"Bejdset","desc":"Rustfri stålpl 1.5mm. bejset Syrefast 316","lemuCode":""},{"code":"90030227","type":"plate","materialId":"rf316","dimKey":"1.5","variant":"Slebet","desc":"Rustfri stålplader 1,5 mm EN1.4404/316 Slebet","lemuCode":""},{"code":"90030221","type":"plate","materialId":"rf316","dimKey":"2","variant":"316","desc":"Rustfri stålplade 2.0mm. syrefast (316)","lemuCode":""},{"code":"90030224","type":"plate","materialId":"rf316","dimKey":"2.5","variant":"316","desc":"Rustfri stålplade 2.5mm. syrefast (316)","lemuCode":""},{"code":"90030409","type":"plate","materialId":"rf316","dimKey":"3","variant":"m. folie","desc":"Rustfri stålplade 3.0mm syrefast med folie","lemuCode":""},{"code":"90030307","type":"plate","materialId":"rf316","dimKey":"3","variant":"Varmvalset","desc":"Rustfri varmvalset plade 3.0 mm syrefast","lemuCode":""},{"code":"90030405","type":"plate","materialId":"rf316","dimKey":"4","variant":"","desc":"Rustfri stålplade 4.0mm syrefast","lemuCode":""},{"code":"90030408","type":"plate","materialId":"rf316","dimKey":"4","variant":"m. folie","desc":"Rustfri stålplade 4.0mm syrefast med folie","lemuCode":""},{"code":"90030129","type":"plate","materialId":"rf316","dimKey":"5","variant":"316","desc":"Rustfri stålplade 5 mm Syrefast 316","lemuCode":""},{"code":"90030802","type":"plate","materialId":"rf316","dimKey":"8","variant":"316","desc":"Rustfri stålplade 8.0mm. Syrefast 316","lemuCode":""},{"code":"90000309","type":"plate","materialId":"alu","dimKey":"0.5","variant":"AlMg3","desc":"ALUPLADE 0,5 MM Almg-3","lemuCode":""},{"code":"90000310","type":"plate","materialId":"alu","dimKey":"1","variant":"AlMg3","desc":"ALUPLADE 1,0 MM 5754 H22/32 Almg 3","lemuCode":""},{"code":"90000315","type":"plate","materialId":"alu","dimKey":"1.5","variant":"AlMg3","desc":"ALUPLADE 1,5 MM 5754 H22/32 Almg 3","lemuCode":""},{"code":"90000323","type":"plate","materialId":"alu","dimKey":"2","variant":"AlMg2","desc":"ALUPLADE 2 MM ALMG 2","lemuCode":""},{"code":"90000320","type":"plate","materialId":"alu","dimKey":"2","variant":"AlMg3","desc":"ALUPLADE 2 MM 5754 H22/32 ALMG 3","lemuCode":""},{"code":"90000331","type":"plate","materialId":"alu","dimKey":"3","variant":"AlMg3","desc":"ALUPLADE 3 MM ALMG-3","lemuCode":""},{"code":"90000340","type":"plate","materialId":"alu","dimKey":"4","variant":"AlMg3","desc":"ALUPLADE 4 MM ALMG-3","lemuCode":""},{"code":"90000342","type":"plate","materialId":"alu","dimKey":"5","variant":"AlMg3","desc":"ALUPLADE 5 MM almg3","lemuCode":""},{"code":"90000345","type":"plate","materialId":"alu","dimKey":"10","variant":"Til laser","desc":"ALUPLADE 10 MM til laser","lemuCode":""},{"code":"90000353","type":"plate","materialId":"alu","dimKey":"15","variant":"AlMg3","desc":"ALUPLADE 15 mm 5754 H111","lemuCode":""},{"code":"90000356","type":"plate","materialId":"alu","dimKey":"20","variant":"AW-6082","desc":"ALUPLADE 20 MM EN AW-6082","lemuCode":""},{"code":"90083520","type":"round_tube","materialId":"s235","dimKey":"35x2","variant":"EN10305-3","desc":"Rør svejst ø35x2,0 EN10305-3 CR2","lemuCode":""},{"code":"90402520","type":"square_tube","materialId":"s235","dimKey":"40x25x2","variant":"EN10305-5","desc":"Rør 40x25x2 EN10305-5","lemuCode":""},{"code":"90602020","type":"square_tube","materialId":"s235","dimKey":"60x20x2","variant":"EN10305-5","desc":"Rør 60x20x2,0 EN10305-5","lemuCode":""},{"code":"90000317","type":"plate","materialId":"alu","dimKey":"1.5","variant":"1050A blød","desc":"ALUPLADE 1,5 MM 1050A H14/24 BLØD ALU 99,5%","lemuCode":""},{"code":"90032515","type":"round_tube","materialId":"rf304","dimKey":"25x1.5","variant":"Glødet","desc":"Rustfrie stålrør Ø25x1.5 svejst Glødede EN 1.4301","lemuCode":""},{"code":"90083220","type":"round_tube","materialId":"s235","dimKey":"32x2","variant":"","desc":"Præcisionsstålrør el-svejste Ø32x2,0 EN10305-","lemuCode":""},{"code":"90093025","type":"round_tube","materialId":"s235","dimKey":"30x2.5","variant":"Sømløs","desc":"Præcisionsstålrør koldtrukner sømløs ø30x2,5","lemuCode":""},{"code":"90252520","type":"square_tube","materialId":"s235","dimKey":"25x25x2","variant":"EN10305-5","desc":"Præcisionsstålrør el-svejste Rør 25x25x2,0 EN10305-5 6 meter","lemuCode":""},{"code":"90404015","type":"square_tube","materialId":"s235","dimKey":"40x40x1.5","variant":"EN10305-5","desc":"Rør 40x40x1,5 EN10305-5","lemuCode":""},{"code":"90705020","type":"square_tube","materialId":"s235","dimKey":"70x50x2","variant":"EN10305-3","desc":"Svejste præcisionsstålrør 70x50x2,0 kv. E220+Cr S2 efter EN 10305-3/5","lemuCode":""},{"code":"90996031","type":"square_tube","materialId":"s355","dimKey":"120x60x3","variant":"Koldf. EN10219","desc":"Koldformede Rør120x60x3 S355 JRH EN 10219","lemuCode":""},{"code":"90000357","type":"plate","materialId":"alu","dimKey":"3","variant":"Anodiseret, m. folie","desc":"Aluminiumplade 3mm anodiserbar folie halvhårde","lemuCode":""},{"code":"90303020","type":"square_tube","materialId":"s235","dimKey":"30x30x2","variant":"EN10305-5","desc":"Præcisionsstålrør el-svejste 30x30x2,0 EN10305-5","lemuCode":""},{"code":"90505020","type":"square_tube","materialId":"s235","dimKey":"50x50x2","variant":"EN10305-5","desc":"Rør 50x50x2 Form 220H varmtvalset Decaperet EN 10305-5","lemuCode":""},{"code":"90030803","type":"plate","materialId":"rf304","dimKey":"8","variant":"2B","desc":"Rustfri stålplade 8.0mm. EN 1.4301 koldvalsede 2B","lemuCode":""},{"code":"91806032","type":"square_tube","materialId":"rf304","dimKey":"80x60x3","variant":"Slebet K240","desc":"Rustfri rør 80x60x3,0 EN 1.4301 Slebet korn 240","lemuCode":""},{"code":"90000328","type":"plate","materialId":"alu","dimKey":"2","variant":"Anodiseret, m. folie","desc":"ALUPLADE 2 MM Naturanodiseret 10-15 µm med folie EN AW-5005","lemuCode":""},{"code":"90032529","type":"round_tube","materialId":"rf304","dimKey":"25x2.5","variant":"Bejdset, Ej glødet","desc":"Rustfri rør Ø25x2,5 svejst 1.4307 Bejset, Ej glødet EN-10217-7","lemuCode":""},{"code":"90088022","type":"round_tube","materialId":"s355","dimKey":"88.9x5","variant":"","desc":"Rør svejst ø88,9x5,0 ST.355","lemuCode":""},{"code":"90095050","type":"round_tube","materialId":"s235","dimKey":"50x5","variant":"Koldtr. EN10305","desc":"Præcisionsstålrør koldtrukne Ø50x5,0 kv. E235+N efter EN10305-2","lemuCode":""},{"code":"90202015","type":"square_tube","materialId":"s235","dimKey":"20x20x1.5","variant":"EN10305-5","desc":"Præcisionsstålrør el-svejste 20x20x1,5 EN10305-5","lemuCode":""},{"code":"90303033","type":"square_tube","materialId":"s235","dimKey":"30x30x3","variant":"Koldf. EN10219","desc":"Rør Koldformede 30x30x3,0 S235 JRH EN 10219 6,1 meter","lemuCode":""},{"code":"90502020","type":"square_tube","materialId":"s235","dimKey":"50x20x2","variant":"EN10305-3","desc":"Svejste præcisionsstålrør 50x20x2,0 kv. E220+Cr S2 efter EN 10305-3/5","lemuCode":""},{"code":"90995020","type":"square_tube","materialId":"s235","dimKey":"100x50x3","variant":"Koldf. EN10219","desc":"Koldformed Rør 100x50x3,0 S235 JRH EN 10219 6,1 meter","lemuCode":""},{"code":"91402020","type":"square_tube","materialId":"rf304","dimKey":"40x20x2","variant":"","desc":"Rustfri svejste rør 40x20x2.0 EN 1.4301","lemuCode":""},{"code":"90089994","type":"round_tube","materialId":"s235","dimKey":"273x5","variant":"Koldf. EN10219","desc":"Rør svejst Ø273,0x5,0 S235JRH EN10219+10217-1","lemuCode":""},{"code":"90353520","type":"square_tube","materialId":"s235","dimKey":"35x35x2","variant":"EN10305-5","desc":"Rør 35x35x2,0 EN10305-5","lemuCode":""},{"code":"90504030","type":"square_tube","materialId":"s235","dimKey":"50x40x3","variant":"Koldf. EN10219","desc":"Koldformede Rør 50x40x3,0 S235 JRH EN 6,1 meter","lemuCode":""},{"code":"90505040","type":"square_tube","materialId":"s235","dimKey":"50x50x4","variant":"Koldf. EN10219","desc":"Koldformede rør S235 50x50x4,0 EN 10219 6,1 meter","lemuCode":""},{"code":"90805030","type":"square_tube","materialId":"s235","dimKey":"80x50x3","variant":"Koldf. EN10219","desc":"Koldformede Rør 80x50x3,0 S235 JRH EN 10219 6,1 meter","lemuCode":""},{"code":"91083222","type":"round_tube","materialId":"rf304","dimKey":"32x2","variant":"Glødet","desc":"Rustfri rør Ø32x2 EN1.4301/1.4307 Glødet EN 10217-7","lemuCode":""},{"code":"90301515","type":"square_tube","materialId":"s235","dimKey":"30x15x1.5","variant":"EN10305-5","desc":"Rør 30x15x1,5 EN10305-5","lemuCode":""},{"code":"90502021","type":"square_tube","materialId":"s235","dimKey":"50x20x2","variant":"Fladoval, EN10305-3","desc":"Fladovale stålrør 50x20x2 EN 10305-3, S3, E195 +CR1","lemuCode":""},{"code":"91083220","type":"round_tube","materialId":"rf304","dimKey":"32x2","variant":"Ej glødet","desc":"Rustfri rør Ø32x2 EN 1.4301 Ej Glødet","lemuCode":""},{"code":"90083820","type":"round_tube","materialId":"s235","dimKey":"38x2","variant":"","desc":"Rør svejst Ø38x2.0","lemuCode":""},{"code":"90091620","type":"round_tube","materialId":"s235","dimKey":"16x2","variant":"Sømløs","desc":"Rør sømløs ø16x2,0","lemuCode":""},{"code":"91404015","type":"square_tube","materialId":"rf304","dimKey":"40x40x1.5","variant":"","desc":"Rustfristål rør 40x40x1,5 EN 1.4301","lemuCode":""},{"code":"90000346","type":"plate","materialId":"alu","dimKey":"12","variant":"AW-6082","desc":"ALUPLADE 12 MM EN-AW-6082-T6","lemuCode":""},{"code":"90404020","type":"square_tube","materialId":"s235","dimKey":"40x40x2","variant":"EN10305-5","desc":"Præcisionsstålrør el-svejste 40x40x2,0 EN 10305-5","lemuCode":""},{"code":"90503020","type":"square_tube","materialId":"s235","dimKey":"50x30x2","variant":"EN10305-5","desc":"Præcisionsstålrør el-svejste 50x30x2,0 EN 10305-5","lemuCode":""},{"code":"91151515","type":"square_tube","materialId":"rf304","dimKey":"15x15x1.5","variant":"","desc":"Rustfristål rør 15x15x1,5 EN 1.4301","lemuCode":""},{"code":"90030199","type":"plate","materialId":"rf304","dimKey":"1.5","variant":"Slebet DP40","desc":"Rustfrie stålplader 1,5mm EN 1.4301 slebet DP40","lemuCode":""},{"code":"90403015","type":"square_tube","materialId":"s235","dimKey":"40x30x1.5","variant":"EN10305-5","desc":"Rør 40x30x1,5 EN10305-5","lemuCode":""},{"code":"91505051","type":"square_tube","materialId":"rf304","dimKey":"50x50x5","variant":"","desc":"Rustfri rør 50x50x5 EN 1.4301","lemuCode":""},{"code":"90000086","type":"plate","materialId":"s355","dimKey":"3","variant":"Corten","desc":"Corten plade 3mm Korrosionstræge stålplade A/S355JOWP","lemuCode":""},{"code":"90083015","type":"round_tube","materialId":"s235","dimKey":"30x1.5","variant":"","desc":"Rør svejst ø30x1,5","lemuCode":""},{"code":"90092525","type":"round_tube","materialId":"s235","dimKey":"25x2.5","variant":"Sømløs","desc":"Præcisionsstålrør koldtrukne ø25x2,5 EN10305-1+2 E235 CR1 (Sømløs)","lemuCode":""},{"code":"90092720","type":"round_tube","materialId":"s235","dimKey":"27x2","variant":"Sømløs","desc":"Rør sømløs ø27x2,0","lemuCode":""},{"code":"90604020","type":"square_tube","materialId":"s235","dimKey":"60x40x2","variant":"EN10305-3","desc":"Svejste præcisionsstålrør 60x40x2,0 kv. E220+Cr S2 efter EN 10305-3/5","lemuCode":""},{"code":"90000028","type":"plate","materialId":"elgalv","dimKey":"1.5","variant":"","desc":"Elgalvaniserede plade 1,5 mm. DC01AM+ZE","lemuCode":""},{"code":"90082820","type":"round_tube","materialId":"s235","dimKey":"28x2","variant":"","desc":"Rør svejst ø28x2,0","lemuCode":""},{"code":"90252515","type":"square_tube","materialId":"s235","dimKey":"25x25x1.5","variant":"EN10305-5","desc":"Præcisionsstålrør el-svejste 25x25x1,5 EN10305-5","lemuCode":""},{"code":"90021620","type":"round_tube","materialId":"alu","dimKey":"16x2","variant":"","desc":"Aluminiumrør ø16x2,0 6060/6063","lemuCode":""},{"code":"90035424","type":"round_tube","materialId":"rf304","dimKey":"80x2","variant":"","desc":"Rustfrie hf svejst stålrør 80x2 EN 1.4301","lemuCode":""},{"code":"90084030","type":"round_tube","materialId":"s235","dimKey":"40x3","variant":"","desc":"Rør svejst ø40x3,0","lemuCode":""},{"code":"90087648","type":"round_tube","materialId":"s355","dimKey":"76.1x5","variant":"Sømløs","desc":"Sømløse rør ø76,1x5 S355J2H EN10210","lemuCode":""},{"code":"90089968","type":"round_tube","materialId":"s355","dimKey":"101.6x5","variant":"Sømløs","desc":"Sømløse rør Ø101,6X5,0mm S355J2H EN10210","lemuCode":""},{"code":"90089988","type":"round_tube","materialId":"s235","dimKey":"33.7x2","variant":"Koldf. EN10219","desc":"Svejste runde rør Ø33,7X2,0 S235JRH (EN10219","lemuCode":""},{"code":"90093051","type":"round_tube","materialId":"s355","dimKey":"31.8x8","variant":"Sømløs","desc":"Rør sømløs Ø31,8 x 8,0 mm EN10210 S355J2H","lemuCode":""},{"code":"90093825","type":"round_tube","materialId":"s235","dimKey":"38x2.6","variant":"","desc":"Svejste runde S235JRH ø38x2,6","lemuCode":""},{"code":"90098050","type":"round_tube","materialId":"s235","dimKey":"80x5","variant":"Sømløs","desc":"Rør sømløs ø80x5,0","lemuCode":""},{"code":"90991023","type":"square_tube","materialId":"s235","dimKey":"100x100x5","variant":"Koldf. EN10219","desc":"Rør 100x100x5 S235JRH / EN 10219","lemuCode":""},{"code":"91083217","type":"round_tube","materialId":"rf316","dimKey":"33.7x2","variant":"Slebet","desc":"Rustfri rør Ø33,7x2 Slebet AISI 316/1.4404","lemuCode":""},{"code":"91087617","type":"round_tube","materialId":"rf304","dimKey":"108x4","variant":"","desc":"Rustfri rør Ø108x4 AISI 1.4307/304","lemuCode":""},{"code":"91252530","type":"square_tube","materialId":"rf304","dimKey":"25x25x3","variant":"","desc":"Rustfri stålrør 25x25x3.0 EN 1.4301","lemuCode":""},{"code":"90000011","type":"plate","materialId":"elgalv","dimKey":"1","variant":"","desc":"El-forzinket plade 1 mm.","lemuCode":""},{"code":"90032535","type":"round_tube","materialId":"rf304","dimKey":"25x3","variant":"Glødet","desc":"Rustfri rør Ø25x3,0 svejst EN 1.4301 / 1.4307, Glødet","lemuCode":""},{"code":"90403020","type":"square_tube","materialId":"s235","dimKey":"40x30x2","variant":"EN10305-5","desc":"Rør 40x30x2,0 EN10305-5","lemuCode":""},{"code":"90603020","type":"square_tube","materialId":"s235","dimKey":"60x30x2","variant":"EN10305-5","desc":"Præcisionsstålrør 60x30x2,0 el-svejste EN10305-5","lemuCode":""},{"code":"91087615","type":"round_tube","materialId":"rf316","dimKey":"70x2","variant":"Mejerirør, Bejdset","desc":"Syrefast levnedsmiddelrør Ø70,0x2,00 mm EN 1.4404 ej glødet / bejdset","lemuCode":""},{"code":"91804031","type":"square_tube","materialId":"rf304","dimKey":"80x40x3","variant":"Slebet K240","desc":"Rustfrie rør 80x40x3,00 EN 1.4301 slebet K240","lemuCode":""},{"code":"90032520","type":"round_tube","materialId":"rf304","dimKey":"25x2","variant":"Bejdset, Glødet","desc":"Rustfri rør Ø25x2 svejst ( glødet ) Kva. 4301 Bejset glødet","lemuCode":""},{"code":"90303015","type":"square_tube","materialId":"s235","dimKey":"30x30x1.5","variant":"EN10305-5","desc":"Rør 30x30x1,5 EN10305-5","lemuCode":""},{"code":"91251515","type":"square_tube","materialId":"rf304","dimKey":"25x15x1.5","variant":"","desc":"Rustfri stålrør 25x15x1,5 EN 1.4301","lemuCode":""},{"code":"91404020","type":"square_tube","materialId":"rf304","dimKey":"40x40x2","variant":"","desc":"Rustfri stålrør 40x40x2.0 EN 1.4301","lemuCode":""},{"code":"91804020","type":"square_tube","materialId":"rf304","dimKey":"80x40x2","variant":"","desc":"Rustfri rør 80x40x2 EN 1.4301","lemuCode":""},{"code":"90082015","type":"round_tube","materialId":"s235","dimKey":"20x1.5","variant":"","desc":"Rør svejst ø20x1,5","lemuCode":""},{"code":"90000330","type":"plate","materialId":"alu","dimKey":"3","variant":"m. folie","desc":"ALUPLADE 3 MM 5754 H22/32+Foil ALMG 3","lemuCode":""},{"code":"90996060","type":"square_tube","materialId":"s355","dimKey":"100x50x6","variant":"Koldf. EN10219","desc":"Rør 100x50x6,0 Koldformede S355J2H EN 10219 12,1 meter","lemuCode":""},{"code":"90030126","type":"plate","materialId":"rf304","dimKey":"1.25","variant":"Bejdset","desc":"Rustfri stålpl 1.25mm. bejset","lemuCode":""},{"code":"90503015","type":"square_tube","materialId":"s235","dimKey":"50x30x1.5","variant":"EN10305-5","desc":"Rør 50x30x1,5 EN 10305-5","lemuCode":""},{"code":"90606020","type":"square_tube","materialId":"s235","dimKey":"60x60x2","variant":"EN10305-5","desc":"Rør 60x60x2 EN10305-5","lemuCode":""},{"code":"90000043","type":"plate","materialId":"elgalv","dimKey":"2","variant":"","desc":"Elgalvaniserede plade 2 mm","lemuCode":""},{"code":"90091215","type":"round_tube","materialId":"s235","dimKey":"12x1.5","variant":"Sømløs","desc":"Rør sømløs ø12x1,5 EN 10305-1 og EN10305-2","lemuCode":""},{"code":"90302020","type":"square_tube","materialId":"s235","dimKey":"30x20x2","variant":"EN10305-5","desc":"Rør 30x20x2 EN10305-5","lemuCode":""},{"code":"90030205","type":"plate","materialId":"rf304","dimKey":"0.5","variant":"2B","desc":"Rustfri stålplade 0,5mm. koldvalsede 2B EN 1.4301","lemuCode":""},{"code":"90091830","type":"round_tube","materialId":"s235","dimKey":"18x3","variant":"Sømløs","desc":"Rør sømløs ø18x3,0","lemuCode":""},{"code":"90404030","type":"square_tube","materialId":"s235","dimKey":"40x40x3","variant":"Koldf. EN10219","desc":"Koldformede Rør 40x40x3,0 S235JRH /EN 10219-1 6,1 meter","lemuCode":""},{"code":"90000341","type":"plate","materialId":"alu","dimKey":"6","variant":"Varmvalset","desc":"ALUPLADE 6 MM 5754 H111 varmtvalsede EN AW-5754","lemuCode":""},{"code":"90031221","type":"round_tube","materialId":"rf304","dimKey":"12x2","variant":"","desc":"Rustfri rør Ø12x2,0","lemuCode":""},{"code":"90086024","type":"round_tube","materialId":"s235","dimKey":"60x2","variant":"EN10305-3","desc":"Præcisionsstålrør el-svejste Ø60x2,0 Din 2393 EN10305-3","lemuCode":""},{"code":"90091420","type":"round_tube","materialId":"s235","dimKey":"14x2","variant":"Sømløs","desc":"Rør sømløs ø14x2,0","lemuCode":""},{"code":"90030301","type":"plate","materialId":"rf316","dimKey":"3","variant":"","desc":"Rustfri Koldvalset plade 3.0 mm syrefast AISI 316 / 4404","lemuCode":""},{"code":"90151515","type":"square_tube","materialId":"s235","dimKey":"15x15x1.5","variant":"","desc":"Rør 15x15x1,5","lemuCode":""},{"code":"90705040","type":"square_tube","materialId":"s235","dimKey":"70x50x4","variant":"Koldf. EN10219","desc":"Rør 70x50x4,0 S235 6,1 meter EN 10219","lemuCode":""},{"code":"90991014","type":"square_tube","materialId":"s235","dimKey":"100x100x4","variant":"Koldf. EN10219","desc":"Rør 100x100x4,00 RHS EN 10219 6,1 meter","lemuCode":""},{"code":"90995122","type":"square_tube","materialId":"s235","dimKey":"100x50x4","variant":"Koldf. EN10219","desc":"Koldformede 100x50x4 S235 EN 10219 6,1 meter","lemuCode":""},{"code":"90021020","type":"round_tube","materialId":"alu","dimKey":"10x2","variant":"","desc":"Alu.rør ø10x2","lemuCode":""},{"code":"90021511","type":"round_tube","materialId":"alu","dimKey":"15x2","variant":"Bukkebar","desc":"Alu.rør ø15x2,0 6060/6063 Bukkebart","lemuCode":""},{"code":"90030602","type":"plate","materialId":"rf304","dimKey":"6","variant":"Varmvalset","desc":"Varmvalsede 304 stålplade 6.0mm EN 1.4301","lemuCode":""},{"code":"90805040","type":"square_tube","materialId":"s235","dimKey":"80x50x4","variant":"Koldf. EN10219","desc":"Rør 80x50x4 S235JRH EN 10219-1 og -2","lemuCode":""},{"code":"91082223","type":"round_tube","materialId":"rf304","dimKey":"22x2","variant":"Slebet K240","desc":"Rustfrie HF-svejste Ø22x2,0 slebet K240 EN 1.4301","lemuCode":""},{"code":"90093540","type":"round_tube","materialId":"s235","dimKey":"35x4","variant":"Sømløs","desc":"Rør sømløs ø35x4,0","lemuCode":""},{"code":"90604040","type":"square_tube","materialId":"s355","dimKey":"60x40x4","variant":"Koldf. EN10219","desc":"Rør 60x40x4,0 RHP st. 52-3 EN 10219-1 og -2","lemuCode":""},{"code":"90804020","type":"square_tube","materialId":"s235","dimKey":"80x40x2","variant":"EN10305-5","desc":"Præcisionsstålrør el-svejste 80x40x2,0 EN 10305-5","lemuCode":""},{"code":"90991618","type":"square_tube","materialId":"s355","dimKey":"160x160x6.3","variant":"EN10210","desc":"Rør 160x160x6,3 RHS S355 EN 10210-1 og -2","lemuCode":""},{"code":"91084020","type":"round_tube","materialId":"rf304","dimKey":"40x2","variant":"","desc":"Rustfri rør ø 40x2 304","lemuCode":""},{"code":"90201015","type":"square_tube","materialId":"s235","dimKey":"20x10x1.5","variant":"EN10305-5","desc":"Rør 20x10x1,5 EN10305-5","lemuCode":""},{"code":"90201515","type":"square_tube","materialId":"s235","dimKey":"20x15x1.5","variant":"EN10305-5","desc":"Rør 20x15x1,5 EN10305-5","lemuCode":""},{"code":"90402015","type":"square_tube","materialId":"s235","dimKey":"40x20x1.5","variant":"EN10305-5","desc":"Præcisionsstålrør 40x20x1,5 EN10305-5","lemuCode":""},{"code":"90403030","type":"square_tube","materialId":"s235","dimKey":"40x30x3","variant":"Koldf. EN10219","desc":"Koldtformede Rør 40x30x3,0 S235 JRH EN 10219","lemuCode":""},{"code":"90502515","type":"square_tube","materialId":"s235","dimKey":"50x25x1.5","variant":"EN10305-5","desc":"Rør 50x25x1,5 EN 10305-5","lemuCode":""},{"code":"90995038","type":"square_tube","materialId":"s355","dimKey":"200x200x10","variant":"Koldf. EN10219","desc":"Koldformede Rør 200x200x10,0 6,1 m EN 10219 S355J2H","lemuCode":""},{"code":"90995134","type":"square_tube","materialId":"s355","dimKey":"100x60x5","variant":"Koldf. EN10219","desc":"Koldformede 100x60x5 EN 10219-1 og -2 / S355J2H 6,1 m","lemuCode":""},{"code":"90353530","type":"square_tube","materialId":"s235","dimKey":"35x35x3","variant":"Koldf. EN10219","desc":"Koldformede rør 35x35x3,0 S235 JRH EN 10219 6,1 meter","lemuCode":""},{"code":"90404021","type":"square_tube","materialId":"s235","dimKey":"40x40x2","variant":"Koldf. EN10219","desc":"Rør 40x40x2 Koldformede S235 JRH EN 10219 6,1 meter","lemuCode":""},{"code":"90404040","type":"square_tube","materialId":"s355","dimKey":"40x40x4","variant":"Koldf. EN10219","desc":"Koldformede 40x40x4,0 S355J2H EN 10219 6,1 meter","lemuCode":""},{"code":"90503030","type":"square_tube","materialId":"s235","dimKey":"50x30x3","variant":"Koldf. EN10219","desc":"Rør 50x30x3,0 S235 JRH EN 10219","lemuCode":""},{"code":"90606030","type":"square_tube","materialId":"s235","dimKey":"60x60x3","variant":"Koldf. EN10219","desc":"Rør Koldformede 60x60x3 S235 EN 10219-1 og 2 6,1 meter","lemuCode":""},{"code":"90606050","type":"square_tube","materialId":"s355","dimKey":"60x60x5","variant":"Koldf. EN10219","desc":"Koldformede rør 60x60x5 st. S355J2H EN10219 6,1 meter","lemuCode":""},{"code":"90808040","type":"square_tube","materialId":"s235","dimKey":"80x80x4","variant":"Koldf. EN10219","desc":"Rør Koldformede 80x80x4,0 S235 JRH EN 10219 6,1 meter","lemuCode":""},{"code":"90808050","type":"square_tube","materialId":"s355","dimKey":"80x80x5","variant":"Koldf. EN10219","desc":"Koldformede rør 80x80x5 S355J2H EN 10219 6,1 meter","lemuCode":""},{"code":"90082830","type":"round_tube","materialId":"s235","dimKey":"28x3","variant":"EN10305-3","desc":"Rør svejst ø28x3,0 EN-10305-3 ( E220+CR2s2 )","lemuCode":""},{"code":"90030818","type":"round_tube","materialId":"rf304","dimKey":"12x2","variant":"Sømløs","desc":"Rustfrie sømløse stålrør Ø12,0x2 mm EN 10216-5 EN 1.4301","lemuCode":""},{"code":"90000344","type":"plate","materialId":"alu","dimKey":"8","variant":"","desc":"ALUPLADE 8 MM til laser AW 5754 H111","lemuCode":""},{"code":"90251515","type":"square_tube","materialId":"s235","dimKey":"25x15x1.5","variant":"EN10305-5","desc":"Rør 25x15x1,5 EN10305-5","lemuCode":""},{"code":"90352520","type":"square_tube","materialId":"s235","dimKey":"35x25x2","variant":"EN10305-5","desc":"Rør 35x25x2,0 EN10305-5","lemuCode":""},{"code":"90085030","type":"round_tube","materialId":"s235","dimKey":"50x3","variant":"EN10305-3, Glødet","desc":"Rør svejst ø50 x 3,0 Glødede EN 10305-3, E235 + N ( nbk )","lemuCode":""},{"code":"90093525","type":"round_tube","materialId":"s235","dimKey":"35x2.5","variant":"Sømløs","desc":"Rør sømløs ø35x2,5","lemuCode":""},{"code":"90094025","type":"round_tube","materialId":"s235","dimKey":"40x2.5","variant":"Sømløs","desc":"Rør sømløs ø40x2,5","lemuCode":""},{"code":"90603040","type":"square_tube","materialId":"s235","dimKey":"60x30x4","variant":"Koldf. EN10219","desc":"Rør 60x30x4,0 EN 10219-1 og -2","lemuCode":""},{"code":"90081420","type":"round_tube","materialId":"s235","dimKey":"14x2","variant":"","desc":"Rør svejst ø14x2","lemuCode":""},{"code":"90081915","type":"round_tube","materialId":"s235","dimKey":"19x1.5","variant":"","desc":"Rør svejst ø19x1,5","lemuCode":""},{"code":"90082515","type":"round_tube","materialId":"s235","dimKey":"25x1.5","variant":"","desc":"Rør svejst ø25x1,5","lemuCode":""},{"code":"90082520","type":"round_tube","materialId":"s235","dimKey":"25x2","variant":"EN10305-3","desc":"Præcisionsstålrør el-svejste Ø25x2,0 EN 10305-3 CR2","lemuCode":""},{"code":"90083020","type":"round_tube","materialId":"s235","dimKey":"30x2","variant":"EN10305-3","desc":"Præcisionsstålrør el-svejste ø30x2,0 EN10305-3","lemuCode":""},{"code":"90086315","type":"round_tube","materialId":"s235","dimKey":"63.5x1.5","variant":"","desc":"Rør svejst ø63,5x1,5","lemuCode":""},{"code":"90092040","type":"round_tube","materialId":"s235","dimKey":"20x4","variant":"Koldtr. EN10305","desc":"Præcisionsstålrør koldtrukne Ø20x4 EN10305-1+2","lemuCode":""},{"code":"90092830","type":"round_tube","materialId":"s235","dimKey":"28x3","variant":"Sømløs","desc":"Rør sømløs ø28x3,0","lemuCode":""},{"code":"90094040","type":"round_tube","materialId":"s235","dimKey":"40x4","variant":"Koldtr. EN10305","desc":"Præcisionsstålrør koldtrukne Ø40x4.0 EN10305-1+2","lemuCode":""},{"code":"91087651","type":"round_tube","materialId":"rf304","dimKey":"101.6x2.05","variant":"Mejerirør, Glødet","desc":"Rustfrie levnedsmiddelrør 101,6x2,05 mm EN 1.4301 glødede","lemuCode":""},{"code":"90082831","type":"round_tube","materialId":"s235","dimKey":"38x4","variant":"Koldtr. EN10305","desc":"Præcisionsstålrør koldtrukne Ø38x4 EN10305-1+2","lemuCode":""},{"code":"90093840","type":"round_tube","materialId":"s235","dimKey":"38x4","variant":"Koldtr. EN10305","desc":"Præcisionsstålrør koldtrukne Ø38x4,0 EN10305-1+2","lemuCode":""},{"code":"90404041","type":"square_tube","materialId":"s235","dimKey":"40x40x4","variant":"Koldf. EN10219","desc":"KoldformedeRrør 40x40x4,0 S235 JRH EN 10219 6,1 meter","lemuCode":""},{"code":"90604041","type":"square_tube","materialId":"s235","dimKey":"60x40x4","variant":"Koldf. EN10219","desc":"Koldformede rør 60x40x4,0 S235 JRH EN 10219 6,1 meter","lemuCode":""},{"code":"90804050","type":"square_tube","materialId":"s235","dimKey":"80x40x5","variant":"Koldf. EN10219","desc":"Koldformede Rør 80x40x5,0 6,1 meter S235 JRH EN 10219","lemuCode":""},{"code":"91087626","type":"round_tube","materialId":"rf304","dimKey":"114.3x2","variant":"Slebet, Ej glødet","desc":"Rustfri rør Ø114,3x2,0 EN 1.4301 / 1.4307 uslebet, ej glødet","lemuCode":""},{"code":"90402020","type":"square_tube","materialId":"s235","dimKey":"40x20x2","variant":"EN10305-5","desc":"Rør 40x20x2,0 EN10305-5","lemuCode":""},{"code":"91087616","type":"round_tube","materialId":"rf316","dimKey":"88.9x2.6","variant":"Bejdset","desc":"Rør Ø88,9x2,6 EN 1.4404 Bejdset AISI(316)","lemuCode":""},{"code":"90082630","type":"round_tube","materialId":"s235","dimKey":"26x3","variant":"","desc":"Rør svejst ø26x3,0","lemuCode":""},{"code":"90482020","type":"square_tube","materialId":"s235","dimKey":"40x20x2","variant":"Fladoval","desc":"Fladovale stålrør 40x20x2,0 Kvalitet CR1 S2","lemuCode":""},{"code":"90021520","type":"round_tube","materialId":"alu","dimKey":"25x2","variant":"Bukkebar","desc":"Alu.rør ø25x2 AlmgSi Bukkebar-modnet til opgaven","lemuCode":""},{"code":"90000064","type":"plate","materialId":"s355","dimKey":"6","variant":"Decaperet","desc":"SPO PLADE 6 MM St.52 decaperet","lemuCode":""},{"code":"90015020","type":"round_tube","materialId":"rf304","dimKey":"50x2","variant":"Bejdset","desc":"Rustfri rør Ø50x2 Bejdset","lemuCode":""},{"code":"90081215","type":"round_tube","materialId":"s235","dimKey":"12x1.5","variant":"","desc":"Rør svejst ø12x1,5","lemuCode":""},{"code":"90182015","type":"round_tube","materialId":"rf304","dimKey":"20x1.5","variant":"Glødet","desc":"Rustfrie HF-svejste rør Ø20x1,5 Svejst Glødet Rustfrie stålrør EN 1.4301","lemuCode":""},{"code":"90402515","type":"square_tube","materialId":"s235","dimKey":"40x25x1.5","variant":"EN10305-5","desc":"Rør 40x25x1,5 EN10305-5","lemuCode":""},{"code":"90093421","type":"round_tube","materialId":"s235","dimKey":"34x3","variant":"Sømløs","desc":"Rør sømløs ø34x3,0 (koldtrukne) EN10305-1 el. 2","lemuCode":""},{"code":"90084020","type":"round_tube","materialId":"s235","dimKey":"40x2","variant":"","desc":"Rør svejst ø40x2,0","lemuCode":""},{"code":"90085040","type":"round_tube","materialId":"s235","dimKey":"50x4","variant":"Glødet","desc":"Rør ø50 x 4,0 Glødede NBK","lemuCode":""},{"code":"90093830","type":"round_tube","materialId":"s235","dimKey":"38x3","variant":"Koldtr. EN10305","desc":"Præcisionsstålrør koldtrukne Ø38x3,0 EN10305-1+2","lemuCode":""},{"code":"90096045","type":"round_tube","materialId":"s235","dimKey":"60x4.5","variant":"Sømløs","desc":"Rør sømløs ø60x4,5","lemuCode":""},{"code":"90602022","type":"square_tube","materialId":"s235","dimKey":"60x20x3","variant":"Koldf. EN10219","desc":"Rør 60x20x3,0 Koldformede S235 JRH EN 10219","lemuCode":""},{"code":"90606051","type":"square_tube","materialId":"s235","dimKey":"60x60x5","variant":"Koldf. EN10219","desc":"Koldformede Rør 60x60x5 S235 JRH EN10219 6,1 meter","lemuCode":""},{"code":"90095030","type":"round_tube","materialId":"s235","dimKey":"50x3","variant":"Sømløs","desc":"Rør sømløs ø50x3,0","lemuCode":""},{"code":"90000311","type":"plate","materialId":"alu","dimKey":"1","variant":"1050A blød, m. folie","desc":"ALUPLADE 1,0 MM EN AW-5754 med folie 1050A EN 573-3/485-1-2-4","lemuCode":""},{"code":"90093530","type":"round_tube","materialId":"s235","dimKey":"35x3","variant":"Sømløs","desc":"Præcisionsstålrør Ø35x3,0 koldtrukne EN10305-1+2 (Sømløs)","lemuCode":""},{"code":"90082815","type":"round_tube","materialId":"s235","dimKey":"28x1.5","variant":"","desc":"Rør svejst ø28x1,5","lemuCode":""},{"code":"90704030","type":"square_tube","materialId":"s235","dimKey":"70x40x3","variant":"Koldf. EN10219","desc":"Koldformede Rør70x40x3,0 S235 JRH EN 10219 6,1 meter","lemuCode":""},{"code":"90704040","type":"square_tube","materialId":"s235","dimKey":"70x40x4","variant":"","desc":"Rør 70x40x4,0","lemuCode":""},{"code":"90804030","type":"square_tube","materialId":"s235","dimKey":"80x40x3","variant":"Koldf. EN10219","desc":"Koldformede Rør 80x40x3,0 S235 EN 10219","lemuCode":""},{"code":"91083530","type":"round_tube","materialId":"rf304","dimKey":"35x3","variant":"Sømløs","desc":"Rustfri rør Ø35x3 Sømløst","lemuCode":""},{"code":"90301015","type":"square_tube","materialId":"s235","dimKey":"30x10x1.5","variant":"EN10305-5","desc":"Rør 30x10x1,5 EN10305-5","lemuCode":""},{"code":"90082215","type":"round_tube","materialId":"s235","dimKey":"22x1.5","variant":"","desc":"Rør svejst ø22x1,5","lemuCode":""},{"code":"90092020","type":"round_tube","materialId":"s235","dimKey":"20x2","variant":"Sømløs","desc":"Rør sømløs ø20x2,0","lemuCode":""},{"code":"90093020","type":"round_tube","materialId":"s235","dimKey":"30x2","variant":"Sømløs","desc":"Rør sømløs ø30x2,0","lemuCode":""},{"code":"91995062","type":"square_tube","materialId":"rf304","dimKey":"100x60x6","variant":"Bejdset","desc":"Rustfri rør 100x60x6,0 EN 1.4301 Bejdset","lemuCode":""},{"code":"90092840","type":"round_tube","materialId":"s235","dimKey":"28x4","variant":"Sømløs","desc":"Rør sømløs ø28x4,0","lemuCode":""},{"code":"92000250","type":"plate","materialId":"s235","dimKey":"25","variant":"Decaperet","desc":"Varmtvalset dekaperet 25,0 MM S240JR EN 10025-2","lemuCode":""},{"code":"91454520","type":"square_tube","materialId":"rf304","dimKey":"45x45x2","variant":"Slebet","desc":"Rustfri rør 45x45x2,0 EN 1.4301 Slebet","lemuCode":""},{"code":"90021526","type":"round_tube","materialId":"alu","dimKey":"25x3","variant":"Glødet, Bukkebar","desc":"Alu.rør ø25x3 EN AW-6060/6063 T4 Udglødet/modnet for bukning","lemuCode":""},{"code":"91505030","type":"square_tube","materialId":"rf304","dimKey":"50x50x3","variant":"Bejdset","desc":"Rustfri rør 50x50x3,00 EN 1.4301 Bejdset","lemuCode":""},{"code":"91603030","type":"square_tube","materialId":"rf304","dimKey":"60x30x3","variant":"","desc":"Rustfri rør 60x30x3,0 EN 1.4301","lemuCode":""},{"code":"91606030","type":"square_tube","materialId":"rf304","dimKey":"60x60x3","variant":"","desc":"Rustfri rør 60x60x3,0 EN 1.4301","lemuCode":""},{"code":"96000585","type":"round_tube","materialId":"alu","dimKey":"32x3.5","variant":"Bukkebar","desc":"Alurør Ø32x3,5 EN AW-6060/6063 T4 Modnet for bukning","lemuCode":""},{"code":"90452520","type":"square_tube","materialId":"s235","dimKey":"45x25x2","variant":"EN10305-5","desc":"Rør 45x25x2,0 EN 10305-5","lemuCode":""},{"code":"90034829","type":"round_tube","materialId":"rf304","dimKey":"48.3x2","variant":"","desc":"Rustfri rør Ø48,3x2 1½\" Svejst, ikke gløede","lemuCode":""},{"code":"91087622","type":"round_tube","materialId":"rf304","dimKey":"88.9x2","variant":"","desc":"Rustfri rør Ø88,9x2,0 Svejst rør","lemuCode":""},{"code":"91404030","type":"square_tube","materialId":"rf304","dimKey":"40x40x3","variant":"","desc":"Rustfri stålrør 40x40x3,0 EN 1.4301","lemuCode":""},{"code":"90604030","type":"square_tube","materialId":"s235","dimKey":"60x40x3","variant":"Koldf. EN10219","desc":"Koldformede rør 60x40x3,0 S235 EN 10219","lemuCode":""},{"code":"90027051","type":"square_tube","materialId":"alu","dimKey":"100x50x3","variant":"","desc":"Alu rør 100x50x3,0 EN AW-6060/6063 EN 10204","lemuCode":""},{"code":"90030132","type":"plate","materialId":"rf304","dimKey":"20","variant":"Varmvalset","desc":"Rustfri stålplade 20,0 mm EN 1.4301 Varmvalsede","lemuCode":""},{"code":"90252530","type":"square_tube","materialId":"s235","dimKey":"25x25x3","variant":"Koldf. EN10219","desc":"Rør 25x25x3,0 EN 10219 -1 og -2","lemuCode":""},{"code":"90505050","type":"square_tube","materialId":"s355","dimKey":"50x50x5","variant":"Koldf. EN10219","desc":"Koldformede rør 50x50x5,0 S355J2H EN 10219 6,1 meter","lemuCode":""},{"code":"91995036","type":"square_tube","materialId":"rf304","dimKey":"150x100x5","variant":"Bejdset","desc":"Rustfri rør 150x100x5,0 EN 1.4301 Bejdset","lemuCode":""},{"code":"90000079","type":"plate","materialId":"s355","dimKey":"2","variant":"Corten","desc":"Corten plade 2mm Kvalitet A/S355JOWP","lemuCode":""},{"code":"90995032","type":"square_tube","materialId":"s355","dimKey":"150x150x4","variant":"Koldf. EN10219","desc":"Rør 150x150x4 S355 EN 10219-1 og -2","lemuCode":""},{"code":"90089995","type":"round_tube","materialId":"s235","dimKey":"108x6.3","variant":"","desc":"Rør svejst Ø108,0x6,3 mm S235JRH + P235TR1","lemuCode":""},{"code":"91081014","type":"round_tube","materialId":"rf304","dimKey":"10x1.5","variant":"","desc":"Rustfri rør Ø10x1,5","lemuCode":""},{"code":"91081510","type":"round_tube","materialId":"rf304","dimKey":"15x1","variant":"Glødet","desc":"Rustfrie stålrør Ø15,0x1,0 glødede EN 1.4301","lemuCode":""},{"code":"90995131","type":"square_tube","materialId":"s355","dimKey":"250x150x10","variant":"Koldf. EN10219","desc":"Koldformede 250x150x10 EN 10219-1 og -2 / S355J2H 12,1 m","lemuCode":""},{"code":"91087613","type":"round_tube","materialId":"rf304","dimKey":"76.1x2","variant":"Mejerirør, Ej glødet","desc":"Rustfrie levnedsmiddelrør Ø76,1x2,00 mm EN 1.4301 ej glødede","lemuCode":""},{"code":"90000326","type":"plate","materialId":"alu","dimKey":"1","variant":"Lakeret RAL9005","desc":"LAKERET ALUPLADE 1,0 MM H44 RAL 9005 EN AW-3005","lemuCode":""},{"code":"90081620","type":"round_tube","materialId":"s235","dimKey":"16x2","variant":"","desc":"Rør svejst ø16x2.0","lemuCode":""},{"code":"90083021","type":"round_tube","materialId":"s235","dimKey":"30x2.5","variant":"EN10305-3","desc":"Præcisionsstålrør el-svejste ø30x2,5 EN10305-3","lemuCode":""},{"code":"90083515","type":"round_tube","materialId":"s235","dimKey":"35x1.5","variant":"","desc":"Rør svejst ø35x1,5","lemuCode":""},{"code":"90083530","type":"round_tube","materialId":"s235","dimKey":"35x3","variant":"","desc":"Rør svejst ø35x3,0","lemuCode":""},{"code":"90086022","type":"round_tube","materialId":"s235","dimKey":"60x3","variant":"Koldtr. EN10305","desc":"Svejste Runde Ø60x3,0 mm Koldt Præcisionstålrør EN 10305-2/E235+C","lemuCode":""},{"code":"90087615","type":"round_tube","materialId":"s235","dimKey":"76x1.5","variant":"EN10305-3","desc":"Præcisionsstålrør el-svejste Ø76x1,5 mm EN10305-3","lemuCode":""},{"code":"90087650","type":"round_tube","materialId":"s235","dimKey":"76.1x5","variant":"Koldf. EN10219","desc":"Svejste runde Ø76,1x5,0 mm S235JRH + P235TR1 (EN10219+10217-1)","lemuCode":""},{"code":"90092850","type":"round_tube","materialId":"s235","dimKey":"28x5","variant":"Sømløs","desc":"Rør sømløs ø28x5,0","lemuCode":""},{"code":"90093850","type":"round_tube","materialId":"s355","dimKey":"38x5","variant":"Sømløs","desc":"Rør sømløs ø38x5,0 Stål 52","lemuCode":""},{"code":"90094220","type":"round_tube","materialId":"s235","dimKey":"42x2","variant":"Sømløs","desc":"Rør sømløs ø42x2,0","lemuCode":""},{"code":"90087632","type":"round_tube","materialId":"s235","dimKey":"76.1x3.2","variant":"","desc":"Rør svejste sort medium Ø76,1x3,2 EN10255 21/2\"","lemuCode":""},{"code":"90804040","type":"square_tube","materialId":"s235","dimKey":"80x40x4","variant":"Koldf. EN10219","desc":"Koldformede hulprofiler 80x40x4,0 S235 JRH EN 10219 6,1 meter","lemuCode":""},{"code":"90032522","type":"round_tube","materialId":"rf304","dimKey":"25x2","variant":"Slebet, Bukkebar","desc":"Rustfri rør Ø25x2 slebet HUSK det skal være Bukkebart","lemuCode":""},{"code":"90081615","type":"round_tube","materialId":"s235","dimKey":"16x1.5","variant":"EN10305-3","desc":"Præcisionsstålrør el-svejste ø16x1,5 EN10305-3 (af koldbånd)","lemuCode":""},{"code":"90082516","type":"round_tube","materialId":"s235","dimKey":"25.4x1.5","variant":"","desc":"Rør svejst ø25,4x1,5","lemuCode":""},{"code":"90095051","type":"round_tube","materialId":"s235","dimKey":"50x5","variant":"Sømløs","desc":"Rør ø50x5,0 EN 10305-4, E235+N, Sømløse hydraulikrør","lemuCode":""},{"code":"90095052","type":"round_tube","materialId":"s235","dimKey":"50x5","variant":"Koldtr. EN10305","desc":"Svejst Rør ø50x5,0 EN 10305-2, Kvalitet E235+N,i Koldteftertrukken","lemuCode":""},{"code":"90025151","type":"square_tube","materialId":"alu","dimKey":"50x50x3","variant":"","desc":"Alu rør 50x50x3,0 EN AW-6060/6063 EN 10204","lemuCode":""},{"code":"91202020","type":"square_tube","materialId":"rf304","dimKey":"20x20x2","variant":"","desc":"Rustfri stålrør 20x20x2 EN 1.4301/TP.304 Uslebne","lemuCode":""},{"code":"91087620","type":"round_tube","materialId":"rf304","dimKey":"76.1x1.6","variant":"Mejerirør","desc":"Rustfri rør Ø76,1x1,6 eftertrukne mejerirør","lemuCode":""},{"code":"90404050","type":"square_tube","materialId":"s355","dimKey":"40x40x5","variant":"EN10210","desc":"Rør 40x40x5,0 Celsius S355J2H / EN10210","lemuCode":""},{"code":"90505015","type":"square_tube","materialId":"s235","dimKey":"50x50x1.5","variant":"EN10305-5","desc":"Præcisionsstålrør el-svejste 50x50x1,5 6 meter EN10305-5","lemuCode":""},{"code":"91085116","type":"round_tube","materialId":"rf304","dimKey":"51x1.5","variant":"","desc":"Rustfri rør Ø51x1,5 EN 1.4301/4307 HF-svejste","lemuCode":""},{"code":"91606050","type":"square_tube","materialId":"rf304","dimKey":"60x60x5","variant":"Bejdset","desc":"Rustfri rør 60 x 60 x 5,0 EN 1.4301 Bejdset","lemuCode":""},{"code":"91081042","type":"round_tube","materialId":"rf304","dimKey":"104x2","variant":"Ej glødet","desc":"Rustfrie rør ø104,0x2,0 EN 1. 4301 ej glødede","lemuCode":""},{"code":"91087625","type":"round_tube","materialId":"rf316","dimKey":"129x2","variant":"","desc":"Rustfri rør 316 Ø129x2 Syrefast","lemuCode":""},{"code":"91087670","type":"round_tube","materialId":"rf304","dimKey":"114.3x2","variant":"","desc":"Rustfri rør(304) Ø114,3x2","lemuCode":""},{"code":"91505031","type":"square_tube","materialId":"rf304","dimKey":"50x50x3","variant":"Slebet","desc":"Rustfri rør 50x50x3,00 Slebet Korn 220/240 1.4301/1.4307","lemuCode":""},{"code":"91504021","type":"square_tube","materialId":"rf304","dimKey":"50x40x2","variant":"Slebet","desc":"Rustfri 50x40x2,0 Slebet EN 1.4301","lemuCode":""},{"code":"91604016","type":"square_tube","materialId":"rf304","dimKey":"60x40x1.5","variant":"Slebet","desc":"Rustfri rør 60x40x1,5 EN 1.4301 Slebet","lemuCode":""},{"code":"91606031","type":"square_tube","materialId":"rf316","dimKey":"60x60x3","variant":"","desc":"Rustfri rør 60x60x3,0 EN 1.4571/4404 Syrefast","lemuCode":""},{"code":"91606032","type":"square_tube","materialId":"rf304","dimKey":"60x60x3","variant":"Slebet","desc":"Rustfri rør 60x60x3,0 EN 1.4301 Slebet","lemuCode":""},{"code":"91707030","type":"square_tube","materialId":"rf304","dimKey":"70x70x3","variant":"Slebet","desc":"Rustfri rør 70x70x3,0 EN 1.4301 Slebet","lemuCode":""},{"code":"91808050","type":"square_tube","materialId":"rf304","dimKey":"80x80x5","variant":"Bejdset","desc":"Rustfri rør 80x80x5,0 EN 1.4301 Bejdset","lemuCode":""},{"code":"90101010","type":"square_tube","materialId":"s235","dimKey":"10x10x1","variant":"","desc":"Rør 10x10x1,0","lemuCode":""},{"code":"90202020","type":"square_tube","materialId":"s235","dimKey":"20x20x2","variant":"EN10305-5","desc":"Præcisionsstålrør 20x20x2 EN10305-5","lemuCode":""},{"code":"90033818","type":"round_tube","materialId":"rf304","dimKey":"50x2","variant":"Slebet","desc":"Rustfri rør Ø50x2,0 Slebet EN 1.4301/4307","lemuCode":""},{"code":"90034240","type":"round_tube","materialId":"rf304","dimKey":"42.4x2","variant":"Ej glødet","desc":"Rustfri rør Ø42,4x2,00 EN 1.4301 ej glødede","lemuCode":""},{"code":"90104530","type":"round_tube","materialId":"rf304","dimKey":"45x3","variant":"","desc":"Rustfri HF svejst rør ø45x3,0","lemuCode":""},{"code":"91085017","type":"round_tube","materialId":"rf304","dimKey":"50x1.5","variant":"Glødet","desc":"Rustfri rør svejst Ø 50x1,5 mm EN 1.4301 / 1.4307, Glødet","lemuCode":""},{"code":"91086020","type":"round_tube","materialId":"rf304","dimKey":"60.3x2","variant":"Ej glødet","desc":"Rustfri rør ø 60,3x2 EN 1.4301 ej glødede","lemuCode":""},{"code":"91086915","type":"round_tube","materialId":"rf304","dimKey":"70x2","variant":"Bejdset, Ej glødet","desc":"Svejste Rustfri rør Ø70x2 1.4307 bejdset ej glødet","lemuCode":""},{"code":"91503030","type":"square_tube","materialId":"rf304","dimKey":"50x30x3","variant":"","desc":"Rustfrie svejste rør 50x30x3,0 EN 1.4301","lemuCode":""},{"code":"91804040","type":"square_tube","materialId":"rf304","dimKey":"80x40x4","variant":"","desc":"Rustfri rør 80x40x4,0 EN 1.4301","lemuCode":""},{"code":"90000225","type":"plate","materialId":"s355","dimKey":"25","variant":"S355J2+N, Varmvalset","desc":"25.0 mm Varmvalset plade Co2 reduceret S355J2+N","lemuCode":""},{"code":"90030819","type":"round_tube","materialId":"rf316","dimKey":"12x2","variant":"Sømløs","desc":"Rustfrie sømløse stålrør Ø12,0x2 mm (316) EN 10216-5 EN 1.4541 syrefast","lemuCode":""},{"code":"90031215","type":"round_tube","materialId":"rf304","dimKey":"12x1.5","variant":"","desc":"Rustfri rør Ø12x1,5","lemuCode":""},{"code":"90031423","type":"round_tube","materialId":"rf316","dimKey":"14x2","variant":"Sømløs","desc":"Rustfri rør Ø14x2,0 Sømløst EN 10216-5 EN 1.4571","lemuCode":""},{"code":"90031920","type":"round_tube","materialId":"rf304","dimKey":"19x1.5","variant":"","desc":"Rustfri rør Ø19x1,5","lemuCode":""},{"code":"91082225","type":"round_tube","materialId":"rf316","dimKey":"22x2","variant":"Glødet","desc":"Svejst Rustfri rør Ø22x2 EN 1.4404 / 316L, Glødet","lemuCode":""},{"code":"91083014","type":"round_tube","materialId":"rf304","dimKey":"30x1.5","variant":"Glødet","desc":"Rustfrie stålrør Ø30x1,5 304 glødede EN 1.4301","lemuCode":""},{"code":"91083017","type":"round_tube","materialId":"rf304","dimKey":"30x1.5","variant":"Slebet","desc":"Rustfri rør Ø30x1,5 304 Slebet","lemuCode":""},{"code":"91083026","type":"round_tube","materialId":"rf304","dimKey":"30x2","variant":"Slebet K240","desc":"Rustfrie HF-svejste stålrør Ø30x2,0 slebet K240 EN 1.4301","lemuCode":""},{"code":"91353515","type":"square_tube","materialId":"rf304","dimKey":"35x35x1.5","variant":"","desc":"Rustfri rør 35x35x1,5 EN 1.4301 / 304","lemuCode":""},{"code":"91353520","type":"square_tube","materialId":"rf304","dimKey":"35x35x2","variant":"Bejdset","desc":"Rustfri rør 35x35x2 EN 1.4301 Bejdeset materiale","lemuCode":""},{"code":"91403015","type":"square_tube","materialId":"rf304","dimKey":"40x30x2","variant":"","desc":"Rustfri svejste rør 40x30x2 EN 1.4301","lemuCode":""},{"code":"91502520","type":"square_tube","materialId":"rf304","dimKey":"50x25x2","variant":"","desc":"Rustfri stålrør 50x25x2,0 EN 1.4301/4307","lemuCode":""},{"code":"91505020","type":"square_tube","materialId":"rf304","dimKey":"50x50x2","variant":"","desc":"Rustfri rør 50x50x2,0 EN 1.4301","lemuCode":""},{"code":"91604015","type":"square_tube","materialId":"rf304","dimKey":"60x40x1.5","variant":"","desc":"Rustfri rør 60x40x1,5 EN 1.4301","lemuCode":""},{"code":"90022004","type":"round_tube","materialId":"alu","dimKey":"20x4","variant":"","desc":"Alu.rør ø20x4","lemuCode":""},{"code":"90024043","type":"square_tube","materialId":"alu","dimKey":"40x20x2","variant":"","desc":"Alu rør 40x20x2,0 EN AW-6060/6063 EN 10204","lemuCode":""},{"code":"90024257","type":"round_tube","materialId":"alu","dimKey":"35x4","variant":"","desc":"Aluminiumrør Ø35x4mm legering 6060/6063","lemuCode":""},{"code":"90024258","type":"round_tube","materialId":"alu","dimKey":"35x5","variant":"","desc":"Aluminiumrør Ø35x5mm legering 6060/6063","lemuCode":""},{"code":"90502521","type":"square_tube","materialId":"alu","dimKey":"50x25x2","variant":"","desc":"Aluminiumrør 50x25x2,0 rektangulær, legering 6060/6063","lemuCode":""},{"code":"91202012","type":"square_tube","materialId":"rf304","dimKey":"20x20x1.25","variant":"Bejdset","desc":"Rustfri stålrør 20x20x1.25 EN 1.4301 Bejdset","lemuCode":""},{"code":"91202015","type":"square_tube","materialId":"rf304","dimKey":"20x20x1.5","variant":"Bejdset","desc":"Rustfri stålrør 20x20x1.5 EN 1.4301 Bejdset","lemuCode":""},{"code":"91302015","type":"square_tube","materialId":"rf304","dimKey":"30x20x1.5","variant":"","desc":"Rustfristål rør 30x20x1,5 EN 1.4301","lemuCode":""},{"code":"91303030","type":"square_tube","materialId":"rf304","dimKey":"30x30x1.5","variant":"","desc":"Rustfri stålrør 30x30x1,5 EN 1.4301","lemuCode":""},{"code":"90084233","type":"round_tube","materialId":"s235","dimKey":"42x2","variant":"Koldtr. EN10305","desc":"Præcisionsstålrør koldtrukne Ø42,0x2,0 EN10305-1+2","lemuCode":""},{"code":"91992020","type":"square_tube","materialId":"rf304","dimKey":"100x20x2","variant":"","desc":"Rustfri rør 100x20x2 EN 1.4301","lemuCode":""},{"code":"90000226","type":"plate","materialId":"s355","dimKey":"4","variant":"S355J2, Varmvalset","desc":"4,0 mm Varmtvalset plade S355J2 SI max. 0,03","lemuCode":""},{"code":"90703020","type":"square_tube","materialId":"s235","dimKey":"70x30x2","variant":"EN10305-5","desc":"Rør 70x30x2,0 EN 10305-5","lemuCode":""},{"code":"90404031","type":"square_tube","materialId":"s355","dimKey":"40x40x3","variant":"Koldf. EN10219","desc":"Koldformede 40x40x3,0 S355 J2H EN 10219 6,1 meter","lemuCode":""},{"code":"90504020","type":"square_tube","materialId":"s235","dimKey":"50x40x2","variant":"EN10305-5","desc":"Rør 50x40x2,0 EN 10305-5","lemuCode":""},{"code":"91085016","type":"round_tube","materialId":"rf304","dimKey":"50x1.5","variant":"Sømløs","desc":"Rustfri rør sømløs Ø 50 x 1,5","lemuCode":""},{"code":"91086016","type":"round_tube","materialId":"rf304","dimKey":"60.3x1.6","variant":"","desc":"Rustfri rør ø 60,3x1,6","lemuCode":""},{"code":"97002039","type":"round_tube","materialId":"rf316","dimKey":"101.6x2","variant":"Mejerirør","desc":"Rør Ø101,6x2 Rustfri EN 1.4404 Dairy tube H2, mejerirør","lemuCode":""},{"code":"90083230","type":"round_tube","materialId":"s235","dimKey":"32x3","variant":"","desc":"RUNDE SV.STÅLRØR Ø32x3,0 E220+CR2 Eller 235+N","lemuCode":""},{"code":"90991617","type":"square_tube","materialId":"s355","dimKey":"160x160x6","variant":"Koldf. EN10219","desc":"Koldformede Rør 160x160x6,0 S355J2H EN 10219 15,1 neter","lemuCode":""},{"code":"90996030","type":"square_tube","materialId":"s235","dimKey":"120x60x3","variant":"Koldf. EN10219","desc":"Koldformede Rør120x60x3 S235 JRH EN 10219","lemuCode":""},{"code":"90082220","type":"round_tube","materialId":"s235","dimKey":"22x2","variant":"","desc":"Præcisionsstålrør el-svejst ø22x2,0","lemuCode":""},{"code":"90030213","type":"plate","materialId":"rf304","dimKey":"0.8","variant":"Slebet K240, m. folie","desc":"Rustfrie stålplader 0,8 mm slebne K.240 m/folie EN 1.4301 koldvalsede 2B","lemuCode":""},{"code":"90606040","type":"square_tube","materialId":"s235","dimKey":"60x60x4","variant":"Koldf. EN10219","desc":"Koldformede hulprofiler 60x60x4 S235 JRH EN 10219 6,1 meter","lemuCode":""},{"code":"91505021","type":"square_tube","materialId":"rf304","dimKey":"50x50x2","variant":"Slebet","desc":"Rustfri rør 50x50x2,0 EN 1.4301 Slebet","lemuCode":""},{"code":"90707040","type":"square_tube","materialId":"s355","dimKey":"70x70x4","variant":"Koldf. EN10219","desc":"Koldformede Rør 70x70x4,0 S355J2H EN 10219 6,1 meter","lemuCode":""},{"code":"91808085","type":"square_tube","materialId":"rf304","dimKey":"80x80x3","variant":"Slebet K240","desc":"Rustfri rør 80x80x3,0 Slebet K240 EN 1.4301","lemuCode":""},{"code":"91402015","type":"square_tube","materialId":"rf304","dimKey":"40x20x1.5","variant":"","desc":"Rustfri stålrør 40x20x1,5 EN 1.4301","lemuCode":""},{"code":"90094030","type":"round_tube","materialId":"s235","dimKey":"40x3","variant":"Sømløs","desc":"Rør sømløs ø40x3","lemuCode":""},{"code":"91082230","type":"round_tube","materialId":"rf304","dimKey":"22x3","variant":"","desc":"Rustfri rør Ø22x3 Wst.","lemuCode":""},{"code":"91083218","type":"round_tube","materialId":"rf316","dimKey":"33.7x2","variant":"","desc":"Rustfri rør Ø33,7x2 AISI 316/1.4404","lemuCode":""},{"code":"91083315","type":"round_tube","materialId":"rf304","dimKey":"32x1.5","variant":"","desc":"Rustfri rør Ø32x1,5","lemuCode":""},{"code":"91087655","type":"round_tube","materialId":"rf304","dimKey":"254x2","variant":"Ej glødet","desc":"Rustfri rør 254,0x2,00mm N 1. 4301 ej glødede","lemuCode":""},{"code":"91087656","type":"round_tube","materialId":"rf304","dimKey":"168.3x4","variant":"","desc":"Rustfri rør Ø168,3x4,00mm N 1. 4301","lemuCode":""},{"code":"91087657","type":"round_tube","materialId":"rf304","dimKey":"304x2","variant":"Ej glødet","desc":"Rustfri rør 304,0x2,00mm N 1. 4301 ej glødede","lemuCode":""},{"code":"91995045","type":"square_tube","materialId":"rf304","dimKey":"100x100x4","variant":"Slebet","desc":"Rustfri rør 100x100x4,0 EN 1.4301 Slebet","lemuCode":""},{"code":"91301515","type":"square_tube","materialId":"rf304","dimKey":"30x15x1.5","variant":"Slebet","desc":"Rustfristål rør 30x15x1,5 EN 1.4301 Uslebet","lemuCode":""},{"code":"91085021","type":"round_tube","materialId":"rf304","dimKey":"50x2","variant":"Slebet","desc":"Rustfri rør ø50 x 2,0 EN 1.4301 SLEBET","lemuCode":""},{"code":"90030214","type":"plate","materialId":"rf304","dimKey":"1.25","variant":"Slebet","desc":"Rustfri stålplade 1,25mm. 1,4301 Slebet","lemuCode":""},{"code":"90030230","type":"plate","materialId":"rf304","dimKey":"2","variant":"Blankglødet 2R, m. folie","desc":"Rustfrie stålplader 2,00 blankglødede EN1.4301 Med laserfolie","lemuCode":""},{"code":"90030305","type":"plate","materialId":"rf304","dimKey":"3","variant":"Blankglødet 2R, m. folie","desc":"Rustfri stålplade 3.0 mm Blankglødede 2R Med fiberlaserfolie EN ISO 9445","lemuCode":""},{"code":"91084024","type":"round_tube","materialId":"rf304","dimKey":"42.4x2","variant":"Slebet","desc":"Rustfri rør Ø42,4x2 Slebet EN 1.4301","lemuCode":""},{"code":"92000151","type":"plate","materialId":"s235","dimKey":"16","variant":"Decaperet","desc":"16,0 mm Varmtvalsede decaperede plade","lemuCode":""},{"code":"90096050","type":"round_tube","materialId":"s235","dimKey":"60x5","variant":"Sømløs","desc":"Rør sømløs ø60x5,0","lemuCode":""},{"code":"91082830","type":"round_tube","materialId":"rf304","dimKey":"28x3","variant":"Sømløs","desc":"Rustfri rør Ø28x3 sømløst Wst.","lemuCode":""},{"code":"91402016","type":"square_tube","materialId":"rf304","dimKey":"40x20x1.5","variant":"Slebet","desc":"Rustfri stålrør 40x20x1,5 EN 1.4301 Slebet","lemuCode":""},{"code":"90030229","type":"plate","materialId":"rf304","dimKey":"0.8","variant":"Blankglødet 2R, m. folie","desc":"Rustfrie stålplade 0,8 mm blankglødede EN 1.4301 med folie","lemuCode":""},{"code":"91085020","type":"round_tube","materialId":"rf304","dimKey":"50x2","variant":"","desc":"Rustfri rør ø50 x 2,0 EN 1.4301","lemuCode":""}];
  }

  function loadLibraryOverlay() {
    try {
      const raw = localStorage.getItem(LIBRARY_OVERLAY_KEY);
      if (!raw) return { added: [], removed: [] };
      const parsed = JSON.parse(raw);
      return {
        added: Array.isArray(parsed.added) ? parsed.added : [],
        removed: Array.isArray(parsed.removed) ? parsed.removed : []
      };
    } catch (_err) {
      return { added: [], removed: [] };
    }
  }

  function saveLibraryOverlay() {
    try {
      localStorage.setItem(LIBRARY_OVERLAY_KEY, JSON.stringify(state.libraryOverlay));
    } catch (_err) {
      // Ignorer hvis localStorage er blokeret
    }
  }

  function loadGithubConfig() {
    try {
      const raw = localStorage.getItem(GITHUB_CONFIG_KEY);
      if (!raw) return { repo: "", branch: "main", token: "" };
      const parsed = JSON.parse(raw);
      return {
        repo: String(parsed.repo || "").trim(),
        branch: String(parsed.branch || "main").trim() || "main",
        token: String(parsed.token || "").trim()
      };
    } catch (_err) {
      return { repo: "", branch: "main", token: "" };
    }
  }

  function saveGithubConfig(cfg) {
    state.ghConfig = cfg;
    try {
      localStorage.setItem(GITHUB_CONFIG_KEY, JSON.stringify(cfg));
    } catch (_err) {
      // Ignorer
    }
  }

  function isGithubConfigured() {
    return Boolean(state.ghConfig.repo && state.ghConfig.repo.includes("/") && state.ghConfig.token);
  }

  function sanitizeLibraryItem(raw) {
    if (!raw || typeof raw !== "object") return null;
    const code = String(raw.code || "").trim();
    const type = String(raw.type || "").trim();
    const materialId = String(raw.materialId || "").trim();
    const dimKey = normalizeDimKey(type, raw.dimKey);
    if (!code || !dimKey) return null;
    if (type !== "plate" && type !== "square_tube" && type !== "round_tube") return null;
    if (!MATERIALS.some((m) => m.id === materialId)) return null;
    return {
      code,
      type,
      materialId,
      dimKey,
      variant: String(raw.variant || "").trim(),
      desc: String(raw.desc || "").trim(),
      lemuCode: String(raw.lemuCode || "").trim()
    };
  }

  function getUnsyncedCount() {
    return state.libraryOverlay.added.length + state.libraryOverlay.removed.length;
  }

  function rebuildLibraryIndexes() {
    const removedSet = new Set(state.libraryOverlay.removed.map(normalizeCodeKey));
    const mergedMap = new Map();

    for (const item of state.baseLibraryItems) {
      const key = normalizeCodeKey(item.code);
      if (removedSet.has(key)) continue;
      mergedMap.set(key, { ...item, isLocal: false });
    }

    for (const item of state.libraryOverlay.added) {
      const clean = sanitizeLibraryItem(item);
      if (!clean) continue;
      mergedMap.set(normalizeCodeKey(clean.code), { ...clean, isLocal: true });
    }

    ACTIVE_LIBRARY = Array.from(mergedMap.values());
    CODE_LOOKUP = new Map();
    DIM_LOOKUP = new Map();

    // 1) Indekser kendte Lemu standardplade-varenumre
    for (const m of MATERIALS) {
      for (const [thickKey, lemuCode] of Object.entries(m.plateItems || {})) {
        CODE_LOOKUP.set(normalizeCodeKey(lemuCode), {
          source: "lemu",
          type: "plate",
          code: lemuCode,
          material: m,
          dimKey: normalizeDimKey("plate", thickKey),
          thickness: Number(thickKey),
          desc: `${m.name} (${fmtDim.format(Number(thickKey))} mm standardplade)`,
          lemuCode
        });
      }
    }

    // 2) Indekser alle interne varenumre fra biblioteket (plader + firkantrør + runde rør)
    for (const item of ACTIVE_LIBRARY) {
      const mat = MATERIALS.find((m) => m.id === item.materialId);
      if (!mat) continue;

      const dimLookupKey = `${item.type}|${item.materialId}|${item.dimKey}`;
      if (!DIM_LOOKUP.has(dimLookupKey)) {
        DIM_LOOKUP.set(dimLookupKey, []);
      }
      DIM_LOOKUP.get(dimLookupKey).push(item);

      CODE_LOOKUP.set(normalizeCodeKey(item.code), {
        source: "internal",
        type: item.type,
        code: item.code,
        variant: item.variant,
        material: mat,
        dimKey: item.dimKey,
        thickness: item.type === "plate" ? Number(item.dimKey) : null,
        desc: item.desc || formatDimKeyLabel(item.type, item.dimKey),
        lemuCode: item.lemuCode || ""
      });

      if (item.lemuCode) {
        const lemuKey = normalizeCodeKey(item.lemuCode);
        if (!CODE_LOOKUP.has(lemuKey)) {
          CODE_LOOKUP.set(lemuKey, {
            source: "lemu",
            type: item.type,
            code: item.lemuCode,
            variant: item.variant,
            material: mat,
            dimKey: item.dimKey,
            thickness: item.type === "plate" ? Number(item.dimKey) : null,
            desc: item.desc || formatDimKeyLabel(item.type, item.dimKey),
            lemuCode: item.lemuCode
          });
        }
      }
    }

    updateLibraryBadges();
  }

  function getLibraryItemsForRow(type, materialId, dimKey) {
    return DIM_LOOKUP.get(`${type}|${materialId}|${dimKey}`) || [];
  }

  function updateLibraryBadges() {
    dom.libraryCountBadge.textContent = String(ACTIVE_LIBRARY.length);
    const unsynced = getUnsyncedCount();
    if (unsynced > 0) {
      dom.libraryUnsyncedBadge.textContent = `+${unsynced} ny${unsynced === 1 ? "" : "e"}`;
      dom.libraryUnsyncedBadge.classList.remove("hidden");
    } else {
      dom.libraryUnsyncedBadge.classList.add("hidden");
    }

    const ghReady = isGithubConfigured();
    dom.pushGithubBtn.classList.toggle("hidden", !ghReady);

    const statusParts = [
      `Kilde: ${state.librarySource}`,
      `${ACTIVE_LIBRARY.length} varenumre`
    ];
    if (unsynced > 0) {
      statusParts.push(`${unsynced} lokal${unsynced === 1 ? "" : "e"} ændring${unsynced === 1 ? "" : "er"} (ikke gemt i bibliotek.json endnu)`);
    } else {
      statusParts.push("Synkroniseret");
    }
    dom.libraryStatusText.textContent = statusParts.join(" · ");
  }

  async function loadRemoteLibrary() {
    try {
      const res = await fetch(`./${LIBRARY_FILE_PATH}?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data || !Array.isArray(data.items)) throw new Error("Ugyldigt bibliotek-format");

      const loaded = data.items.map(sanitizeLibraryItem).filter(Boolean);
      state.baseLibraryItems = loaded;
      state.librarySource = LIBRARY_FILE_PATH;

      // Ryd lokale tilføjelser, der allerede er synkroniseret ind i bibliotek.json
      const baseByCode = new Map(loaded.map((it) => [normalizeCodeKey(it.code), it]));
      state.libraryOverlay.added = state.libraryOverlay.added.filter((loc) => {
        const b = baseByCode.get(normalizeCodeKey(loc.code));
        if (!b) return true;
        return !(
          b.type === loc.type &&
          b.materialId === loc.materialId &&
          b.dimKey === loc.dimKey &&
          b.variant === (loc.variant || "") &&
          b.desc === (loc.desc || "") &&
          b.lemuCode === (loc.lemuCode || "")
        );
      });
      state.libraryOverlay.removed = state.libraryOverlay.removed.filter((code) =>
        baseByCode.has(normalizeCodeKey(code))
      );
      saveLibraryOverlay();

      rebuildLibraryIndexes();
      renderLibraryTable();
      render();
    } catch (_err) {
      // Når index.html åbnes direkte lokalt via file://, blokerer browseren fetch() — brug indbygget kopi
      state.librarySource = "Indbygget kopi (lokal fil)";
      updateLibraryBadges();
    }
  }

  let toastTimer = null;

  /* ==========================================================================
     Hjælpefunktioner: Formatering, priser & localStorage
     ========================================================================== */

  function getDefaultRates() {
    const out = {};
    for (const m of MATERIALS) {
      out[m.id] = {
        plate: m.defaultPlateRate,
        tube: m.defaultTubeRate
      };
    }
    return out;
  }

  function loadRates() {
    const defaults = getDefaultRates();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return defaults;

      for (const m of MATERIALS) {
        const entry = parsed[m.id];
        if (entry && typeof entry === "object") {
          const p = Number(entry.plate);
          if (Number.isFinite(p) && p >= 0) {
            defaults[m.id].plate = round2(p);
          }
          if (!m.plateOnly) {
            const t = Number(entry.tube);
            if (Number.isFinite(t) && t >= 0) {
              defaults[m.id].tube = round2(t);
            }
          }
        }
      }
      return defaults;
    } catch (_err) {
      return defaults;
    }
  }

  function saveRates() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.rates));
    } catch (_err) {
      // Ignorer hvis localStorage er blokeret
    }
    updateCustomRatesIndicator();
  }

  function hasCustomRates() {
    for (const m of MATERIALS) {
      const r = state.rates[m.id];
      if (!r) continue;
      if (Math.abs(r.plate - m.defaultPlateRate) > 0.001) return true;
      if (!m.plateOnly && Math.abs(r.tube - m.defaultTubeRate) > 0.001) return true;
    }
    return false;
  }

  function updateCustomRatesIndicator() {
    dom.customRatesBadge.classList.toggle("hidden", !hasCustomRates());
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function parseDecimal(str) {
    if (typeof str === "number") return str;
    if (typeof str !== "string") return NaN;
    let cleaned = str.trim().replace(/\s+/g, "");
    if (!cleaned) return NaN;
    if (cleaned.includes(",") && cleaned.includes(".")) {
      cleaned = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      cleaned = cleaned.replace(",", ".");
    }
    return Number(cleaned);
  }

  function formatKr(val) {
    return fmt2.format(val) + " kr.";
  }

  function formatKg(val) {
    return fmt2.format(val) + " kg";
  }

  function formatDimNum(val) {
    return fmtDim.format(val);
  }

  function buildLemuUrl(query) {
    return SUPPLIERS.lemu.buildUrl(query);
  }

  function buildSupplierUrl(supplierKey, query) {
    const sup = SUPPLIERS[supplierKey];
    return sup ? sup.buildUrl(query) : buildLemuUrl(query);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    dom.toast.textContent = msg;
    dom.toast.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.classList.add("hidden");
    }, 2600);
  }

  /* ==========================================================================
     Smart dimensions-parser
     ========================================================================== */

  function extractMaterialFilters(rawText) {
    const matchedIds = new Set();
    const matchedLabels = [];
    let stripped = " " + rawText + " ";

    for (const rule of MATERIAL_KEYWORDS) {
      rule.regex.lastIndex = 0;
      if (rule.regex.test(stripped)) {
        const isGenericRustfri = rule.label === "Rustfri" && (matchedIds.has("rf304") || matchedIds.has("rf316"));
        if (!isGenericRustfri) {
          for (const id of rule.ids) matchedIds.add(id);
          if (!matchedLabels.includes(rule.label)) {
            matchedLabels.push(rule.label);
          }
        }
        rule.regex.lastIndex = 0;
        stripped = stripped.replace(rule.regex, " ");
      }
    }

    return {
      matchedIds: Array.from(matchedIds),
      matchedLabels,
      strippedText: stripped.trim()
    };
  }

  function parseSearchInput(rawInput, modeOverride) {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      return { kind: "empty" };
    }

    // 0) Direkte opslag på kendt eget varenummer eller Lemu-varenummer (plader, firkantrør og runde rør)
    const codeHit = CODE_LOOKUP.get(normalizeCodeKey(trimmed));
    if (codeHit) {
      if (codeHit.type === "plate") {
        const tStr = formatDimNum(codeHit.thickness);
        const lemuCode = codeHit.lemuCode || getKnownPlateItemNo(codeHit.material, codeHit.thickness);
        const genericQuery = buildRowGenericQuery(
          { kind: "plate", thickness: codeHit.thickness },
          codeHit.material
        );
        const mainLemuQuery = lemuCode || genericQuery;
        return {
          kind: "plate",
          thicknessOnly: true,
          width: 1000,
          length: 2000,
          thickness: codeHit.thickness,
          areaM2: 2.0,
          cleanDim: `${tStr}mm`,
          mainLemuQuery,
          genericQuery,
          canSwitch: false,
          matchedIds: [codeHit.material.id],
          matchedLabels: [codeHit.material.shortName],
          matchedItem: codeHit,
          raw: trimmed
        };
      }
      if (codeHit.type === "square_tube") {
        const parts = codeHit.dimKey.split("x").map(Number);
        if (parts.length === 3 && parts.every((n) => Number.isFinite(n) && n > 0)) {
          const cleanDim = `${formatDimNum(parts[0])}x${formatDimNum(parts[1])}x${formatDimNum(parts[2])}`;
          const genericQuery = buildRowGenericQuery({ kind: "square_tube", cleanDim }, codeHit.material);
          return {
            kind: "square_tube",
            height: parts[0],
            width: parts[1],
            thickness: parts[2],
            cleanDim,
            mainLemuQuery: codeHit.lemuCode || genericQuery,
            genericQuery,
            canSwitch: false,
            matchedIds: [codeHit.material.id],
            matchedLabels: [codeHit.material.shortName],
            matchedItem: codeHit,
            raw: trimmed
          };
        }
      }
      if (codeHit.type === "round_tube") {
        const parts = codeHit.dimKey.split("x").map(Number);
        if (parts.length === 2 && parts.every((n) => Number.isFinite(n) && n > 0)) {
          const cleanDim = `${formatDimNum(parts[0])}x${formatDimNum(parts[1])}`;
          const genericQuery = buildRowGenericQuery({ kind: "round_tube", cleanDim }, codeHit.material);
          return {
            kind: "round_tube",
            diameter: parts[0],
            thickness: parts[1],
            cleanDim,
            mainLemuQuery: codeHit.lemuCode || genericQuery,
            genericQuery,
            canSwitch: false,
            matchedIds: [codeHit.material.id],
            matchedLabels: [codeHit.material.shortName],
            matchedItem: codeHit,
            raw: trimmed
          };
        }
      }
    }

    const { matchedIds, matchedLabels, strippedText } = extractMaterialFilters(trimmed);
    const lowerRaw = trimmed.toLowerCase();

    const hasPlateWord = /\b(plader?|stålplade|metalplade|aluplade|pl)\b/i.test(lowerRaw);
    const hasTubeWord = /\b(firkantrør|firkantroer|profilrør|profilroer|rundrør|rundroer|rør|roer|rhs|shs|chs)\b/i.test(lowerRaw);
    const hasRoundHint = /[øØ]|\b(rundrør|rundroer|rundt|rund|dia|diameter)\b/i.test(lowerRaw) ||
      /(?:^|\s)[dD]\s*\d/.test(strippedText);

    // Arbejdstekst med materialer fjernet
    let work = strippedText;

    // 1) Tjek 3 mål: A x B x C (firkantrør eller plade med mål)
    const threeDimRe = /(\d+(?:[.,]\d+)?)\s*(?:mm\s*)?[x×*]\s*(\d+(?:[.,]\d+)?)\s*(?:mm\s*)?[x×*]\s*(\d+(?:[.,]\d+)?)(?:\s*mm)?/i;
    const threeMatch = work.match(threeDimRe);
    if (threeMatch) {
      const remainder = cleanRemainder(work.replace(threeMatch[0], " "));
      if (!remainder) {
        let a = parseDecimal(threeMatch[1]);
        let b = parseDecimal(threeMatch[2]);
        let c = parseDecimal(threeMatch[3]);

        // Hvis bruger skriver f.eks. 3x1000x2000 (tykkelse først for en plade)
        let dimsReorderedForPlate = false;
        if (a < b && a < c && b >= 100 && c >= 100) {
          dimsReorderedForPlate = true;
        }

        if (a <= 0 || b <= 0 || c <= 0) {
          return {
            kind: "error",
            title: "Ugyldig dimension",
            message: "Alle mål skal være større end 0 mm.",
            raw: trimmed
          };
        }

        // Kan 3 mål tolkes som firkantrør? Kræver c < min(a,b)/2 (godstykkelse)
        const tubeHeight = dimsReorderedForPlate ? b : a;
        const tubeWidth = dimsReorderedForPlate ? c : b;
        const wall = dimsReorderedForPlate ? a : c;

        const validAsTube = !hasRoundHint && wall < Math.min(tubeHeight, tubeWidth) / 2;
        const validAsPlate = true;
        const canSwitch = validAsTube && validAsPlate;

        // Standardvalg mellem firkantrør og plade
        let defaultType;
        if (hasPlateWord && !hasTubeWord) {
          defaultType = "plate";
        } else if (hasTubeWord && !hasPlateWord) {
          defaultType = "square_tube";
        } else if (dimsReorderedForPlate || Math.max(tubeHeight, tubeWidth) >= 400) {
          defaultType = "plate";
        } else {
          defaultType = validAsTube ? "square_tube" : "plate";
        }

        let resolvedType = defaultType;
        if (modeOverride && canSwitch && (modeOverride === "square_tube" || modeOverride === "plate")) {
          resolvedType = modeOverride;
        }

        if (resolvedType === "square_tube") {
          if (wall >= Math.min(tubeHeight, tubeWidth) / 2) {
            return {
              kind: "error",
              title: "Godstykkelsen er for stor",
              message: `For et ${formatDimNum(tubeHeight)}×${formatDimNum(tubeWidth)} mm firkantrør skal godstykkelsen være mindre end ${formatDimNum(Math.min(tubeHeight, tubeWidth) / 2)} mm.`,
              raw: trimmed
            };
          }
          const cleanDim = `${formatDimNum(tubeHeight)}x${formatDimNum(tubeWidth)}x${formatDimNum(wall)}`;
          return {
            kind: "square_tube",
            height: tubeHeight,
            width: tubeWidth,
            thickness: wall,
            cleanDim,
            mainLemuQuery: cleanDim,
            canSwitch,
            matchedIds,
            matchedLabels,
            raw: trimmed
          };
        } else {
          const plateW = tubeHeight;
          const plateL = tubeWidth;
          const plateT = wall;
          const areaM2 = (plateW * plateL) / 1e6;
          const cleanDim = `${formatDimNum(plateW)}x${formatDimNum(plateL)}x${formatDimNum(plateT)}`;
          return {
            kind: "plate",
            thicknessOnly: false,
            width: plateW,
            length: plateL,
            thickness: plateT,
            areaM2,
            cleanDim,
            mainLemuQuery: `${cleanDim} plade`,
            canSwitch,
            matchedIds,
            matchedLabels,
            raw: trimmed
          };
        }
      }
    }

    // 2) Tjek 2 mål: Ø48,3x3,2 / d50x2 / 60x3 rør / 48,3x3,2
    const twoDimRe = /(?:[øØ]|[dD](?=\s*\d))?\s*(\d+(?:[.,]\d+)?)\s*(?:mm\s*)?[x×*]\s*(\d+(?:[.,]\d+)?)(?:\s*mm)?/i;
    const twoMatch = work.match(twoDimRe);
    if (twoMatch) {
      const remainder = cleanRemainder(work.replace(twoMatch[0], " "));
      if (!remainder) {
        const d = parseDecimal(twoMatch[1]);
        const t = parseDecimal(twoMatch[2]);

        // Undgå at tolke f.eks. "1000x2000" (pladeformat uden tykkelse) som et rundt rør
        const looksLikeRoundTube = hasRoundHint || hasTubeWord || (t < d / 2 && t <= 50 && d <= 800);
        if (looksLikeRoundTube) {
          if (d <= 0 || t <= 0) {
            return {
              kind: "error",
              title: "Ugyldig rørdimension",
              message: "Diameter og godstykkelse skal være større end 0 mm.",
              raw: trimmed
            };
          }
          if (t >= d / 2) {
            return {
              kind: "error",
              title: "Godstykkelsen er for stor",
              message: `For et rundt rør med diameter Ø${formatDimNum(d)} mm skal godstykkelsen være mindre end ${formatDimNum(d / 2)} mm.`,
              raw: trimmed
            };
          }

          const cleanDim = `${formatDimNum(d)}x${formatDimNum(t)}`;
          return {
            kind: "round_tube",
            diameter: d,
            thickness: t,
            cleanDim,
            mainLemuQuery: cleanDim,
            canSwitch: false,
            matchedIds,
            matchedLabels,
            raw: trimmed
          };
        }
      }
    }

    // 3) Tjek plade kun med tykkelse: 10mm plade / 10mm / 1,5 mm / plade 10
    const thicknessWithUnitRe = /(\d+(?:[.,]\d+)?)\s*mm\b/i;
    const bareNumberRe = /^(\d+(?:[.,]\d+)?)$/;

    let thicknessVal = null;
    const unitMatch = work.match(thicknessWithUnitRe);
    if (unitMatch) {
      const remainder = cleanRemainder(work.replace(unitMatch[0], " "));
      if (!remainder && !hasTubeWord && !hasRoundHint) {
        thicknessVal = parseDecimal(unitMatch[1]);
      }
    } else if (hasPlateWord) {
      const withoutWords = cleanRemainder(work);
      const bareMatch = withoutWords.match(bareNumberRe);
      if (bareMatch) {
        thicknessVal = parseDecimal(bareMatch[1]);
      }
    }

    if (thicknessVal !== null && Number.isFinite(thicknessVal)) {
      if (thicknessVal <= 0 || thicknessVal > 300) {
        return {
          kind: "error",
          title: "Ugyldig pladetykkelse",
          message: "Indtast en pladetykkelse mellem 0,1 mm og 300 mm.",
          raw: trimmed
        };
      }

      const tStr = formatDimNum(thicknessVal);
      return {
        kind: "plate",
        thicknessOnly: true,
        width: 1000,
        length: 2000,
        thickness: thicknessVal,
        areaM2: 2.0,
        cleanDim: `${tStr}mm`,
        mainLemuQuery: `${tStr}mm plade`,
        canSwitch: false,
        matchedIds,
        matchedLabels,
        raw: trimmed
      };
    }

    // 4) Fritekst-fallback (f.eks. HEB 100, IPE 120 eller varenummer)
    return {
      kind: "fallback",
      raw: trimmed,
      mainLemuQuery: trimmed,
      matchedIds,
      matchedLabels
    };
  }

  function cleanRemainder(text) {
    return text
      .replace(FILLER_WORDS_RE, " ")
      .replace(/[øØ,;:/()\-+]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* ==========================================================================
     Vægt-, pris- & Lemu-søgeberegning
     ========================================================================== */

  function calcTubeKgPerM(parsed, density) {
    if (parsed.kind === "square_tube") {
      // Tværsnitsareal i mm²: 2 * t * (H + B - 2*t)
      const areaMm2 = 2 * parsed.thickness * (parsed.height + parsed.width - 2 * parsed.thickness);
      return (areaMm2 / 1000) * density;
    }
    if (parsed.kind === "round_tube") {
      // Tværsnitsareal i mm²: π * t * (D - t)
      const areaMm2 = Math.PI * parsed.thickness * (parsed.diameter - parsed.thickness);
      return (areaMm2 / 1000) * density;
    }
    return 0;
  }

  function getKnownPlateItemNo(material, thickness) {
    const key = String(Number(thickness));
    return material.plateItems[key] || null;
  }

  function getInternalPlateItems(material, thickness) {
    const key = String(Number(thickness));
    return (material.internalPlateItems && material.internalPlateItems[key]) || [];
  }

  function buildRowLemuQuery(parsed, material, itemNo) {
    if (itemNo) return itemNo;
    if (parsed.kind === "square_tube" || parsed.kind === "round_tube") {
      if (!material.lemuTubeTag) return parsed.cleanDim;
      return `${parsed.cleanDim} ${material.lemuTubeTag}`;
    }

    if (parsed.kind === "plate") {
      return buildRowGenericQuery(parsed, material);
    }

    return parsed.raw;
  }

  function buildRowGenericQuery(parsed, material) {
    if (parsed.kind === "square_tube" || parsed.kind === "round_tube") {
      if (!material.lemuTubeTag) return parsed.cleanDim;
      return `${parsed.cleanDim} ${material.lemuTubeTag}`;
    }

    if (parsed.kind === "plate") {
      const tStr = formatDimNum(parsed.thickness) + "mm";
      if (material.lemuPlateTag && material.lemuPlateTag.toLowerCase().includes("plade")) {
        return `${tStr} ${material.lemuPlateTag}`;
      }
      return `${tStr} plade ${material.lemuPlateTag}`.trim();
    }

    return parsed.raw;
  }

  function renderRowSupplierLinks(parsed, material, lemuItemNo) {
    const lemuQuery = buildRowLemuQuery(parsed, material, lemuItemNo);
    const genericQuery = buildRowGenericQuery(parsed, material);
    const isStainless = material.id === "rf304" || material.id === "rf316";

    const links = [
      `<a href="${buildSupplierUrl("lemu", lemuQuery)}" target="_blank" rel="noopener noreferrer" class="btn btn-lemu-row" title="Søg efter '${escapeHtml(lemuQuery)}' på Lemu.dk">Lemu.dk ↗</a>`,
      `<a href="${buildSupplierUrl("hatten", genericQuery)}" target="_blank" rel="noopener noreferrer" class="btn-supplier-row supplier-hatten" title="Søg efter '${escapeHtml(genericQuery)}' på Hatten.dk">Hatten ↗</a>`
    ];

    if (isStainless) {
      links.push(
        `<a href="${buildSupplierUrl("dacapo", genericQuery)}" target="_blank" rel="noopener noreferrer" class="btn-supplier-row supplier-dacapo" title="Søg efter '${escapeHtml(genericQuery)}' på Dacapo.com">Dacapo ↗</a>`,
        `<a href="${buildSupplierUrl("inox", genericQuery)}" target="_blank" rel="noopener noreferrer" class="btn-supplier-row supplier-inox" title="Søg efter '${escapeHtml(genericQuery)}' på INOX.dk">INOX ↗</a>`
      );
    }

    return `<div class="supplier-links">${links.join("")}</div>`;
  }

  function getOrderedMaterials(parsed) {
    const isTube = parsed.kind === "square_tube" || parsed.kind === "round_tube";
    const eligible = MATERIALS.filter((m) => !(isTube && m.plateOnly));

    if (!parsed.matchedIds || parsed.matchedIds.length === 0) {
      return eligible.map((m) => ({ material: m, isMatch: false }));
    }

    const matchSet = new Set(parsed.matchedIds);
    const matched = [];
    const others = [];
    for (const m of eligible) {
      if (matchSet.has(m.id)) {
        matched.push({ material: m, isMatch: true });
      } else {
        others.push({ material: m, isMatch: false });
      }
    }
    return matched.concat(others);
  }

  /* ==========================================================================
     Rendering
     ========================================================================== */

  function render() {
    const parsed = parseSearchInput(state.query, state.modeOverride);

    // Clear-knap & aktiv hurtig-eksempel chip
    dom.clearSearchBtn.classList.toggle("hidden", state.query.trim().length === 0);
    dom.quickChips.forEach((chip) => {
      const isActive = chip.dataset.query.toLowerCase() === state.query.trim().toLowerCase();
      chip.classList.toggle("active", isActive);
    });

    // Opdater hovedlinks til alle 4 leverandører
    const mainLemuQuery = parsed.mainLemuQuery || state.query.trim();
    const genericQuery = parsed.genericQuery || parsed.mainLemuQuery || state.query.trim();
    dom.mainLemuLink.href = buildSupplierUrl("lemu", mainLemuQuery);
    dom.mainHattenLink.href = buildSupplierUrl("hatten", genericQuery);
    dom.mainDacapoLink.href = buildSupplierUrl("dacapo", genericQuery);
    dom.mainInoxLink.href = buildSupplierUrl("inox", genericQuery);

    // Stanglængde-vælger fremhæves for rør
    const isTube = parsed.kind === "square_tube" || parsed.kind === "round_tube";
    dom.barLengthControl.classList.toggle("is-muted", parsed.kind === "plate" || parsed.kind === "fallback");

    // Skjul alle tilstande først
    dom.statusBar.classList.add("hidden");
    dom.emptyState.classList.add("hidden");
    dom.errorState.classList.add("hidden");
    dom.fallbackState.classList.add("hidden");
    dom.resultsTableWrap.classList.add("hidden");
    dom.resultsFootnote.classList.add("hidden");

    if (parsed.kind === "empty") {
      dom.emptyState.classList.remove("hidden");
      return;
    }

    if (parsed.kind === "error") {
      dom.errorTitle.textContent = parsed.title;
      dom.errorMessage.textContent = parsed.message;
      dom.errorState.classList.remove("hidden");
      return;
    }

    if (parsed.kind === "fallback") {
      renderStatusBar(parsed);
      renderFallback(parsed);
      return;
    }

    // Rør eller plade
    renderStatusBar(parsed);
    if (isTube) {
      renderTubeResults(parsed);
    } else {
      renderPlateResults(parsed);
    }

    dom.resultsTableWrap.classList.remove("hidden");
    dom.resultsFootnote.classList.remove("hidden");
  }

  function renderStatusBar(parsed) {
    dom.statusBar.classList.remove("hidden");
    dom.statusTypePill.classList.remove("is-plate", "is-fallback");

    if (parsed.kind === "square_tube") {
      dom.statusTypePill.textContent = parsed.matchedItem ? "Firkantrør · Varenr." : "Firkantrør";
      if (parsed.matchedItem) {
        const prefix = parsed.matchedItem.source === "internal" ? "Vores varenr." : "Lemu varenr.";
        dom.statusSummary.textContent = `${prefix} ${parsed.matchedItem.code} · ${formatDimNum(parsed.height)} × ${formatDimNum(parsed.width)} × ${formatDimNum(parsed.thickness)} mm · ${parsed.matchedItem.desc}`;
      } else {
        dom.statusSummary.textContent = `${formatDimNum(parsed.height)} × ${formatDimNum(parsed.width)} × ${formatDimNum(parsed.thickness)} mm · ${state.barLength} m stang`;
      }
    } else if (parsed.kind === "round_tube") {
      dom.statusTypePill.textContent = parsed.matchedItem ? "Rundt rør · Varenr." : "Rundt rør";
      if (parsed.matchedItem) {
        const prefix = parsed.matchedItem.source === "internal" ? "Vores varenr." : "Lemu varenr.";
        dom.statusSummary.textContent = `${prefix} ${parsed.matchedItem.code} · Ø${formatDimNum(parsed.diameter)} × ${formatDimNum(parsed.thickness)} mm · ${parsed.matchedItem.desc}`;
      } else {
        dom.statusSummary.textContent = `Ø${formatDimNum(parsed.diameter)} × ${formatDimNum(parsed.thickness)} mm · ${state.barLength} m stang`;
      }
    } else if (parsed.kind === "plate") {
      dom.statusTypePill.textContent = parsed.matchedItem ? "Plade · Varenr." : "Plade";
      dom.statusTypePill.classList.add("is-plate");
      if (parsed.matchedItem) {
        const prefix = parsed.matchedItem.source === "internal" ? "Vores varenr." : "Lemu varenr.";
        dom.statusSummary.textContent = `${prefix} ${parsed.matchedItem.code} · ${formatDimNum(parsed.thickness)} mm · ${parsed.matchedItem.desc}`;
      } else if (parsed.thicknessOnly) {
        dom.statusSummary.textContent = `${formatDimNum(parsed.thickness)} mm tykkelse · Standardplade 1000 × 2000 mm (2,00 m²)`;
      } else {
        dom.statusSummary.textContent = `${formatDimNum(parsed.width)} × ${formatDimNum(parsed.length)} × ${formatDimNum(parsed.thickness)} mm (${fmt2.format(parsed.areaM2)} m²)`;
      }
    } else if (parsed.kind === "fallback") {
      dom.statusTypePill.textContent = "Fritekst";
      dom.statusTypePill.classList.add("is-fallback");
      dom.statusSummary.textContent = `"${parsed.raw}"`;
    }

    // Materiale-filter pill
    if (parsed.matchedLabels && parsed.matchedLabels.length > 0 && parsed.kind !== "fallback") {
      dom.statusFilterPill.textContent = `Fremhævet: ${parsed.matchedLabels.join(", ")}`;
      dom.statusFilterPill.classList.remove("hidden");
    } else {
      dom.statusFilterPill.classList.add("hidden");
    }

    // Skift mellem Firkantrør og Plade når 3 mål er flertydige
    if (parsed.canSwitch) {
      dom.switchModeBtn.classList.remove("hidden");
      if (parsed.kind === "square_tube") {
        dom.switchModeBtn.textContent = "Skift til Plade ⇄";
        dom.switchModeBtn.dataset.targetMode = "plate";
      } else {
        dom.switchModeBtn.textContent = "Skift til Firkantrør ⇄";
        dom.switchModeBtn.dataset.targetMode = "square_tube";
      }
    } else {
      dom.switchModeBtn.classList.add("hidden");
    }

    // Vis den rensede Lemu-søgeterm
    if (parsed.mainLemuQuery) {
      dom.statusLemuQuery.innerHTML = `Lemu-søgning: <code>${escapeHtml(parsed.mainLemuQuery)}</code>`;
    } else {
      dom.statusLemuQuery.textContent = "";
    }
  }

  function renderRowBadgesHtml(parsed, material, staticLemuCode) {
    const dimKey = getDimKeyFromParsed(parsed);
    const internalItems = getLibraryItemsForRow(parsed.kind, material.id, dimKey);
    const matchedCodeNorm = parsed.matchedItem ? normalizeCodeKey(parsed.matchedItem.code) : "";
    const badges = [];

    // Saml evt. gemt Lemu-varenr. fra biblioteket eller standardplade-listen
    const savedLemuCodes = new Set();
    if (staticLemuCode) savedLemuCodes.add(staticLemuCode);

    for (const it of internalItems) {
      const isMatched = matchedCodeNorm && normalizeCodeKey(it.code) === matchedCodeNorm;
      const variantHtml = it.variant ? `<span class="badge-variant">${escapeHtml(it.variant)}</span>` : "";
      const tip = (it.desc || formatDimKeyLabel(parsed.kind, dimKey)) + " — Klik for at kopiere";
      badges.push(
        `<button type="button" class="internal-no-badge ${isMatched ? "is-matched-code" : ""}" data-copy="${escapeHtml(it.code)}" data-source="Vores varenr." title="${escapeHtml(tip)}">Vores: ${escapeHtml(it.code)}${variantHtml}</button>`
      );
      if (it.lemuCode) savedLemuCodes.add(it.lemuCode);
    }

    for (const lCode of savedLemuCodes) {
      const isMatched = matchedCodeNorm && normalizeCodeKey(lCode) === matchedCodeNorm;
      badges.push(
        `<button type="button" class="item-no-badge ${isMatched ? "is-matched-code" : ""}" data-copy="${escapeHtml(lCode)}" data-source="Lemu varenr." title="Lemu varenummer — Klik for at kopiere">Lemu: ${escapeHtml(lCode)}</button>`
      );
    }

    if (internalItems.length === 0) {
      badges.push(
        `<button type="button" class="add-item-prompt" data-add-type="${escapeHtml(parsed.kind)}" data-add-mat="${escapeHtml(material.id)}" data-add-dim="${escapeHtml(dimKey)}" title="Gem et internt varenummer i biblioteket">Intet varenr. · <strong>+ Gem varenr.?</strong></button>`
      );
    } else {
      badges.push(
        `<button type="button" class="add-item-mini" data-add-type="${escapeHtml(parsed.kind)}" data-add-mat="${escapeHtml(material.id)}" data-add-dim="${escapeHtml(dimKey)}" title="Tilføj ekstra varenr./variant i biblioteket">+</button>`
      );
    }

    return {
      badgesRowHtml: `<div class="item-badges-row">${badges.join("")}</div>`,
      effectiveLemuCode: Array.from(savedLemuCodes)[0] || null
    };
  }

  function renderTubeResults(parsed) {
    const barLen = state.barLength;
    dom.resultsThead.innerHTML = `
      <tr>
        <th>Materialekvalitet</th>
        <th class="num">Vægt / m</th>
        <th class="num">Vægt / ${barLen} m</th>
        <th class="num">Kg-sats</th>
        <th class="num">Vejl. kr./m</th>
        <th class="num">Vejl. kr./${barLen} m</th>
        <th class="num">Live opslag</th>
      </tr>
    `;

    const rows = getOrderedMaterials(parsed);
    dom.resultsTbody.innerHTML = rows
      .map(({ material, isMatch }) => {
        const kgPerM = calcTubeKgPerM(parsed, material.density);
        const kgPerBar = kgPerM * barLen;
        const rate = state.rates[material.id].tube;
        const pricePerM = kgPerM * rate;
        const pricePerBar = kgPerBar * rate;
        const { badgesRowHtml, effectiveLemuCode } = renderRowBadgesHtml(parsed, material, null);
        const supplierLinksHtml = renderRowSupplierLinks(parsed, material, effectiveLemuCode);

        return `
          <tr class="${isMatch ? "is-highlighted" : ""}">
            <td class="col-material">
              <div class="material-cell">
                <span class="mat-dot" style="background:${material.color}"></span>
                <div class="mat-info">
                  <div class="mat-name-row">
                    <span class="mat-name">${escapeHtml(material.name)}</span>
                    ${isMatch ? '<span class="match-badge">Match</span>' : ""}
                  </div>
                  <div class="mat-meta">
                    <span>Massefylde ${fmt2.format(material.density)} kg/dm³</span>
                  </div>
                  ${badgesRowHtml}
                </div>
              </div>
            </td>
            <td class="num" data-label="Vægt pr. m">
              <span class="val-primary">${fmt2.format(kgPerM)}</span><span class="val-unit">kg/m</span>
            </td>
            <td class="num" data-label="Vægt (${barLen} m stang)">
              <span class="val-secondary">${fmt2.format(kgPerBar)}</span><span class="val-unit">kg</span>
            </td>
            <td class="num" data-label="Kg-sats">
              <span class="val-secondary">${fmt2.format(rate)}</span><span class="val-unit">kr./kg</span>
            </td>
            <td class="num" data-label="Vejl. pris pr. m">
              <span class="val-primary">${fmt2.format(pricePerM)}</span><span class="val-unit">kr./m</span>
            </td>
            <td class="num" data-label="Vejl. pris (${barLen} m)">
              <span class="val-price-strong">${formatKr(pricePerBar)}</span>
            </td>
            <td class="action-cell">
              ${supplierLinksHtml}
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderPlateResults(parsed) {
    const plateLabel = parsed.thicknessOnly
      ? "1000×2000"
      : `${formatDimNum(parsed.width)}×${formatDimNum(parsed.length)}`;

    dom.resultsThead.innerHTML = `
      <tr>
        <th>Materialekvalitet</th>
        <th class="num">Vægt / m²</th>
        <th class="num">Pladevægt (${plateLabel})</th>
        <th class="num">Kg-sats</th>
        <th class="num">Vejl. kr./m²</th>
        <th class="num">Vejl. kr./plade</th>
        <th class="num">Live opslag</th>
      </tr>
    `;

    const rows = getOrderedMaterials(parsed);
    dom.resultsTbody.innerHTML = rows
      .map(({ material, isMatch }) => {
        const kgPerM2 = parsed.thickness * material.density;
        const plateKg = kgPerM2 * parsed.areaM2;
        const rate = state.rates[material.id].plate;
        const pricePerM2 = kgPerM2 * rate;
        const pricePerPlate = plateKg * rate;
        const staticItemNo = getKnownPlateItemNo(material, parsed.thickness);
        const { badgesRowHtml, effectiveLemuCode } = renderRowBadgesHtml(parsed, material, staticItemNo);
        const supplierLinksHtml = renderRowSupplierLinks(parsed, material, effectiveLemuCode);

        return `
          <tr class="${isMatch ? "is-highlighted" : ""}">
            <td class="col-material">
              <div class="material-cell">
                <span class="mat-dot" style="background:${material.color}"></span>
                <div class="mat-info">
                  <div class="mat-name-row">
                    <span class="mat-name">${escapeHtml(material.name)}</span>
                    ${isMatch ? '<span class="match-badge">Match</span>' : ""}
                  </div>
                  <div class="mat-meta">
                    <span>Massefylde ${fmt2.format(material.density)} kg/dm³</span>
                  </div>
                  ${badgesRowHtml}
                </div>
              </div>
            </td>
            <td class="num" data-label="Vægt pr. m²">
              <span class="val-primary">${fmt2.format(kgPerM2)}</span><span class="val-unit">kg/m²</span>
            </td>
            <td class="num" data-label="Pladevægt (${plateLabel})">
              <span class="val-secondary">${formatKg(plateKg)}</span>
            </td>
            <td class="num" data-label="Kg-sats">
              <span class="val-secondary">${fmt2.format(rate)}</span><span class="val-unit">kr./kg</span>
            </td>
            <td class="num" data-label="Vejl. pris pr. m²">
              <span class="val-primary">${fmt2.format(pricePerM2)}</span><span class="val-unit">kr./m²</span>
            </td>
            <td class="num" data-label="Vejl. pris pr. plade">
              <span class="val-price-strong">${formatKr(pricePerPlate)}</span>
            </td>
            <td class="action-cell">
              ${supplierLinksHtml}
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderFallback(parsed) {
    dom.fallbackState.classList.remove("hidden");
    const q = parsed.raw;

    const lemuShortcuts = [
      { label: `Lemu.dk – Alle: "${q}"`, query: q, primary: true },
      { label: "Lemu – S355", query: appendIfMissing(q, "S355"), primary: false },
      { label: "Lemu – Rustfri 1.4301", query: appendIfMissing(q, "1.4301"), primary: false },
      { label: "Lemu – Aluminium", query: appendIfMissing(q, "aluminium"), primary: false }
    ];

    const otherSuppliers = [
      { key: "hatten", label: `Hatten.dk: "${q}"`, cls: "supplier-hatten" },
      { key: "dacapo", label: `Dacapo (Rustfri): "${q}"`, cls: "supplier-dacapo" },
      { key: "inox", label: `INOX.dk (Rustfri): "${q}"`, cls: "supplier-inox" }
    ];

    const lemuHtml = lemuShortcuts
      .map(
        (s) => `
          <a
            href="${buildSupplierUrl("lemu", s.query)}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn ${s.primary ? "btn-primary" : "btn-secondary"}"
          >
            <span>${escapeHtml(s.label)}</span>
            <span aria-hidden="true">↗</span>
          </a>
        `
      )
      .join("");

    const otherHtml = otherSuppliers
      .map(
        (s) => `
          <a
            href="${buildSupplierUrl(s.key, q)}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn ${s.cls}"
          >
            <span>${escapeHtml(s.label)}</span>
            <span aria-hidden="true">↗</span>
          </a>
        `
      )
      .join("");

    dom.fallbackButtons.innerHTML = `
      <div class="fallback-group-title">Lemvigh-Müller (Lemu.dk)</div>
      ${lemuHtml}
      <div class="fallback-group-title">Øvrige leverandører</div>
      ${otherHtml}
    `;
  }

  function appendIfMissing(base, tag) {
    if (base.toLowerCase().includes(tag.toLowerCase())) return base;
    return `${base} ${tag}`;
  }

  /* ==========================================================================
     Redigerbare kg-priser (UI, localStorage, eksport & import)
     ========================================================================== */

  function renderRatesEditor() {
    dom.ratesEditorBody.innerHTML = MATERIALS.map((m) => {
      const r = state.rates[m.id];
      const plateModified = Math.abs(r.plate - m.defaultPlateRate) > 0.001;
      const tubeModified = !m.plateOnly && Math.abs(r.tube - m.defaultTubeRate) > 0.001;

      const tubeCell = m.plateOnly
        ? `<span class="rate-na">Kun plade</span>`
        : `<div class="rate-input-wrap">
             <input
               type="text"
               inputmode="decimal"
               class="rate-input ${tubeModified ? "is-modified" : ""}"
               data-mat="${m.id}"
               data-kind="tube"
               value="${fmtRateInput.format(r.tube)}"
               aria-label="Rør kg-pris for ${escapeHtml(m.name)}"
             >
           </div>`;

      return `
        <tr>
          <td>
            <div class="material-cell">
              <span class="mat-dot" style="background:${m.color}"></span>
              <span class="mat-name">${escapeHtml(m.name)}</span>
            </div>
          </td>
          <td class="num"><span class="val-secondary">${fmt2.format(m.density)} kg/dm³</span></td>
          <td class="num">
            <div class="rate-input-wrap">
              <input
                type="text"
                inputmode="decimal"
                class="rate-input ${plateModified ? "is-modified" : ""}"
                data-mat="${m.id}"
                data-kind="plate"
                value="${fmtRateInput.format(r.plate)}"
                aria-label="Plade kg-pris for ${escapeHtml(m.name)}"
              >
            </div>
          </td>
          <td class="num">${tubeCell}</td>
        </tr>
      `;
    }).join("");

    updateCustomRatesIndicator();
  }

  function handleRateInput(e) {
    const input = e.target;
    if (!input.classList.contains("rate-input")) return;

    const matId = input.dataset.mat;
    const kind = input.dataset.kind;
    const val = parseDecimal(input.value);

    if (!Number.isFinite(val) || val < 0) {
      input.classList.add("is-invalid");
      return;
    }

    input.classList.remove("is-invalid");
    state.rates[matId][kind] = round2(val);

    const mat = MATERIALS.find((m) => m.id === matId);
    const defVal = kind === "plate" ? mat.defaultPlateRate : mat.defaultTubeRate;
    input.classList.toggle("is-modified", Math.abs(state.rates[matId][kind] - defVal) > 0.001);

    saveRates();
    render();
  }

  function handleRateBlur(e) {
    const input = e.target;
    if (!input.classList.contains("rate-input")) return;

    const matId = input.dataset.mat;
    const kind = input.dataset.kind;
    input.classList.remove("is-invalid");
    input.value = fmtRateInput.format(state.rates[matId][kind]);
  }

  function exportRatesJson() {
    const payload = {
      app: "Lemu Materiale- & Prisopslag",
      version: 1,
      exportedAt: new Date().toISOString(),
      currency: "DKK",
      vatIncluded: false,
      rates: state.rates
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lemu-kg-priser.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Kg-priser eksporteret som lemu-kg-priser.json");
  }

  function importRatesJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const source = parsed && typeof parsed === "object" && parsed.rates ? parsed.rates : parsed;
        if (!source || typeof source !== "object") {
          throw new Error("Ugyldigt format");
        }

        let updatedCount = 0;
        const nextRates = getDefaultRates();
        for (const m of MATERIALS) {
          nextRates[m.id] = { ...state.rates[m.id] };
          const entry = source[m.id];
          if (entry && typeof entry === "object") {
            const p = parseDecimal(entry.plate);
            if (Number.isFinite(p) && p >= 0) {
              nextRates[m.id].plate = round2(p);
              updatedCount++;
            }
            if (!m.plateOnly && entry.tube !== null && entry.tube !== undefined) {
              const t = parseDecimal(entry.tube);
              if (Number.isFinite(t) && t >= 0) {
                nextRates[m.id].tube = round2(t);
                updatedCount++;
              }
            }
          }
        }

        if (updatedCount === 0) {
          throw new Error("Ingen gyldige satser fundet i filen");
        }

        state.rates = nextRates;
        saveRates();
        renderRatesEditor();
        render();
        showToast("Kg-priser importeret og gemt");
      } catch (_err) {
        showToast("Kunne ikke importere JSON-filen – tjek filformatet");
      } finally {
        dom.importRatesFile.value = "";
      }
    };
    reader.readAsText(file);
  }

  function resetRatesToDefault() {
    state.rates = getDefaultRates();
    saveRates();
    renderRatesEditor();
    render();
    showToast("Kg-priser nulstillet til standard");
  }

  /* ==========================================================================
     Varenummer-bibliotek: Modal, tabel, eksport/import & GitHub-sync
     ========================================================================== */

  function openSaveModal(type, materialId, dimKey) {
    const mat = MATERIALS.find((m) => m.id === materialId);
    if (!mat) return;
    const normDim = normalizeDimKey(type, dimKey);
    const dimLabel = formatDimKeyLabel(type, normDim);

    state.modalContext = { type, materialId, dimKey: normDim };
    dom.modalContext.textContent = `${dimLabel} · ${mat.name}`;
    dom.modalCodeInput.value = "";
    dom.modalVariantInput.value = "";
    dom.modalLemuInput.value = "";
    dom.modalDescInput.value = "";
    dom.modalDescInput.placeholder = `f.eks. ${dimLabel} ${mat.shortName}`;
    dom.modalError.classList.add("hidden");
    dom.modalSubmitBtn.textContent = isGithubConfigured()
      ? "Gem & opdater på GitHub"
      : "Gem i bibliotek";

    dom.saveItemModal.classList.remove("hidden");
    dom.modalCodeInput.focus();
  }

  function closeSaveModal() {
    state.modalContext = null;
    dom.saveItemModal.classList.add("hidden");
    dom.modalError.classList.add("hidden");
  }

  async function handleSaveItemSubmit(e) {
    e.preventDefault();
    if (!state.modalContext) return;

    const code = dom.modalCodeInput.value.trim();
    if (!code) {
      dom.modalError.textContent = "Indtast venligst et varenummer.";
      dom.modalError.classList.remove("hidden");
      dom.modalCodeInput.focus();
      return;
    }

    const { type, materialId, dimKey } = state.modalContext;
    const mat = MATERIALS.find((m) => m.id === materialId);
    const variant = dom.modalVariantInput.value.trim();
    const lemuCode = dom.modalLemuInput.value.trim();
    const desc = dom.modalDescInput.value.trim() || `${formatDimKeyLabel(type, dimKey)} ${mat ? mat.shortName : ""}`.trim();

    const newItem = sanitizeLibraryItem({
      code,
      type,
      materialId,
      dimKey,
      variant,
      desc,
      lemuCode
    });

    if (!newItem) {
      dom.modalError.textContent = "Kunne ikke gemme – tjek varenummer og dimension.";
      dom.modalError.classList.remove("hidden");
      return;
    }

    const normCode = normalizeCodeKey(newItem.code);
    state.libraryOverlay.removed = state.libraryOverlay.removed.filter((c) => normalizeCodeKey(c) !== normCode);
    state.libraryOverlay.added = state.libraryOverlay.added.filter((it) => normalizeCodeKey(it.code) !== normCode);
    state.libraryOverlay.added.push(newItem);
    saveLibraryOverlay();

    rebuildLibraryIndexes();
    renderLibraryTable();
    render();
    closeSaveModal();

    if (isGithubConfigured()) {
      await pushLibraryToGithub(`Tilføj varenr. ${newItem.code} (${formatDimKeyLabel(type, dimKey)})`);
    } else {
      showToast(`Varenr. ${newItem.code} gemt! Brug Bibliotek → Download bibliotek.json for at opdatere GitHub`);
    }
  }

  function deleteLibraryItem(code) {
    const normCode = normalizeCodeKey(code);
    const existsInBase = state.baseLibraryItems.some((it) => normalizeCodeKey(it.code) === normCode);
    state.libraryOverlay.added = state.libraryOverlay.added.filter((it) => normalizeCodeKey(it.code) !== normCode);
    if (existsInBase && !state.libraryOverlay.removed.some((c) => normalizeCodeKey(c) === normCode)) {
      state.libraryOverlay.removed.push(code);
    }
    saveLibraryOverlay();
    rebuildLibraryIndexes();
    renderLibraryTable();
    render();
    showToast(`Varenr. ${code} fjernet fra biblioteket`);
  }

  function buildLibraryJsonPayload() {
    const cleanItems = ACTIVE_LIBRARY.map(({ code, type, materialId, dimKey, variant, desc, lemuCode }) => ({
      code,
      type,
      materialId,
      dimKey,
      variant: variant || "",
      desc: desc || "",
      lemuCode: lemuCode || ""
    }));
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      items: cleanItems
    };
  }

  function downloadLibraryJson() {
    const payload = buildLibraryJsonPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = LIBRARY_FILE_PATH;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("bibliotek.json downloadet – upload filen til GitHub ved siden af index.html");
  }

  function csvEscape(val) {
    const str = String(val == null ? "" : val);
    if (str.includes(";") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function exportLibraryCsv() {
    const header = ["code", "type", "materialId", "dimKey", "variant", "desc", "lemuCode"].join(";");
    const lines = ACTIVE_LIBRARY.map((it) =>
      [it.code, it.type, it.materialId, it.dimKey, it.variant, it.desc, it.lemuCode].map(csvEscape).join(";")
    );
    const csv = "\uFEFF" + [header].concat(lines).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bibliotek.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("bibliotek.csv eksporteret (klar til Excel)");
  }

  function parseCsvLine(line, delimiter) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === delimiter) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function importLibraryFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || "").replace(/^\uFEFF/, "").trim();
        let incoming = [];

        if (file.name.toLowerCase().endsWith(".csv") || (!text.startsWith("{") && !text.startsWith("["))) {
          const rows = text.split(/\r?\n/).filter((r) => r.trim().length > 0);
          if (rows.length < 2) throw new Error("CSV er tom");
          const delimiter = rows[0].includes(";") ? ";" : ",";
          const headers = parseCsvLine(rows[0], delimiter).map((h) => h.toLowerCase());
          const idx = (name) => headers.indexOf(name.toLowerCase());

          for (let i = 1; i < rows.length; i++) {
            const cols = parseCsvLine(rows[i], delimiter);
            const item = sanitizeLibraryItem({
              code: cols[idx("code")],
              type: cols[idx("type")],
              materialId: cols[idx("materialid")],
              dimKey: cols[idx("dimkey")],
              variant: idx("variant") >= 0 ? cols[idx("variant")] : "",
              desc: idx("desc") >= 0 ? cols[idx("desc")] : "",
              lemuCode: idx("lemucode") >= 0 ? cols[idx("lemucode")] : ""
            });
            if (item) incoming.push(item);
          }
        } else {
          const parsed = JSON.parse(text);
          const arr = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.items) ? parsed.items : null;
          if (!arr) throw new Error("Ugyldigt JSON-format");
          incoming = arr.map(sanitizeLibraryItem).filter(Boolean);
        }

        if (incoming.length === 0) {
          throw new Error("Ingen gyldige varenumre fundet");
        }

        for (const item of incoming) {
          const norm = normalizeCodeKey(item.code);
          state.libraryOverlay.removed = state.libraryOverlay.removed.filter((c) => normalizeCodeKey(c) !== norm);
          state.libraryOverlay.added = state.libraryOverlay.added.filter((it) => normalizeCodeKey(it.code) !== norm);
          state.libraryOverlay.added.push(item);
        }

        saveLibraryOverlay();
        rebuildLibraryIndexes();
        renderLibraryTable();
        render();
        showToast(`${incoming.length} varenumre importeret i biblioteket`);
      } catch (_err) {
        showToast("Kunne ikke importere filen – tjek JSON/CSV-formatet");
      } finally {
        dom.importLibraryFile.value = "";
      }
    };
    reader.readAsText(file, "UTF-8");
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  async function pushLibraryToGithub(commitMessage) {
    if (!isGithubConfigured()) {
      showToast("Udfyld først GitHub-opsætning (repo + token)");
      return;
    }

    const { repo, branch, token } = state.ghConfig;
    const apiUrl = `https://api.github.com/repos/${repo}/contents/${LIBRARY_FILE_PATH}`;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json"
    };

    dom.pushGithubBtn.disabled = true;
    try {
      // 1) Hent nuværende SHA (hvis bibliotek.json allerede findes i repoet)
      let sha = null;
      const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, { headers });
      if (getRes.ok) {
        const meta = await getRes.json();
        sha = meta.sha || null;
      } else if (getRes.status !== 404) {
        throw new Error(`GitHub læsefejl (HTTP ${getRes.status})`);
      }

      // 2) Gem opdateret bibliotek.json via GitHub Contents API
      const payload = buildLibraryJsonPayload();
      const content = utf8ToBase64(JSON.stringify(payload, null, 2) + "\n");
      const body = {
        message: commitMessage || `Opdater ${LIBRARY_FILE_PATH} (${payload.items.length} varenumre)`,
        content,
        branch
      };
      if (sha) body.sha = sha;

      const putRes = await fetch(apiUrl, {
        method: "PUT",
        headers,
        body: JSON.stringify(body)
      });

      if (!putRes.ok) {
        const errBody = await putRes.json().catch(() => ({}));
        throw new Error(errBody.message || `HTTP ${putRes.status}`);
      }

      // Synkronisering lykkedes – opdater base og nulstil overlay
      state.baseLibraryItems = payload.items;
      state.libraryOverlay = { added: [], removed: [] };
      state.librarySource = `${LIBRARY_FILE_PATH} (GitHub)`;
      saveLibraryOverlay();
      rebuildLibraryIndexes();
      renderLibraryTable();
      render();
      showToast("bibliotek.json er gemt på GitHub!");
    } catch (err) {
      showToast(`GitHub-fejl: ${err.message} (gemt lokalt i browseren)`);
    } finally {
      dom.pushGithubBtn.disabled = false;
    }
  }

  function renderLibraryTable() {
    const q = state.libraryFilter.trim().toLowerCase();
    const tab = state.libraryTab;

    const filtered = ACTIVE_LIBRARY.filter((it) => {
      if (tab === "plate" && it.type !== "plate") return false;
      if (tab === "tube" && it.type !== "square_tube" && it.type !== "round_tube") return false;
      if (tab === "local" && !it.isLocal) return false;
      if (!q) return true;
      const mat = MATERIALS.find((m) => m.id === it.materialId);
      const hay = [
        it.code,
        it.dimKey,
        formatDimKeyLabel(it.type, it.dimKey),
        mat ? mat.name : it.materialId,
        it.variant,
        it.desc,
        it.lemuCode
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    if (filtered.length === 0) {
      dom.libraryTableBody.innerHTML = `
        <tr>
          <td colspan="6" class="lib-empty-row">Ingen varenumre matcher filteret.</td>
        </tr>
      `;
      return;
    }

    dom.libraryTableBody.innerHTML = filtered
      .map((it) => {
        const mat = MATERIALS.find((m) => m.id === it.materialId);
        const dimLabel = formatDimKeyLabel(it.type, it.dimKey);
        const localPill = it.isLocal ? '<span class="lib-local-pill">Ny</span>' : "";
        const variantStr = it.variant ? `<strong>${escapeHtml(it.variant)}</strong> · ` : "";
        const lemuCell = it.lemuCode
          ? `<span class="val-secondary">${escapeHtml(it.lemuCode)}</span>`
          : `<span class="rate-na">–</span>`;

        return `
          <tr>
            <td>
              <button type="button" class="lib-code-btn" data-lookup-code="${escapeHtml(it.code)}" title="Slå ${escapeHtml(it.code)} op i beregneren">${escapeHtml(it.code)}</button>
              ${localPill}
            </td>
            <td>${escapeHtml(dimLabel)}</td>
            <td>${escapeHtml(mat ? mat.shortName : it.materialId)}</td>
            <td>${variantStr}<span class="val-secondary">${escapeHtml(it.desc || "")}</span></td>
            <td>${lemuCell}</td>
            <td class="num">
              <button type="button" class="btn btn-danger-ghost btn-sm" data-delete-code="${escapeHtml(it.code)}">Slet</button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderGhSettingsInputs() {
    dom.ghRepoInput.value = state.ghConfig.repo;
    dom.ghBranchInput.value = state.ghConfig.branch || "main";
    dom.ghTokenInput.value = state.ghConfig.token;
    updateLibraryBadges();
  }

  /* ==========================================================================
     Event Listeners & Init
     ========================================================================== */

  function bindEvents() {
    dom.searchInput.addEventListener("input", () => {
      state.query = dom.searchInput.value;
      state.modeOverride = null;
      render();
    });

    dom.clearSearchBtn.addEventListener("click", () => {
      state.query = "";
      state.modeOverride = null;
      dom.searchInput.value = "";
      dom.searchInput.focus();
      render();
    });

    // Hurtig-eksempler
    dom.quickChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const q = chip.dataset.query || "";
        state.query = q;
        state.modeOverride = null;
        dom.searchInput.value = q;
        dom.searchInput.focus();
        render();
      });
    });

    // Stanglængde 6 m / 12 m
    dom.barLengthBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const len = Number(btn.dataset.length);
        if (len !== 6 && len !== 12) return;
        state.barLength = len;
        dom.barLengthBtns.forEach((b) => {
          const active = Number(b.dataset.length) === len;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        render();
      });
    });

    // Skift mellem Firkantrør og Plade
    dom.switchModeBtn.addEventListener("click", () => {
      const target = dom.switchModeBtn.dataset.targetMode;
      if (target === "plate" || target === "square_tube") {
        state.modeOverride = target;
        render();
      }
    });

    // Klik på badges (kopiér varenr.) eller "+ Gem varenr." i resultattabellen
    dom.resultsTbody.addEventListener("click", (e) => {
      const addBtn = e.target.closest(".add-item-prompt, .add-item-mini");
      if (addBtn) {
        openSaveModal(addBtn.dataset.addType, addBtn.dataset.addMat, addBtn.dataset.addDim);
        return;
      }

      const badge = e.target.closest(".item-no-badge, .internal-no-badge");
      if (!badge) return;
      const code = badge.dataset.copy;
      const source = badge.dataset.source || "Varenummer";
      if (!code) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(
          () => showToast(`${source} ${code} kopieret`),
          () => showToast(`${source}: ${code}`)
        );
      } else {
        showToast(`${source}: ${code}`);
      }
    });

    // Fold-ud panel til Bibliotek
    dom.toggleLibraryBtn.addEventListener("click", () => {
      state.libraryOpen = !state.libraryOpen;
      dom.libraryPanel.classList.toggle("hidden", !state.libraryOpen);
      dom.toggleLibraryBtn.setAttribute("aria-expanded", String(state.libraryOpen));
      if (state.libraryOpen) {
        renderLibraryTable();
      }
    });

    dom.downloadLibraryJsonBtn.addEventListener("click", downloadLibraryJson);
    dom.exportLibraryCsvBtn.addEventListener("click", exportLibraryCsv);
    dom.importLibraryBtn.addEventListener("click", () => dom.importLibraryFile.click());
    dom.importLibraryFile.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      importLibraryFile(file);
    });
    dom.pushGithubBtn.addEventListener("click", () => pushLibraryToGithub());

    dom.toggleGhSettingsBtn.addEventListener("click", () => {
      state.ghSettingsOpen = !state.ghSettingsOpen;
      dom.ghSettingsBox.classList.toggle("hidden", !state.ghSettingsOpen);
      dom.toggleGhSettingsBtn.setAttribute("aria-expanded", String(state.ghSettingsOpen));
    });

    dom.saveGhSettingsBtn.addEventListener("click", () => {
      const repo = dom.ghRepoInput.value.trim().replace(/^https?:\/\/github\.com\//i, "").replace(/\/$/, "");
      const branch = dom.ghBranchInput.value.trim() || "main";
      const token = dom.ghTokenInput.value.trim();
      if (repo && !repo.includes("/")) {
        showToast("Repo skal skrives som ejer/repo (f.eks. mitnavn/lemu-prisopslag)");
        return;
      }
      saveGithubConfig({ repo, branch, token });
      renderGhSettingsInputs();
      showToast(isGithubConfigured() ? "GitHub-opsætning gemt!" : "GitHub-opsætning opdateret");
    });

    dom.clearGhSettingsBtn.addEventListener("click", () => {
      saveGithubConfig({ repo: "", branch: "main", token: "" });
      renderGhSettingsInputs();
      showToast("GitHub-opsætning ryddet");
    });

    dom.libraryFilterInput.addEventListener("input", () => {
      state.libraryFilter = dom.libraryFilterInput.value;
      renderLibraryTable();
    });

    dom.libraryTabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.libraryTab = btn.dataset.libFilter || "all";
        dom.libraryTabBtns.forEach((b) => b.classList.toggle("active", b === btn));
        renderLibraryTable();
      });
    });

    dom.libraryTableBody.addEventListener("click", (e) => {
      const lookupBtn = e.target.closest("[data-lookup-code]");
      if (lookupBtn) {
        const code = lookupBtn.dataset.lookupCode;
        state.query = code;
        state.modeOverride = null;
        dom.searchInput.value = code;
        render();
        dom.searchInput.focus();
        return;
      }
      const delBtn = e.target.closest("[data-delete-code]");
      if (delBtn) {
        const code = delBtn.dataset.deleteCode;
        deleteLibraryItem(code);
      }
    });

    // Modal: Gem varenr.
    dom.saveItemForm.addEventListener("submit", handleSaveItemSubmit);
    dom.modalCloseBtn.addEventListener("click", closeSaveModal);
    dom.modalCancelBtn.addEventListener("click", closeSaveModal);
    dom.saveItemModal.addEventListener("click", (e) => {
      if (e.target === dom.saveItemModal) closeSaveModal();
    });

    // Fold-ud panel til kg-priser
    dom.togglePricesBtn.addEventListener("click", () => {
      state.pricesOpen = !state.pricesOpen;
      dom.pricesPanel.classList.toggle("hidden", !state.pricesOpen);
      dom.togglePricesBtn.setAttribute("aria-expanded", String(state.pricesOpen));
    });

    dom.ratesEditorBody.addEventListener("input", handleRateInput);
    dom.ratesEditorBody.addEventListener("blur", handleRateBlur, true);

    dom.exportRatesBtn.addEventListener("click", exportRatesJson);
    dom.importRatesBtn.addEventListener("click", () => dom.importRatesFile.click());
    dom.importRatesFile.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      importRatesJson(file);
    });
    dom.resetRatesBtn.addEventListener("click", resetRatesToDefault);

    // Skift mellem lyst og mørkt tema
    dom.toggleThemeBtn.addEventListener("click", () => {
      const isCurrentlyDark = document.documentElement.getAttribute("data-theme") === "dark";
      applyTheme(isCurrentlyDark ? "light" : "dark");
    });

    // Tastaturgenveje: '/' fokuserer søgefeltet, 'Esc' lukker modal eller rydder søgefeltet
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !dom.saveItemModal.classList.contains("hidden")) {
        closeSaveModal();
        return;
      }

      const tag = document.activeElement ? document.activeElement.tagName : "";
      const isEditing = tag === "INPUT" || tag === "TEXTAREA";

      if (e.key === "/" && !isEditing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        dom.searchInput.focus();
        dom.searchInput.select();
      } else if (e.key === "Escape" && document.activeElement === dom.searchInput) {
        if (state.query) {
          state.query = "";
          state.modeOverride = null;
          dom.searchInput.value = "";
          render();
        }
      }
    });
  }

  let deferredInstallPrompt = null;

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    dom.themeIconMoon.classList.toggle("hidden", isDark);
    dom.themeIconSun.classList.toggle("hidden", !isDark);
    if (dom.metaThemeColor) {
      dom.metaThemeColor.setAttribute("content", isDark ? "#0b0f14" : "#f3f6fa");
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch (_err) {
      // Ignorer
    }
  }

  function initTheme() {
    let saved = "light";
    try {
      if (localStorage.getItem(THEME_STORAGE_KEY) === "dark") {
        saved = "dark";
      }
    } catch (_err) {
      saved = "light";
    }
    applyTheme(saved);
  }

  function initPwa() {
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      dom.installPwaBtn.classList.remove("hidden");
    });

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      dom.installPwaBtn.classList.add("hidden");
      showToast("Appen er installeret!");
    });

    dom.installPwaBtn.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } catch (_err) {
        // Ignorer
      }
      deferredInstallPrompt = null;
      dom.installPwaBtn.classList.add("hidden");
    });

    // Registrér Service Worker på http/https (GitHub Pages / webserver)
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {
          // Ignorer fejl stille
        });
      });
    }
  }

  function init() {
    initTheme();
    initPwa();
    state.baseLibraryItems = getBuiltinSeedLibrary();
    rebuildLibraryIndexes();
    renderGhSettingsInputs();
    renderLibraryTable();
    renderRatesEditor();
    bindEvents();
    render();
    dom.searchInput.focus();
    loadRemoteLibrary();
  }

  init();
})();
