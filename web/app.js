import { calculatePosition } from "./calculator-core.mjs";

const form = document.getElementById("calculator-form");
const fields = {
  balance: document.getElementById("balance"),
  stopLoss: document.getElementById("stop-loss"),
  risk: document.getElementById("risk"),
  reward: document.getElementById("reward")
};

const output = {
  lot: document.getElementById("lot-size"),
  lotNote: document.getElementById("lot-note"),
  riskAmount: document.getElementById("risk-amount"),
  loss: document.getElementById("potential-loss"),
  tp: document.getElementById("take-profit"),
  profit: document.getElementById("potential-profit"),
  actualRisk: document.getElementById("actual-risk"),
  priceMove: document.getElementById("price-move"),
  state: document.getElementById("result-state"),
  message: document.getElementById("validation-message")
};

const STORAGE_KEY = "semmy-gold-pwa-v1";
const numberFmt = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const lotFmt = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function readNumber(input) {
  const value = Number(input.value);
  return Number.isFinite(value) ? value : NaN;
}

function fmt(value) {
  return Number.isFinite(value) ? numberFmt.format(value) : "—";
}

function saveInputs() {
  try {
    const saved = Object.fromEntries(Object.entries(fields).map(([key, el]) => [key, el.value]));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch (error) {
    // The calculator remains usable when browser storage is unavailable.
  }
}

function loadInputs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    for (const [key, el] of Object.entries(fields)) {
      if (typeof saved?.[key] === "string") el.value = saved[key];
    }
  } catch (error) {
    // Ignore invalid or unavailable browser storage.
  }
}

function showError(message) {
  output.message.textContent = message;
  output.state.textContent = "PERIKSA INPUT";
  output.lot.textContent = "—";
  output.lotNote.textContent = "Belum ada rekomendasi posisi.";
  for (const key of ["riskAmount", "loss", "tp", "profit", "actualRisk", "priceMove"]) {
    output[key].textContent = "—";
  }
}

function calculate() {
  const balance = readNumber(fields.balance);
  const sl = readNumber(fields.stopLoss);
  const riskPercent = readNumber(fields.risk);
  const reward = readNumber(fields.reward);

  if (!(balance > 0)) return showError("Isi saldo akun dengan angka yang lebih besar dari 0 USC.");
  if (!(sl > 0)) return showError("Jarak SL harus lebih besar dari 0.");
  if (!(riskPercent > 0 && riskPercent <= 100)) return showError("Risiko harus berada di atas 0% dan maksimal 100%.");
  if (!(reward > 0)) return showError("Risk : Reward harus lebih besar dari 0.");

  try {
    const result = calculatePosition(balance, sl, riskPercent, reward);
    output.riskAmount.textContent = fmt(result.riskBudgetUsc);
    output.loss.textContent = fmt(result.potentialLossUsc);
    output.tp.textContent = fmt(result.takeProfitUnits);
    output.profit.textContent = fmt(result.potentialProfitUsc);
    output.priceMove.textContent = "$" + fmt(result.priceMoveUsd);
    output.actualRisk.textContent = fmt(result.actualRiskPercent) + "%";

    if (result.belowMinimum) {
      output.lot.textContent = "—";
      output.lotNote.textContent = "Budget risiko belum cukup untuk minimum 0.01 cent lot pada jarak SL ini.";
      output.state.textContent = "DI BAWAH MINIMUM";
    } else {
      output.lot.textContent = lotFmt.format(result.lot);
      output.lotNote.textContent = "Dibulatkan ke bawah per 0.01 cent lot agar potensi kerugian tidak melewati budget risiko.";
      output.state.textContent = "HASIL TERHITUNG";
    }

    output.message.textContent = "Perkiraan berdasarkan model 1 cent lot ≈ 1 troy ounce. Spread, komisi, slippage, dan spesifikasi akun dapat mengubah hasil aktual.";
    saveInputs();
  } catch (error) {
    showError(error instanceof Error ? error.message : "Periksa kembali input kalkulator.");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  calculate();
});

for (const input of Object.values(fields)) {
  input.addEventListener("input", calculate);
  input.addEventListener("change", saveInputs);
}

document.getElementById("reset-button").addEventListener("click", () => {
  fields.balance.value = "";
  fields.stopLoss.value = "60";
  fields.risk.value = "1";
  fields.reward.value = "3";
  try { localStorage.removeItem(STORAGE_KEY); } catch (error) {}
  calculate();
});

loadInputs();
if (fields.balance.value) calculate();

const connectionStatus = document.getElementById("connection-status");
function updateConnectionStatus() {
  connectionStatus.textContent = navigator.onLine ? "ONLINE" : "OFFLINE";
}
updateConnectionStatus();
window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {
      connectionStatus.textContent = "BROWSER MODE";
    });
  });
}
