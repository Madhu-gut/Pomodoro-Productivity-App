// Pomodoro Timer JavaScript

// Timer state variables
let timerInterval = null;
let timeLeft = 25 * 60; // 25 minutes in seconds
let isRunning = false;
let currentMode = 'work'; // work, short-break, long-break
let sessionsCompleted = 0;

// Default durations in minutes
const defaultDurations = {
    'work': 25,
    'short-break': 5,
    'long-break': 15
};

// DOM elements
const minutesDisplay = document.getElementById('minutes');
const secondsDisplay = document.getElementById('seconds');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const sessionCount = document.getElementById('sessionCount');
const modeButtons = document.querySelectorAll('.mode-btn');
const workDurationInput = document.getElementById('workDuration');
const shortBreakDurationInput = document.getElementById('shortBreakDuration');
const longBreakDurationInput = document.getElementById('longBreakDuration');

// Initialize the timer display
function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    minutesDisplay.textContent = minutes.toString().padStart(2, '0');
    secondsDisplay.textContent = seconds.toString().padStart(2, '0');
}

// Start the timer
function startTimer() {
    if (isRunning) return;
    
    isRunning = true;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    
    timerInterval = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            updateDisplay();
        } else {
            // Timer completed
            clearInterval(timerInterval);
            isRunning = false;
            playNotificationSound();
            
            if (currentMode === 'work') {
                sessionsCompleted++;
                sessionCount.textContent = sessionsCompleted;
                
                // After 4 work sessions, suggest long break
                if (sessionsCompleted % 4 === 0) {
                    switchMode('long-break');
                } else {
                    switchMode('short-break');
                }
            } else {
                switchMode('work');
            }
            
            startBtn.disabled = false;
            pauseBtn.disabled = true;
        }
    }, 1000);
}

// Pause the timer
function pauseTimer() {
    if (!isRunning) return;
    
    clearInterval(timerInterval);
    isRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

// Reset the timer
function resetTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    
    // Get duration based on current mode
    const duration = getDurationForMode(currentMode);
    timeLeft = duration * 60;
    updateDisplay();
}

// Switch between modes
function switchMode(mode) {
    currentMode = mode;
    clearInterval(timerInterval);
    isRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    
    // Update mode buttons
    modeButtons.forEach(btn => {
        if (btn.dataset.mode === mode) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // Set time based on mode
    const duration = getDurationForMode(mode);
    timeLeft = duration * 60;
    updateDisplay();
}

// Get duration for current mode
function getDurationForMode(mode) {
    switch(mode) {
        case 'work':
            return parseInt(workDurationInput.value) || defaultDurations['work'];
        case 'short-break':
            return parseInt(shortBreakDurationInput.value) || defaultDurations['short-break'];
        case 'long-break':
            return parseInt(longBreakDurationInput.value) || defaultDurations['long-break'];
        default:
            return defaultDurations['work'];
    }
}

// Play notification sound
function playNotificationSound() {
    // Create a simple beep sound using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// Event listeners
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        switchMode(btn.dataset.mode);
    });
});

// Update timer when settings change
workDurationInput.addEventListener('change', () => {
    if (currentMode === 'work' && !isRunning) {
        const duration = parseInt(workDurationInput.value) || defaultDurations['work'];
        timeLeft = duration * 60;
        updateDisplay();
    }
});

shortBreakDurationInput.addEventListener('change', () => {
    if (currentMode === 'short-break' && !isRunning) {
        const duration = parseInt(shortBreakDurationInput.value) || defaultDurations['short-break'];
        timeLeft = duration * 60;
        updateDisplay();
    }
});

longBreakDurationInput.addEventListener('change', () => {
    if (currentMode === 'long-break' && !isRunning) {
        const duration = parseInt(longBreakDurationInput.value) || defaultDurations['long-break'];
        timeLeft = duration * 60;
        updateDisplay();
    }
});

// Initialize
updateDisplay();
pauseBtn.disabled = true;
