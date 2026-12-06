// Script voor het aparte, getabde instellingenvenster.

let klokWeergaveSelect, klokPositieSelect;
let toggleSecondenInput, toggleDatumInput, toggleDagNaamInput, toggleJaarInput, toggleBatterijInput;
let fontTijdInput, grootteTijdInput, weergaveGrootteTijd, paddingBovenTijdInput, weergavePaddingBovenTijd, paddingOnderTijdInput, weergavePaddingOnderTijd;
let kleurTijdInput, kleurDatumInput, kleurBatterijInput, kleurNotepadInput, achtergrondKleurInput, achtergrondElementenKleurInput, iconColorPicker;
let fontDatumInput, grootteDatumInput, weergaveGrootteDatum, paddingOnderDatumInput, weergavePaddingOnderDatum;
let fontBatterijInput, grootteBatterijInput, weergaveGrootteBatterij, breedteBatterijInput, weergaveBreedteBatterij, paddingOnderBatterijInput, weergavePaddingOnderBatterij;
let fontNotepadInput, grootteNotepadInput, weergaveGrootteNotepad, notepadTextAlignSelect, downloadNotepadKnop;
let toggleContextMenuKnop, toggleNotepadAddPositionKnop, storageText, storageBarFill;
let bewaarFavorietKnop, herstelFavorietKnop, herstelStandaardKnop, statusMessageElement, activeModeBadge;

let klokWeergave = standaardInstellingen.klokWeergave;
let kleurenschemas = null;
let isContextMenuEnabled = standaardInstellingen.isContextMenuEnabled;
let addAtTop = standaardInstellingen.addAtTop;
let statusMessageTimeoutId = null;

function initializeDOMReferences() {
    klokWeergaveSelect = document.getElementById('klok-weergave');
    klokPositieSelect = document.getElementById('klok-positie-select');
    activeModeBadge = document.getElementById('active-mode-badge');

    toggleSecondenInput = document.getElementById('toggle-seconden');
    toggleDatumInput = document.getElementById('toggle-datum');
    toggleDagNaamInput = document.getElementById('toggle-dag-naam');
    toggleJaarInput = document.getElementById('toggle-jaar');
    toggleBatterijInput = document.getElementById('toggle-batterij');

    fontTijdInput = document.getElementById('font-tijd');
    grootteTijdInput = document.getElementById('grootte-tijd');
    weergaveGrootteTijd = document.getElementById('weergave-grootte-tijd');
    paddingBovenTijdInput = document.getElementById('padding-boven-tijd');
    weergavePaddingBovenTijd = document.getElementById('weergave-padding-boven-tijd');
    paddingOnderTijdInput = document.getElementById('padding-onder-tijd');
    weergavePaddingOnderTijd = document.getElementById('weergave-padding-onder-tijd');

    kleurTijdInput = document.getElementById('kleur-tijd');
    kleurDatumInput = document.getElementById('kleur-datum');
    kleurBatterijInput = document.getElementById('kleur-batterij');
    kleurNotepadInput = document.getElementById('kleur-notepad');
    achtergrondKleurInput = document.getElementById('achtergrond-kleur');
    achtergrondElementenKleurInput = document.getElementById('achtergrond-elementen-kleur');
    iconColorPicker = document.getElementById('icon-color-picker');

    fontDatumInput = document.getElementById('font-datum');
    grootteDatumInput = document.getElementById('grootte-datum');
    weergaveGrootteDatum = document.getElementById('weergave-grootte-datum');
    paddingOnderDatumInput = document.getElementById('padding-onder-datum');
    weergavePaddingOnderDatum = document.getElementById('weergave-padding-onder-datum');

    fontBatterijInput = document.getElementById('font-batterij');
    grootteBatterijInput = document.getElementById('grootte-batterij');
    weergaveGrootteBatterij = document.getElementById('weergave-grootte-batterij');
    breedteBatterijInput = document.getElementById('breedte-batterij');
    weergaveBreedteBatterij = document.getElementById('weergave-breedte-batterij');
    paddingOnderBatterijInput = document.getElementById('padding-onder-batterij');
    weergavePaddingOnderBatterij = document.getElementById('weergave-padding-onder-batterij');

    fontNotepadInput = document.getElementById('font-notepad');
    grootteNotepadInput = document.getElementById('grootte-notepad');
    weergaveGrootteNotepad = document.getElementById('weergave-grootte-notepad');
    notepadTextAlignSelect = document.getElementById('notepad-text-align');
    downloadNotepadKnop = document.getElementById('download-notepad');

    toggleContextMenuKnop = document.getElementById('toggle-context-menu');
    toggleNotepadAddPositionKnop = document.getElementById('toggle-notepad-add-position');
    storageText = document.getElementById('storage-text');
    storageBarFill = document.getElementById('storage-bar-fill');

    bewaarFavorietKnop = document.getElementById('bewaar-favoriet');
    herstelFavorietKnop = document.getElementById('herstel-favoriet');
    herstelStandaardKnop = document.getElementById('herstel-standaard');
    statusMessageElement = document.getElementById('status-message');

    for (let i = 1; i <= 2; i++) {
        flatpickr(`#alarm-tijd-${i}`, {
            enableTime: true,
            noCalendar: true,
            dateFormat: 'H:i',
            time_24hr: true,
            onChange: (selectedDates, dateStr) => {
                saveAlarmSetting(i, 'time', dateStr);
            }
        });

        document.getElementById(`alarm-toggle-${i}`).addEventListener('change', (e) => saveAlarmSetting(i, 'enabled', e.target.checked));
        document.getElementById(`alarm-geluid-${i}`).addEventListener('change', (e) => saveAlarmSetting(i, 'sound', e.target.value));
        document.getElementById(`alarm-duur-${i}`).addEventListener('change', (e) => saveAlarmSetting(i, 'duration', parseInt(e.target.value, 10)));
    }
}

