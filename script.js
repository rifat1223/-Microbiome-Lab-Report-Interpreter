const PHYLA = [
  { id: "bacteroidetes", name: "Bacteroidetes", value: 38, status: "good", label: "On target",
    plain: "Your main fiber-breakdown crew — right in the expected range.",
    foods: ["Lentils", "Barley", "Cooled potatoes"], color: "var(--c-good)" },
  { id: "firmicutes", name: "Firmicutes", value: 34, status: "good", label: "On target",
    plain: "Balanced against Bacteroidetes — keeps energy extraction steady.",
    foods: ["Rolled oats", "Leeks"], color: "var(--c-firmicutes)" },
  { id: "actinobacteria", name: "Actinobacteria", value: 12, status: "low", label: "Below range",
    plain: "A little low. This group includes Bifidobacteria, your probiotic workhorses.",
    foods: ["Garlic", "Ripe banana", "Asparagus"], color: "var(--c-low)" },
  { id: "proteobacteria", name: "Proteobacteria", value: 11, status: "flag", label: "Above range",
    plain: "Higher than typical (usually under 5%) — often tracks with inflammation signals.",
    foods: ["Blueberries", "Green tea", "Olive oil"], color: "var(--c-flag)" },
  { id: "other", name: "Other / unclassified", value: 5, status: "neutral", label: "Minor share",
    plain: "A small mix of less common or unidentified species.",
    foods: [], color: "var(--c-neutral)" },
];

const GROCERY = [
  { id: "polyphenol", label: "Polyphenol-rich", note: "Calms inflammation signals",
    items: ["Blueberries", "Green tea", "Extra-virgin olive oil", "Dark chocolate (85%+)"] },
  { id: "fiber", label: "Fiber & resistant starch", note: "Feeds butyrate producers",
    items: ["Rolled oats", "Green lentils", "Cooled, reheated potatoes", "Pearl barley"] },
  { id: "fermented", label: "Fermented foods", note: "Adds live cultures",
    items: ["Plain yogurt", "Kimchi", "Kefir", "Sauerkraut"] },
  { id: "prebiotic", label: "Prebiotic vegetables", note: "Grows Bifidobacteria",
    items: ["Garlic", "Leeks", "Asparagus", "Ripe banana"] },
];

const MEALS = [
  { slot: "Breakfast", title: "Oat & berry bowl", detail: "Rolled oats, blueberries, a spoon of plain yogurt, drizzle of honey." },
  { slot: "Lunch", title: "Lentil & leek soup", detail: "Green lentils simmered with leeks and garlic, olive oil finish." },
  { slot: "Dinner", title: "Kimchi fried rice", detail: "Day-old cooled rice for resistant starch, kimchi, sesame, spring onion." },
];

const STATUS_STYLE = {
  good: { color: "var(--c-good)", bg: "var(--c-good-bg)", icon: "✓" },
  low: { color: "var(--c-low)", bg: "var(--c-low-bg)", icon: "▼" },
  flag: { color: "var(--c-flag)", bg: "var(--c-flag-bg)", icon: "⚑" },
  neutral: { color: "var(--c-neutral)", bg: "var(--c-neutral-bg)", icon: "ℹ" },
};

const svgns = "http://www.w3.org/2000/svg";
let selected = null;
const checked = {};

function buildRing() {
  const radius = 84, gap = 5;
  const C = 2 * Math.PI * radius;
  const group = document.getElementById("ring-group");
  group.innerHTML = "";
  let cum = 0;
  PHYLA.forEach((p) => {
    const full = (p.value / 100) * C;
    const seg = Math.max(full - gap, 0.0001);
    const offset = -cum - gap / 2;
    cum += full;

    const circle = document.createElementNS(svgns, "circle");
    circle.setAttribute("cx", "100");
    circle.setAttribute("cy", "100");
    circle.setAttribute("r", radius);
    circle.setAttribute("fill", "none");
    circle.setAttribute("stroke", p.color);
    circle.setAttribute("stroke-width", "20");
    circle.setAttribute("stroke-dasharray", `${seg} ${C - seg}`);
    circle.setAttribute("stroke-dashoffset", offset);
    circle.classList.add("seg");
    circle.dataset.id = p.id;
    circle.addEventListener("mouseenter", () => setSelected(p.id));
    circle.addEventListener("mouseleave", () => setSelected(null));
    circle.addEventListener("click", () => setSelected(selected === p.id ? null : p.id));
    group.appendChild(circle);
  });
  updateRingVisual();
}

function updateRingVisual() {
  document.querySelectorAll(".mli-ringbox circle.seg").forEach((c) => {
    const id = c.dataset.id;
    c.style.opacity = selected && selected !== id ? 0.35 : 1;
    c.setAttribute("stroke-width", selected === id ? 24 : 20);
  });
  const label = document.getElementById("ct-label");
  const value = document.getElementById("ct-value");
  const status = document.getElementById("ct-status");
  const active = PHYLA.find((p) => p.id === selected);
  if (active) {
    label.textContent = active.name;
    value.textContent = active.value + "%";
    status.textContent = active.label;
  } else {
    label.textContent = "Diversity";
    value.textContent = "3.1";
    status.textContent = "Moderate · Shannon index";
  }
}

