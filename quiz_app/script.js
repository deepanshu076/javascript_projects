// Quiz Questions Database
const questions = [
    {
        id: 1,
        question: "What does 'DOM' stand for in JavaScript?",
        options: [
            "Document Object Model",
            "Data Object Management",
            "Digital Orientation Method",
            "Display Object Manipulation"
        ],
        correctAnswer: 0,
        difficulty: "easy",
        explanation: "DOM stands for Document Object Model, which represents the structure of HTML documents."
    },
    {
        id: 2,
        question: "Which keyword is used to declare a variable in JavaScript?",
        options: ["var", "let", "const", "All of the above"],
        correctAnswer: 3,
        difficulty: "easy",
        explanation: "JavaScript offers three ways to declare variables: var, let, and const."
    },
    {
        id: 3,
        question: "What is the output of: console.log(typeof null)?",
        options: ["'null'", "'undefined'", "'object'", "'number'"],
        correctAnswer: 2,
        difficulty: "medium",
        explanation: "In JavaScript, typeof null returns 'object', which is a historical bug in the language."
    },
    {
        id: 4,
        question: "Which method adds an element to the end of an array?",
        options: ["push()", "pop()", "shift()", "unshift()"],
        correctAnswer: 0,
        difficulty: "easy",
        explanation: "The push() method adds one or more elements to the end of an array."
    },
    {
        id: 5,
        question: "What does '===' operator check for?",
        options: [
            "Value equality only",
            "Type equality only",
            "Both value and type equality",
            "Reference equality"
        ],
        correctAnswer: 2,
        difficulty: "medium",
        explanation: "The '===' operator checks for both value and type equality (strict equality)."
    },
    {
        id: 6,
        question: "Which of these is NOT a JavaScript framework?",
        options: ["React", "Vue", "Angular", "Django"],
        correctAnswer: 3,
        difficulty: "medium",
        explanation: "Django is a Python web framework, not a JavaScript framework."
    },
    {
        id: 7,
        question: "What does 'NaN' stand for?",
        options: [
            "Not a Number",
            "Null and None",
            "Number and Null",
            "No Available Number"
        ],
        correctAnswer: 0,
        difficulty: "easy",
        explanation: "NaN stands for 'Not a Number' and represents invalid mathematical operations."
    },
    {
        id: 8,
        question: "What is closure in JavaScript?",
        options: [
            "A function that returns another function",
            "A function with access to its outer function's scope",
            "A way to close browser tabs",
            "A method to hide variables"
        ],
        correctAnswer: 1,
        difficulty: "hard",
        explanation: "A closure is a function that has access to its own scope, outer function's scope, and global scope."
    },
    {
        id: 9,
        question: "Which method converts JSON string to JavaScript object?",
        options: [
            "JSON.parse()",
            "JSON.stringify()",
            "JSON.convert()",
            "JSON.toObject()"
        ],
        correctAnswer: 0,
        difficulty: "medium",
        explanation: "JSON.parse() converts a JSON string to a JavaScript object."
    },
    {
        id: 10,
        question: "What is the purpose of 'use strict' in JavaScript?",
        options: [
            "To enable strict mode which catches common errors",
            "To make code run faster",
            "To force variable declarations",
            "Both A and C"
        ],
        correctAnswer: 3,
        difficulty: "hard",
        explanation: "'use strict' enables strict mode which helps catch common coding errors and unsafe actions."
    }
];

// Quiz State
const quizState = {
    currentQuestion: 0,
    score: 0,
    timer: 60,
    timerInterval: null,
    userAnswers: new Array(10).fill(null),
    selectedQuestions: [],
    quizStarted: false,
    quizSubmitted: false
};

// DOM Elements
const screens = {
    welcome: document.getElementById('welcome-screen'),
    quiz: document.getElementById('quiz-screen'),
    results: document.getElementById('results-screen')
};

const welcomeElements = {
    startBtn: document.getElementById('start-btn'),
    difficultySelect: document.getElementById('difficulty')
};

