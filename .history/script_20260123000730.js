 let tasks = [];
 let currentFilter = "all";
 let selectedPriority = "medium";
 let editingTaskId = null;
 let timerInterval = null;
 let timerSeconds = 1500;
 let timerRunning = false;

 const quotes = [
 "The secret of getting ahead is getting started. - Mark Twain",
 "Success is the sum of small efforts repeated day in and day out. - Robert Collier",
 "Focus on being productive instead of busy. - Tim Ferriss",
 "You don't have to be great to start, but you have to start to be great. - Zig Ziglar",
 "The way to get started is to quit talking and begin doing. - Walt Disney",
 "Don't watch the clock; do what it does. Keep going. - Sam Levenson",
 "Believe you can and you're halfway there. - Theodore Roosevelt",
 ];

 function updateDate() {
 const now = new Date();
 const options = {
 weekday: "long",
 year: "numeric",
 month: "long",
 day: "numeric",
 };
 document.getElementById("dateDisplay").textContent =
 now.toLocaleDateString("en-US", options);
 }

 function updateQuote() {
 const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
 document.getElementById("quote").textContent = randomQuote;
 }

 function selectPriority(priority) {
 selectedPriority = priority;
 document.querySelectorAll(".priority-btn").forEach((btn) => {
 btn.classList.remove("active");
 });
 document
 .querySelector(`.priority-btn.${priority}`)
 .classList.add("active");
 }

 function addTask() {
 const input = document.getElementById("taskInput");
 const category = document.getElementById("categorySelect").value;
 const dueDate = document.getElementById("dueDate").value;
 const dueTime = document.getElementById("dueTime").value;
 const text = input.value.trim();

 if (text === "") return;

 const task = {
 id: Date.now(),
 text: text,
 priority: selectedPriority,
 category: category,
 completed: false,
 createdAt: new Date().toLocaleTimeString("en-US", {
 hour: "2-digit",
 minute: "2-digit",
 }),
 dueDate: dueDate,
 dueTime: dueTime,
 notes: "",
 };

 tasks.unshift(task);
 input.value = "";
 document.getElementById("dueDate").value = "";
 document.getElementById("dueTime").value = "";
 renderTasks();
 updateStats();
 updateCategoryTags();
 }

 function toggleTask(id) {
 const task = tasks.find((t) => t.id === id);
 if (task) {
 task.completed = !task.completed;
 if (task.completed) {
 showCelebration();
 updateStreak();
 }
 renderTasks();
 updateStats();
 }
 }

 function deleteTask(id) {
 if (confirm("Are you sure you want to delete this task?")) {
 tasks = tasks.filter((t) => t.id !== id);
 renderTasks();
 updateStats();
 updateCategoryTags();
 }
 }

 function editTask(id) {
 const task = tasks.find((t) => t.id === id);
 if (task) {
 editingTaskId = id;
 document.getElementById("editTaskInput").value = task.text;
 document.getElementById("editCategorySelect").value = task.category;
 document.getElementById("editDueDate").value = task.dueDate || "";
 document.getElementById("editDueTime").value = task.dueTime || "";
 document.getElementById("editPrioritySelect").value = task.priority;
 document.getElementById("editTaskNotes").value = task.notes || "";
 document.getElementById("editModal").classList.add("active");
 }
 }

 function saveEdit() {
 const task = tasks.find((t) => t.id === editingTaskId);
 if (task) {
 task.text = document.getElementById("editTaskInput").value;
 task.category = document.getElementById("editCategorySelect").value;
 task.dueDate = document.getElementById("editDueDate").value;
 task.dueTime = document.getElementById("editDueTime").value;
 task.priority = document.getElementById("editPrioritySelect").value;
 task.notes = document.getElementById("editTaskNotes").value;
 renderTasks();
 updateStats();
 closeEditModal();
 }
 }

 function closeEditModal() {
 document.getElementById("editModal").classList.remove("active");
 editingTaskId = null;
 }

 function setFilter(filter) {
 currentFilter = filter;
 document.querySelectorAll(".filter-btn").forEach((btn) => {
 btn.classList.remove("active");
 });
 event.target.classList.add("active");
 renderTasks();
 }

 function filterTasks() {
 renderTasks();
 }

 function getFilteredTasks() {
 const searchTerm = document
 .getElementById("searchInput")
 .value.toLowerCase();
 let filtered = tasks;

 if (searchTerm) {
 filtered = filtered.filter(
 (t) =>
 t.text.toLowerCase().includes(searchTerm) ||
 t.category.toLowerCase().includes(searchTerm)
 );
 }

 const today = new Date().toISOString().split("T")[0];

 switch (currentFilter) {
 case "active":
 return filtered.filter((t) => !t.completed);
 case "completed":
 return filtered.filter((t) => t.completed);
 case "high":
 return filtered.filter((t) => t.priority === "high");
 case "today":
 return filtered.filter((t) => t.dueDate === today);
 default:
 return filtered;
 }
 }

 function isOverdue(task) {
 if (!task.dueDate || task.completed) return false;
 const now = new Date();
 const dueDateTime = new Date(
 task.dueDate + " " + (task.dueTime || "23:59")
 );
 return dueDateTime < now;
 }

 function renderTasks() {
 const taskList = document.getElementById("taskList");
 const filtered = getFilteredTasks();

 if (filtered.length === 0) {
 taskList.innerHTML = `
 <div class="empty-state">
 <i class="fas fa-inbox"></i>
 <p>No tasks to show</p>
 </div>
 `;
 return;
 }

 taskList.innerHTML = filtered
 .map((task) => {
 const categoryEmoji = {
 work: "💼",
 personal: "🏠",
 health: "💪",
 learning: "📚",
 other: "📌",
 };

 return `
 <div class="task-item ${task.completed ? "completed" : ""} ${
 isOverdue(task) ? "overdue" : ""
 }">
 <input type="checkbox" 
 class="task-checkbox" 
 ${task.completed ? "checked" : ""} 
 onchange="toggleTask(${task.id})">
 <div class="task-content">
 <div class="task-text">${task.text}</div>
 <div class="task-meta">
 <span class="task-time"><i class="far fa-clock"></i> ${
 task.createdAt
 }</span>
 <span class="task-category">${
 categoryEmoji[task.category]
 } ${task.category}</span>
 ${
 task.dueDate
 ? `<span class="task-due ${
 isOverdue(task) ? "text-danger" : ""
 }">
 <i class="far fa-calendar"></i> ${
 task.dueDate
 } ${task.dueTime || ""}
 </span>`
 : ""
 }
 </div>
 </div>
 <div class="task-actions">
 <span class="task-priority priority-${task.priority}">
 ${
 task.priority === "high"
 ? "🔥"
 : task.priority === "medium"
 ? "⭐"
 : "🌿"
 } 
 ${task.priority.toUpperCase()}
 </span>
 <button class="btn-edit" onclick="editTask(${task.id})">
 <i class="fas fa-edit"></i>
 </button>
 <button class="btn-delete" onclick="deleteTask(${
 task.id
 })">
 <i class="fas fa-trash"></i>
 </button>
 </div>
 </div>
 `;
 })
 .join("");
 }

 function updateStats() {
 const total = tasks.length;
 const completed = tasks.filter((t) => t.completed).length;
 const pending = total - completed;
 const productivity =
 total > 0 ? Math.round((completed / total) * 100) : 0;

 const high = tasks.filter(
 (t) => t.priority === "high" && !t.completed
 ).length;
 const medium = tasks.filter(
 (t) => t.priority === "medium" && !t.completed
 ).length;
 const low = tasks.filter(
 (t) => t.priority === "low" && !t.completed
 ).length;
 const overdue = tasks.filter((t) => isOverdue(t)).length;

 document.getElementById("totalTasks").textContent = total;
 document.getElementById("completedTasks").textContent = completed;
 document.getElementById("pendingTasks").textContent = pending;
 document.getElementById("productivityPercent").textContent =
 productivity + "%";

 document.getElementById("highCount").textContent = high;
 document.getElementById("mediumCount").textContent = medium;
 document.getElementById("lowCount").textContent = low;
 document.getElementById("overdueCount").textContent = overdue;

 document.getElementById("progressText").textContent =
 productivity + "% Complete";

 const circle = document.getElementById("progressCircle");
 const circumference = 339.292;
 const offset = circumference - (productivity / 100) * circumference;
 circle.style.strokeDashoffset = offset;
 }

 function updateCategoryTags() {
 const categories = [...new Set(tasks.map((t) => t.category))];
 const tagsContainer = document.getElementById("categoryTags");

 tagsContainer.innerHTML = categories
 .map((cat) => {
 const count = tasks.filter((t) => t.category === cat).length;
 const emoji = {
 work: "💼",
 personal: "🏠",
 health: "💪",
 learning: "📚",
 other: "📌",
 };
 return `<span class="category-tag" onclick="filterByCategory('${cat}')">
 ${emoji[cat]} ${cat} (${count})
 </span>`;
 })
 .join("");
 }

 function filterByCategory(category) {
 document.getElementById("searchInput").value = category;
 filterTasks();
 }

 function clearCompleted() {
 if (confirm("Are you sure you want to clear all completed tasks?")) {
 tasks = tasks.filter((t) => !t.completed);
 renderTasks();
 updateStats();
 updateCategoryTags();
 }
 }

 function sortTasks() {
 const priorityOrder = { high: 3, medium: 2, low: 1 };
 tasks.sort((a, b) => {
 if (a.completed !== b.completed) return a.completed ? 1 : -1;
 return priorityOrder[b.priority] - priorityOrder[a.priority];
 });
 renderTasks();
 }

 function exportTasks() {
 const data = JSON.stringify(tasks, null, 2);
 const blob = new Blob([data], { type: "application/json" });
 const url = URL.createObjectURL(blob);
 const a = document.createElement("a");
 a.href = url;
 a.download =
 "tasks_" + new Date().toISOString().split("T")[0] + ".json";
 a.click();
 }

 function showCelebration() {
 const emoji = ["🎉", "✨", "🎊", "🌟", "💫"][
 Math.floor(Math.random() * 5)
 ];
 const celebration = document.createElement("div");
 celebration.className = "celebration";
 celebration.textContent = emoji;
 document.body.appendChild(celebration);
 setTimeout(() => celebration.remove(), 1000);
 }

 function updateStreak() {
 const today = new Date().toDateString();
 let streak = parseInt(localStorage.getItem("streak") || "0");
 const lastCompleted = localStorage.getItem("lastCompleted");

 if (lastCompleted !== today) {
 streak++;
 localStorage.setItem("streak", streak);
 localStorage.setItem("lastCompleted", today);
 }

 document.getElementById("streakDays").textContent = streak;
 document.getElementById("streakText").textContent = streak;
 }

 function toggleTheme() {
 document.body.classList.toggle("dark-mode");
 const icon = document.getElementById("themeIcon");
 if (document.body.classList.contains("dark-mode")) {
 icon.className = "fas fa-sun";
 localStorage.setItem("theme", "dark");
 } else {
 icon.className = "fas fa-moon";
 localStorage.setItem("theme", "light");
 }
 }

 function startTimer() {
 if (!timerRunning) {
 timerRunning = true;
 timerInterval = setInterval(() => {
 if (timerSeconds > 0) {
 timerSeconds--;
 updateTimerDisplay();
 } else {
 pauseTimer();
 alert("⏰ Time's up! Great focus session!");
 }
 }, 1000);
 }
 }

 function pauseTimer() {
 timerRunning = false;
 clearInterval(timerInterval);
 }

 function resetTimer() {
 pauseTimer();
 timerSeconds = 1500;
 updateTimerDisplay();
 }

 function updateTimerDisplay() {
 const minutes = Math.floor(timerSeconds / 60);
 const seconds = timerSeconds % 60;
 document.getElementById("timerDisplay").textContent = `${minutes
 .toString()
 .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
 }

 document
 .getElementById("taskInput")
 .addEventListener("keypress", function (e) {
 if (e.key === "Enter") {
 addTask();
 }
 });

 document
 .getElementById("editModal")
 .addEventListener("click", function (e) {
 if (e.target === this) {
 closeEditModal();
 }
 });

 if (localStorage.getItem("theme") === "dark") {
 toggleTheme();
 }

 updateDate();
 updateQuote();
 renderTasks();
 updateStats();
 updateCategoryTags();
 updateStreak();