function setupTabs() {
    const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
    const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));

    function activateTab(targetBtn) {
        const panelId = targetBtn.getAttribute('aria-controls');
        tabButtons.forEach((btn) => {
            const isSelected = btn === targetBtn;
            btn.classList.toggle('active', isSelected);
            btn.setAttribute('aria-selected', String(isSelected));
            btn.tabIndex = isSelected ? 0 : -1;
        });
        tabPanels.forEach((panel) => {
            panel.classList.toggle('hidden', panel.id !== panelId);
        });
    }

    tabButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => activateTab(btn));
        btn.addEventListener('keydown', (e) => {
            let nextIdx = -1;
            if (e.key === 'ArrowRight') nextIdx = (index + 1) % tabButtons.length;
            else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + tabButtons.length) % tabButtons.length;
            else if (e.key === 'Home') nextIdx = 0;
            else if (e.key === 'End') nextIdx = tabButtons.length - 1;

            if (nextIdx !== -1) {
                e.preventDefault();
                activateTab(tabButtons[nextIdx]);
                tabButtons[nextIdx].focus();
            }
        });
    });
}

function setText(id, messageKey) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = chrome.i18n.getMessage(messageKey);
    }
}

function applyTranslations() {
    document.documentElement.lang = chrome.i18n.getUILanguage().split('-')[0];
    setText('settingsPageTitle', 'settingsTitleText');
    setText('settingsTitleText', 'settingsTitleText');

    setText('tab-clock', 'tabClock');
    setText('tab-colors', 'tabColors');
    setText('tab-date-battery', 'tabDateBattery');
    setText('tab-alarms', 'tabAlarms');
    setText('tab-notepad', 'tabNotepad');

    setText('timeLabel', 'timeLabel');
    setText('lblKlokWeergave', 'clockDisplayLabel');
    setText('optWeergaveDigital', 'clockDisplayDigital');
    setText('optWeergaveAnalog', 'clockDisplayAnalog');
    setText('lblKlokPositie', 'clockPositionLabel');
    setText('optPosTopLeft', 'posTopLeft');
    setText('optPosTopCenter', 'posTopCenter');
    setText('optPosTopRight', 'posTopRight');
    setText('optPosCenterCenter', 'posCenterCenter');
    setText('optPosBottomLeft', 'posBottomLeft');
    setText('optPosBottomCenter', 'posBottomCenter');
    setText('optPosBottomRight', 'posBottomRight');

    setText('lblVisibilityGroup', 'settingsVisibilityLabel');
    setText('lblToggleSeconden', 'toggleSecondsText');
    setText('lblToggleDatum', 'toggleDateText');
    setText('lblToggleDagNaam', 'toggleDayOfWeekText');
    setText('lblToggleJaar', 'toggleYearText');
    setText('lblToggleBatterij', 'toggleBatteryText');

    setText('lblTypographyGroup', 'settingsTypographyLabel');
    setText('lblFontTijd', 'timeFontLabel');
    setText('lblGrootteTijdText', 'timeSizeLabelText');
    setText('lblPaddingBovenTijdText', 'timePaddingAboveLabel');
    setText('lblPaddingOnderTijdText', 'timePaddingLabel');

    setText('scheme-hint-text', 'schemeHintText');
    setText('lblKleurTijd', 'timeColorLabel');
    setText('lblKleurDatum', 'dateColorLabel');
    setText('lblKleurBatterij', 'batteryColorLabel');
    setText('lblKleurNotepad', 'notepadColorLabel');
    setText('lblAchtergrondKleur', 'backgroundColorLabel');
    setText('lblAchtergrondElementen', 'backgroundElementsColorLabel');
    setText('lblIconColor', 'iconColorLabel');

    setText('dateLabel', 'dateLabel');
    setText('lblFontDatum', 'dateFontLabel');
    setText('lblGrootteDatumText', 'dateSizeLabelText');
    setText('lblPaddingOnderDatumText', 'datePaddingLabel');

    setText('batteryLabel', 'batteryLabel');
    setText('lblFontBatterij', 'batteryFontLabel');
    setText('lblGrootteBatterijText', 'batterySizeLabelText');
    setText('lblBreedteBatterijText', 'batteryWidthLabelText');
    setText('lblPaddingOnderBatterijText', 'batteryPaddingLabel');

    setText('lblAlarmSound1', 'alarmSoundLabel');
    setText('lblAlarmDuration1', 'alarmDurationLabel');
    setText('lblAlarmSound2', 'alarmSoundLabel');
    setText('lblAlarmDuration2', 'alarmDurationLabel');

    setText('notepadLabel', 'notepadLabel');
    setText('lblFontNotepad', 'notepadFontLabel');
    setText('lblGrootteNotepadText', 'notepadSizeLabelText');
    setText('lblNotepadTextAlign', 'notepadTextAlignLabel');
    setText('optTextAlignLeft', 'textAlignLeft');
    setText('optTextAlignCenter', 'textAlignCenter');
    setText('optTextAlignRight', 'textAlignRight');
    setText('download-notepad', 'downloadNotepadText');

    setText('lblContextMenuGroup', 'lblContextMenuGroup');
    setText('lblContextMenuEnable', 'contextMenuEnableLabel');
    setText('lblNotepadAddPosition', 'notepadAddPosLabel');

    setText('bewaar-favoriet', 'saveFavoritesText');
    setText('herstel-favoriet', 'restoreFavoritesText');
    setText('herstel-standaard', 'defaultSettingsText');
}

