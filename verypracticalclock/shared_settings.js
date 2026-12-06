// Gedeelde standaardinstellingen en helpers voor klok- en instellingenvenster.

// Per-weergave-sleutels: deze instellingen verschillen tussen 'digital' en
// 'analog' en worden mee geswitcht/opgeslagen in kleurenschemas. klokPositie en
// grootteTijd zijn geen kleuren, maar horen wel bij het per-modus-schema.
const KLEUR_KEYS = [
    'klokPositie',
    'grootteTijd',
    'kleurTijd',
    'kleurDatum',
    'kleurBatterij',
    'kleurNotepad',
    'achtergrondKleur',
    'achtergrondElementenKleur',
    'iconColor'
];

const standaardKleurenschemas = {
    digital: {
        klokPositie: 'top-left',
        grootteTijd: 3.2,
        kleurTijd: '#39FF14',
        kleurDatum: '#B0B0B0',
        kleurBatterij: '#B0B0B0',
        kleurNotepad: '#FFFFFF',
        achtergrondKleur: '#000000',
        achtergrondElementenKleur: '#282828',
        iconColor: '#FFFFFF'
    },
    analog: {
        klokPositie: 'top-left',
        grootteTijd: 3.2,
        kleurTijd: '#39FF14',
        kleurDatum: '#B0B0B0',
        kleurBatterij: '#B0B0B0',
        kleurNotepad: '#FFFFFF',
        achtergrondKleur: '#000000',
        achtergrondElementenKleur: '#282828',
        iconColor: '#FFFFFF'
    }
};

const standaardInstellingen = {
    klokWeergave: 'digital',
    kleurenschemas: null,
    iconColor: '#FFFFFF',
    toonSeconden: false,
    toonBatterij: true,
    showDayOfWeek: true,
    showYear: false,
    kleurNotepad: '#FFFFFF',
    fontTijd: 'Verdana, sans-serif',
    grootteTijd: 3.2,
    paddingOnderTijd: 0,
    paddingBovenTijd: -3,
    kleurTijd: '#39FF14',
    fontDatum: 'Arial, sans-serif',
    grootteDatum: 1.2,
    paddingOnderDatum: 0,
    kleurDatum: '#B0B0B0',
    fontBatterij: 'Arial, sans-serif',
    grootteBatterij: 1.8,
    breedteBatterij: 1.6,
    paddingOnderBatterij: 0,
    kleurBatterij: '#B0B0B0',
    achtergrondElementenKleur: '#282828',
    achtergrondKleur: '#000000',
    klokPositie: 'top-left',
    isDatumVisible: true,
    notes: [
        { id: 'default', title: 'Note 1', content: '' }
    ],
    activeNoteId: 'default',
    isNotepadVisible: false,
    isContextMenuEnabled: true,
    addAtTop: true,
    notepadTextAlign: 'center',
    fontNotepad: 'Arial, sans-serif',
    grootteNotepad: 1.5,
    alarm1Settings: {
        enabled: false,
        time: '08:00',
        sound: 'digital',
        duration: 10
    },
    alarm2Settings: {
        enabled: false,
        time: '18:00',
        sound: 'bell',
        duration: 5
    }
};

function extractKleurenFromSettings(settings) {
    const schema = {};
    for (const key of KLEUR_KEYS) {
        if (settings[key] !== undefined) {
            schema[key] = settings[key];
        }
    }
    return schema;
}

function normalizeKleurenschemas(rawSchemas, legacyTopLevelColors, activeMode = 'digital') {
    if (rawSchemas && (rawSchemas.digital || rawSchemas.analog)) {
        const legacyPos = legacyTopLevelColors?.klokPositie;
        const legacyGrootte = legacyTopLevelColors?.grootteTijd;
        return {
            digital: {
                ...standaardKleurenschemas.digital,
                ...(activeMode === 'digital' && legacyPos && !rawSchemas.digital?.klokPositie ? { klokPositie: legacyPos } : {}),
                ...(activeMode === 'digital' && legacyGrootte !== undefined && rawSchemas.digital?.grootteTijd === undefined ? { grootteTijd: legacyGrootte } : {}),
                ...(rawSchemas.digital || {})
            },
            analog: {
                ...standaardKleurenschemas.analog,
                ...(activeMode === 'analog' && legacyPos && !rawSchemas.analog?.klokPositie ? { klokPositie: legacyPos } : {}),
                ...(activeMode === 'analog' && legacyGrootte !== undefined && rawSchemas.analog?.grootteTijd === undefined ? { grootteTijd: legacyGrootte } : {}),
                ...(rawSchemas.analog || {})
            }
        };
    }
    return {
        digital: { ...standaardKleurenschemas.digital, ...(legacyTopLevelColors || {}) },
        analog: { ...standaardKleurenschemas.analog }
    };
}

function updateFlatpickrTheme() {
    const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const lightThemeLink = document.getElementById('flatpickr-light-theme');
    const darkThemeLink = document.getElementById('flatpickr-dark-theme');

    if (lightThemeLink && darkThemeLink) {
        lightThemeLink.disabled = isDarkMode;
        darkThemeLink.disabled = !isDarkMode;
    }
}
