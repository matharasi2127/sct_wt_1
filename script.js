// ======================================
// CHRONOFLOW STOPWATCH
// ======================================


// ELEMENTS

const timer = document.getElementById("timer");
const statusText = document.getElementById("status");

const startBtn = document.getElementById("startBtn");
const lapBtn = document.getElementById("lapBtn");
const resetBtn = document.getElementById("resetBtn");

const timerRing = document.querySelector(".timer-ring");

const totalTime = document.getElementById("totalTime");
const bestLap = document.getElementById("bestLap");
const averageLap = document.getElementById("averageLap");
const lapCount = document.getElementById("lapCount");

const lapList = document.getElementById("lapList");
const performance = document.getElementById("performance");

const historyList = document.getElementById("historyList");
const clearHistory = document.getElementById("clearHistory");

const modal = document.getElementById("modal");
const closeModal = document.getElementById("closeModal");
const newSession = document.getElementById("newSession");


// VARIABLES

let startTime = 0;

let elapsedTime = 0;

let timerInterval = null;

let isRunning = false;

let previousLapTime = 0;

let laps = [];


// ======================================
// FORMAT TIME
// ======================================

function formatTime(ms) {

    const minutes = Math.floor(ms / 60000);

    const seconds =
        Math.floor((ms % 60000) / 1000);

    const centiseconds =
        Math.floor((ms % 1000) / 10);

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0") +
        "." +
        String(centiseconds).padStart(2, "0")
    );
}


// ======================================
// UPDATE TIMER
// ======================================

function updateTimer() {

    const formatted = formatTime(elapsedTime);

    const parts = formatted.split(".");

    timer.innerHTML =
        parts[0] +
        `<span>.${parts[1]}</span>`;

    totalTime.textContent = formatted;
}


// ======================================
// START / PAUSE
// ======================================

function toggleTimer() {

    if (!isRunning) {

        startTime =
            Date.now() - elapsedTime;

        timerInterval = setInterval(() => {

            elapsedTime =
                Date.now() - startTime;

            updateTimer();

        }, 10);

        isRunning = true;

        startBtn.innerHTML = `
            <i class="fa-solid fa-pause"></i>
            PAUSE
        `;

        statusText.textContent =
            "SESSION IN PROGRESS";

        lapBtn.disabled = false;

        timerRing.classList.add("running");

    }

    else {

        clearInterval(timerInterval);

        isRunning = false;

        startBtn.innerHTML = `
            <i class="fa-solid fa-play"></i>
            RESUME
        `;

        statusText.textContent =
            "SESSION PAUSED";

        timerRing.classList.remove("running");
    }
}


startBtn.addEventListener(
    "click",
    toggleTimer
);


// ======================================
// LAP
// ======================================

function recordLap() {

    if (!isRunning) return;

    const lapTime =
        elapsedTime - previousLapTime;

    previousLapTime =
        elapsedTime;

    const lap = {

        number: laps.length + 1,

        duration: lapTime,

        difference:
            laps.length > 0
                ? lapTime -
                  laps[laps.length - 1].duration
                : 0
    };

    laps.push(lap);

    updateLapList();

    updateStats();

    updatePerformance(lap);
}


lapBtn.addEventListener(
    "click",
    recordLap
);


// ======================================
// LAP LIST
// ======================================