function updateModeBadge(mode) {
    if (!activeModeBadge) return;
    activeModeBadge.textContent = chrome.i18n.getMessage(
        mode === 'analog' ? 'activeSchemeAnalog' : 'activeSchemeDigital'
    );
}

function updateToggleButtonTexts() {
    if (toggleContextMenuKnop) {
        toggleContextMenuKnop.textContent = isContextMenuEnabled
            ? chrome.i18n.getMessage('contextMenuOnText')
            : chrome.i18n.getMessage('contextMenuOffText');
    }
    if (toggleNotepadAddPositionKnop) {
        toggleNotepadAddPositionKnop.textContent = addAtTop
            ? chrome.i18n.getMessage('notepadPositionTopText')
            : chrome.i18n.getMessage('notepadPositionBottomText');
    }
}

function applySchemaInputs(schema) {
    const kleuren = { ...standaardKleurenschemas.digital, ...(schema || {}) };
    if (klokPositieSelect) klokPositieSelect.value = kleuren.klokPositie || standaardInstellingen.klokPositie;
    if (grootteTijdInput) grootteTijdInput.value = kleuren.grootteTijd;
    if (weergaveGrootteTijd) weergaveGrootteTijd.textContent = `${kleuren.grootteTijd}em`;
    if (kleurTijdInput) kleurTijdInput.value = kleuren.kleurTijd;
    if (kleurDatumInput) kleurDatumInput.value = kleuren.kleurDatum;
    if (kleurBatterijInput) kleurBatterijInput.value = kleuren.kleurBatterij;
    if (kleurNotepadInput) kleurNotepadInput.value = kleuren.kleurNotepad;
    if (achtergrondKleurInput) achtergrondKleurInput.value = kleuren.achtergrondKleur;
    if (achtergrondElementenKleurInput) achtergrondElementenKleurInput.value = kleuren.achtergrondElementenKleur;
    if (iconColorPicker) iconColorPicker.value = kleuren.iconColor;
}

