// ✨ Nursing Exam Practice - Main Application ✨

// Application state
let state = {
    category: '',
    questions: [],
    currentIndex: 0,
    answers: [],
    timer: null,
    timeLeft: 0,
    useTimer: false
};

// Utility function to shuffle array
function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Show specific page
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
}

// Select category and load questions
function selectCategory(cat) {
    state.category = cat;
    
    if (cat === 'final') {
        state.questions = shuffle([...oncologyQuestions, ...imciQuestions, ...chnQuestions]);
    } else if (cat === 'oncology') {
        state.questions = shuffle([...oncologyQuestions]);
    } else if (cat === 'imci') {
        state.questions = shuffle([...imciQuestions]);
    } else if (cat === 'chn') {
        state.questions = shuffle([...chnQuestions]);
    }
    
    showPage('timer');
}

// Start quiz with timer
function startQuizWithTimer() {
    const mins = parseInt(document.getElementById('timerInput').value);
    if (mins < 1 || mins > 300) {
        alert('⚠️ Please enter a valid time between 1 and 300 minutes!');
        return;
    }
    state.timeLeft = mins * 60;
    state.useTimer = true;
    startQuiz();
}

// Start quiz without timer
function startQuizNoTimer() {
    state.useTimer = false;
    startQuiz();
}

// Initialize quiz
function startQuiz() {
    state.currentIndex = 0;
    state.answers = new Array(state.questions.length).fill(null);
    showPage('quiz');
    
    if (state.useTimer) {
        document.getElementById('timerDisplay').classList.remove('hidden');
        updateTimer();
        state.timer = setInterval(() => {
            state.timeLeft--;
            updateTimer();
            if (state.timeLeft <= 0) {
                clearInterval(state.timer);
                alert('⏰ Time\'s up! Submitting your exam...');
                submitQuiz();
            }
        }, 1000);
    }
    
    displayQuestion();
}

// Update timer display
function updateTimer() {
    const mins = Math.floor(state.timeLeft / 60);
    const secs = state.timeLeft % 60;
    document.getElementById('timerDisplay').textContent = `⏰ ${mins}:${secs.toString().padStart(2, '0')}`;
    
    if (state.timeLeft < 300) {
        document.getElementById('timerDisplay').classList.add('warning');
    }
}

// Display current question
function displayQuestion() {
    const q = state.questions[state.currentIndex];
    const progress = ((state.currentIndex + 1) / state.questions.length) * 100;
    
    // Update progress bar
    document.getElementById('progressFill').style.width = progress + '%';
    document.getElementById('progressFill').textContent = `Question ${state.currentIndex + 1} of ${state.questions.length}`;
    
    // Display question
    document.getElementById('questionNumber').textContent = `Question ${state.currentIndex + 1}`;
    document.getElementById('questionText').textContent = q.q;
    
    // Display choices
    const container = document.getElementById('choicesContainer');
    container.innerHTML = '';
    
    q.c.forEach((choice, idx) => {
        const div = document.createElement('div');
        div.className = 'choice';
        div.textContent = choice;
        
        // Show if previously selected
        if (state.answers[state.currentIndex] === idx) {
            div.classList.add('selected');
            if (idx === q.a) {
                div.classList.add('correct');
                div.textContent += ' ✓ Correct!';
            } else {
                div.classList.add('incorrect');
                div.textContent += ' ✗ Incorrect';
            }
        }
        
        // Always show correct answer if wrong answer was selected
        if (state.answers[state.currentIndex] !== null && idx === q.a && state.answers[state.currentIndex] !== q.a) {
            div.classList.add('correct');
            div.textContent = choice + ' ✓ Correct Answer';
        }
        
        div.onclick = () => selectAnswer(idx);
        container.appendChild(div);
    });
    
    // Update navigation buttons
    document.getElementById('prevBtn').style.display = state.currentIndex === 0 ? 'none' : 'inline-block';
    document.getElementById('nextBtn').style.display = state.currentIndex === state.questions.length - 1 ? 'none' : 'inline-block';
    document.getElementById('submitBtn').classList.toggle('hidden', state.currentIndex !== state.questions.length - 1);
}

// Select an answer
function selectAnswer(idx) {
    state.answers[state.currentIndex] = idx;
    displayQuestion();
}

// Go to next question
function nextQuestion() {
    if (state.currentIndex < state.questions.length - 1) {
        state.currentIndex++;
        displayQuestion();
    }
}

// Go to previous question
function previousQuestion() {
    if (state.currentIndex > 0) {
        state.currentIndex--;
        displayQuestion();
    }
}

// Submit quiz and show results
function submitQuiz() {
    if (state.timer) clearInterval(state.timer);
    
    // Calculate score
    let correct = 0;
    state.questions.forEach((q, i) => {
        if (state.answers[i] === q.a) correct++;
    });
    
    const pct = ((correct / state.questions.length) * 100).toFixed(1);
    
    // Display score
    document.getElementById('scoreDisplay').textContent = `${pct}%`;
    
    // Generate message based on score
    let msg = '';
    if (pct >= 90) msg = '🌟 Outstanding! You\'re amazing! 🌟';
    else if (pct >= 80) msg = '🎉 Excellent work! Keep it up! 🎉';
    else if (pct >= 70) msg = '👏 Good job! You\'re doing great! 👏';
    else if (pct >= 60) msg = '💪 Not bad! Keep practicing! 💪';
    else msg = '📚 Keep studying! You can do better! 📚';
    
    msg += `<br><br>You got ${correct} out of ${state.questions.length} questions correct!`;
    document.getElementById('scoreMessage').innerHTML = msg;
    
    // Hide timer and show results
    document.getElementById('timerDisplay').classList.add('hidden');
    showPage('results');
}

// Retake the same category
function retakeExam() {
    state.questions = shuffle(state.questions);
    state.currentIndex = 0;
    state.answers = new Array(state.questions.length).fill(null);
    showPage('timer');
}

// Go back to landing page
function backToLanding() {
    if (state.timer) clearInterval(state.timer);
    document.getElementById('timerDisplay').classList.add('hidden');
    
    // Reset state
    state = {
        category: '',
        questions: [],
        currentIndex: 0,
        answers: [],
        timer: null,
        timeLeft: 0,
        useTimer: false
    };
    
    showPage('landing');
}
