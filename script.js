// State Management
const state = {
    currentMode: 'clock',
    darkMode: localStorage.getItem('darkMode') === 'true' || false,
    use24Hour: localStorage.getItem('use24Hour') === 'true' || true,
    stopwatch: {
        running: false,
        startTime: 0,
        elapsedTime: 0,
        interval: null,
        laps: []
    }
    ,
    timer: {
        running: false,
        durationMs: 0,
        remainingMs: 0,
        interval: null,
        endTime: 0
    }
};

// DOM Elements
const elements = {
    themeToggle: document.getElementById('themeToggle'),
    formatToggle: document.getElementById('formatToggle'),
    modeBtns: document.querySelectorAll('.mode-btn'),
    modeIndicator: document.querySelector('.mode-indicator'),
    views: document.querySelectorAll('.view'),
    clock: {
        time: document.getElementById('clockTime'),
        seconds: document.getElementById('clockSeconds'),
        ampm: document.getElementById('ampmDisplay'),
        date: document.getElementById('dateDisplay'),
        timezone: document.getElementById('timezoneDisplay')
    },
    stopwatch: {
        time: document.getElementById('stopwatchTime'),
        milliseconds: document.getElementById('milliseconds'),
        startBtn: document.getElementById('startBtn'),
        stopBtn: document.getElementById('stopBtn'),
        resetBtn: document.getElementById('resetBtn'),
        lapBtn: document.getElementById('lapBtn'),
        lapsList: document.getElementById('lapsList'),
        container: document.getElementById('stopwatchView')
    }
    ,
    timer: {
        container: document.getElementById('timerView'),
        display: document.getElementById('timerDisplay'),
        hoursInput: document.getElementById('timerHours'),
        minutesInput: document.getElementById('timerMinutes'),
        secondsInput: document.getElementById('timerSeconds'),
        startBtn: document.getElementById('timerStartBtn'),
        pauseBtn: document.getElementById('timerPauseBtn'),
        resetBtn: document.getElementById('timerResetBtn')
    }
};

// Initialize
function init() {
    // Set initial theme
    if (state.darkMode) {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
    
    // Set initial format button text
    elements.formatToggle.textContent = state.use24Hour ? '24H' : '12H';
    
    // Set initial mode indicator position
    updateModeIndicator();
    
    // Start clock
    updateClock();
    setInterval(updateClock, 1000);
    
    // Event listeners
    elements.themeToggle.addEventListener('click', toggleTheme);
    elements.formatToggle.addEventListener('click', toggleTimeFormat);
    elements.modeBtns.forEach(btn => {
        btn.addEventListener('click', () => switchMode(btn.dataset.mode));
    });
    
    // Stopwatch controls
    elements.stopwatch.startBtn.addEventListener('click', startStopwatch);
    elements.stopwatch.stopBtn.addEventListener('click', stopStopwatch);
    elements.stopwatch.resetBtn.addEventListener('click', resetStopwatch);
    elements.stopwatch.lapBtn.addEventListener('click', recordLap);

    // Timer controls
    elements.timer.startBtn.addEventListener('click', startTimer);
    elements.timer.pauseBtn.addEventListener('click', pauseTimer);
    elements.timer.resetBtn.addEventListener('click', resetTimer);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboard);
    
    // Handle visibility change (pause when tab hidden)
    document.addEventListener('visibilitychange', handleVisibilityChange);
}

// Theme Toggle
function toggleTheme() {
    state.darkMode = !state.darkMode;
    if (state.darkMode) {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem('darkMode', state.darkMode);
}

// Time Format Toggle
function toggleTimeFormat() {
    state.use24Hour = !state.use24Hour;
    localStorage.setItem('use24Hour', state.use24Hour);
    elements.formatToggle.textContent = state.use24Hour ? '24H' : '12H';
    updateClock();
}

// Mode Switching
function switchMode(mode) {
    state.currentMode = mode;
    
    // Update buttons
    elements.modeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    
    // Update indicator position
    updateModeIndicator();
    
    // Switch views with animation
    elements.views.forEach(view => {
        if (view.id === `${mode}View`) {
            view.classList.add('active');
        } else {
            view.classList.remove('active');
        }
    });
}

function updateModeIndicator() {
    const activeBtn = document.querySelector('.mode-btn.active');
    if (activeBtn && elements.modeIndicator) {
        elements.modeIndicator.style.width = `${activeBtn.offsetWidth}px`;
        elements.modeIndicator.style.left = `${activeBtn.offsetLeft}px`;
    }
}

// Clock Functions
function updateClock() {
    const now = new Date();
    
    // Time
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    let ampm = '';
    if (!state.use24Hour) {
        ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;
    }
    
    const displayHours = String(hours).padStart(2, '0');
    elements.clock.time.textContent = `${displayHours}:${minutes}`;
    elements.clock.seconds.textContent = seconds;
    elements.clock.ampm.textContent = ampm;
    
    // Date
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    elements.clock.date.textContent = now.toLocaleDateString('en-US', options);
    
    // Timezone
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offset = -now.getTimezoneOffset() / 60;
    const offsetStr = offset >= 0 ? `UTC+${offset}` : `UTC${offset}`;
    elements.clock.timezone.textContent = `${timezone.replace('_', ' ')} (${offsetStr})`;
}

// Stopwatch Functions
function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = Math.floor((ms % 1000) / 10);
    
    const hh = String(hours).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    const ss = String(seconds).padStart(2, '0');
    const mmm = String(milliseconds).padStart(2, '0');
    
    return { hh, mm, ss, mmm, display: `${hh}:${mm}:${ss}`, ms: `.${mmm}` };
}