function applySettingsToForm(settings) {
    updateFlatpickrTheme();
    klokWeergave = settings.klokWeergave === 'analog' ? 'analog' : 'digital';
    if (klokWeergaveSelect) klokWeergaveSelect.value = klokWeergave;
    updateModeBadge(klokWeergave);

    kleurenschemas = normalizeKleurenschemas(settings.kleurenschemas, extractKleurenFromSettings(settings), klokWeergave);
    applySchemaInputs(kleurenschemas[klokWeergave] || standaardKleurenschemas[klokWeergave]);

    if (toggleSecondenInput) toggleSecondenInput.checked = Boolean(settings.toonSeconden);
    if (toggleDatumInput) toggleDatumInput.checked = Boolean(settings.isDatumVisible);
    if (toggleDagNaamInput) toggleDagNaamInput.checked = Boolean(settings.showDayOfWeek);
    if (toggleJaarInput) toggleJaarInput.checked = Boolean(settings.showYear);
    if (toggleBatterijInput) toggleBatterijInput.checked = Boolean(settings.toonBatterij);

    if (fontTijdInput) fontTijdInput.value = settings.fontTijd;
    if (grootteTijdInput) grootteTijdInput.value = settings.grootteTijd;
    if (weergaveGrootteTijd) weergaveGrootteTijd.textContent = `${settings.grootteTijd}em`;
    if (paddingBovenTijdInput) paddingBovenTijdInput.value = settings.paddingBovenTijd;
    if (weergavePaddingBovenTijd) weergavePaddingBovenTijd.textContent = `${settings.paddingBovenTijd}px`;
    if (paddingOnderTijdInput) paddingOnderTijdInput.value = settings.paddingOnderTijd;
    if (weergavePaddingOnderTijd) weergavePaddingOnderTijd.textContent = `${settings.paddingOnderTijd}px`;

    if (fontDatumInput) fontDatumInput.value = settings.fontDatum;
    if (grootteDatumInput) grootteDatumInput.value = settings.grootteDatum;
    if (weergaveGrootteDatum) weergaveGrootteDatum.textContent = `${settings.grootteDatum}em`;
    if (paddingOnderDatumInput) paddingOnderDatumInput.value = settings.paddingOnderDatum;
    if (weergavePaddingOnderDatum) weergavePaddingOnderDatum.textContent = `${settings.paddingOnderDatum}px`;

    if (fontBatterijInput) fontBatterijInput.value = settings.fontBatterij;
    if (grootteBatterijInput) grootteBatterijInput.value = settings.grootteBatterij;
    if (weergaveGrootteBatterij) weergaveGrootteBatterij.textContent = `${settings.grootteBatterij}em`;
    if (breedteBatterijInput) breedteBatterijInput.value = settings.breedteBatterij;
    if (weergaveBreedteBatterij) weergaveBreedteBatterij.textContent = settings.breedteBatterij;
    if (paddingOnderBatterijInput) paddingOnderBatterijInput.value = settings.paddingOnderBatterij;
    if (weergavePaddingOnderBatterij) weergavePaddingOnderBatterij.textContent = `${settings.paddingOnderBatterij}px`;

    if (notepadTextAlignSelect) notepadTextAlignSelect.value = settings.notepadTextAlign;
    if (fontNotepadInput) fontNotepadInput.value = settings.fontNotepad;
    if (grootteNotepadInput) grootteNotepadInput.value = settings.grootteNotepad;
    if (weergaveGrootteNotepad) weergaveGrootteNotepad.textContent = `${settings.grootteNotepad}em`;

    isContextMenuEnabled = settings.isContextMenuEnabled;
    addAtTop = settings.addAtTop;
    updateToggleButtonTexts();

    for (let i = 1; i <= 2; i++) {
        const alarm = settings[`alarm${i}Settings`];
        const timeInput = document.getElementById(`alarm-tijd-${i}`);
        if (timeInput && timeInput._flatpickr) {
            timeInput._flatpickr.setDate(alarm.time, false);
        }
        document.getElementById(`alarm-toggle-${i}`).checked = alarm.enabled;
        document.getElementById(`alarm-geluid-${i}`).value = alarm.sound;
        document.getElementById(`alarm-duur-${i}`).value = alarm.duration;
    }
}

