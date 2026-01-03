// Memory Game - Core Game Logic

// Game Configuration
const CONFIG = {
    difficulties: {
        easy: { rows: 4, cols: 4, pairs: 8 },
        medium: { rows: 4, cols: 5, pairs: 10 },
        hard: { rows: 6, cols: 6, pairs: 18 }
    },
    themes: {
        emoji: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵'],
        animals: ['dog', 'cat', 'bird', 'fish', 'lion', 'tiger', 'bear', 'panda', 'koala', 'fox', 'wolf', 'deer', 'zebra', 'giraffe', 'elephant'],
        fruits: ['🍎', '🍌', '🍇', '🍓', '🍊', '🍋', '🍉', '🍑', '🍒', '🥭', '🍍', '🥝', '🍐', '🫐', '🍈'],
        shapes: ['●', '■', '▲', '◆', '★', '♥', '♦', '♣', '♠', '⚫', '⚪', '🔺', '🔶', '🔷', '🔸']
    },
    flipSpeed: {
        fast: 300,
        normal: 500,
        slow: 800
    },
    scoring: {
        baseMatch: 100,
        timeBonus: 50,
        moveBonus: 10,
        difficultyMultiplier: {
            easy: 1,
            medium: 1.5,
            hard: 2
        }
    }
};

// Game State
const state = {
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    totalPairs: 8,
    moves: 0,
    time: 0,
    timer: null,
    gameStarted: false,
    gameOver: false,
    isPaused: false,
    soundEnabled: true,
    currentDifficulty: 'easy',
    currentTheme: 'emoji',
    flipSpeed: 'normal',
    score: 0,
    accuracy: 0,
    canFlip: true,
    firstClickTime: null
};

// DOM Elements
const elements = {
    // Game board
    gameBoard: document.getElementById('game-board'),
    
    // Stats
    timer: document.getElementById('timer'),
    moves: document.getElementById('moves'),
    accuracy: document.getElementById('accuracy'),
    score: document.getElementById('score'),
    
    // Progress
    progressText: document.getElementById('progress-text'),
    progressFill: document.getElementById('progress-fill'),
    
    // Buttons
    newGameBtn: document.getElementById('new-game-btn'),
    pauseBtn: document.getElementById('pause-btn'),
    soundBtn: document.getElementById('sound-btn'),
    helpBtn: document.getElementById('help-btn'),
    
    // Difficulty buttons
    difficultyBtns: document.querySelectorAll('.difficulty-btn'),
    
    // Settings
    cardTheme: document.getElementById('card-theme'),
    flipSpeed: document.getElementById('flip-speed'),
    
    // Modals
    gameOverModal: document.getElementById('game-over-modal'),
    helpModal: document.getElementById('help-modal'),
    
    // Modal elements
    finalTime: document.getElementById('final-time'),
    finalMoves: document.getElementById('final-moves'),
    finalAccuracy: document.getElementById('final-accuracy'),
    finalScore: document.getElementById('final-score'),
    ratingStars: document.getElementById('rating-stars'),
    performanceMessage: document.getElementById('performance-message'),
    playerName: document.getElementById('player-name'),
    
    // Modal buttons
    closeModal: document.getElementById('close-modal'),
    closeHelpModal: document.getElementById('close-help-modal'),
    playAgainBtn: document.getElementById('play-again-btn'),
    shareBtn: document.getElementById('share-btn'),
    newGameModalBtn: document.getElementById('new-game-modal-btn'),
    saveScoreBtn: document.getElementById('save-score-btn'),
    
    // Notification
    notification: document.getElementById('notification'),
    notificationIcon: document.getElementById('notification-icon'),
    notificationText: document.getElementById('notification-text'),
    
    // Sounds
    flipSound: document.getElementById('flip-sound'),
    matchSound: document.getElementById('match-sound'),
    winSound: document.getElementById('win-sound')
};

// ============================================
// 1. INITIALIZATION
// ============================================

// Initialize the game
function init() {
    // Load saved settings
    loadSettings();
    
    // Setup event listeners
    setupEventListeners();
    
    // Create initial game
    createNewGame();
    
    // Show welcome notification
    showNotification('Welcome to Memory Match! Select difficulty and start playing.', 'info');
}

