const STORAGE_KEY = "money-ledger-records";
const typeLabels = { income: "收入", expense: "支出", budget: "预算", gift: "礼金" };
const seedRecords = [
  { type: "income", category: "工资", amount: 18000, date: "2026-08-01", note: "8 月薪资" },
  { type: "budget", category: "生活预算", amount: 6000, date: "2026-08-01", note: "本月可支配预算" },
  { type: "expense", category: "餐饮", amount: 86.5, date: "2026-08-02", note: "晚餐" },
  { type: "gift", category: "婚礼礼金", amount: 800, date: "2026-08-03", note: "给同学礼金" }
];

const form = document.querySelector("#entryForm");
const filterType = document.querySelector("#filterType");
const rows = document.querySelector("#ledgerRows");
const dateInput = document.querySelector("#date");

dateInput.valueAsDate = new Date();
let records = loadRecords();
render();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const record = {
    type: form.type.value,
    category: form.category.value.trim(),
    amount: Number(form.amount.value),
    date: form.date.value,
    note: form.note.value.trim()
  };
  records = [record, ...records];
  saveRecords();
  form.reset();
  dateInput.valueAsDate = new Date();
  render();
});

filterType.addEventListener("change", render);
document.querySelector("#quickExpenseButton").addEventListener("click", () => {
  form.type.value = "expense";
  form.category.value = "餐饮";
  form.amount.focus();
});

function loadRecords() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : seedRecords;
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function render() {
  const visibleRecords = filterType.value === "all" ? records : records.filter((record) => record.type === filterType.value);
  rows.innerHTML = visibleRecords.length ? visibleRecords.map(renderRow).join("") : '<p class="empty">还没有记录，先添加一笔吧。</p>';
  updateSummary(records);
}

function renderRow(record) {
  return `<div class="ledger-row" role="row">
    <span><span class="badge ${record.type}">${typeLabels[record.type]}</span></span>
    <span>${escapeHtml(record.category)}</span>
    <strong>${formatCurrency(record.amount)}</strong>
    <span>${record.date}</span>
    <span>${escapeHtml(record.note || "—")}</span>
  </div>`;
}

function updateSummary(allRecords) {
  const totalByType = (type) => allRecords.filter((record) => record.type === type).reduce((sum, record) => sum + record.amount, 0);
  const income = totalByType("income");
  const expense = totalByType("expense");
  const budget = totalByType("budget");
  const gift = totalByType("gift");
  document.querySelector("#incomeTotal").textContent = formatCurrency(income);
  document.querySelector("#expenseTotal").textContent = formatCurrency(expense);
  document.querySelector("#budgetLeft").textContent = formatCurrency(budget - expense);
  document.querySelector("#giftTotal").textContent = formatCurrency(gift);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("zh-CN", { style: "currency", currency: "CNY" }).format(value);
}

function escapeHtml(value) {
  return value.replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
}
