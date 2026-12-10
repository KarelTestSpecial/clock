
// Globale DOM Element Referenties (na DOMContentLoaded)
let tijdElement, tijdDigitaalElement, tijdAnaloogElement, klokMarkeringenGroup, wijzerUur, wijzerMinuut, wijzerSeconde;
let datumElement, toonInstellingenKnop, batterijStatusElement, stopAlarmKnop;
let klokContainer, notepadContainer, notepadArea, toggleNotepadKnop;
let quickAlignBtn, startScreensaverKnop, statusMessageElement;
let snelIcoontjes;
let tabsList, addNoteBtn, helpBtn, helpModal, closeModalBtn;

// Globale status- en timer-variabelen
let toonSeconden, toonBatterij, showDayOfWeek, showYear, currentLocale, klokWeergave;
let isScreensaverActive = false;
let screensaverAnimationTimeout = null;
let statusMessageTimeoutId = null;
let windowResizeTimer = null;
let clockInterval = null;
let notes = [];
let activeNoteId = null;
let kleurenschemas = null;
let faviconLink = null;
let faviconLastKey = '';

function initializeDOMReferences() {
    tijdElement = document.getElementById('tijd');
    tijdDigitaalElement = document.getElementById('tijd-digitaal');
    tijdAnaloogElement = document.getElementById('tijd-analoog');
    klokMarkeringenGroup = document.getElementById('klok-markeringen');
    wijzerUur = document.getElementById('wijzer-uur');
    wijzerMinuut = document.getElementById('wijzer-minuut');
    wijzerSeconde = document.getElementById('wijzer-seconde');
    snelIcoontjes = document.getElementById('snel-icoontjes');
    datumElement = document.getElementById('datum');
    faviconLink = document.getElementById('klok-favicon');
    batterijStatusElement = document.getElementById('batterij-status');
    klokContainer = document.getElementById('klok-container');
    statusMessageElement = document.getElementById('status-message');

    // Knoppen
    toggleNotepadKnop = document.getElementById('toggle-notepad');
    toonInstellingenKnop = document.getElementById('toon-instellingen');
    startScreensaverKnop = document.getElementById('start-screensaver');
    stopAlarmKnop = document.getElementById('stop-alarm');

    // Kladblok
    notepadContainer = document.getElementById('notepad-container');
    notepadArea = document.getElementById('notepad-area');
    tabsList = document.getElementById('tabs-list');
    addNoteBtn = document.getElementById('add-note-btn');
    quickAlignBtn = document.getElementById('quick-align-btn');
    helpBtn = document.getElementById('help-btn');
    helpModal = document.getElementById('help-modal');
    closeModalBtn = document.querySelector('.close-modal');
}

function applyTranslations() {
    currentLocale = chrome.i18n.getMessage('dateLocale');
    document.documentElement.lang = chrome.i18n.getUILanguage().split('-')[0];
    document.getElementById('htmlPageTitle').textContent = chrome.i18n.getMessage('htmlPageTitle');
    if (toggleNotepadKnop) toggleNotepadKnop.title = chrome.i18n.getMessage('toggleNotepadText');
    if (toonInstellingenKnop) toonInstellingenKnop.title = chrome.i18n.getMessage('toggleSettingsText');
    if (startScreensaverKnop) startScreensaverKnop.title = chrome.i18n.getMessage('startScreensaverText');
    stopAlarmKnop.textContent = chrome.i18n.getMessage('stopAlarmText');
    if (notepadArea) notepadArea.placeholder = chrome.i18n.getMessage('notepadPlaceholder');

    // Help Button & Modal i18n
    if (helpBtn) helpBtn.title = chrome.i18n.getMessage('helpButtonTooltip');
    if (document.getElementById('helpModalTitle')) {
        document.getElementById('helpModalTitle').textContent = chrome.i18n.getMessage('helpModalTitle');
    }
    const helpModalBody = document.getElementById('helpModalBody');
    if (helpModalBody) {
        helpModalBody.innerHTML = `
            <div class="shortcut-list">
                <div class="shortcut-item">
                    <span class="shortcut-key">Alt + E</span>
                    <span class="shortcut-desc">${chrome.i18n.getMessage('helpDescAltE')}</span>
                </div>
                <div class="shortcut-item">
                    <span class="shortcut-key">Alt + R</span>
                    <span class="shortcut-desc">${chrome.i18n.getMessage('helpDescAltR')}</span>
                </div>
                <div class="shortcut-item">
                    <span class="shortcut-key">Alt + 1..9</span>
                    <span class="shortcut-desc">${chrome.i18n.getMessage('helpDescAlt19')}</span>
                </div>
                <div class="shortcut-item">
                    <span class="shortcut-key">Alt + ← / →</span>
                    <span class="shortcut-desc">${chrome.i18n.getMessage('helpDescArrows')}</span>
                </div>
            </div>
            <div class="help-tip">
                ${chrome.i18n.getMessage('helpTipText')}
            </div>
        `;
    }
}