// Load saved settings from localStorage
function loadSettings() {
    const savedTheme = localStorage.getItem('memoryTheme');
    const savedDifficulty = localStorage.getItem('memoryDifficulty');
    const savedSound = localStorage.getItem('memorySound');
    const savedSpeed = localStorage.getItem('memorySpeed');
    
    if (savedTheme) state.currentTheme = savedTheme;
    if (savedDifficulty) state.currentDifficulty = savedDifficulty;
    if (savedSound) state.soundEnabled = savedSound === 'true';
    if (savedSpeed) state.flipSpeed = savedSpeed;
    
    // Update UI to reflect saved settings
    elements.cardTheme.value = state.currentTheme;
    elements.flipSpeed.value = state.flipSpeed;
    
    // Update difficulty buttons
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.difficulty === state.currentDifficulty) {
            btn.classList.add('active');
        }
    });
    
    // Update sound button
    updateSoundButton();
}

// Save settings to localStorage
function saveSettings() {
    localStorage.setItem('memoryTheme', state.currentTheme);
    localStorage.setItem('memoryDifficulty', state.currentDifficulty);
    localStorage.setItem('memorySound', state.soundEnabled);
    localStorage.setItem('memorySpeed', state.flipSpeed);
}

// Setup all event listeners
function setupEventListeners() {
    // Game control buttons
    elements.newGameBtn.addEventListener('click', createNewGame);
    elements.pauseBtn.addEventListener('click', togglePause);
    elements.soundBtn.addEventListener('click', toggleSound);
    elements.helpBtn.addEventListener('click', showHelp);
    
    // Difficulty buttons
    elements.difficultyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            changeDifficulty(btn.dataset.difficulty);
            btn.classList.add('active');
        });
    });
    
    // Settings changes
    elements.cardTheme.addEventListener('change', (e) => {
        state.currentTheme = e.target.value;
        saveSettings();
        createNewGame();
    });
    
    elements.flipSpeed.addEventListener('change', (e) => {
        state.flipSpeed = e.target.value;
        saveSettings();
    });
    
    // Modal buttons
    elements.closeModal.addEventListener('click', () => {
        elements.gameOverModal.style.display = 'none';
    });
    
    elements.closeHelpModal.addEventListener('click', () => {
        elements.helpModal.style.display = 'none';
    });
    
    elements.playAgainBtn.addEventListener('click', () => {
        elements.gameOverModal.style.display = 'none';
        createNewGame();
    });
    
    elements.newGameModalBtn.addEventListener('click', () => {
        elements.gameOverModal.style.display = 'none';
        createNewGame();
    });
    
    elements.shareBtn.addEventListener('click', shareResult);
    elements.saveScoreBtn.addEventListener('click', saveHighScore);
    
    // Click outside modal to close
    window.addEventListener('click', (e) => {
        if (e.target === elements.gameOverModal) {
            elements.gameOverModal.style.display = 'none';
        }
        if (e.target === elements.helpModal) {
            elements.helpModal.style.display = 'none';
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Space to pause/unpause
        if (e.code === 'Space') {
            e.preventDefault();
            togglePause();
        }
        // N for new game
        if (e.code === 'KeyN' && e.ctrlKey) {
            e.preventDefault();
            createNewGame();
        }
        // Escape to close modals
        if (e.code === 'Escape') {
            elements.gameOverModal.style.display = 'none';
            elements.helpModal.style.display = 'none';
        }
    });
}

// ============================================
// 2. GAME CREATION & SETUP
// ============================================

// Create a new game
function createNewGame() {
    // Reset game state
    resetGameState();
    
    // Clear game board
    elements.gameBoard.innerHTML = '';
    
    // Get difficulty settings
    const difficulty = CONFIG.difficulties[state.currentDifficulty];
    state.totalPairs = difficulty.pairs;
    
    // Create cards
    createCards();
    
    // Setup game board
    setupGameBoard();
    
    // Update progress
    updateProgress();
    
    // Start timer
    startTimer();
    
    // Show notification
    showNotification(`New ${state.currentDifficulty} game started! Find ${state.totalPairs} pairs.`, 'info');
}

