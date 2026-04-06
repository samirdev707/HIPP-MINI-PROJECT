document.addEventListener("DOMContentLoaded", () => {
  /* ── View refs ── */
  const loginView     = document.getElementById("login-view");
  const dashboardView = document.getElementById("dashboard-view");
  const loginForm     = document.getElementById("login-form");
  const logoutBtn     = document.getElementById("logout-btn");
 
  /* ── Panel refs ── */
  const overviewPanel    = document.getElementById("overview-panel");
  const bmiPanel         = document.getElementById("bmi-panel");
  const predictionPanel  = document.getElementById("prediction-entry-panel");
 
  /* ── Nav ── */
  const navPills         = document.querySelectorAll(".nav-pill");
  const goToPredBtn      = document.getElementById("go-to-prediction-btn");
  const backBtn          = document.getElementById("back-to-dashboard-btn");
  const actionRows       = document.querySelectorAll(".action-row[data-nav]");
 
  /* ── BMI elements ── */
  const unitToggle       = document.getElementById("unit-toggle");
  const unitBtns         = unitToggle.querySelectorAll(".unit-btn");
  const metricInputs     = document.getElementById("metric-inputs");
  const imperialInputs   = document.getElementById("imperial-inputs");
  const calcBmiBtn       = document.getElementById("calc-bmi-btn");
  const resultEmpty      = document.getElementById("result-empty");
  const resultData       = document.getElementById("result-data");
  const gaugeNeedle      = document.getElementById("gauge-needle");
  const gaugeBmiVal      = document.getElementById("gauge-bmi-val");
  const resultCategory   = document.getElementById("result-category");
  const resBmi           = document.getElementById("res-bmi");
  const resCat           = document.getElementById("res-cat");
  const resRisk          = document.getElementById("res-risk");
  const resImpact        = document.getElementById("res-impact");
  const resultInsight    = document.getElementById("result-insight");
 
  let currentUnit = "metric";
  let selectedSex = "male";
 
  /* ══════════════
     VIEW / PANEL ROUTING
  ══════════════ */
  function showLogin() {
    loginView.classList.add("active");
    dashboardView.classList.remove("active");
  }
 
  function showDashboard() {
    loginView.classList.remove("active");
    dashboardView.classList.add("active");
  }
 
  function showPanel(name) {
    overviewPanel.classList.remove("active");
    bmiPanel.classList.remove("active");
    predictionPanel.classList.remove("active");
 
    if (name === "bmi-calculator")     bmiPanel.classList.add("active");
    else if (name === "prediction-entry") predictionPanel.classList.add("active");
    else                               overviewPanel.classList.add("active");
 
    navPills.forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-target") === name);
    });
  }
 
  loginForm.addEventListener("submit", e => { e.preventDefault(); showDashboard(); });
  logoutBtn.addEventListener("click",  () => { showLogin(); loginForm.reset(); showPanel("overview"); });
 
  navPills.forEach(btn => btn.addEventListener("click", () => showPanel(btn.getAttribute("data-target"))));
  goToPredBtn.addEventListener("click", () => showPanel("prediction-entry"));
  backBtn.addEventListener("click",     () => showPanel("overview"));
  actionRows.forEach(btn => btn.addEventListener("click", () => showPanel(btn.getAttribute("data-nav"))));
 
  /* ══════════════
     UNIT TOGGLE
  ══════════════ */
  unitBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      currentUnit = btn.getAttribute("data-unit");
      unitBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      metricInputs.style.display   = currentUnit === "metric"   ? "grid" : "none";
      imperialInputs.style.display = currentUnit === "imperial" ? "grid" : "none";
      resetResult();
    });
  });
 
  /* ══════════════
     SEX SEGMENTED CONTROL
  ══════════════ */
  const sexBtns = document.querySelectorAll("#sex-control .seg-btn");
  sexBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      sexBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      selectedSex = btn.getAttribute("data-val");
    });
  });
 
  /* ══════════════
     BMI CALCULATION
  ══════════════ */
  calcBmiBtn.addEventListener("click", () => {
    let heightM, weightKg;
 
    if (currentUnit === "metric") {
      const hcm = parseFloat(document.getElementById("height-cm").value);
      const wkg  = parseFloat(document.getElementById("weight-kg").value);
      if (!hcm || !wkg || hcm < 50 || wkg < 10) return shakeBtn();
      heightM  = hcm / 100;
      weightKg = wkg;
    } else {
      const ft  = parseFloat(document.getElementById("height-ft").value) || 0;
      const inc = parseFloat(document.getElementById("height-in").value) || 0;
      const lbs = parseFloat(document.getElementById("weight-lbs").value);
      if ((!ft && !inc) || !lbs) return shakeBtn();
      const totalInches = ft * 12 + inc;
      heightM  = totalInches * 0.0254;
      weightKg = lbs * 0.453592;
    }
 
    const age = parseInt(document.getElementById("bmi-age").value) || null;
    const bmi = weightKg / (heightM * heightM);
    renderResult(bmi, age);
  });
 
  function shakeBtn() {
    calcBmiBtn.style.animation = "none";
    calcBmiBtn.offsetHeight; // reflow
    calcBmiBtn.style.animation = "shake 0.4s ease";
    setTimeout(() => calcBmiBtn.style.animation = "", 400);
  }
 
  function resetResult() {
    resultEmpty.style.display = "flex";
    resultData.style.display  = "none";
  }
 
  function renderResult(bmi, age) {
    const rounded = Math.round(bmi * 10) / 10;
 
    /* Category */
    let cat, catClass, risk, impact, insightText, insightClass, needleAngle;
 
    if (bmi < 18.5) {
      cat = "Underweight"; catClass = "cat-underweight";
      risk = "Moderate"; impact = "+5% – +10%";
      insightClass = "insight-underweight";
      insightText = "BMI below 18.5 may indicate nutritional deficiency or underlying conditions. Moderate underwriting premium loading typically applies.";
      needleAngle = mapRange(Math.max(10, bmi), 10, 18.5, -90, -45);
    } else if (bmi < 25) {
      cat = "Normal Weight"; catClass = "cat-normal";
      risk = "Low"; impact = "Base rate";
      insightClass = "insight-normal";
      insightText = "BMI in the healthy range (18.5–24.9). Standard base premium applies. Lowest actuarial risk tier — no BMI loading required.";
      needleAngle = mapRange(bmi, 18.5, 25, -45, 0);
    } else if (bmi < 30) {
      cat = "Overweight"; catClass = "cat-overweight";
      risk = "Moderate"; impact = "+8% – +18%";
      insightClass = "insight-overweight";
      insightText = "Overweight range carries moderate cardiovascular and metabolic risk. Recommend applying standard premium loading and requesting lipid panel.";
      needleAngle = mapRange(bmi, 25, 30, 0, 35);
    } else if (bmi < 35) {
      cat = "Obese (Class I)"; catClass = "cat-obese1";
      risk = "High"; impact = "+20% – +40%";
      insightClass = "insight-obese1";
      insightText = "Class I obesity significantly elevates risk for hypertension, type 2 diabetes, and sleep apnea. Substantial premium loading and full health declaration advised.";
      needleAngle = mapRange(bmi, 30, 35, 35, 65);
    } else {
      cat = "Obese (Class II+)"; catClass = "cat-obese2";
      risk = "Very High"; impact = "+45% or decline";
      insightClass = "insight-obese2";
      insightText = "Severe obesity carries very high actuarial risk. Underwriting referral recommended. Policy may require exclusions, significant loading, or be declined subject to guidelines.";
      needleAngle = mapRange(Math.min(bmi, 50), 35, 50, 65, 90);
    }
 
    /* Animate needle */
    const rad = ((needleAngle - 90) * Math.PI) / 180;
    const cx = 110, cy = 115, r = 83;
    const x2 = cx + r * Math.cos(rad);
    const y2 = cy + r * Math.sin(rad);
    gaugeNeedle.setAttribute("x2", x2.toFixed(1));
    gaugeNeedle.setAttribute("y2", y2.toFixed(1));
 
    /* Populate */
    gaugeBmiVal.textContent = rounded;
    resultCategory.textContent = cat;
    resultCategory.className = "result-category " + catClass;
    resBmi.textContent    = rounded + " kg/m²";
    resCat.textContent    = cat;
    resRisk.textContent   = risk + " Risk";
    resImpact.textContent = impact;
    resultInsight.textContent = insightText;
    resultInsight.className   = "result-insight " + insightClass;
 
    resultEmpty.style.display = "none";
    resultData.style.display  = "block";
  }
 
  function mapRange(val, inMin, inMax, outMin, outMax) {
    return outMin + ((val - inMin) / (inMax - inMin)) * (outMax - outMin);
  }
 
  /* ══════════════
     INIT
  ══════════════ */
  showLogin();
  showPanel("overview");
});
 
/* Shake keyframe injected via JS (no extra CSS needed) */
const style = document.createElement("style");
style.textContent = `@keyframes shake {
  0%,100%{transform:translateX(0)}
  20%{transform:translateX(-6px)}
  40%{transform:translateX(6px)}
  60%{transform:translateX(-4px)}
  80%{transform:translateX(4px)}
}`;
document.head.appendChild(style);