const quizElements = {
    timer: document.getElementById('timer'),
    score: document.getElementById('score'),
    currentQ: document.getElementById('current-q'),
    totalQ: document.getElementById('total-q'),
    progressBar: document.getElementById('progress-bar'),
    qNumber: document.getElementById('q-number'),
    questionText: document.getElementById('question-text'),
    difficultyBadge: document.getElementById('difficulty-badge'),
    optionsContainer: document.getElementById('options-container'),
    feedback: document.getElementById('feedback'),
    feedbackIcon: document.getElementById('feedback-icon'),
    feedbackMessage: document.getElementById('feedback-message'),
    explanation: document.getElementById('explanation'),
    submitBtn: document.getElementById('submit-quiz-btn'),
    prevBtn: document.getElementById('prev-btn'),
    nextBtn: document.getElementById('next-btn'),
    questionIndicators: document.getElementById('question-indicators')
};

const resultsElements = {
    finalScore: document.getElementById('final-score'),
    correctCount: document.getElementById('correct-count'),
    incorrectCount: document.getElementById('incorrect-count'),
    timeUsed: document.getElementById('time-used'),
    accuracy: document.getElementById('accuracy'),
    performanceMessage: document.getElementById('performance-message'),
    playerName: document.getElementById('player-name'),
    saveBtn: document.getElementById('save-btn'),
    restartBtn: document.getElementById('restart-btn'),
    homeBtn: document.getElementById('home-btn')
};

// Initialize Quiz
function initQuiz() {
    const difficulty = welcomeElements.difficultySelect.value;
    
    // Filter questions by difficulty
    if (difficulty === 'all') {
        quizState.selectedQuestions = [...questions];
    } else {
        quizState.selectedQuestions = questions.filter(q => q.difficulty === difficulty);
    }
    
    // Shuffle and take first 10 questions
    quizState.selectedQuestions = shuffleArray(quizState.selectedQuestions).slice(0, 10);
    
    // Reset state
    quizState.currentQuestion = 0;
    quizState.score = 0;
    quizState.timer = 60;
    quizState.userAnswers.fill(null);
    quizState.quizStarted = true;
    quizState.quizSubmitted = false;
    
    // Start quiz
    showScreen('quiz');
    startTimer();
    loadQuestion();
    createQuestionIndicators();
    updateUI();
}

// Shuffle array function
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Show screen
function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.style.display = 'none');
    screens[screenName].style.display = 'block';
}

// Timer functions
function startTimer() {
    clearInterval(quizState.timerInterval);
    updateTimerDisplay();
    
    quizState.timerInterval = setInterval(() => {
        quizState.timer--;
        updateTimerDisplay();
        
        if (quizState.timer <= 0) {
            clearInterval(quizState.timerInterval);
            submitQuiz();
        }
    }, 1000);
}

function updateTimerDisplay() {
    quizElements.timer.textContent = quizState.timer;
    
    if (quizState.timer <= 10) {
        quizElements.timer.style.color = '#dc3545';
        quizElements.timer.style.fontWeight = 'bold';
    }
}