// Reset all game state variables
function resetGameState() {
    clearInterval(state.timer);
    
    state.cards = [];
    state.flippedCards = [];
    state.matchedPairs = 0;
    state.moves = 0;
    state.time = 0;
    state.gameStarted = false;
    state.gameOver = false;
    state.isPaused = false;
    state.score = 0;
    state.accuracy = 0;
    state.canFlip = true;
    state.firstClickTime = null;
    
    // Update UI
    updateStats();
    updatePauseButton();
}

// Create card pairs based on current theme and difficulty
function createCards() {
    const difficulty = CONFIG.difficulties[state.currentDifficulty];
    const themeIcons = [...CONFIG.themes[state.currentTheme]];
    
    // Get required number of unique icons
    const selectedIcons = themeIcons.slice(0, difficulty.pairs);
    
    // Create pairs
    let cards = [];
    selectedIcons.forEach(icon => {
        cards.push({ id: Math.random().toString(36).substr(2, 9), icon, matched: false });
        cards.push({ id: Math.random().toString(36).substr(2, 9), icon, matched: false });
    });
    
    // Shuffle cards
    state.cards = shuffleArray(cards);
}

// Shuffle array using Fisher-Yates algorithm
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Setup the game board with cards
function setupGameBoard() {
    const difficulty = CONFIG.difficulties[state.currentDifficulty];
    
    // Create grid container
    const grid = document.createElement('div');
    grid.className = `cards-grid grid-${difficulty.rows}x${difficulty.cols}`;
    
    // Create card elements
    state.cards.forEach((card, index) => {
        const cardElement = createCardElement(card, index);
        grid.appendChild(cardElement);
    });
    
    elements.gameBoard.appendChild(grid);
}

// Create a single card element
function createCardElement(card, index) {
    const cardElement = document.createElement('div');
    cardElement.className = 'card';
    cardElement.dataset.index = index;
    cardElement.dataset.cardId = card.id;
    cardElement.dataset.icon = card.icon;
    
    // Card back
    const cardBack = document.createElement('div');
    cardBack.className = 'card-back';
    cardBack.innerHTML = '<i class="fas fa-question"></i>';
    
    // Card front
    const cardFront = document.createElement('div');
    cardFront.className = 'card-front';
    
    // Check if icon is emoji or text
    if (state.currentTheme === 'emoji' || state.currentTheme === 'fruits') {
        cardFront.textContent = card.icon;
    } else if (state.currentTheme === 'shapes') {
        cardFront.textContent = card.icon;
    } else {
        cardFront.innerHTML = `<i class="fas fa-${card.icon}"></i>`;
    }
    
    // Add click event
    cardElement.addEventListener('click', () => handleCardClick(cardElement));
    
    // Add elements to card
    cardElement.appendChild(cardBack);
    cardElement.appendChild(cardFront);
    
    return cardElement;
}

// ============================================
// 3. GAME LOGIC
// ============================================

// Handle card click
function handleCardClick(cardElement) {
    // Don't process if game is over, paused, or flipping is disabled
    if (state.gameOver || state.isPaused || !state.canFlip) return;
    
    // Don't process if card is already flipped or matched
    if (cardElement.classList.contains('flipped') || 
        cardElement.classList.contains('matched')) return;
    
    // Start timer on first click
    if (!state.gameStarted) {
        state.gameStarted = true;
        state.firstClickTime = Date.now();
        startTimer();
    }
    
    // Flip the card
    flipCard(cardElement);
    
    // Add to flipped cards
    const cardData = {
        element: cardElement,
        icon: cardElement.dataset.icon,
        id: cardElement.dataset.cardId
    };
    
    state.flippedCards.push(cardData);
    
    // Check if we have two flipped cards
    if (state.flippedCards.length === 2) {
        state.moves++;
        updateStats();
        
        // Disable flipping while checking
        state.canFlip = false;
        
        // Check for match
        setTimeout(() => {
            checkForMatch();
            state.canFlip = true;
        }, CONFIG.flipSpeed[state.flipSpeed]);
    }
    
    // Play sound
    if (state.soundEnabled) {
        playSound('flip');
    }
}

