/********************** LOGIN CHECK *********************/
const loggedInEmail = sessionStorage.getItem("userEmail");

if (!loggedInEmail) {
  window.location.href = "index.html";
}

/********************** LOADER *********************/
const loader = document.getElementById("loader");

function showLoader() {
  if (loader) loader.style.display = "flex";
}

function hideLoader() {
  if (loader) loader.style.display = "none";
}

/********************** DATE HEADER *********************/
document.getElementById("date").innerText = new Date().toDateString();

/********************** DOM ELEMENTS *********************/
const list = document.getElementById("list");
const searchInput = document.getElementById("search");
const dateFilter = document.getElementById("dateFilter");
const stageFilter = document.getElementById("stageFilter");
const salesSwitch = document.getElementById("salesSwitch");

/********************** GLOBAL STATE *********************/
let allData = [];
let filteredData = [];
let salespersons = [];

let currentMode = "YOUR_WORK"; // YOUR_WORK | SM
let currentSMEmail = "";

const PAGE_SIZE = 50;
let visibleCount = PAGE_SIZE;

/********************** DATE NORMALIZER *********************/
function normalizeDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (isNaN(d)) return null;
  d.setHours(0, 0, 0, 0);
  return d;
}

/********************** API CONFIG *********************/
const API_URL =
  "https://script.google.com/macros/s/AKfycbz1hctR42sUROG7UOtb5SmWdL6Bjz4RcRv-AKISIeJNBv4l-mnmyZ4ibBT5LUcFZ2mngA/exec";

/********************** FETCH DATA *********************/
function fetchData() {
  showLoader();
  list.innerHTML = "<p>Loading data...</p>";

  let url = `${API_URL}?rmEmail=${encodeURIComponent(loggedInEmail)}&mode=${currentMode}`;

  if (currentMode === "SM" && currentSMEmail) {
    url += `&smEmail=${encodeURIComponent(currentSMEmail)}`;
  }

  fetch(url)
    .then(res => res.json())
    .then(res => {
      salespersons = res.salespersons || [];
      allData = res.leads || [];

      buildSalesTabs();
      updateDropdownCounts();
      updateStageCounts();
      applyFilters();

      hideLoader();
    })
    .catch(err => {
      console.error(err);
      hideLoader();
      list.innerHTML = "<p>Failed to load data</p>";
    });
}

/********************** BUILD SALES TABS *********************/
function buildSalesTabs() {
  salesSwitch.innerHTML = "";

  // YOUR WORK
  const yourWorkBtn = document.createElement("button");
  yourWorkBtn.className =
    "sales-tab" + (currentMode === "YOUR_WORK" ? " active" : "");
  yourWorkBtn.innerText = "Your Work";
  yourWorkBtn.onclick = () => {
    currentMode = "YOUR_WORK";
    currentSMEmail = "";
    fetchData();
  };
  salesSwitch.appendChild(yourWorkBtn);

  // SALESPERSON TABS
  salespersons.forEach(sm => {
    const btn = document.createElement("button");
    btn.className =
      "sales-tab" +
      (currentMode === "SM" && currentSMEmail === sm.email
        ? " active"
        : "");
    btn.innerText = sm.name;
    btn.onclick = () => {
      currentMode = "SM";
      currentSMEmail = sm.email;
      fetchData();
    };
    salesSwitch.appendChild(btn);
  });
}

/********************** UPDATE DATE COUNTS *********************/
function updateDropdownCounts() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const allCount = allData.length;

  const todayCount = allData.filter(l => {
    const a = normalizeDate(l.appointmentDate);
    const n = normalizeDate(l.nextPlanDate);
    return (
      (a && a.getTime() === today.getTime()) ||
      (n && n.getTime() === today.getTime())
    );
  }).length;

  const pendingCount = allData.filter(l => {
    const n = normalizeDate(l.nextPlanDate);
    return (
      n &&
      n.getTime() < today.getTime() &&
      l.leadStatus !== "Lost" &&
      l.leadStatus !== "Completed"
    );
  }).length;

  dateFilter.options[0].text = `All Work (${allCount})`;
  dateFilter.options[1].text = `Today (${todayCount})`;
  dateFilter.options[2].text = `Pending (${pendingCount})`;
}

