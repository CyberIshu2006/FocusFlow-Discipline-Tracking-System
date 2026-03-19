document.addEventListener("DOMContentLoaded", () => {

    // ---------------- TIMER + PROGRESS ----------------
    const circle = document.querySelector(".progress-ring-circle");
    const radius = 90;
    const circumference = 2 * Math.PI * radius;

    if (circle) {
        circle.style.strokeDasharray = `${circumference}`;
        circle.style.strokeDashoffset = circumference;
    }

    // ---------------- VARIABLES ----------------
    let time = 1500;
    let timerRunning = false;
    let interval;

    let sessions = parseInt(localStorage.getItem("sessions")) || 0;
    let score = parseInt(localStorage.getItem("score")) || 0;

    let dailyGoal = 2;
    let isFocusMode = false;

    // ---------------- TASK SYSTEM ----------------
    let currentTask = localStorage.getItem("task") || "None";
    document.getElementById("currentTask").innerText = currentTask;

    function setTask() {
        let input = document.getElementById("taskInput").value;
        if (input.trim() === "") return;

        currentTask = input;
        localStorage.setItem("task", currentTask);
        document.getElementById("currentTask").innerText = currentTask;
    }

    // ---------------- ANALYTICS ----------------
    let todayTime = parseInt(localStorage.getItem("todayTime")) || 0;
    let todaySessions = parseInt(localStorage.getItem("todaySessions")) || 0;

    document.getElementById("todayTime").innerText = todayTime;
    document.getElementById("todaySessions").innerText = todaySessions;

    // ---------------- DAILY RESET ----------------
    let todayDate = new Date().toLocaleDateString();
    let savedDate = localStorage.getItem("date");

    if (savedDate !== todayDate) {
        todayTime = 0;
        todaySessions = 0;

        localStorage.setItem("todayTime", 0);
        localStorage.setItem("todaySessions", 0);
        localStorage.setItem("date", todayDate);

        document.getElementById("todayTime").innerText = 0;
        document.getElementById("todaySessions").innerText = 0;
    }

    // ---------------- STREAK ----------------
    let streak = parseInt(localStorage.getItem("streak")) || 0;
    let lastCompletedDate = localStorage.getItem("lastCompleted");

    document.getElementById("streak").innerText = streak;

    function updateStreak() {
        let today = new Date().toLocaleDateString();

        if (lastCompletedDate === today) return;

        let yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday = yesterday.toLocaleDateString();

        if (lastCompletedDate === yesterday) {
            streak++;
        } else {
            streak = 1;
        }

        localStorage.setItem("streak", streak);
        localStorage.setItem("lastCompleted", today);

        document.getElementById("streak").innerText = streak;
    }

    // ---------------- UI INIT ----------------
    document.getElementById("sessions").innerText = sessions;
    document.getElementById("score").innerText = score;

    const messages = [
        "Stay locked in.",
        "You're doing better than yesterday.",
        "Discipline > Motivation.",
        "Small wins matter.",
        "Keep going. You're building something."
    ];

    updateDisplay();
    updateLevel();
    showMessage();

    // ---------------- FUNCTIONS ----------------
    function updateDisplay() {
        let minutes = Math.floor(time / 60);
        let seconds = time % 60;

        document.getElementById("timer").innerText =
            `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

        if (circle) {
            let progress = time / 1500;
            circle.style.strokeDashoffset =
                circumference * (1 - progress);
        }
    }

    function startTimer() {
        if (timerRunning) return;

        timerRunning = true;

        interval = setInterval(() => {
            if (time > 0) {
                time--;
                updateDisplay();
            } else {
                completeSession();
            }
        }, 1000);
    }

    function completeSession() {
        clearInterval(interval);
        timerRunning = false;

        // Task complete
        localStorage.removeItem("task");
        document.getElementById("currentTask").innerText = "None";

        // Analytics
        todayTime += 25;
        todaySessions += 1;

        localStorage.setItem("todayTime", todayTime);
        localStorage.setItem("todaySessions", todaySessions);

        document.getElementById("todayTime").innerText = todayTime;
        document.getElementById("todaySessions").innerText = todaySessions;

        // Streak
        updateStreak();

        // Score + Sessions
        sessions++;
        score += 10;

        localStorage.setItem("sessions", sessions);
        localStorage.setItem("score", score);

        document.getElementById("sessions").innerText = sessions;
        document.getElementById("score").innerText = score;

        updateLevel();

        if (sessions % dailyGoal === 0) {
            showMessage("🎯 Daily Goal Completed!");
        } else {
            showMessage();
        }

        showPopup();
    }

    function resetTimer() {
        clearInterval(interval);
        time = 1500;
        timerRunning = false;
        updateDisplay();

        document.getElementById("startPauseBtn").innerText = "Start";
    }

    function toggleTimer() {
        let btn = document.getElementById("startPauseBtn");

        if (!timerRunning) {
            startTimer();
            btn.innerText = "Pause";
        } else {
            clearInterval(interval);
            timerRunning = false;
            btn.innerText = "Start";
        }
    }

    function updateLevel() {
        let levelText = "Beginner";

        if (score >= 200) levelText = "Focused";
        if (score >= 400) levelText = "Deep Worker";
        if (score >= 600) levelText = "Elite";

        document.getElementById("level").innerText = levelText;
    }

    function showMessage(text = null) {
        let box = document.getElementById("messageBox");

        if (!text) {
            let random = messages[Math.floor(Math.random() * messages.length)];
            box.innerText = random;
        } else {
            box.innerText = text;
        }
    }

    function showPopup() {
        let popup = document.createElement("div");
        popup.innerText = "🔥 Focus Session Complete!";

        popup.style.position = "fixed";
        popup.style.top = "20px";
        popup.style.right = "20px";
        popup.style.background = "cyan";
        popup.style.color = "black";
        popup.style.padding = "15px 20px";
        popup.style.borderRadius = "10px";
        popup.style.boxShadow = "0 0 15px cyan";

        document.body.appendChild(popup);

        setTimeout(() => popup.remove(), 3000);
    }

    function toggleFocusMode() {
        let body = document.body;
        let btn = document.getElementById("focusBtn");

        if (!isFocusMode) {
            if (document.documentElement.requestFullscreen) {
                document.documentElement.requestFullscreen();
            }

            body.classList.add("focus-mode");
            btn.innerText = "Exit Focus Mode";
            isFocusMode = true;

        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }

            body.classList.remove("focus-mode");
            btn.innerText = "Enter Focus Mode";
            isFocusMode = false;
        }
    }

    // ---------------- PENALTY SYSTEM ----------------
    document.addEventListener("visibilitychange", () => {
        if (document.hidden && timerRunning) {
            score = Math.max(0, score - 5);
            localStorage.setItem("score", score);

            document.getElementById("score").innerText = score;
            showMessage("⚠️ Focus broken! -5 points");
        }
    });

    // ---------------- GLOBAL FUNCTIONS ----------------
    window.toggleTimer = toggleTimer;
    window.resetTimer = resetTimer;
    window.toggleFocusMode = toggleFocusMode;
    window.setTask = setTask;

});