// Load question
function loadQuestion() {
    const question = quizState.selectedQuestions[quizState.currentQuestion];
    
    // Update question info
    quizElements.qNumber.textContent = `Question ${quizState.currentQuestion + 1}`;
    quizElements.questionText.textContent = question.question;
    quizElements.currentQ.textContent = quizState.currentQuestion + 1;
    quizElements.totalQ.textContent = quizState.selectedQuestions.length;
    
    // Update difficulty badge
    quizElements.difficultyBadge.textContent = question.difficulty.charAt(0).toUpperCase() + 
                                               question.difficulty.slice(1);
    quizElements.difficultyBadge.className = `difficulty ${question.difficulty}`;
    
    // Clear and create options
    quizElements.optionsContainer.innerHTML = '';
    question.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'option-btn';
        if (quizState.userAnswers[quizState.currentQuestion] === index) {
            button.classList.add('selected');
        }
        
        button.innerHTML = `
            <span class="option-letter">${String.fromCharCode(65 + index)}</span>
            <span class="option-text">${option}</span>
        `;
        
        button.addEventListener('click', () => selectOption(index));
        quizElements.optionsContainer.appendChild(button);
    });
    
    // Update navigation buttons
    quizElements.prevBtn.disabled = quizState.currentQuestion === 0;
    quizElements.nextBtn.disabled = quizState.currentQuestion === quizState.selectedQuestions.length - 1;
    
    // Update progress bar
    const progress = ((quizState.currentQuestion + 1) / quizState.selectedQuestions.length) * 100;
    quizElements.progressBar.style.width = `${progress}%`;
    
    // Update question indicators
    updateQuestionIndicators();
    
    // Hide feedback
    quizElements.feedback.style.display = 'none';
}

// Select option
function selectOption(optionIndex) {
    quizState.userAnswers[quizState.currentQuestion] = optionIndex;
    
    // Update UI
    const options = document.querySelectorAll('.option-btn');
    options.forEach((option, index) => {
        option.classList.remove('selected');
        if (index === optionIndex) {
            option.classList.add('selected');
        }
    });
    
    // Check answer
    checkAnswer();
    updateQuestionIndicators();
    updateUI();
}

// Check answer
function checkAnswer() {
    const question = quizState.selectedQuestions[quizState.currentQuestion];
    const userAnswer = quizState.userAnswers[quizState.currentQuestion];
    
    if (userAnswer === null) return;
    
    const isCorrect = userAnswer === question.correctAnswer;
    
    // Show feedback
    if (isCorrect) {
        quizElements.feedbackIcon.className = 'fas fa-check';
        quizElements.feedbackMessage.textContent = 'Correct! Well done!';
        quizElements.feedback.style.background = '#d4edda';
    } else {
        quizElements.feedbackIcon.className = 'fas fa-times';
        quizElements.feedbackMessage.textContent = 'Incorrect. The right answer is marked.';
        quizElements.feedback.style.background = '#f8d7da';
    }
    
    quizElements.explanation.textContent = question.explanation;
    quizElements.feedback.style.display = 'block';
    
    // Update options styling
    const options = document.querySelectorAll('.option-btn');
    options.forEach((option, index) => {
        option.disabled = true;
        if (index === question.correctAnswer) {
            option.classList.add('correct');
        } else if (index === userAnswer && !isCorrect) {
            option.classList.add('incorrect');
        }
    });
}

// Create question indicators
function createQuestionIndicators() {
    quizElements.questionIndicators.innerHTML = '';
    
    quizState.selectedQuestions.forEach((_, index) => {
        const indicator = document.createElement('div');
        indicator.className = 'q-indicator';
        indicator.textContent = index + 1;
        indicator.addEventListener('click', () => {
            if (quizState.userAnswers[index] !== null || index === quizState.currentQuestion) {
                quizState.currentQuestion = index;
                loadQuestion();
            }
        });
        quizElements.questionIndicators.appendChild(indicator);
    });
    
    updateQuestionIndicators();
}

// Update question indicators
function updateQuestionIndicators() {
    const indicators = document.querySelectorAll('.q-indicator');
    indicators.forEach((indicator, index) => {
        indicator.classList.remove('current', 'answered', 'unanswered');
        
        if (index === quizState.currentQuestion) {
            indicator.classList.add('current');
        } else if (quizState.userAnswers[index] !== null) {
            indicator.classList.add('answered');
        } else {
            indicator.classList.add('unanswered');
        }
    });
}