function setKlokLayout(positie) {
    const notepadOpen = document.body.classList.contains('notepad-open');
    document.body.className = '';
    if (notepadOpen) {
        document.body.classList.add('notepad-open');
    }
    if (positie) {
        document.body.classList.add(`position-${positie}`);
    } else {
        document.body.classList.add(`position-${standaardInstellingen.klokPositie}`);
    }
}

function buildAnalogClockTicks() {
    if (!klokMarkeringenGroup || klokMarkeringenGroup.childElementCount > 0) return;
    const svgNs = 'http://www.w3.org/2000/svg';
    for (let i = 0; i < 60; i++) {
        const isHour = i % 5 === 0;
        const isQuarter = i % 15 === 0;
        const outerR = 43;
        const innerR = isQuarter ? 35 : isHour ? 37 : 40.5;
        const line = document.createElementNS(svgNs, 'line');
        line.setAttribute('x1', '50');
        line.setAttribute('y1', String(50 - outerR));
        line.setAttribute('x2', '50');
        line.setAttribute('y2', String(50 - innerR));
        line.setAttribute('transform', `rotate(${i * 6} 50 50)`);
        line.setAttribute(
            'class',
            isHour
                ? (isQuarter ? 'klok-markering-uur klok-markering-kwartier' : 'klok-markering-uur')
                : 'klok-markering-minuut'
        );
        klokMarkeringenGroup.appendChild(line);
    }
}

function applyKlokWeergave(mode) {
    const weergave = mode === 'analog' ? 'analog' : 'digital';
    klokWeergave = weergave;
    if (tijdDigitaalElement) {
        tijdDigitaalElement.classList.toggle('hidden', weergave === 'analog');
    }
    if (tijdAnaloogElement) {
        tijdAnaloogElement.classList.toggle('hidden', weergave !== 'analog');
    }
}

function applyKleurenschema(schema) {
    const kleuren = { ...standaardKleurenschemas.digital, ...(schema || {}) };
    const positie = kleuren.klokPositie || standaardInstellingen.klokPositie;
    setKlokLayout(positie);
    document.body.style.backgroundColor = kleuren.achtergrondKleur;
    if (tijdElement) tijdElement.style.color = kleuren.kleurTijd;
    if (datumElement) datumElement.style.color = kleuren.kleurDatum;
    if (batterijStatusElement) batterijStatusElement.style.color = kleuren.kleurBatterij;
    if (notepadArea) {
        notepadArea.style.backgroundColor = kleuren.achtergrondElementenKleur;
        notepadArea.style.color = kleuren.kleurNotepad;
    }
}

async function setKlokWeergave(mode) {
    applyKlokWeergave(mode);
    if (!kleurenschemas) {
        kleurenschemas = normalizeKleurenschemas(null);
    }
    const actiefSchema = kleurenschemas[klokWeergave] || standaardKleurenschemas[klokWeergave];
    applyKleurenschema(actiefSchema);
    await updateKlok();
    await chrome.storage.local.set({
        klokWeergave,
        ...actiefSchema,
        kleurenschemas
    });
    chrome.runtime.sendMessage({ action: 'redraw-icon' });
}

