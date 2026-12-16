import { escapeHtml } from "../fn/format.js";
import { t } from "../i18n/i18n.js";
import {
  getFoodCode, getFoodName, getEnergy, getProtein, getFat, getCarbohydrate,
  getCalcium, getIron, getPhosphorus, getVitaminC,
} from "../fn/nutrientGetters.js";
import {
  getNutrientRequirements, getRequirementByAgeGender, getRequirementAgeOptions,
  getAgeLabel, getAgeObject,
} from "../services/nutrientRequirementService.js";
import { renderCalculationInfo } from "./calculationInfo.js";
import { renderTable } from "../layouts/tableLayout.js";

const macro = [
  ["energy", "proximates", "Energy (kcal)", getEnergy],
  ["protein", "proximates", "Protein (g)", getProtein],
  ["fat", "proximates", "Fat (g)", getFat],
  ["carbohydrate", "proximates", "Carbohydrate (g)", getCarbohydrate],
];
const micro = [
  ["calcium", "minerals", "Calcium (mg)", getCalcium],
  ["iron", "minerals", "Iron (mg)", getIron],
  ["phosphorus", "minerals", "Phosphorus (mg)", getPhosphorus],
  ["vitamin-c", "vitamins", "Vitamin C (mg)", getVitaminC],
];
const fields = [...macro, ...micro];
const fmt = value => Number.isFinite(value) ? value.toFixed(2) : "—";
const amountValue = value => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;

function nutrient(food, [, group, key, getter]) {
  const raw = food?.[group]?.[key];
  return raw == null || String(raw).trim() === "" || !Number.isFinite(getter(food))
    ? null : getter(food);
}

export function formatPercent(intake, requirement) {
  if (!Number.isFinite(intake) || !Number.isFinite(requirement) || requirement <= 0) return "";
  return `${((intake / requirement) * 100).toFixed(2)}%`;
}

function findFoodByCode(nutritionData, code) {
  return nutritionData.find(food => getFoodCode(food) === code);
}

export function calculateFood(food, grams) {
  const amount = amountValue(grams);
  const result = { amount };
  for (const field of fields) {
    const value = nutrient(food, field);
    result[field[0]] = value === null ? null : value * amount / 100;
  }
  return result;
}

export function calculateTotals(rows) {
  const totals = { amount: rows.reduce((sum, row) => sum + row.amount, 0) };
  for (const [key] of fields) {
    totals[key] = rows.every(row => Number.isFinite(row[key]))
      ? rows.reduce((sum, row) => sum + row[key], 0) : null;
  }
  return totals;
}

function inputValues(input) {
  const amount = amountValue(input.value);
  const values = { amount };
  for (const [key] of fields) {
    const raw = input.getAttribute(`data-${key}`);
    values[key] = raw == null || raw === "" || !Number.isFinite(Number(raw))
      ? null : Number(raw) * amount / 100;
  }
  return values;
}

export function collectTotals(container = document) {
  return calculateTotals(Array.from(container.querySelectorAll(".amount-input"), inputValues));
}

function renderAgeOptions(ageOptions = [], selectedAge = "") {
  return `<option value="" ${selectedAge ? "" : "selected"} disabled>${escapeHtml(t("form.age"))}</option>
    ${ageOptions.map(age => `<option value="${escapeHtml(age.value)}" ${selectedAge === age.value ? "selected" : ""}>${escapeHtml(getAgeLabel(age.label))}</option>`).join("")}`;
}

function renderGenderOptions(selectedGender = "") {
  return `<option value="" ${selectedGender ? "" : "selected"} disabled>${escapeHtml(t("form.gender"))}</option>
    ${["male", "female"].map(gender => `<option value="${gender}" ${selectedGender === gender ? "selected" : ""}>${escapeHtml(t(`form.${gender}`))}</option>`).join("")}`;
}

function removeButton(food) {
  return `<button type="button" class="button is-small is-danger is-light remove-row-btn" data-code="${escapeHtml(getFoodCode(food))}" aria-label="${escapeHtml(t("calculationPage.remove"))}">×</button>`;
}