/********************** UPDATE STAGE COUNTS *********************/
function updateStageCounts() {
  const stageCounts = {};

  allData.forEach(l => {
    if (!stageCounts[l.completedStage]) {
      stageCounts[l.completedStage] = 0;
    }
    stageCounts[l.completedStage]++;
  });

  Array.from(stageFilter.options).forEach(option => {
    if (!option.value) {
      option.text = `All Stages (${allData.length})`;
    } else {
      option.text = `${option.value} (${stageCounts[option.value] || 0})`;
    }
  });
}

/********************** FILTER LOGIC *********************/
function applyFilters() {
  visibleCount = PAGE_SIZE;

  const dateType = dateFilter.value;
  const stageType = stageFilter.value;
  const searchText = searchInput.value.toLowerCase();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  filteredData = allData.filter(l => {
    const a = normalizeDate(l.appointmentDate);
    const n = normalizeDate(l.nextPlanDate);

    if (dateType === "today") {
      if (
        !(
          (a && a.getTime() === today.getTime()) ||
          (n && n.getTime() === today.getTime())
        )
      ) return false;
    }

    if (dateType === "pending") {
      if (
        !(
          n &&
          n.getTime() < today.getTime() &&
          l.leadStatus !== "Lost" &&
          l.leadStatus !== "Completed"
        )
      ) return false;
    }

    if (stageType && l.completedStage !== stageType) return false;

    if (
      searchText &&
      !(
        (l.name && l.name.toLowerCase().includes(searchText)) ||
        String(l.mobile || "").includes(searchText)
      )
    ) return false;

    return true;
  });

  render();
}

/********************** EVENT LISTENERS *********************/
dateFilter.addEventListener("change", applyFilters);
stageFilter.addEventListener("change", applyFilters);

searchInput.addEventListener("input", () => {
  visibleCount = PAGE_SIZE;
  applyFilters();
});

/********************** LOAD MORE *********************/
function loadMore() {
  visibleCount += PAGE_SIZE;
  render();
}

/********************** RENDER *********************/
function render() {
  list.innerHTML = "";

  if (!filteredData.length) {
    list.innerHTML = "<p>No records found</p>";
    return;
  }

  const slice = filteredData.slice(0, visibleCount);
  const frag = document.createDocumentFragment();

  slice.forEach(l => {
    const div = document.createElement("div");
    div.className = "lead-card";
    div.onclick = () => openDetails(l.id);

    div.innerHTML = `
      <div class="card-top">
        <div class="left">
          <div class="name">${l.name || "-"}</div>
          <div class="mobile">
            <a href="https://wa.me/91${l.mobile}"
               target="_blank"
               onclick="event.stopPropagation()">
              <img src="whatsapp icon.png" class="whatsapp-icon">
            </a>
            <a href="tel:${l.mobile}"
   class="call-icon"
   title="Call"
   onclick="event.stopPropagation()">
  📞
</a>

          </div>
        </div>

        <a href="${l.updateLink}"
           target="_blank"
           class="update-btn"
           onclick="event.stopPropagation()">
           Update Form
        </a>
      </div>

      <div class="divider"></div>

      <div class="card-bottom">
        <div class="location">📍${l.location || "-"}</div>
        <div class="stage-badge">
          ${l.completedStage || "-"}
        </div>
      </div>
    `;
    frag.appendChild(div);
  });

  list.appendChild(frag);
  renderLoadMore();
}

/********************** LOAD MORE BUTTON *********************/
function renderLoadMore() {
  let btn = document.getElementById("loadMoreBtn");

  if (!btn) {
    btn = document.createElement("button");
    btn.id = "loadMoreBtn";
    btn.innerText = "Load More";
    btn.onclick = loadMore;
    list.after(btn);
  }

  btn.style.display =
    visibleCount < filteredData.length ? "block" : "none";
}

/********************** HELPERS *********************/
function openDetails(id) {
  window.location.href = `details.html?id=${id}`;
}

/********************** INIT *********************/
fetchData();