async function laadInstellingen() {
    const opgeslagenInstellingen = await chrome.storage.local.get(standaardInstellingen);
    const hadCompleteKleurenschemas = Boolean(
        opgeslagenInstellingen.kleurenschemas?.digital?.klokPositie &&
        opgeslagenInstellingen.kleurenschemas?.analog?.klokPositie
    );
    applySettingsToForm(opgeslagenInstellingen);
    if (!hadCompleteKleurenschemas) {
        await chrome.storage.local.set({ kleurenschemas });
    }
    updateStorageUsage();
}

function updateStorageUsage() {
    if (!storageText || !storageBarFill) return;
    chrome.storage.local.getBytesInUse(null, (bytes) => {
        const quota = 5 * 1024 * 1024;
        const percentage = (bytes / quota) * 100;
        const mbUsed = (bytes / (1024 * 1024)).toFixed(2);

        storageText.textContent = `${chrome.i18n.getMessage('storageUsedLabel') || 'Storage used'}: ${mbUsed}MB / 5.00MB`;
        storageBarFill.style.width = `${Math.min(percentage, 100)}%`;

        storageBarFill.classList.remove('warning', 'critical');
        if (percentage > 90) {
            storageBarFill.classList.add('critical');
        } else if (percentage > 70) {
            storageBarFill.classList.add('warning');
        }
    });
}

function showStatusMessage(message) {
    if (!statusMessageElement) return;
    if (statusMessageTimeoutId) clearTimeout(statusMessageTimeoutId);
    statusMessageElement.textContent = message;
    statusMessageElement.classList.add('visible');
    statusMessageTimeoutId = setTimeout(() => {
        statusMessageElement.classList.remove('visible');
    }, 2500);
}

async function saveAlarmSetting(alarmNum, key, value) {
    const alarmSettingsKey = `alarm${alarmNum}Settings`;
    const data = await chrome.storage.local.get(alarmSettingsKey);
    const existingSettings = data[alarmSettingsKey] || {};
    const completeSettings = { ...standaardInstellingen[alarmSettingsKey], ...existingSettings };
    const newSettings = { ...completeSettings, [key]: value };
    await chrome.storage.local.set({ [alarmSettingsKey]: newSettings });

    const alarmName = `alarm-${alarmNum}`;
    if (newSettings.enabled) {
        const [hours, minutes] = newSettings.time.split(':');
        const now = new Date();
        const alarmTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0, 0);
        if (alarmTime <= now) {
            alarmTime.setDate(alarmTime.getDate() + 1);
        }
        chrome.runtime.sendMessage({ action: 'set-alarm', alarmName, when: alarmTime.getTime() });
    } else {
        chrome.runtime.sendMessage({ action: 'clear-alarm', alarmName });
    }
}

async function saveWeergaveSetting(key, value) {
    const mode = klokWeergave === 'analog' ? 'analog' : 'digital';
    if (!kleurenschemas) {
        kleurenschemas = normalizeKleurenschemas(null);
    }
    kleurenschemas[mode][key] = value;
    await chrome.storage.local.set({
        [key]: value,
        kleurenschemas
    });
    if (key === 'iconColor') {
        chrome.runtime.sendMessage({ action: 'redraw-icon' });
    }
}