function updateLapList() {

    if (laps.length === 0) {

        lapList.innerHTML = `
            <div class="empty">

                <div class="empty-icon">
                    <i class="fa-solid fa-flag-checkered"></i>
                </div>

                <h3>No laps recorded</h3>

                <p>
                    Start the stopwatch and press LAP
                    to track your intervals.
                </p>

            </div>
        `;

        return;
    }


    const durations =
        laps.map(lap => lap.duration);

    const fastest =
        Math.min(...durations);

    const longest =
        Math.max(...durations);


    lapList.innerHTML = "";


    [...laps]
        .reverse()
        .forEach(lap => {

            const row =
                document.createElement("div");

            row.className = "lap-row";


            if (lap.duration === fastest) {

                row.classList.add("fastest");

            }


            let comparison = "";


            if (lap.number === 1) {

                comparison =
                    `<span>FIRST LAP</span>`;

            }

            else if (lap.difference < 0) {

                const percent =
                    Math.abs(
                        lap.difference /
                        laps[lap.number - 2].duration *
                        100
                    ).toFixed(1);

                comparison =
                    `<span class="faster">
                        ↓ ${percent}% FASTER
                    </span>`;

            }

            else if (lap.difference > 0) {

                const percent =
                    (
                        lap.difference /
                        laps[lap.number - 2].duration *
                        100
                    ).toFixed(1);

                comparison =
                    `<span class="slower">
                        ↑ ${percent}% SLOWER
                    </span>`;

            }

            else {

                comparison =
                    `<span>CONSISTENT</span>`;
            }


            const width =
                (lap.duration / longest) * 100;


            row.innerHTML = `

                <div class="lap-number">
                    #${String(lap.number).padStart(2,"0")}
                </div>

                <div class="lap-time">
                    ${formatTime(lap.duration)}

                    ${
                        lap.duration === fastest
                            ? " 🏆"
                            : ""
                    }
                </div>

                <div class="lap-bar">

                    <div
                        class="lap-fill"
                        style="width:${width}%">
                    </div>

                </div>

                <div class="lap-difference">

                    ${comparison}

                </div>
            `;


            lapList.appendChild(row);

        });
}


// ======================================
// STATS
// ======================================

function updateStats() {

    lapCount.textContent =
        laps.length;


    if (laps.length === 0) {

        bestLap.textContent =
            "--:--.--";

        averageLap.textContent =
            "--:--.--";

        return;
    }


    const durations =
        laps.map(lap => lap.duration);


    const best =
        Math.min(...durations);


    const average =
        durations.reduce(
            (sum, value) =>
                sum + value,
            0
        ) / durations.length;


    bestLap.textContent =
        formatTime(best);

    averageLap.textContent =
        formatTime(average);
}


// ======================================
// PERFORMANCE
// ======================================

function updatePerformance(lap) {

    if (lap.number === 1) {

        performance.innerHTML = `
            <i class="fa-solid fa-flag"></i>
            First Lap
        `;

    }

    else if (lap.difference < 0) {

        performance.innerHTML = `
            <i class="fa-solid fa-arrow-trend-up"></i>
            Getting Faster
        `;

    }

    else if (lap.difference > 0) {

        performance.innerHTML = `
            <i class="fa-solid fa-arrow-trend-down"></i>
            Slowing Down
        `;

    }

    else {

        performance.innerHTML = `
            <i class="fa-solid fa-equals"></i>
            Consistent
        `;
    }
}


// ======================================
// SAVE SESSION
// ======================================

function saveSession() {

    if (elapsedTime === 0)
        return;


    const durations =
        laps.map(lap => lap.duration);


    const best =
        durations.length
            ? Math.min(...durations)
            : 0;


    const average =
        durations.length
            ? durations.reduce(
                (sum, value) =>
                    sum + value,
                0
            ) / durations.length
            : 0;


    const session = {

        date:
            new Date().toLocaleString(),

        total:
            elapsedTime,

        laps:
            laps.length,

        best:
            best,

        average:
            average
    };


    const history =
        JSON.parse(
            localStorage.getItem(
                "chronoFlowHistory"
            )
        ) || [];


    history.unshift(session);


    localStorage.setItem(
        "chronoFlowHistory",
        JSON.stringify(
            history.slice(0, 10)
        )
    );


    renderHistory();
}


// ======================================
// RESET
// ======================================

