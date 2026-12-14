const ANNIVERSARY_CSV_PATH = "./anivesarydata.csv";
const ANNIVERSARIES_PER_PAGE = 8;

const anniversaryStage = document.querySelector("#anniversary-stage");
const anniversaryStatus = document.querySelector("#anniversary-status");
const anniversaryEntries = document.querySelector("#anniversary-entries");
const anniversaryTemplate = document.querySelector("#anniversary-entry-template");
const anniversaryPagination = document.querySelector("#anniversary-pagination");
const anniversaryPrev = document.querySelector("#anniversary-prev");
const anniversaryNext = document.querySelector("#anniversary-next");
const anniversaryPageLabel = document.querySelector("#anniversary-page-label");

let monthlyAnniversaries = [];
let anniversaryPage = 0;

function parseAnniversaryLine(line) {
  const lastCommaIndex = line.lastIndexOf(",");
  if (lastCommaIndex === -1) return null;

  const name = line.slice(0, lastCommaIndex).trim();
  const match = line.slice(lastCommaIndex + 1).trim().match(/^(\d{1,2})\/(\d{1,2})$/);
  if (!name || !match) return null;

  const month = Number(match[1]);
  const day = Number(match[2]);
  const date = new Date(2000, month - 1, day);
  if (date.getMonth() !== month - 1 || date.getDate() !== day) return null;

  return { name, month, day, birthday: `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}` };
}

function parseAnniversaryCsv(csvText) {
  return csvText.replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(parseAnniversaryLine)
    .filter(Boolean);
}

function renderAnniversaryPage() {
  anniversaryEntries.replaceChildren();
  const fragment = document.createDocumentFragment();
  const start = anniversaryPage * ANNIVERSARIES_PER_PAGE;

  monthlyAnniversaries.slice(start, start + ANNIVERSARIES_PER_PAGE).forEach((entry) => {
    const node = anniversaryTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".anniversary-entry-birthday").textContent = entry.birthday;
    node.querySelector(".anniversary-entry-name").textContent = entry.name;
    fragment.appendChild(node);
  });

  anniversaryEntries.appendChild(fragment);

  const pageCount = Math.ceil(monthlyAnniversaries.length / ANNIVERSARIES_PER_PAGE);
  anniversaryPagination.hidden = pageCount <= 1;
  anniversaryPageLabel.textContent = `${anniversaryPage + 1} / ${pageCount}`;
  anniversaryPrev.disabled = anniversaryPage === 0;
  anniversaryNext.disabled = anniversaryPage >= pageCount - 1;
}

anniversaryPrev.addEventListener("click", () => {
  if (anniversaryPage > 0) {
    anniversaryPage -= 1;
    renderAnniversaryPage();
  }
});

anniversaryNext.addEventListener("click", () => {
  if ((anniversaryPage + 1) * ANNIVERSARIES_PER_PAGE < monthlyAnniversaries.length) {
    anniversaryPage += 1;
    renderAnniversaryPage();
  }
});

async function loadAnniversaries() {
  try {
    const response = await fetch(ANNIVERSARY_CSV_PATH, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    monthlyAnniversaries = parseAnniversaryCsv(await response.text())
      .filter((entry) => entry.month === new Date().getMonth() + 1)
      .sort((left, right) => left.day - right.day);

    if (monthlyAnniversaries.length === 0) {
      anniversaryStatus.textContent = "Nenhum aniversário neste mês.";
      return;
    }

    anniversaryPage = 0;
    renderAnniversaryPage();
    anniversaryStatus.hidden = true;
    anniversaryStage.hidden = false;
  } catch (error) {
    console.error("Não foi possível carregar os aniversários:", error);
    anniversaryStatus.textContent = "Não foi possível carregar os aniversários.";
  }
}

loadAnniversaries();