async function setKlokWeergave(mode) {
    klokWeergave = mode === 'analog' ? 'analog' : 'digital';
    if (klokWeergaveSelect) klokWeergaveSelect.value = klokWeergave;
    updateModeBadge(klokWeergave);
    if (!kleurenschemas) {
        kleurenschemas = normalizeKleurenschemas(null);
    }
    const actiefSchema = kleurenschemas[klokWeergave] || standaardKleurenschemas[klokWeergave];
    applySchemaInputs(actiefSchema);
    await chrome.storage.local.set({
        klokWeergave,
        ...actiefSchema,
        kleurenschemas
    });
    chrome.runtime.sendMessage({ action: 'redraw-icon' });
}

async function bewaarFavorieteInstellingen() {
    const { isDatumVisible, showYear, toonSeconden, showDayOfWeek, toonBatterij } = await chrome.storage.local.get({
        isDatumVisible: standaardInstellingen.isDatumVisible,
        showYear: standaardInstellingen.showYear,
        toonSeconden: standaardInstellingen.toonSeconden,
        showDayOfWeek: standaardInstellingen.showDayOfWeek,
        toonBatterij: standaardInstellingen.toonBatterij
    });
    const huidigeInstellingen = {
        klokWeergave,
        kleurenschemas: normalizeKleurenschemas(kleurenschemas),
        iconColor: iconColorPicker ? iconColorPicker.value : standaardInstellingen.iconColor,
        toonSeconden,
        isDatumVisible,
        showDayOfWeek,
        showYear,
        toonBatterij,
        fontTijd: fontTijdInput.value,
        grootteTijd: parseFloat(grootteTijdInput.value),
        paddingOnderTijd: parseInt(paddingOnderTijdInput.value, 10),
        paddingBovenTijd: parseInt(paddingBovenTijdInput.value, 10),
        kleurTijd: kleurTijdInput.value,
        fontDatum: fontDatumInput.value,
        grootteDatum: parseFloat(grootteDatumInput.value),
        paddingOnderDatum: parseInt(paddingOnderDatumInput.value, 10),
        kleurDatum: kleurDatumInput.value,
        fontBatterij: fontBatterijInput.value,
        kleurBatterij: kleurBatterijInput.value,
        grootteBatterij: parseFloat(grootteBatterijInput.value),
        breedteBatterij: parseFloat(breedteBatterijInput.value),
        paddingOnderBatterij: parseInt(paddingOnderBatterijInput.value, 10),
        achtergrondElementenKleur: achtergrondElementenKleurInput.value,
        achtergrondKleur: achtergrondKleurInput.value,
        klokPositie: klokPositieSelect.value,
        notepadTextAlign: notepadTextAlignSelect.value,
        fontNotepad: fontNotepadInput.value,
        grootteNotepad: parseFloat(grootteNotepadInput.value),
        kleurNotepad: kleurNotepadInput.value,
        alarm1Settings: {
            enabled: document.getElementById('alarm-toggle-1').checked,
            time: document.getElementById('alarm-tijd-1').value,
            sound: document.getElementById('alarm-geluid-1').value,
            duration: parseInt(document.getElementById('alarm-duur-1').value, 10)
        },
        alarm2Settings: {
            enabled: document.getElementById('alarm-toggle-2').checked,
            time: document.getElementById('alarm-tijd-2').value,
            sound: document.getElementById('alarm-geluid-2').value,
            duration: parseInt(document.getElementById('alarm-duur-2').value, 10)
        }
    };
    await chrome.storage.local.set({ favorieteInstellingen: huidigeInstellingen });
    showStatusMessage(chrome.i18n.getMessage('alertFavoriteSaved'));
}

async function herstelStandaardInstellingen() {
    if (!confirm(chrome.i18n.getMessage('confirmResetAll') || 'Reset all settings and notes to default?')) {
        return;
    }
    const defaultSettings = {
        ...standaardInstellingen,
        kleurenschemas: normalizeKleurenschemas(null)
    };
    await chrome.storage.local.set(defaultSettings);
    chrome.runtime.sendMessage({ action: 'redraw-icon' });
    await laadInstellingen();
}