function applyAllSettings(settings) {
    applyKlokWeergave(settings.klokWeergave);
    kleurenschemas = normalizeKleurenschemas(settings.kleurenschemas, extractKleurenFromSettings(settings), klokWeergave);
    const actiefSchema = kleurenschemas[klokWeergave] || standaardKleurenschemas[klokWeergave];

    toonSeconden = settings.toonSeconden;
    toonBatterij = settings.toonBatterij;
    showDayOfWeek = settings.showDayOfWeek;
    showYear = settings.showYear;

    if (tijdElement) {
        tijdElement.style.fontFamily = settings.fontTijd;
        tijdElement.style.fontSize = settings.grootteTijd + 'em';
        // Space below the digits is a margin (not padding) so that negative
        // values are possible: this allows closing the gap to the date.
        tijdElement.style.paddingBottom = '';
        tijdElement.style.marginBottom = settings.paddingOnderTijd + 'px';
        // Analoog: de wijzerplaatrand (r=46 + halve streek) zit 2,9% van de
        // SVG-hoogte binnen de box. Bij een bovenpositie de marge zo kiezen dat
        // die rand de vensterrand precies raakt; bij andere posities nooit
        // negatief, anders schuift de plaat over de containerrand heen.
        let bovemarge = settings.paddingBovenTijd;
        if (klokWeergave === 'analog') {
            const isBoven = (actiefSchema.klokPositie || '').startsWith('top');
            bovemarge = isBoven && tijdAnaloogElement
                ? -0.029 * tijdAnaloogElement.clientHeight + Math.max(0, settings.paddingBovenTijd)
                : Math.max(0, settings.paddingBovenTijd);
        }
        tijdElement.style.marginTop = bovemarge + 'px';
    }
    if (snelIcoontjes) {
        // De icoontjes naast de cijfers staan in em: zo schalen ze mee
        // met de klokgrootte zonder dat de cijfers zelf veranderen.
        snelIcoontjes.style.fontSize = settings.grootteTijd + 'em';
    }
    if (datumElement) {
        datumElement.style.fontFamily = settings.fontDatum;
        datumElement.style.fontSize = settings.grootteDatum + 'em';
        datumElement.style.paddingBottom = settings.paddingOnderDatum + 'px';
    }
    if (batterijStatusElement) {
        batterijStatusElement.style.fontFamily = settings.fontBatterij;
        batterijStatusElement.style.fontSize = settings.grootteBatterij + 'em';
        batterijStatusElement.style.paddingBottom = settings.paddingOnderBatterij + 'px';
        batterijStatusElement.style.transform = `scaleX(${settings.breedteBatterij})`;
    }

    applyKleurenschema(actiefSchema);
}

function applyNotepadVisualSettings(settings) {
    if (notepadArea) {
        notepadArea.style.textAlign = settings.notepadTextAlign;
        notepadArea.style.fontFamily = settings.fontNotepad;
        notepadArea.style.fontSize = settings.grootteNotepad + 'em';
        updateQuickAlignButtonIcon(settings.notepadTextAlign);
    }
}

function applyNotepadSettings(settings) {
    if (notepadArea) {
        const activeNote = (settings.notes || notes).find(n => n.id === (settings.activeNoteId || activeNoteId));
        notepadArea.value = activeNote ? activeNote.content : '';
    }
    applyNotepadVisualSettings(settings);
    renderTabs();
}

function updateQuickAlignButtonIcon(alignment) {
    if (!quickAlignBtn) return;
    const icons = {
        'left': '⇐',
        'center': '≡',
        'right': '⇒'
    };
    quickAlignBtn.textContent = icons[alignment] || '≡';
}

function applyDatumVisibility(isVisible) {
    if (datumElement) {
        datumElement.style.display = isVisible ? 'block' : 'none';
    }
}

async function laadInstellingen() {
    const opgeslagenInstellingen = await chrome.storage.local.get(standaardInstellingen);
    const hadCompleteKleurenschemas = Boolean(
        opgeslagenInstellingen.kleurenschemas?.digital?.klokPositie &&
        opgeslagenInstellingen.kleurenschemas?.analog?.klokPositie
    );
    applyAllSettings(opgeslagenInstellingen);
    if (!hadCompleteKleurenschemas) {
        await chrome.storage.local.set({ kleurenschemas });
    }
    applyDatumVisibility(opgeslagenInstellingen.isDatumVisible);
    applyBatteryVisibility(opgeslagenInstellingen.toonBatterij);
    await migrateNotepadData(opgeslagenInstellingen);
    applyNotepadSettings(opgeslagenInstellingen);
    await updateActualNotepadVisibility();
}

