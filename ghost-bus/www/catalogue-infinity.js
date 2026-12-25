/* NYX SELF-IMPROVEMENT — catalogue entry
 * Initial state: Prévu. This file describes the capability in the UI;
 * it does not implement autonomous model/code modification.
 */
(() => {
  "use strict";
  const headings = [...document.querySelectorAll(".section-title h2")];
  const title = headings.find(node => node.textContent.trim() === "Outils Ghost Bus");
  const grid = title && title.parentElement && title.parentElement.nextElementSibling;
  if (!grid || !grid.classList.contains("grid")) return;
  if (grid.querySelector('[data-capability="nyx-self-improvement"]')) return;

  const card = document.createElement("article");
  card.className = "card";
  card.dataset.capability = "nyx-self-improvement";

  const icon = document.createElement("div");
  icon.className = "ico";
  icon.textContent = "🧠";

  const heading = document.createElement("h3");
  heading.textContent = "NYX SELF-IMPROVEMENT";

  const description = document.createElement("p");
  description.textContent =
    "Auto-évaluation, détection des erreurs, apprentissage à partir de retours autorisés et propositions d'amélioration vérifiables.";

  const state = document.createElement("span");
  state.className = "state";
  state.textContent = "Prévu · à développer et tester";

  const details = document.createElement("details");
  details.style.marginTop = "10px";
  const summary = document.createElement("summary");
  summary.textContent = "Voir les garanties";
  summary.style.cursor = "pointer";
  summary.style.color = "#e5bd70";
  const safeguards = document.createElement("p");
  safeguards.textContent =
    "Toute évolution sensible exige revue, tests et approbation autorisée. Les changements doivent être versionnés et réversibles. Aucun changement autonome non contrôlé du code, des règles, des permissions ou des secrets.";
  details.append(summary, safeguards);

  card.append(icon, heading, description, state, details);
  grid.append(card);
})();