// Flip a card
function flipCard(cardElement) {
    cardElement.classList.add('flipped');
    cardElement.style.transform = 'rotateY(180deg)';
}

// Unflip a card
function unflipCard(cardElement) {
    cardElement.classList.remove('flipped');
    cardElement.style.transform = 'rotateY(0)';
}

// Check if flipped cards match
function checkForMatch() {
    const [card1, card2] = state.flippedCards;
    
    if (card1.icon === card2.icon) {
        // Match found!
        handleMatch(card1, card2);
    } else {
        // No match, flip back
        handleNoMatch(card1, card2);
    }
    
    // Clear flipped cards array
    state.flippedCards = [];
}

// Handle successful match
function handleMatch(card1, card2) {
    // Mark cards as matched
    card1.element.classList.add('matched');
    card2.element.classList.add('matched');
    
    // Update matched pairs
    state.matchedPairs++;
    
    // Calculate and update score
    updateScore(true);
    
    // Update progress
    updateProgress();
    
    // Play match sound
    if (state.soundEnabled) {
        playSound('match');
    }
    
    // Show notification for every few matches
    if (state.matchedPairs % 4 === 0) {
        showNotification(`Great! ${state.matchedPairs} pairs found!`, 'success');
    }
    
    // Check if game is complete
    if (state.matchedPairs === state.totalPairs) {
        endGame();
    }
}

// Handle no match
function handleNoMatch(card1, card2) {
    // Unflip both cards
    setTimeout(() => {
        unflipCard(card1.element);
        unflipCard(card2.element);
    }, 1000);
    
    // Update accuracy
    updateScore(false);
}

// Update game score
function updateScore(isMatch) {
    // Calculate accuracy
    const totalAttempts = state.moves * 2; // Each move involves 2 cards
    const successfulAttempts = state.matchedPairs * 2;
    state.accuracy = totalAttempts > 0 ? 
        Math.round((successfulAttempts / totalAttempts) * 100) : 0;
    
    // Calculate score
    let newScore = 0;
    
    if (isMatch) {
        // Base points for match
        newScore = CONFIG.scoring.baseMatch;
        
        // Time bonus (faster matches get more points)
        const timeElapsed = Date.now() - (state.firstClickTime || Date.now());
        const timeBonus = Math.max(0, CONFIG.scoring.timeBonus - Math.floor(timeElapsed / 10000));
        newScore += timeBonus;
        
        // Move bonus (fewer moves get more points)
        const moveBonus = Math.max(0, CONFIG.scoring.moveBonus * (state.totalPairs - state.moves));
        newScore += moveBonus;
        
        // Difficulty multiplier
        newScore *= CONFIG.scoring.difficultyMultiplier[state.currentDifficulty];
    }
    
    state.score += Math.round(newScore);
    
    // Update UI
    updateStats();
}

// Update all statistics
function updateStats() {
    // Format time
    const minutes = Math.floor(state.time / 60).toString().padStart(2, '0');
    const seconds = (state.time % 60).toString().padStart(2, '0');
    elements.timer.textContent = `${minutes}:${seconds}`;
    
    // Update moves
    elements.moves.textContent = state.moves;
    
    // Update accuracy
    elements.accuracy.textContent = `${state.accuracy}%`;
    
    // Update score
    elements.score.textContent = state.score;
}

// Update progress bar
function updateProgress() {
    const percentage = (state.matchedPairs / state.totalPairs) * 100;
    elements.progressFill.style.width = `${percentage}%`;
    elements.progressText.textContent = `${state.matchedPairs}/${state.totalPairs} pairs found`;
}

// ============================================
// 4. GAME CONTROLS
// ============================================

// Change game difficulty
function changeDifficulty(difficulty) {
    state.currentDifficulty = difficulty;
    saveSettings();
    
    // Remove active class from all buttons
    elements.difficultyBtns.forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Create new game with selected difficulty
    createNewGame();
}

