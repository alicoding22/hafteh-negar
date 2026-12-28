
const habitForm = document.getElementById("habitForm");
const habitInput = document.getElementById("habitInput");
const habitList = document.getElementById("habitList");
const formMessage = document.getElementById("formMessage");
const overallProgress = document.getElementById("overallProgress");
const overallDetails = document.getElementById("overallDetails");
const overallProgressBar = document.getElementById("overallProgressBar");
const bestStreak = document.getElementById("bestStreak");
const todayCount = document.getElementById("todayCount");
const habitCount = document.getElementById("habitCount");
const resetWeek = document.getElementById("resetWeek");

const days = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

let habits = JSON.parse(localStorage.getItem("habits")) || [];

const todayIndex = (new Date().getDay() + 1) % 7;

function saveHabits() {
    localStorage.setItem("habits", JSON.stringify(habits));
}

function createId() {
    return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString();
}

function renderHabits() {
    habitList.innerHTML = "";

    if (habits.length === 0) {
        habitList.innerHTML = `
            <div class="empty-state">
                <p>هنوز عادتی اضافه نکرده‌ای!</p>
                <span>اولین عادتت را ثبت کن.</span>
            </div>
        `;
    }

    habits.forEach(habit => {
        const completed = habit.checks.filter(Boolean).length;
        const percentage = Math.round((completed / 7) * 100);

        const row = document.createElement("article");
        row.className = "habit-row";

        row.innerHTML = `
            <div class="habit-top">
                <div class="habit-info">
                    <h3>${escapeHTML(habit.title)}</h3>
                    <p>${completed} از ۷ روز انجام شده</p>
                </div>
                <div class="habit-actions">
                    <span class="habit-progress">${percentage}٪</span>
                    <button class="delete-habit" type="button" aria-label="حذف عادت">حذف</button>
                </div>
            </div>
            <div class="habit-days">
                ${days.map((day, index) => `
                    <button
                        type="button"
                        class="day-stamp ${habit.checks[index] ? "completed" : ""}"
                        aria-label="${day}"
                        aria-pressed="${habit.checks[index]}"
                        data-day="${index}"
                    >
                        ${habit.checks[index] ? "✓" : ""}
                    </button>
                `).join("")}
            </div>
        `;

        row.querySelectorAll(".day-stamp").forEach(button => {
            button.addEventListener("click", () => {
                const index = Number(button.dataset.day);
                habit.checks[index] = !habit.checks[index];
                saveHabits();
                renderHabits();
            });
        });

        row.querySelector(".delete-habit").addEventListener("click", () => {
            habits = habits.filter(item => item.id !== habit.id);
            saveHabits();
            renderHabits();
        });

        habitList.appendChild(row);
    });

    updateStats();
}

function updateStats() {
    const totalChecks = habits.reduce((sum, habit) => {
        return sum + habit.checks.filter(Boolean).length;
    }, 0);

    const totalPossible = habits.length * 7;
    const percentage = totalPossible
        ? Math.round((totalChecks / totalPossible) * 100)
        : 0;

    overallProgress.textContent = `${percentage}٪`;
    overallDetails.textContent = `${totalChecks} از ${totalPossible} روز انجام شده`;
    overallProgressBar.style.width = `${percentage}%`;

    const todayTotal = habits.filter(habit => habit.checks[todayIndex]).length;
    todayCount.textContent = `${todayTotal} عادت`;

    let longestStreak = 0;

    habits.forEach(habit => {
        let currentStreak = 0;

        habit.checks.forEach(done => {
            if (done) {
                currentStreak++;
                longestStreak = Math.max(longestStreak, currentStreak);
            } else {
                currentStreak = 0;
            }
        });
    });

    bestStreak.textContent = `${longestStreak} روز`;
    habitCount.textContent = `${habits.length} عادت`;
}

function escapeHTML(value) {
    return value.replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

habitForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = habitInput.value.trim();

    if (!title) {
        formMessage.textContent = "لطفاً نام عادت را وارد کن.";
        return;
    }

    habits.push({
        id: createId(),
        title: title,
        checks: Array(7).fill(false)
    });

    habitInput.value = "";
    formMessage.textContent = "";

    saveHabits();
    renderHabits();
});

resetWeek.addEventListener("click", () => {
    if (!habits.length) return;

    habits.forEach(habit => {
        habit.checks = Array(7).fill(false);
    });

    saveHabits();
    renderHabits();
});

renderHabits();