function formatHMS(ms) {
    const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const hh = String(hours).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    const ss = String(seconds).padStart(2, '0');

    return `${hh}:${mm}:${ss}`;
}

function updateTimerDisplay() {
    const ms = state.timer.remainingMs;
    elements.timer.display.textContent = formatHMS(ms);
}

function startTimer() {
    // If not already running, get duration from inputs when starting fresh
    if (!state.timer.running) {
        if (state.timer.remainingMs <= 0) {
            const h = Number(elements.timer.hoursInput.value) || 0;
            const m = Number(elements.timer.minutesInput.value) || 0;
            const s = Number(elements.timer.secondsInput.value) || 0;
            state.timer.durationMs = ((h * 3600) + (m * 60) + s) * 1000;
            state.timer.remainingMs = state.timer.durationMs;
        }

        if (state.timer.remainingMs <= 0) return;

        state.timer.running = true;
        state.timer.endTime = Date.now() + state.timer.remainingMs;

        state.timer.interval = setInterval(() => {
            state.timer.remainingMs = state.timer.endTime - Date.now();
            if (state.timer.remainingMs <= 0) {
                state.timer.remainingMs = 0;
                updateTimerDisplay();
                stopTimerEnded();
                return;
            }
            updateTimerDisplay();
        }, 200);

        // Update UI
        elements.timer.startBtn.disabled = true;
        elements.timer.startBtn.classList.add('disabled');
        elements.timer.pauseBtn.disabled = false;
        elements.timer.pauseBtn.classList.remove('disabled');
    }
}

function pauseTimer() {
    if (state.timer.running) {
        state.timer.running = false;
        clearInterval(state.timer.interval);
        state.timer.interval = null;
        // remainingMs already updated in interval, but ensure accurate
        state.timer.remainingMs = Math.max(0, state.timer.endTime - Date.now());

        // Update UI
        elements.timer.startBtn.disabled = false;
        elements.timer.startBtn.classList.remove('disabled');
        elements.timer.pauseBtn.disabled = true;
        elements.timer.pauseBtn.classList.add('disabled');
    }
}

function resetTimer() {
    pauseTimer();
    state.timer.remainingMs = state.timer.durationMs || 0;
    // If no preset duration, set to zero display
    if (!state.timer.durationMs) elements.timer.display.textContent = '00:00:00';
    else updateTimerDisplay();
    elements.timer.startBtn.disabled = false;
    elements.timer.startBtn.classList.remove('disabled');
    elements.timer.pauseBtn.disabled = true;
    elements.timer.pauseBtn.classList.add('disabled');
}

function stopTimerEnded() {
    clearInterval(state.timer.interval);
    state.timer.interval = null;
    state.timer.running = false;
    elements.timer.startBtn.disabled = false;
    elements.timer.startBtn.classList.remove('disabled');
    elements.timer.pauseBtn.disabled = true;
    elements.timer.pauseBtn.classList.add('disabled');
    // Play end sound
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.frequency.value = 600;
        o.type = 'sine';
        g.gain.setValueAtTime(0.15, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
        o.start(); o.stop(ctx.currentTime + 0.6);
    } catch (e) {
        // ignore audio errors
    }
}

function updateStopwatchDisplay() {
    const time = state.stopwatch.elapsedTime;
    const formatted = formatTime(time);
    
    elements.stopwatch.time.textContent = formatted.display;
    elements.stopwatch.milliseconds.textContent = formatted.ms;
    
    document.title = state.stopwatch.running ? 
        `${formatted.display} Stopwatch - ChronoFlow` : 
        'ChronoFlow | Focus Timer';
}

