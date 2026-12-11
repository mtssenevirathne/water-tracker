
const goalInput = document.getElementById("goal");
const consumedDisplay = document.getElementById("consumed");
const percentageDisplay = document.getElementById("percentage");
const remainingDisplay = document.getElementById("remaining");
const waterCircle = document.getElementById("water-circle");

const historyList = document.getElementById("history-list");
const emptyMessage = document.getElementById("empty-message");

const customInput = document.getElementById("custom-amount");

const STORAGE_KEY = "aquaTrackData";

function today() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function createDefaultData() {
  return {
    date: today(),
    goal: 2000,
    history: []
  };
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return createDefaultData();

    const data = JSON.parse(saved);

    if (
      data.date !== today() ||
      !Number.isFinite(data.goal) ||
      data.goal <= 0 ||
      !Array.isArray(data.history)
    ) {
      return createDefaultData();
    }

    return data;
  } catch {
    return createDefaultData();
  }
}

let data = loadData();

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getTotal() {
  return data.history.reduce(
    (total, entry) => total + entry.amount,
    0
  );
}

function updateDisplay() {
  const total = getTotal();
  const percentage = Math.round((total / data.goal) * 100);
  const remaining = Math.max(data.goal - total, 0);

  consumedDisplay.textContent = total.toLocaleString();
  percentageDisplay.textContent = `${percentage}% completed`;

  remainingDisplay.textContent = remaining > 0
    ? `${remaining.toLocaleString()} ml remaining`
    : `Daily goal achieved! 🎉`;

  const progress = Math.min((total / data.goal) * 100, 100);

  waterCircle.style.background = `
    conic-gradient(
      #2196d2 ${progress}%,
      #e4f1f8 ${progress}%
    )
  `;

  renderHistory();
}

function addWater(amount) {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    alert("Please enter a valid water amount.");
    return;
  }

  if (getTotal() + amount > Number.MAX_SAFE_INTEGER) {
    alert("That amount is too large.");
    return;
  }

  data.history.unshift({
    amount: amount,
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    })
  });

  saveData();
  updateDisplay();
}

function renderHistory() {
  historyList.innerHTML = "";

  emptyMessage.style.display =
    data.history.length === 0 ? "block" : "none";

  data.history.forEach(entry => {
    const li = document.createElement("li");

    const amount = document.createElement("span");
    amount.textContent = `💧 ${entry.amount} ml`;

    const time = document.createElement("span");
    time.textContent = entry.time;

    li.append(amount, time);
    historyList.appendChild(li);
  });
}

document.querySelectorAll("[data-amount]").forEach(button => {
  button.addEventListener("click", () => {
    addWater(Number(button.dataset.amount));
  });
});

document.getElementById("add-custom").addEventListener("click", () => {
  if (customInput.value.trim() === "") {
    alert("Please enter an amount.");
    return;
  }

  const amount = Number(customInput.value);

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    alert("Enter a positive whole number in ml.");
    return;
  }

  addWater(amount);
  customInput.value = "";
});

document.getElementById("save-goal").addEventListener("click", () => {
  const goal = Number(goalInput.value);

  if (
    goalInput.value.trim() === "" ||
    !Number.isSafeInteger(goal) ||
    goal <= 0
  ) {
    alert("Please enter a valid daily goal.");
    return;
  }

  data.goal = goal;
  saveData();
  updateDisplay();

  alert("Daily goal updated!");
});

document.getElementById("reset").addEventListener("click", () => {
  if (!confirm("Reset today's water intake?")) return;

  data.history = [];
  saveData();
  updateDisplay();
});

document.getElementById("clear-history").addEventListener("click", () => {
  if (!confirm("Clear today's water history?")) return;

  data.history = [];
  saveData();
  updateDisplay();
});

goalInput.value = data.goal;
updateDisplay();