// Toggle pause state
function togglePause() {
    state.isPaused = !state.isPaused;
    
    if (state.isPaused) {
        clearInterval(state.timer);
        showNotification('Game paused', 'info');
    } else {
        startTimer();
        showNotification('Game resumed', 'info');
    }
    
    updatePauseButton();
}

// Update pause button text/icon
function updatePauseButton() {
    if (state.isPaused) {
        elements.pauseBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
    } else {
        elements.pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
    }
}

// Toggle sound
function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    saveSettings();
    updateSoundButton();
    
    showNotification(`Sound ${state.soundEnabled ? 'enabled' : 'disabled'}`, 'info');
}

// Update sound button text/icon
function updateSoundButton() {
    if (state.soundEnabled) {
        elements.soundBtn.innerHTML = '<i class="fas fa-volume-up"></i> Sound';
    } else {
        elements.soundBtn.innerHTML = '<i class="fas fa-volume-mute"></i> Sound';
    }
}

// Play sound effect
function playSound(type) {
    if (!state.soundEnabled) return;
    
    try {
        const sound = elements[`${type}Sound`];
        sound.currentTime = 0;
        sound.play();
    } catch (error) {
        console.log('Sound playback error:', error);
    }
}

// Show help modal
function showHelp() {
    elements.helpModal.style.display = 'flex';
}

// ============================================
// 5. TIMER MANAGEMENT
// ============================================

// Start the game timer
function startTimer() {
    clearInterval(state.timer);
    
    state.timer = setInterval(() => {
        if (!state.isPaused && !state.gameOver) {
            state.time++;
            updateStats();
        }
    }, 1000);
}

// ============================================
// 6. GAME END & RESULTS
// ============================================

// End the game
function endGame() {
    state.gameOver = true;
    clearInterval(state.timer);
    
    // Play win sound
    if (state.soundEnabled) {
        playSound('win');
    }
    
    // Calculate final statistics
    const finalTime = state.time;
    const finalMoves = state.moves;
    const finalAccuracy = state.accuracy;
    const finalScore = state.score;
    
    // Update modal with final stats
    elements.finalTime.textContent = elements.timer.textContent;
    elements.finalMoves.textContent = finalMoves;
    elements.finalAccuracy.textContent = `${finalAccuracy}%`;
    elements.finalScore.textContent = finalScore;
    
    // Calculate star rating
    const stars = calculateStarRating(finalMoves, finalTime, finalAccuracy);
    displayStarRating(stars);
    
    // Show performance message
    const message = getPerformanceMessage(stars, finalMoves, finalTime);
    elements.performanceMessage.textContent = message;
    
    // Check for high score
    checkHighScore(finalScore);
    
    // Show modal after delay
    setTimeout(() => {
        elements.gameOverModal.style.display = 'flex';
    }, 1000);
    
    // Show celebration notification
    showNotification('🎉 Congratulations! You completed the game!', 'success');
}

// Calculate star rating based on performance
function calculateStarRating(moves, time, accuracy) {
    const difficulty = CONFIG.difficulties[state.currentDifficulty];
    const totalCards = difficulty.rows * difficulty.cols;
    
    let stars = 0;
    
    // Star 1: Complete the game
    if (state.matchedPairs === state.totalPairs) {
        stars = 1;
    }
    
    // Star 2: Good accuracy (80%+)
    if (accuracy >= 80) {
        stars = 2;
    }
    
    // Star 3: Efficient moves (less than 2x minimum moves)
    const minMoves = state.totalPairs;
    if (moves <= minMoves * 2) {
        stars = 3;
    }
    
    // Star 4: Fast time (less than 1 minute per pair)
    const timePerPair = time / state.totalPairs;
    if (timePerPair <= 60) {
        stars = 4;
    }
    
    // Star 5: Perfect game (minimum moves, high accuracy, fast time)
    if (moves === minMoves && accuracy === 100 && timePerPair <= 30) {
        stars = 5;
    }
    
    return Math.min(stars, 5);
}