function startStopwatch() {
    if (!state.stopwatch.running) {
        state.stopwatch.running = true;
        state.stopwatch.startTime = Date.now() - state.stopwatch.elapsedTime;
        
        state.stopwatch.interval = setInterval(() => {
            state.stopwatch.elapsedTime = Date.now() - state.stopwatch.startTime;
            updateStopwatchDisplay();
        }, 10);
        
        // Update UI
        elements.stopwatch.container.classList.add('timing');
        elements.stopwatch.startBtn.disabled = true;
        elements.stopwatch.startBtn.classList.add('disabled');
        elements.stopwatch.stopBtn.disabled = false;
        elements.stopwatch.stopBtn.classList.remove('disabled');
        elements.stopwatch.lapBtn.disabled = false;
        elements.stopwatch.lapBtn.classList.remove('disabled');
    }
}

function stopStopwatch() {
    if (state.stopwatch.running) {
        state.stopwatch.running = false;
        clearInterval(state.stopwatch.interval);
        
        // Update UI
        elements.stopwatch.container.classList.remove('timing');
        elements.stopwatch.startBtn.disabled = false;
        elements.stopwatch.startBtn.classList.remove('disabled');
        elements.stopwatch.stopBtn.disabled = true;
        elements.stopwatch.stopBtn.classList.add('disabled');
        elements.stopwatch.lapBtn.disabled = true;
        elements.stopwatch.lapBtn.classList.add('disabled');
    }
}

function resetStopwatch() {
    stopStopwatch();
    state.stopwatch.elapsedTime = 0;
    state.stopwatch.laps = [];
    updateStopwatchDisplay();
    renderLaps();
    document.title = 'ChronoFlow | Focus Timer';
}

function recordLap() {
    if (state.stopwatch.running) {
        const currentLapTime = state.stopwatch.elapsedTime;
        const previousLapTime = state.stopwatch.laps.length > 0 ? 
            state.stopwatch.laps[state.stopwatch.laps.length - 1].totalMs : 0;
        const lapDuration = currentLapTime - previousLapTime;
        
        state.stopwatch.laps.push({
            number: state.stopwatch.laps.length + 1,
            duration: lapDuration,
            totalMs: currentLapTime
        });
        
        renderLaps();
        playLapSound();
    }
}

function renderLaps() {
    const lapsList = elements.stopwatch.lapsList;
    lapsList.innerHTML = '';
    
    if (state.stopwatch.laps.length === 0) return;
    
    // Find fastest and slowest laps
    const durations = state.stopwatch.laps.map(l => l.duration);
    const fastest = Math.min(...durations);
    const slowest = Math.max(...durations);
    
    state.stopwatch.laps.slice().reverse().forEach(lap => {
        const lapEl = document.createElement('div');
        lapEl.className = 'lap-item';
        
        if (lap.duration === fastest && state.stopwatch.laps.length > 1) {
            lapEl.classList.add('fastest');
        } else if (lap.duration === slowest && state.stopwatch.laps.length > 1) {
            lapEl.classList.add('slowest');
        }
        
        const formattedLap = formatTime(lap.duration);
        const formattedTotal = formatTime(lap.totalMs);
        
        lapEl.innerHTML = `
            <span>#${String(lap.number).padStart(2, '0')}</span>
            <span>${formattedLap.display}.${formattedLap.mmm}</span>
            <span>${formattedTotal.display}.${formattedTotal.mmm}</span>
        `;
        
        lapsList.appendChild(lapEl);
    });
}

function playLapSound() {
    // Create a subtle click sound using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

// Keyboard Shortcuts
function handleKeyboard(e) {
    // Only if not typing in an input
    if (e.target.tagName === 'INPUT') return;
    
    if (state.currentMode === 'stopwatch') {
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                if (state.stopwatch.running) {
                    stopStopwatch();
                } else {
                    startStopwatch();
                }
                break;
            case 'KeyL':
                if (state.stopwatch.running) recordLap();
                break;
            case 'KeyR':
                resetStopwatch();
                break;
        }
    }
    
    // Mode switching
    if (e.code === 'Digit1') switchMode('clock');
    if (e.code === 'Digit2') switchMode('stopwatch');
}

// Handle visibility change (accuracy when tab is not active)
function handleVisibilityChange() {
    if (document.hidden && state.stopwatch.running) {
        // Use Date calculations when tab is hidden for accuracy
        const currentStartTime = state.stopwatch.startTime;
        
        const checkTime = () => {
            if (!state.stopwatch.running) return;
            state.stopwatch.elapsedTime = Date.now() - currentStartTime;
            updateStopwatchDisplay();
        };
        
        // Update less frequently when hidden
        state.stopwatch.hiddenInterval = setInterval(checkTime, 100);
    } else {
        if (state.stopwatch.hiddenInterval) {
            clearInterval(state.stopwatch.hiddenInterval);
            delete state.stopwatch.hiddenInterval;
        }
    }
}

// Handle window resize for mode indicator
window.addEventListener('resize', updateModeIndicator);

// Initialize app
init();