async function herstelFavorieteInstellingen() {
    const { favorieteInstellingen, notes, activeNoteId } = await chrome.storage.local.get({
        favorieteInstellingen: null,
        notes: standaardInstellingen.notes,
        activeNoteId: standaardInstellingen.activeNoteId
    });
    if (!favorieteInstellingen) {
        showStatusMessage(chrome.i18n.getMessage('alertNoFavoriteFound'));
        return;
    }

    const settingsToApply = { ...standaardInstellingen, ...favorieteInstellingen, notes, activeNoteId };
    if (!favorieteInstellingen.kleurenschemas) {
        const favMode = settingsToApply.klokWeergave === 'analog' ? 'analog' : 'digital';
        const mergedSchemas = normalizeKleurenschemas(kleurenschemas);
        mergedSchemas[favMode] = {
            ...mergedSchemas[favMode],
            ...extractKleurenFromSettings(settingsToApply)
        };
        settingsToApply.kleurenschemas = mergedSchemas;
    }
    const activeMode = settingsToApply.klokWeergave === 'analog' ? 'analog' : 'digital';
    const activeSchema = settingsToApply.kleurenschemas[activeMode] || standaardKleurenschemas[activeMode];
    await chrome.storage.local.set({ ...settingsToApply, ...activeSchema });
    chrome.runtime.sendMessage({ action: 'redraw-icon' });
    await laadInstellingen();
    showStatusMessage(chrome.i18n.getMessage('alertFavoriteRestored'));
}

async function downloadActiveNotepad() {
    const { notes, activeNoteId } = await chrome.storage.local.get({
        notes: standaardInstellingen.notes,
        activeNoteId: standaardInstellingen.activeNoteId
    });
    const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0];
    const content = activeNote ? activeNote.content : '';

    if ('showSaveFilePicker' in window) {
        try {
            const handle = await window.showSaveFilePicker({
                suggestedName: 'notepad.txt',
                types: [{
                    description: 'Text file',
                    accept: { 'text/plain': ['.txt'] }
                }]
            });
            const writable = await handle.createWritable();
            await writable.write(content);
            await writable.close();
            return;
        } catch (err) {
            if (err.name === 'AbortError') return;
            console.error('File System Access API failed, falling back to download:', err);
        }
    }

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'notepad.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function bindRangeSetting(input, key, displayEl, unit, isInt = false) {
    if (!input) return;
    input.addEventListener('input', async (e) => {
        const value = isInt ? parseInt(e.target.value, 10) : parseFloat(e.target.value);
        if (displayEl) displayEl.textContent = `${value}${unit}`;
        await chrome.storage.local.set({ [key]: value });
    });
}