// Update UI
function updateUI() {
    // Update score
    calculateScore();
    quizElements.score.textContent = quizState.score;
    
    // Update submit button
    const answeredQuestions = quizState.userAnswers.filter(answer => answer !== null).length;
    const totalQuestions = quizState.selectedQuestions.length;
    quizElements.submitBtn.disabled = answeredQuestions < totalQuestions;
    
    if (answeredQuestions === totalQuestions) {
        quizElements.submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Quiz';
    } else {
        quizElements.submitBtn.innerHTML = `<i class="fas fa-paper-plane"></i> Submit (${answeredQuestions}/${totalQuestions})`;
    }
}

// Calculate score
function calculateScore() {
    let score = 0;
    quizState.selectedQuestions.forEach((question, index) => {
        if (quizState.userAnswers[index] === question.correctAnswer) {
            switch(question.difficulty) {
                case 'easy': score += 10; break;
                case 'medium': score += 20; break;
                case 'hard': score += 30; break;
                default: score += 10;
            }
        }
    });
    quizState.score = score;
    return score;
}

// Navigation functions
function nextQuestion() {
    if (quizState.currentQuestion < quizState.selectedQuestions.length - 1) {
        quizState.currentQuestion++;
        loadQuestion();
    }
}

function prevQuestion() {
    if (quizState.currentQuestion > 0) {
        quizState.currentQuestion--;
        loadQuestion();
    }
}

// Submit quiz
function submitQuiz() {
    clearInterval(quizState.timerInterval);
    quizState.quizSubmitted = true;
    
    // Calculate final results
    const totalQuestions = quizState.selectedQuestions.length;
    const correctAnswers = quizState.selectedQuestions.reduce((count, question, index) => {
        return count + (quizState.userAnswers[index] === question.correctAnswer ? 1 : 0);
    }, 0);
    
    const incorrectAnswers = totalQuestions - correctAnswers;
    const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
    const timeUsed = 60 - quizState.timer;
    
    // Update results screen
    resultsElements.finalScore.textContent = accuracy;
    resultsElements.correctCount.textContent = correctAnswers;
    resultsElements.incorrectCount.textContent = incorrectAnswers;
    resultsElements.timeUsed.textContent = `${timeUsed}s`;
    resultsElements.accuracy.textContent = `${accuracy}%`;
    
    // Set performance message
    let message = '';
    if (accuracy >= 90) {
        message = 'Excellent! You are a JavaScript expert! 🎯';
    } else if (accuracy >= 75) {
        message = 'Great job! You know JavaScript well! 🌟';
    } else if (accuracy >= 60) {
        message = 'Good work! Keep learning! 👍';
    } else if (accuracy >= 40) {
        message = 'Not bad! Review and try again! 📚';
    } else {
        message = 'Keep practicing! You\'ll get better! 💪';
    }
    resultsElements.performanceMessage.textContent = message;
    
    // Show results screen
    showScreen('results');
}

// Save score
function saveScore() {
    const name = resultsElements.playerName.value.trim() || 'Anonymous';
    const score = parseInt(resultsElements.finalScore.textContent);
    
    // Get existing scores
    const scores = JSON.parse(localStorage.getItem('quizScores') || '[]');
    
    // Add new score
    scores.push({
        name: name,
        score: score,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString()
    });
    
    // Sort by score (descending) and keep top 10
    scores.sort((a, b) => b.score - a.score);
    const topScores = scores.slice(0, 10);
    
    // Save to localStorage
    localStorage.setItem('quizScores', JSON.stringify(topScores));
    
    // Update button
    resultsElements.saveBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
    resultsElements.saveBtn.disabled = true;
}

// Event Listeners
welcomeElements.startBtn.addEventListener('click', initQuiz);

quizElements.prevBtn.addEventListener('click', prevQuestion);
quizElements.nextBtn.addEventListener('click', nextQuestion);
quizElements.submitBtn.addEventListener('click', submitQuiz);

resultsElements.saveBtn.addEventListener('click', saveScore);
resultsElements.restartBtn.addEventListener('click', initQuiz);
resultsElements.homeBtn.addEventListener('click', () => showScreen('welcome'));

// Initialize
showScreen('welcome');