async function migrateNotepadData(opgeslagenInstellingen) {
    let changed = false;
    // Migrate old notepadContent to notes array
    if (opgeslagenInstellingen.notepadContent !== undefined && opgeslagenInstellingen.notepadContent !== '') {
        const oldContent = opgeslagenInstellingen.notepadContent;
        notes = [{ id: 'migrated', title: 'Note 1', content: oldContent }];
        activeNoteId = 'migrated';
        // Clear old content to avoid repeat migration
        await chrome.storage.local.remove('notepadContent');
        changed = true;
    } else {
        notes = opgeslagenInstellingen.notes || standaardInstellingen.notes;
        activeNoteId = opgeslagenInstellingen.activeNoteId || standaardInstellingen.activeNoteId;
    }

    // Ensure we have at least one note
    if (!notes || notes.length === 0) {
        notes = [{ id: 'default', title: 'Note 1', content: '' }];
        activeNoteId = 'default';
        changed = true;
    }

    // Ensure activeNoteId points to a valid note
    if (!notes.find(n => n.id === activeNoteId)) {
        activeNoteId = notes[0].id;
        changed = true;
    }

    if (changed) {
        await chrome.storage.local.set({ notes, activeNoteId });
    }
}

function renderTabs() {
    if (!tabsList) return;
    tabsList.innerHTML = '';
    notes.forEach(note => {
        const tab = document.createElement('div');
        tab.className = `notepad-tab${note.id === activeNoteId ? ' active' : ''}`;
        tab.dataset.id = note.id;

        const titleSpan = document.createElement('span');
        titleSpan.textContent = note.title || 'Untitled';
        tab.appendChild(titleSpan);

        const deleteBtn = document.createElement('span');
        deleteBtn.className = 'delete-tab';
        deleteBtn.innerHTML = '&times;';
        deleteBtn.title = chrome.i18n.getMessage('deleteNoteTooltip') || 'Delete Note';
        deleteBtn.onclick = (e) => {
            e.stopPropagation();
            deleteNote(note.id);
        };
        tab.appendChild(deleteBtn);

        tab.onclick = () => switchNote(note.id);
        tab.ondblclick = () => renameNote(note.id);

        tabsList.appendChild(tab);
    });
}

async function switchNote(id) {
    if (id === activeNoteId) return;
    
    // Save current content first
    const currentNote = notes.find(n => n.id === activeNoteId);
    if (currentNote && notepadArea) {
        currentNote.content = notepadArea.value;
    }

    activeNoteId = id;
    const newNote = notes.find(n => n.id === activeNoteId);
    if (notepadArea) {
        notepadArea.value = newNote ? newNote.content : '';
    }

    renderTabs();
    await chrome.storage.local.set({ notes, activeNoteId });
}

async function addNote() {
    const newId = Date.now().toString();
    const newNote = {
        id: newId,
        title: `Note ${notes.length + 1}`,
        content: ''
    };
    
    // Save current active note content
    const currentNote = notes.find(n => n.id === activeNoteId);
    if (currentNote && notepadArea) {
        currentNote.content = notepadArea.value;
    }

    notes.push(newNote);
    activeNoteId = newId;
    
    if (notepadArea) notepadArea.value = '';
    
    renderTabs();
    await chrome.storage.local.set({ notes, activeNoteId });
}

async function deleteNote(id) {
    if (notes.length <= 1) {
        showStatusMessage(chrome.i18n.getMessage('errorCannotDeleteLastNote') || 'Cannot delete the last note.');
        return;
    }

    if (!confirm(chrome.i18n.getMessage('confirmDeleteNote') || 'Delete this note?')) return;

    notes = notes.filter(n => n.id !== id);
    if (activeNoteId === id) {
        activeNoteId = notes[0].id;
        if (notepadArea) notepadArea.value = notes[0].content;
    }

    renderTabs();
    await chrome.storage.local.set({ notes, activeNoteId });
}

function renameNote(id) {
    const note = notes.find(n => n.id === id);
    if (!note) return;

    const newTitle = prompt(chrome.i18n.getMessage('promptRenameNote') || 'Enter new title:', note.title);
    if (newTitle !== null && newTitle.trim() !== '') {
        note.title = newTitle.trim();
        renderTabs();
        chrome.storage.local.set({ notes });
    }
}