function setSelected(id) {
  selected = id;
  updateRingVisual();
  document.querySelectorAll(".mli-legend-btn").forEach((btn) => {
    btn.setAttribute("aria-pressed", btn.dataset.id === id ? "true" : "false");
  });
  document.querySelectorAll(".mli-legend-plain").forEach((el) => {
    el.style.display = el.dataset.id === id ? "block" : "none";
  });
}

function buildLegend() {
  const wrap = document.getElementById("legend");
  wrap.innerHTML = "";
  PHYLA.forEach((p) => {
    const item = document.createElement("div");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mli-legend-btn";
    btn.dataset.id = p.id;
    btn.setAttribute("aria-pressed", "false");
    btn.addEventListener("mouseenter", () => setSelected(p.id));
    btn.addEventListener("mouseleave", () => setSelected(null));
    btn.addEventListener("focus", () => setSelected(p.id));
    btn.addEventListener("blur", () => setSelected(null));
    btn.addEventListener("click", () => setSelected(selected === p.id ? null : p.id));

    const dot = document.createElement("span");
    dot.className = "mli-dot";
    dot.style.background = p.color;

    const name = document.createElement("span");
    name.className = "mli-legend-name";
    name.textContent = p.name;

    const val = document.createElement("span");
    val.className = "mli-legend-value";
    val.textContent = p.value + "%";

    btn.appendChild(dot);
    btn.appendChild(name);
    btn.appendChild(val);

    const plain = document.createElement("div");
    plain.className = "mli-legend-plain";
    plain.dataset.id = p.id;
    plain.style.display = "none";
    plain.textContent = p.plain;

    item.appendChild(btn);
    item.appendChild(plain);
    wrap.appendChild(item);
  });
}

function buildFindings() {
  const wrap = document.getElementById("findings");
  wrap.innerHTML = "";
  PHYLA.filter((p) => p.status !== "neutral").forEach((p) => {
    const s = STATUS_STYLE[p.status];
    const card = document.createElement("div");
    card.className = "mli-card";

    const badge = document.createElement("span");
    badge.className = "mli-badge";
    badge.style.color = s.color;
    badge.style.background = s.bg;
    badge.textContent = `${s.icon} ${p.label}`;

    const name = document.createElement("div");
    name.className = "mli-card-name";
    name.textContent = `${p.name} — ${p.value}%`;

    const plain = document.createElement("div");
    plain.className = "mli-card-plain";
    plain.textContent = p.plain;

    card.appendChild(badge);
    card.appendChild(name);
    card.appendChild(plain);

    if (p.foods.length > 0) {
      const row = document.createElement("div");
      row.className = "mli-chiprow";
      p.foods.forEach((f) => {
        const chip = document.createElement("span");
        chip.className = "mli-chip";
        chip.textContent = f;
        row.appendChild(chip);
      });
      card.appendChild(row);
    }
    wrap.appendChild(card);
  });
}

function updateProgress() {
  const total = GROCERY.reduce((n, g) => n + g.items.length, 0);
  const done = Object.values(checked).filter(Boolean).length;
  document.getElementById("progress-count").textContent = `${done} / ${total}`;
  document.getElementById("progress-fill").style.width = `${(done / total) * 100}%`;
}

function buildGrocery() {
  const wrap = document.getElementById("grocery");
  wrap.innerHTML = "";
  GROCERY.forEach((cat) => {
    const col = document.createElement("div");

    const label = document.createElement("div");
    label.className = "mli-cat-label";
    label.textContent = cat.label;

    const note = document.createElement("div");
    note.className = "mli-cat-note";
    note.textContent = cat.note;

    col.appendChild(label);
    col.appendChild(note);

    cat.items.forEach((item, i) => {
      const id = `${cat.id}-${i}`;
      const row = document.createElement("label");
      row.className = "mli-item";

      const input = document.createElement("input");
      input.type = "checkbox";
      input.className = "mli-visually-hidden";
      input.addEventListener("change", () => {
        checked[id] = input.checked;
        box.classList.toggle("on", input.checked);
        box.textContent = input.checked ? "✓" : "";
        text.classList.toggle("on", input.checked);
        updateProgress();
      });

      const box = document.createElement("span");
      box.className = "mli-box";

      const text = document.createElement("span");
      text.className = "mli-item-text";
      text.textContent = item;

      row.appendChild(input);
      row.appendChild(box);
      row.appendChild(text);
      col.appendChild(row);
    });

    wrap.appendChild(col);
  });
  updateProgress();
}

function buildMeals() {
  const wrap = document.getElementById("meals");
  wrap.innerHTML = "";
  MEALS.forEach((m) => {
    const card = document.createElement("div");
    card.className = "mli-meal-card";

    const slot = document.createElement("div");
    slot.className = "mli-meal-slot";
    slot.textContent = m.slot;

    const title = document.createElement("div");
    title.className = "mli-meal-title";
    title.textContent = m.title;

    const detail = document.createElement("div");
    detail.className = "mli-meal-detail";
    detail.textContent = m.detail;

    card.appendChild(slot);
    card.appendChild(title);
    card.appendChild(detail);
    wrap.appendChild(card);
  });
}

buildRing();
buildLegend();
buildFindings();
buildGrocery();
buildMeals();