function resetTimer() {

    const hadSession =
        elapsedTime > 0;


    if (hadSession) {

        saveSession();

        showSummary();
    }


    clearInterval(timerInterval);


    timerInterval = null;

    isRunning = false;

    startTime = 0;

    elapsedTime = 0;

    previousLapTime = 0;

    laps = [];


    updateTimer();

    updateStats();

    updateLapList();


    startBtn.innerHTML = `
        <i class="fa-solid fa-play"></i>
        START
    `;

    statusText.textContent =
        "READY TO FOCUS";

    lapBtn.disabled = true;

    timerRing.classList.remove("running");


    performance.innerHTML = `
        <i class="fa-solid fa-bolt"></i>
        Waiting
    `;
}


resetBtn.addEventListener(
    "click",
    resetTimer
);


// ======================================
// HISTORY
// ======================================

function renderHistory() {

    const history =
        JSON.parse(
            localStorage.getItem(
                "chronoFlowHistory"
            )
        ) || [];


    if (history.length === 0) {

        historyList.innerHTML = `
            <div class="history-empty">
                No completed sessions yet.
            </div>
        `;

        return;
    }


    historyList.innerHTML = "";


    history.forEach(session => {

        const row =
            document.createElement("div");

        row.className =
            "history-row";


        row.innerHTML = `

            <div>
                <strong>
                    ${session.date}
                </strong>

                <span>
                    Session
                </span>
            </div>

            <div>
                <strong>
                    ${formatTime(session.total)}
                </strong>

                <span>
                    Total
                </span>
            </div>

            <div>
                <strong>
                    ${session.laps}
                </strong>

                <span>
                    Laps
                </span>
            </div>

            <div>
                <strong>
                    ${
                        session.best
                            ? formatTime(session.best)
                            : "--:--.--"
                    }
                </strong>

                <span>
                    Best
                </span>
            </div>
        `;


        historyList.appendChild(row);

    });
}


// ======================================
// CLEAR HISTORY
// ======================================

clearHistory.addEventListener(
    "click",
    function () {

        const confirmDelete =
            confirm(
                "Clear all session history?"
            );


        if (!confirmDelete)
            return;


        localStorage.removeItem(
            "chronoFlowHistory"
        );


        renderHistory();
    }
);


// ======================================
// SUMMARY
// ======================================

function showSummary() {

    const durations =
        laps.map(lap => lap.duration);


    const best =
        durations.length
            ? Math.min(...durations)
            : 0;


    const average =
        durations.length
            ? durations.reduce(
                (sum, value) =>
                    sum + value,
                0
            ) / durations.length
            : 0;


    document.getElementById(
        "summaryTime"
    ).textContent =
        formatTime(elapsedTime);


    document.getElementById(
        "summaryLaps"
    ).textContent =
        laps.length;


    document.getElementById(
        "summaryBest"
    ).textContent =
        best
            ? formatTime(best)
            : "--:--.--";


    document.getElementById(
        "summaryAverage"
    ).textContent =
        average
            ? formatTime(average)
            : "--:--.--";


    modal.classList.add("show");
}


// CLOSE MODAL

closeModal.addEventListener(
    "click",
    function () {

        modal.classList.remove("show");

    }
);


// NEW SESSION

newSession.addEventListener(
    "click",
    function () {

        modal.classList.remove("show");

    }
);


// ======================================
// KEYBOARD SHORTCUTS
// ======================================

document.addEventListener(
    "keydown",
    function(event) {

        if (
            event.target.tagName === "INPUT" ||
            event.target.tagName === "TEXTAREA"
        ) {
            return;
        }


        // SPACE

        if (event.code === "Space") {

            event.preventDefault();

            toggleTimer();

        }


        // L

        if (
            event.key.toLowerCase() === "l"
        ) {

            recordLap();

        }


        // R

        if (
            event.key.toLowerCase() === "r"
        ) {

            resetTimer();

        }

    }
);


// ======================================
// INITIALIZE
// ======================================

updateTimer();

updateStats();

updateLapList();

renderHistory();