function renderAmountInput(food, amount) {
  const code = escapeHtml(getFoodCode(food));
  return `<input id="amount-${code}" class="input is-small amount-input" type="number" min="0" step="0.01" value="${amountValue(amount)}" data-code="${code}"
    aria-label="${escapeHtml(t("calculation.amount"))}: ${escapeHtml(getFoodName(food))}"
    ${fields.map(field => `data-${field[0]}="${nutrient(food, field) ?? ""}"`).join(" ")}>`;
}

function renderFooter(kind, fieldList, ageOptions, selectedAge, selectedGender) {
  const isMacro = kind === "macro";
  const cells = prefix => fieldList.map(([key]) => `<td id="${prefix}-${key}" class="has-text-right">${prefix === "total" ? "0.00" : ""}</td>`).join("");
  return `<tr class="has-background-light has-text-weight-semibold calculation-total">
    <td>${escapeHtml(t("calculation.total"))}</td>
    <td id="${isMacro ? "total-amount" : "micro-total-amount"}" class="has-text-right">0.00</td>${cells("total")}<td></td></tr>
    <tr class="has-text-weight-semibold">
    ${isMacro ? `<td><div class="select is-small is-fullwidth"><select id="requirement-age" aria-label="${escapeHtml(t("form.age"))}">${renderAgeOptions(ageOptions, selectedAge)}</select></div></td>
    <td><div class="select is-small is-fullwidth"><select id="requirement-gender" aria-label="${escapeHtml(t("form.gender"))}">${renderGenderOptions(selectedGender)}</select></div></td>`
    : `<td id="selected-age-micro"></td><td id="selected-gender-micro"></td>`}
    ${cells("req")}<td></td></tr>
    <tr><td colspan="2" class="has-text-centered has-text-weight-semibold">${escapeHtml(t("calculation.percentRequirement"))}</td>${cells("percent")}<td></td></tr>`;
}

function renderNutrientTable(kind, selectedFoods, ageOptions, selectedAge, selectedGender, amounts) {
  const isMacro = kind === "macro", fieldList = isMacro ? macro : micro;
  const getAmount = food => amounts.get(getFoodCode(food)) ?? 100;
  const columns = [
    {label:t("table.foodName"),render:food=>escapeHtml(getFoodName(food))},
    {label:`${t("calculation.amount")} (g)`, tdClass:"has-text-right", render:food=>isMacro
      ? renderAmountInput(food, getAmount(food))
      : `<span id="micro-amount-${escapeHtml(getFoodCode(food))}">${fmt(getAmount(food))}</span>`},
    ...fieldList.map(([key,,label])=>({label:t(`nutrients.${label}`),thClass:"has-text-right",tdClass:"has-text-right",
      render:food=>`<span id="${key}-${escapeHtml(getFoodCode(food))}">${fmt(calculateFood(food,getAmount(food))[key])}</span>`})),
    {label:"",tdClass:"has-text-centered",render:removeButton},
  ];
  return `<section class="calculation-section">${renderTable({
    title:t(isMacro ? "calculation.macroTitle" : "calculation.microTitle"),
    rows:selectedFoods, columns,
    footer:renderFooter(kind, fieldList, ageOptions, selectedAge, selectedGender),
    tableClass:"table is-fullwidth is-bordered is-striped is-narrow",
  })}</section>`;
}

function renderMacrosTable(selectedFoods=[], ageOptions=[], selectedAge="", selectedGender="", amounts=new Map()) {
  return renderNutrientTable("macro",selectedFoods,ageOptions,selectedAge,selectedGender,amounts);
}
function renderMicrosTable(selectedFoods=[], amounts=new Map()) {
  return renderNutrientTable("micro",selectedFoods,[],"","",amounts);
}

export function renderCalculationTable(selectedFoods=[], ageOptions=[], selectedAge="", selectedGender="", amounts=new Map()) {
  if (!selectedFoods.length) return renderCalculationInfo();
  return `<div id="calculationTableWrap" class="mt-4">
    ${renderMacrosTable(selectedFoods,ageOptions,selectedAge,selectedGender,amounts)}
    ${renderMicrosTable(selectedFoods,amounts)}
    <p class="calculation-reference-note">${escapeHtml(t("calculationPage.missing"))} ${escapeHtml(t("calculationPage.source"))}</p>
  </div>`;
}

function setText(container,id,value) {
  // IDs originate from the existing food code dataset; CSS.escape covers special characters.
  const el = container.querySelector(`#${CSS.escape(id)}`);
  if (el) el.textContent = value;
}

