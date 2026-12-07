"use strict";

// Values from the paper's quantitative comparison, averaged over three datasets.
const results = {
  TIC: [
    ["Full fine-tuning", "−52.875%", "+3.207", "7.5107", "8.44"],
    ["JPEG", "+68.643%", "−4.279", "0", "—"],
    ["TransTIC", "−10.843%", "+0.614", "1.6200", "20.65"],
    ["S2CoT", "−17.389%", "+1.061", "0.4127", "9.83"],
    ["MPA", "−27.511%", "+1.467", "3.1238", "9.05"],
    ["Adapt-ICMH", "−38.156%", "+2.474", "0.2872", "9.42"],
    ["CTOD", "−49.331%", "+3.370", "0.2877", "9.42"]
  ],
  MBT: [
    ["Full fine-tuning", "−25.255%", "+1.482", "7.0276", "2.50"],
    ["Adapt-ICMH", "−19.135%", "+1.076", "0.2872", "3.49"],
    ["CTOD", "−41.736%", "+2.711", "0.2877", "3.49"]
  ],
  ELIC: [
    ["Full fine-tuning", "−56.352%", "+3.738", "33.7922", "16.99"],
    ["Adapt-ICMH", "−40.211%", "+2.498", "0.4109", "18.41"],
    ["CTOD", "−54.540%", "+3.621", "0.4114", "18.41"]
  ]
};

const codecSwitch = document.querySelector(".codec-switch");
const resultsBody = document.getElementById("results-body");
codecSwitch.hidden = false;
codecSwitch.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-codec]");
  if (!button || !results[button.dataset.codec]) return;
  const codec = button.dataset.codec;
  const fragment = document.createDocumentFragment();
  for (const values of results[codec]) {
    const row = document.createElement("tr");
    values.forEach((value, index) => {
      const cell = document.createElement(index === 0 ? "th" : "td");
      cell.textContent = value;
      if (index === 0) cell.scope = "row";
      row.append(cell);
    });
    if (values[0] === "CTOD") {
      row.classList.add("ours");
      const label = document.createElement("span");
      label.textContent = "Ours";
      row.firstElementChild.append(" ", label);
    }
    fragment.append(row);
  }
  resultsBody.replaceChildren(fragment);
  for (const item of codecSwitch.querySelectorAll("button")) {
    item.setAttribute("aria-pressed", String(item === button));
  }
  document.getElementById("results-caption").textContent = `${codec} results averaged over AI-TOD, AI-TODv2, and VisDrone.`;
  document.getElementById("table-status").textContent = `${codec} base codec selected.`;
});

const dialog = document.getElementById("figure-dialog");
const dialogImage = document.getElementById("dialog-image");
if (typeof dialog.showModal === "function") {
  for (const link of document.querySelectorAll("[data-figure]")) {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const original = link.querySelector("img");
      dialogImage.src = link.href;
      dialogImage.alt = original.alt;
      dialogImage.width = original.naturalWidth || original.width;
      dialogImage.height = original.naturalHeight || original.height;
      dialog.dataset.compact = String(original.naturalWidth < 1500);
      document.getElementById("dialog-title").textContent = link.dataset.figure;
      document.getElementById("dialog-caption").textContent = link.closest("figure").querySelector("figcaption").textContent;
      dialog.showModal();
      dialog.querySelector(".dialog-image").scrollLeft = 0;
      dialog.scrollTop = 0;
    });
  }
  dialog.querySelector(".close-figure").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
}

const copyButton = document.getElementById("copy-citation");
copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  const text = document.getElementById("bibtex").textContent;
  const status = document.getElementById("copy-status");
  let copied = false;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (_) {
      // A selection-based fallback also works with local file previews.
    }
  }
  if (!copied) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.cssText = "position:fixed;left:-9999px;top:0";
    document.body.append(textarea);
    textarea.select();
    try { copied = document.execCommand("copy"); } catch (_) { copied = false; }
    textarea.remove();
    copyButton.focus();
  }
  if (copied) {
    copyButton.querySelector("span").textContent = "Copied!";
    status.textContent = "BibTeX copied to clipboard.";
    window.setTimeout(() => { copyButton.querySelector("span").textContent = "Copy BibTeX"; }, 2500);
  } else {
    const range = document.createRange();
    range.selectNodeContents(document.getElementById("bibtex"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = "BibTeX selected. Press Ctrl+C or Command+C to copy.";
  }
});

const navItems = Array.from(document.querySelectorAll(".site-header nav a"))
  .map((link) => ({ link, section: document.querySelector(link.hash) }))
  .filter((item) => item.section);
let navFramePending = false;

function updateNavigation() {
  let current = null;
  for (const item of navItems) {
    if (item.section.getBoundingClientRect().top <= window.innerHeight * 0.3) current = item.link;
  }
  for (const { link } of navItems) {
    if (link === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  navFramePending = false;
}

function scheduleNavigationUpdate() {
  if (navFramePending) return;
  navFramePending = true;
  window.requestAnimationFrame(updateNavigation);
}

window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
window.addEventListener("resize", scheduleNavigationUpdate);
updateNavigation();