// Titelbalk-icoon van het venster = favicon van deze pagina. Teken er een
// dynamisch klokje in, identiek aan het toolbar-icoon (background.js).
function updateFaviconClock(nu) {
    if (!faviconLink) return;
    // Transparante achtergrond: de titelbalkkleur schijnt er exact doorheen.
    // Wijzers contrasteren met de balk: donkere modus = ingestelde iconColor
    // (zoals de toolbar), lichte modus = donker grijs.
    const donkereModus = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const iconColor = donkereModus
        ? (kleurenschemas?.[klokWeergave]?.iconColor || '#FFFFFF')
        : '#202124';
    const sleutel = `${nu.getHours()}:${nu.getMinutes()}|${iconColor}`;
    if (sleutel === faviconLastKey) return;
    faviconLastKey = sleutel;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const minutes = nu.getMinutes();
    const minuteAngle = (minutes / 60) * 2 * Math.PI - Math.PI / 2;
    const hourAngle = ((nu.getHours() % 12 + minutes / 60) / 12) * 2 * Math.PI - Math.PI / 2;
    ctx.strokeStyle = iconColor;
    ctx.fillStyle = iconColor;
    ctx.lineCap = 'round';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(64 + Math.cos(hourAngle) * 36, 64 + Math.sin(hourAngle) * 36);
    ctx.stroke();
    ctx.lineWidth = 6;
    const afstandRand = Math.min(64 / Math.abs(Math.cos(minuteAngle)), 64 / Math.abs(Math.sin(minuteAngle)));
    const lengte = afstandRand - 3;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(64 + Math.cos(minuteAngle) * lengte, 64 + Math.sin(minuteAngle) * lengte);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(64, 64, 4, 0, 2 * Math.PI);
    ctx.fill();
    faviconLink.href = canvas.toDataURL('image/png');
}

async function updateKlok() {
    if (!chrome.runtime?.id) {
        if (clockInterval) clearInterval(clockInterval);
        return;
    }
    if (!tijdElement || !datumElement) return;
    if (toonBatterij) updateBatteryStatus();
    const nu = new Date();
    updateFaviconClock(nu);
    let uren = nu.getHours().toString().padStart(2, '0');
    let minuten = nu.getMinutes().toString().padStart(2, '0');
    let tijdString = `${uren}:${minuten}`;
    if (toonSeconden) {
        tijdString += `:${nu.getSeconds().toString().padStart(2, '0')}`;
    }
    if (tijdDigitaalElement) {
        tijdDigitaalElement.textContent = tijdString;
    }
    if (tijdAnaloogElement) {
        const hours = nu.getHours() % 12;
        const minutes = nu.getMinutes();
        const seconds = nu.getSeconds();
        const secondAngle = seconds * 6;
        const minuteAngle = (minutes + seconds / 60) * 6;
        const hourAngle = (hours + minutes / 60 + seconds / 3600) * 30;

        if (wijzerUur) wijzerUur.setAttribute('transform', `rotate(${hourAngle} 50 50)`);
        if (wijzerMinuut) wijzerMinuut.setAttribute('transform', `rotate(${minuteAngle} 50 50)`);
        if (wijzerSeconde) {
            wijzerSeconde.classList.toggle('hidden', !toonSeconden);
            if (toonSeconden) {
                wijzerSeconde.setAttribute('transform', `rotate(${secondAngle} 50 50)`);
            }
        }
        tijdAnaloogElement.setAttribute('aria-label', tijdString);
    }
    const optiesDatum = { month: 'long', day: 'numeric' };
    if (showDayOfWeek) {
        optiesDatum.weekday = 'long';
    }
    if (showYear) {
        optiesDatum.year = 'numeric';
    }
    datumElement.textContent = nu.toLocaleDateString(currentLocale || 'en-US', optiesDatum);
}

async function updateActualNotepadVisibility() {
    if (!chrome.runtime?.id) return;
    let { isNotepadVisible } = await chrome.storage.local.get({ isNotepadVisible: standaardInstellingen.isNotepadVisible });
    if (notepadContainer) {
        notepadContainer.classList.toggle('hidden', !isNotepadVisible);
        document.body.classList.toggle('notepad-open', isNotepadVisible);
    }
}

async function toggleUserPreferenceNotepad() {
    if (!chrome.runtime?.id) return;
    let { isNotepadVisible } = await chrome.storage.local.get('isNotepadVisible');
    const nieuweVoorkeur = isNotepadVisible === undefined ? !standaardInstellingen.isNotepadVisible : !isNotepadVisible;
    await chrome.storage.local.set({ isNotepadVisible: nieuweVoorkeur });
    await updateActualNotepadVisibility();
}