// Display star rating in modal
function displayStarRating(stars) {
    elements.ratingStars.innerHTML = '';
    
    for (let i = 0; i < 5; i++) {
        const star = document.createElement('i');
        if (i < stars) {
            star.className = 'fas fa-star';
        } else {
            star.className = 'far fa-star';
        }
        elements.ratingStars.appendChild(star);
    }
}

// Get performance message based on stars
function getPerformanceMessage(stars, moves, time) {
    const messages = [
        "Keep practicing! You'll get better!",
        "Good job! Try to improve your accuracy.",
        "Well done! You're getting the hang of it!",
        "Excellent! You're a memory master!",
        "Perfect! You're a memory genius! 🏆"
    ];
    
    let message = messages[stars - 1] || messages[0];
    
    // Add specific feedback
    if (moves > state.totalPairs * 3) {
        message += " Try to use fewer moves next time.";
    }
    
    if (time / state.totalPairs > 120) {
        message += " Try to play a bit faster.";
    }
    
    return message;
}

// Check if score is a high score
function checkHighScore(score) {
    const highScores = JSON.parse(localStorage.getItem('memoryHighScores') || '[]');
    const difficultyScores = highScores.filter(s => s.difficulty === state.currentDifficulty);
    
    // Check if score makes top 10
    if (difficultyScores.length < 10 || score > difficultyScores[difficultyScores.length - 1].score) {
        // Show high score form
        document.querySelector('.high-score').style.display = 'block';
        elements.playerName.focus();
    } else {
        document.querySelector('.high-score').style.display = 'none';
    }
}

// Save high score
function saveHighScore() {
    const playerName = elements.playerName.value.trim() || 'Anonymous';
    const scoreData = {
        name: playerName,
        score: state.score,
        difficulty: state.currentDifficulty,
        moves: state.moves,
        time: state.time,
        accuracy: state.accuracy,
        date: new Date().toISOString()
    };
    
    // Get existing scores
    let highScores = JSON.parse(localStorage.getItem('memoryHighScores') || '[]');
    
    // Add new score
    highScores.push(scoreData);
    
    // Sort by score (descending) and keep top 10 per difficulty
    highScores.sort((a, b) => b.score - a.score);
    
    // Group by difficulty and keep top 10 for each
    const difficulties = ['easy', 'medium', 'hard'];
    let filteredScores = [];
    
    difficulties.forEach(diff => {
        const diffScores = highScores.filter(s => s.difficulty === diff).slice(0, 10);
        filteredScores.push(...diffScores);
    });
    
    // Save back to localStorage
    localStorage.setItem('memoryHighScores', JSON.stringify(filteredScores));
    
    // Update button
    elements.saveScoreBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
    elements.saveScoreBtn.disabled = true;
    elements.playerName.disabled = true;
    
    showNotification('High score saved!', 'success');
}

// Share result
function shareResult() {
    const shareText = `I just scored ${state.score} points in Memory Match! Can you beat my score?`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Memory Match Score',
            text: shareText,
            url: window.location.href
        });
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(shareText)
            .then(() => {
                showNotification('Result copied to clipboard!', 'info');
            })
            .catch(() => {
                alert(shareText);
            });
    }
}

// ============================================
// 7. UI FEEDBACK
// ============================================

// Show notification
function showNotification(message, type = 'info') {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    elements.notificationIcon.className = `fas ${icons[type] || icons.info}`;
    elements.notificationText.textContent = message;
    elements.notification.className = `notification ${type} show`;
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
        elements.notification.classList.remove('show');
    }, 3000);
}

// ============================================
// 8. INITIALIZATION
// ============================================

// Start the game when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Expose game functions for debugging
window.memoryGame = {
    state,
    functions: {
        createNewGame,
        togglePause,
        toggleSound,
        showHelp
    }
};

console.log(`
===========================================
Memory Match Game Initialized!
Difficulty: ${state.currentDifficulty}
Theme: ${state.currentTheme}
Sound: ${state.soundEnabled ? 'On' : 'Off'}
===========================================

Controls:
- Click cards to flip them
- Find matching pairs
- Complete with fewest moves
- Beat your high score!

Keyboard Shortcuts:
- Space: Pause/Resume
- Ctrl+N: New Game
- Escape: Close modals
===========================================
`);