export function updateRowValues(code, container=document) {
  const input = container.querySelector(`#${CSS.escape(`amount-${code}`)}`);
  if (!input) return;
  if (Number(input.value) < 0) input.value = "0";
  const values = inputValues(input);
  for (const [key] of fields) setText(container,`${key}-${code}`,fmt(values[key]));
  setText(container,`micro-amount-${code}`,fmt(values.amount));
}

export function updateTotals(container=document) {
  const totals = collectTotals(container);
  setText(container,"total-amount",fmt(totals.amount));
  setText(container,"micro-total-amount",fmt(totals.amount));
  for (const [key] of fields) setText(container,`total-${key}`,fmt(totals[key]));
}

const summaryVersions = new WeakMap();
export async function updateRequirementSummary(container=document) {
  const version = (summaryVersions.get(container) || 0) + 1;
  summaryVersions.set(container,version);
  const age = container.querySelector("#requirement-age")?.value || "";
  const gender = container.querySelector("#requirement-gender")?.value || "";
  const clear = () => {
    setText(container,"selected-age-micro","");
    setText(container,"selected-gender-micro","");
    for (const [key] of fields) {
      setText(container,`req-${key}`,"");
      setText(container,`percent-${key}`,"");
    }
  };
  if (!age || !gender) { clear(); return; }
  const [requirement,ageObject] = await Promise.all([getRequirementByAgeGender(age,gender),getAgeObject(age)]);
  if (summaryVersions.get(container) !== version) return;
  if (!requirement) { clear(); return; }
  const totals = collectTotals(container);
  setText(container,"selected-age-micro",getAgeLabel(ageObject));
  setText(container,"selected-gender-micro",t(`form.${gender}`));
  for (const field of fields) {
    const key = field[0], req = nutrient(requirement,field);
    setText(container,`req-${key}`,fmt(req));
    setText(container,`percent-${key}`,formatPercent(totals[key],req));
  }
}

function bindRequirementEvents(container) {
  for (const id of ["requirement-age","requirement-gender"]) {
    container.querySelector(`#${id}`)?.addEventListener("change",()=>updateRequirementSummary(container));
  }
}

function bindAmountEvents(container) {
  container.querySelectorAll(".amount-input").forEach(input=>{
    input.addEventListener("input",()=>{
      updateRowValues(input.dataset.code,container);
      updateTotals(container);
      updateRequirementSummary(container);
    });
  });
}

function bindRemoveEvents(container,nutritionData) {
  container.querySelectorAll(".remove-row-btn").forEach(button=>{
    button.addEventListener("click",()=>{
      const code=button.dataset.code;
      document.querySelectorAll('input[name="foodcode"]').forEach(input=>{
        if (input.value===code) input.checked=false;
      });
      refreshCalculationTable(nutritionData);
    });
  });
}

const refreshVersions = new WeakMap();
export async function refreshCalculationTable(nutritionData) {
  const resultBox = document.getElementById("resultCalculatedTbl");
  if (!resultBox) return;
  const version = (refreshVersions.get(resultBox) || 0) + 1;
  refreshVersions.set(resultBox,version);
  const checkedCodes = Array.from(document.querySelectorAll('input[name="foodcode"]:checked'),el=>el.value);
  const selectedFoods = checkedCodes.map(code=>findFoodByCode(nutritionData,code)).filter(Boolean);
  const currentAge = resultBox.querySelector("#requirement-age")?.value || "";
  const currentGender = resultBox.querySelector("#requirement-gender")?.value || "";
  // Preserve quantities for foods that remain selected.
  const amounts = new Map(Array.from(resultBox.querySelectorAll(".amount-input"),input=>[input.dataset.code,amountValue(input.value)]));
  const ageOptions = await getRequirementAgeOptions();
  if (!resultBox.isConnected || refreshVersions.get(resultBox) !== version) return;
  resultBox.innerHTML = renderCalculationTable(selectedFoods,ageOptions,currentAge,currentGender,amounts);
  bindAmountEvents(resultBox);
  bindRemoveEvents(resultBox,nutritionData);
  bindRequirementEvents(resultBox);
  updateTotals(resultBox);
  await updateRequirementSummary(resultBox);
}

export async function preloadNutrientRequirements() {
  await getNutrientRequirements();
}