async function toggleDayOfWeek() {
    let { showDayOfWeek: currentShowDayOfWeek } = await chrome.storage.local.get('showDayOfWeek');
    showDayOfWeek = currentShowDayOfWeek === undefined ? !standaardInstellingen.showDayOfWeek : !currentShowDayOfWeek;
    await chrome.storage.local.set({ showDayOfWeek: showDayOfWeek });
    await updateKlok();
}

async function saveNotepadContent() {
    if (notepadArea) {
        const currentNote = notes.find(n => n.id === activeNoteId);
        if (currentNote) {
            currentNote.content = notepadArea.value;
            try {
                await chrome.storage.local.set({ notes });
            } catch (e) {
                console.error("Storage error:", e);
                showStatusMessage(chrome.i18n.getMessage('errorStorageFull') || 'Storage limit reached!');
            }
        }
    }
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

function updateScreensaverPosition() {
    if (!isScreensaverActive || !klokContainer) return;

    const { innerWidth: windowWidth, innerHeight: windowHeight } = window;
    const { offsetWidth: clockWidth, offsetHeight: clockHeight } = klokContainer;

    // Get the current position from the computed style
    const style = window.getComputedStyle(klokContainer);
    const matrix = new DOMMatrix(style.transform);
    const currentX = matrix.m41;
    const currentY = matrix.m42;

    // Set the start of the animation to the current position
    klokContainer.style.setProperty('--start-x', `${currentX}px`);
    klokContainer.style.setProperty('--start-y', `${currentY}px`);

    // Calculate a new random end position
    const newX = Math.floor(Math.random() * (windowWidth - clockWidth));
    const newY = Math.floor(Math.random() * (windowHeight - clockHeight));
    klokContainer.style.setProperty('--end-x', `${newX}px`);
    klokContainer.style.setProperty('--end-y', `${newY}px`);

    // Reset the animation to apply the new values
    klokContainer.style.animation = 'none';
    // This is a trick to force a reflow, ensuring the browser picks up the new animation
    void klokContainer.offsetWidth;
    klokContainer.style.animation = ''; // Re-apply the animation from CSS
}


function startScreensaver() {
    // Set initial random position before starting the animation loop
    const { innerWidth: windowWidth, innerHeight: windowHeight } = window;
    const { offsetWidth: clockWidth, offsetHeight: clockHeight } = klokContainer;
    const initialX = Math.floor(Math.random() * (windowWidth - clockWidth));
    const initialY = Math.floor(Math.random() * (windowHeight - clockHeight));
    klokContainer.style.setProperty('--start-x', `${initialX}px`);
    klokContainer.style.setProperty('--start-y', `${initialY}px`);
    klokContainer.style.transform = `translate(${initialX}px, ${initialY}px)`;


    updateScreensaverPosition(); // Set the first animation target
    // Set an interval to update the destination every 10 seconds (matching the animation duration)
    screensaverAnimationTimeout = setInterval(updateScreensaverPosition, 10000);
}

function stopScreensaver() {
    if (screensaverAnimationTimeout) clearInterval(screensaverAnimationTimeout);
    screensaverAnimationTimeout = null;
    if (klokContainer) {
        klokContainer.style.transform = '';
        klokContainer.style.animation = '';
    }
    // Restore the layout defined by user settings
    chrome.storage.local.get('klokPositie', ({ klokPositie = standaardInstellingen.klokPositie }) => setKlokLayout(klokPositie));
}

async function toggleScreensaver() {
    isScreensaverActive = !isScreensaverActive;
    const currentWindow = await chrome.windows.getCurrent();
    document.body.classList.toggle('screensaver-active', isScreensaverActive);

    if (isScreensaverActive) {
        document.addEventListener('click', handleScreensaverBackgroundClick, true);
        try {
            if ((await chrome.windows.get(currentWindow.id)).state !== "fullscreen") {
                await chrome.windows.update(currentWindow.id, { state: "fullscreen" });
            }
        } catch (e) { console.error("Could not set to fullscreen:", e); }
        startScreensaver();
    } else {
        document.removeEventListener('click', handleScreensaverBackgroundClick, true);
        stopScreensaver();
        try {
            if ((await chrome.windows.get(currentWindow.id)).state === "fullscreen") {
                await chrome.windows.update(currentWindow.id, { state: "normal" });
            }
        } catch (e) { console.error("Could not set to normal:", e); }
    }
}

async function handleScreensaverBackgroundClick() {
    // While the screensaver runs, a click anywhere (including on the moving
    // clock display itself) ends it. Clicking the display never starts it.
    if (isScreensaverActive) {
        await toggleScreensaver();
    }
}

function applyBatteryVisibility(isVisible) {
    if (batterijStatusElement) {
        batterijStatusElement.style.display = isVisible ? 'block' : 'none';
    }
}

async function updateBatteryStatus() {
    if (!navigator.getBattery) {
        if (batterijStatusElement) batterijStatusElement.style.display = 'none';
        return;
    }
    try {
        const battery = await navigator.getBattery();
        batterijStatusElement.textContent = `${Math.floor(battery.level * 100)}%`;
    } catch (error) {
        console.error('Error getting battery status:', error);
        if (batterijStatusElement) batterijStatusElement.style.display = 'none';
    }
}

function setupEventListeners() {
    // Licht/donker wisselen: favicon (titelbalk-icoon) meteen opnieuw tekenen.
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
        faviconLastKey = '';
        updateKlok();
    });
    toonInstellingenKnop.addEventListener('click', () => {
        chrome.runtime.sendMessage({ action: 'open-settings-window' });
    });
    toggleNotepadKnop.addEventListener('click', toggleUserPreferenceNotepad);
    if (addNoteBtn) {
        addNoteBtn.addEventListener('click', addNote);
    }
    if (quickAlignBtn) {
        quickAlignBtn.addEventListener('click', async () => {
            const { notepadTextAlign } = await chrome.storage.local.get({ notepadTextAlign: standaardInstellingen.notepadTextAlign });
            const modes = ['left', 'center', 'right'];
            const nextIdx = (modes.indexOf(notepadTextAlign) + 1) % modes.length;
            const nextMode = modes[nextIdx];

            if (notepadArea) notepadArea.style.textAlign = nextMode;
            updateQuickAlignButtonIcon(nextMode);
            await chrome.storage.local.set({ notepadTextAlign: nextMode });
        });
    }
    startScreensaverKnop.addEventListener('click', toggleScreensaver);
    stopAlarmKnop.addEventListener('click', () => {
        chrome.runtime.sendMessage({ action: 'stop-alarm-sound' });
        stopAlarmKnop.classList.add('hidden');
        document.body.classList.remove('alarm-active');
    });

    // Help Button & Modal Event Listeners
    if (helpBtn && helpModal) {
        helpBtn.addEventListener('click', () => {
            helpModal.classList.add('visible');
        });
    }
    if (closeModalBtn && helpModal) {
        closeModalBtn.addEventListener('click', () => {
            helpModal.classList.remove('visible');
        });
    }
    window.addEventListener('click', (e) => {
        if (e.target === helpModal) {
            helpModal.classList.remove('visible');
        }
    });

    // Note: clicking the clock display (time/date) intentionally does NOT
    // start the screensaver anymore. Use the screensaver icon instead.

    // Chromium toont bij volledig scherm steeds de melding "houd Esc ingedrukt
    // om het volledige scherm te sluiten", maar een browser-venster in
    // volledig scherm reageert daar niet op. Vang Esc daarom zelf op: zolang
    // de screensaver draait, stopt een druk op Esc hem én herstelt het venster
    // naar normaal, zodat de melding van Chrome klopt.
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !isScreensaverActive) return;
        e.preventDefault();
        toggleScreensaver();
    });

    if (tijdElement) {
        tijdElement.addEventListener('dblclick', () => {
            if (isScreensaverActive) return;
            const volgendeWeergave = klokWeergave === 'analog' ? 'digital' : 'analog';
            setKlokWeergave(volgendeWeergave);
        });
    }

    if (notepadArea) {
        notepadArea.addEventListener('input', saveNotepadContent);

        // Sneltoetsen om tussen notitie-tabs te wisselen wanneer gefocust
        notepadArea.addEventListener('keydown', async (e) => {
            if (!notes || notes.length <= 1) return;

            const currentIndex = notes.findIndex(n => n.id === activeNoteId);
            if (currentIndex === -1) return;

            let nextIndex = -1;

            // Alt + E (vorige) en Alt + R (volgende) - Karel's voorkeur
            if (e.altKey && (e.key === 'e' || e.key === 'E' || e.key === 'r' || e.key === 'R')) {
                e.preventDefault();
                if (e.key.toLowerCase() === 'e') {
                    nextIndex = (currentIndex - 1 + notes.length) % notes.length;
                } else {
                    nextIndex = (currentIndex + 1) % notes.length;
                }
            }
            // Alt + ArrowLeft (vorige) en Alt + ArrowRight (volgende)
            else if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
                e.preventDefault();
                if (e.key === 'ArrowLeft') {
                    nextIndex = (currentIndex - 1 + notes.length) % notes.length;
                } else {
                    nextIndex = (currentIndex + 1) % notes.length;
                }
            }
            // Ctrl + [ (vorige) en Ctrl + ] (volgende)
            else if (e.ctrlKey && (e.key === '[' || e.key === ']')) {
                e.preventDefault();
                if (e.key === '[') {
                    nextIndex = (currentIndex - 1 + notes.length) % notes.length;
                } else {
                    nextIndex = (currentIndex + 1) % notes.length;
                }
            }
            // Alt + 1 t/m 9 (direct naar specifieke tab springen)
            else if (e.altKey && e.key >= '1' && e.key <= '9') {
                const targetIndex = parseInt(e.key) - 1;
                if (targetIndex < notes.length) {
                    e.preventDefault();
                    nextIndex = targetIndex;
                }
            }

            // Voer de wissel uit en behoud de focus en cursorpositie in de textarea
            if (nextIndex !== -1) {
                await switchNote(notes[nextIndex].id);
                notepadArea.focus();
                notepadArea.setSelectionRange(notepadArea.value.length, notepadArea.value.length);
            }
        });
    }

    // Listen for live changes from the Settings window or context menu
    chrome.storage.onChanged.addListener(async (changes, area) => {
        if (area !== 'local') return;

        if (changes.notes) {
            notes = changes.notes.newValue || [];
            const activeNote = notes.find(n => n.id === activeNoteId);
            if (notepadArea && activeNote && notepadArea.value !== activeNote.content) {
                notepadArea.value = activeNote.content;
            }
            renderTabs();
        }
        if (changes.activeNoteId) {
            activeNoteId = changes.activeNoteId.newValue;
            const activeNote = notes.find(n => n.id === activeNoteId);
            if (notepadArea && activeNote) {
                notepadArea.value = activeNote.content;
            }
            renderTabs();
        }

        const nonNoteChange = Object.keys(changes).some(
            (key) => key !== 'notes' && key !== 'activeNoteId' && key !== 'windowWidth' && key !== 'windowHeight'
        );
        if (nonNoteChange) {
            const latest = await chrome.storage.local.get(standaardInstellingen);
            applyAllSettings(latest);
            applyDatumVisibility(latest.isDatumVisible);
            applyBatteryVisibility(latest.toonBatterij);
            applyNotepadVisualSettings(latest);
            await updateKlok();
            await updateActualNotepadVisibility();
        }
    });

    window.addEventListener('resize', async () => {
        if (!chrome.runtime?.id) return;
        if (isScreensaverActive) {
            try {
                const currentWindow = await chrome.windows.getCurrent();
                if (currentWindow.state !== 'fullscreen') await toggleScreensaver();
            } catch (e) { /* Ignore errors if window is already closed */ }
        }
        clearTimeout(windowResizeTimer);
        windowResizeTimer = setTimeout(() => {
            if (!chrome.runtime?.id) return;
            chrome.windows.getCurrent(currentWindow => {
                if (currentWindow && currentWindow.state === 'normal') {
                    chrome.storage.local.set({ windowWidth: window.outerWidth, windowHeight: window.outerHeight });
                }
            });
        }, 500);
    });
}

async function initializeClock() {
    initializeDOMReferences();
    buildAnalogClockTicks();
    applyTranslations();
    await laadInstellingen();
    document.body.style.visibility = 'visible';
    updateKlok();
    setupEventListeners();
    clockInterval = setInterval(updateKlok, 1000);

    document.dispatchEvent(new CustomEvent('clockInitialized'));
}

document.addEventListener('DOMContentLoaded', initializeClock);

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'alarm-triggered') {
        document.body.classList.add('alarm-active');
        if (stopAlarmKnop) {
            stopAlarmKnop.classList.remove('hidden');
        }
        const alarmDurationInMs = (request.duration || 3) * 1000;
        setTimeout(() => {
            document.body.classList.remove('alarm-active');
            if (stopAlarmKnop) {
                stopAlarmKnop.classList.add('hidden');
            }
        }, alarmDurationInMs);
    }
});