function setupEventListeners() {
    if (klokWeergaveSelect) {
        klokWeergaveSelect.addEventListener('change', (e) => setKlokWeergave(e.target.value));
    }
    if (klokPositieSelect) {
        klokPositieSelect.addEventListener('input', (e) => saveWeergaveSetting('klokPositie', e.target.value));
    }

    const toggleMappings = [
        [toggleSecondenInput, 'toonSeconden'],
        [toggleDatumInput, 'isDatumVisible'],
        [toggleDagNaamInput, 'showDayOfWeek'],
        [toggleJaarInput, 'showYear'],
        [toggleBatterijInput, 'toonBatterij']
    ];
    toggleMappings.forEach(([input, key]) => {
        if (input) {
            input.addEventListener('change', (e) => chrome.storage.local.set({ [key]: e.target.checked }));
        }
    });

    if (fontTijdInput) fontTijdInput.addEventListener('input', (e) => chrome.storage.local.set({ fontTijd: e.target.value }));
    // grootteTijd is per-weergave (digital/analog): opslaan in het actieve schema,
    // zodat de waarde meeswitcht tussen analoog en digitaal.
    if (grootteTijdInput) {
        grootteTijdInput.addEventListener('input', async (e) => {
            const value = parseFloat(e.target.value);
            if (weergaveGrootteTijd) weergaveGrootteTijd.textContent = `${value}em`;
            await saveWeergaveSetting('grootteTijd', value);
        });
    }
    bindRangeSetting(paddingBovenTijdInput, 'paddingBovenTijd', weergavePaddingBovenTijd, 'px', true);
    bindRangeSetting(paddingOnderTijdInput, 'paddingOnderTijd', weergavePaddingOnderTijd, 'px', true);

    if (fontDatumInput) fontDatumInput.addEventListener('input', (e) => chrome.storage.local.set({ fontDatum: e.target.value }));
    bindRangeSetting(grootteDatumInput, 'grootteDatum', weergaveGrootteDatum, 'em');
    bindRangeSetting(paddingOnderDatumInput, 'paddingOnderDatum', weergavePaddingOnderDatum, 'px', true);

    if (fontBatterijInput) fontBatterijInput.addEventListener('input', (e) => chrome.storage.local.set({ fontBatterij: e.target.value }));
    bindRangeSetting(grootteBatterijInput, 'grootteBatterij', weergaveGrootteBatterij, 'em');
    bindRangeSetting(breedteBatterijInput, 'breedteBatterij', weergaveBreedteBatterij, '');
    bindRangeSetting(paddingOnderBatterijInput, 'paddingOnderBatterij', weergavePaddingOnderBatterij, 'px', true);

    if (notepadTextAlignSelect) notepadTextAlignSelect.addEventListener('input', (e) => chrome.storage.local.set({ notepadTextAlign: e.target.value }));
    if (fontNotepadInput) fontNotepadInput.addEventListener('input', (e) => chrome.storage.local.set({ fontNotepad: e.target.value }));
    bindRangeSetting(grootteNotepadInput, 'grootteNotepad', weergaveGrootteNotepad, 'em');

    const colorMappings = [
        [kleurTijdInput, 'kleurTijd'],
        [kleurDatumInput, 'kleurDatum'],
        [kleurBatterijInput, 'kleurBatterij'],
        [kleurNotepadInput, 'kleurNotepad'],
        [achtergrondKleurInput, 'achtergrondKleur'],
        [achtergrondElementenKleurInput, 'achtergrondElementenKleur'],
        [iconColorPicker, 'iconColor']
    ];
    colorMappings.forEach(([input, key]) => {
        if (input) {
            input.addEventListener('input', (e) => saveWeergaveSetting(key, e.target.value));
        }
    });

    if (toggleContextMenuKnop) {
        toggleContextMenuKnop.addEventListener('click', async () => {
            isContextMenuEnabled = !isContextMenuEnabled;
            updateToggleButtonTexts();
            await chrome.storage.local.set({ isContextMenuEnabled });
        });
    }
    if (toggleNotepadAddPositionKnop) {
        toggleNotepadAddPositionKnop.addEventListener('click', async () => {
            addAtTop = !addAtTop;
            updateToggleButtonTexts();
            await chrome.storage.local.set({ addAtTop });
        });
    }
    if (downloadNotepadKnop) {
        downloadNotepadKnop.addEventListener('click', downloadActiveNotepad);
    }

    if (bewaarFavorietKnop) bewaarFavorietKnop.addEventListener('click', bewaarFavorieteInstellingen);
    if (herstelFavorietKnop) herstelFavorietKnop.addEventListener('click', herstelFavorieteInstellingen);
    if (herstelStandaardKnop) herstelStandaardKnop.addEventListener('click', herstelStandaardInstellingen);

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateFlatpickrTheme);

    chrome.storage.onChanged.addListener(async (changes, area) => {
        if (area !== 'local') return;
        if (changes.notes) {
            updateStorageUsage();
        }
        if (changes.klokWeergave || changes.kleurenschemas || changes.klokPositie || changes.notepadTextAlign) {
            const latest = await chrome.storage.local.get(standaardInstellingen);
            applySettingsToForm(latest);
        }
    });
}

async function initializeSettings() {
    initializeDOMReferences();
    setupTabs();
    applyTranslations();
    await laadInstellingen();
    setupEventListeners();
}

document.addEventListener('DOMContentLoaded', initializeSettings);
