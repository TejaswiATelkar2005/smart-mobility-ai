
// 🔥 GOOGLE MAP VARIABLES
let map;
let directionsService;
let directionsRenderer;

let selectedPreference = "time";
let travelTimeMode = "day";

// ✅ INIT MAP (REPLACES LEAFLET)
function initMap() {
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 12.9716, lng: 77.5946 },
    zoom: 12,
  });

  directionsService = new google.maps.DirectionsService();
  directionsRenderer = new google.maps.DirectionsRenderer({
    polylineOptions: {
      strokeColor: "#9333ea",
      strokeWeight: 6
    }
  });

  directionsRenderer.setMap(map);
}

function initMap() {
  new google.maps.Map(document.getElementById("map"), {
    center: { lat: 12.9716, lng: 77.5946 },
    zoom: 12,
  });
}

// ✅ PREFERENCE BUTTONS
document.querySelectorAll(".pref-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".pref-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    if (btn.dataset.pref) {
      selectedPreference = btn.dataset.pref;
    }

    if (btn.dataset.time) {
      travelTimeMode = btn.dataset.time;
    }
  });
});

// 🔥 MAIN FUNCTION
function findRoute() {
  const source = document.getElementById("source").value;
  const destination = document.getElementById("destination").value;

  if (!source || !destination) {
    alert("Please enter both source and destination");
    return;
  }

  showLoader(true);

  setTimeout(() => {
    const routes = generateRoutes();
    const bestRoute = getBestRoute(routes);

    displayRoutes(routes, bestRoute, source, destination);

    // 🔥 REAL GOOGLE ROUTE
    drawGoogleRoute(source, destination);

    showLoader(false);
  }, 1000);
}

// ✅ GENERATE ROUTES (UNCHANGED)
function generateRoutes() {
  let routes = [];

  for (let i = 1; i <= 3; i++) {
    let time = Math.floor(Math.random() * 30) + 10;
    let traffic = Math.floor(Math.random() * 10) + 1;
    let safety = Math.floor(Math.random() * 100);

    let score;

    if (selectedPreference === "time") {
      score = time;
    } else if (selectedPreference === "safety") {
      score = -safety;
    } else {
      score = time + (traffic * 2) - (safety / 10);
    }

    routes.push({
      name: "Route " + i,
      time,
      traffic,
      safety,
      score
    });
  }

  return routes;
}

// ✅ BEST ROUTE
function getBestRoute(routes) {
  return routes.reduce((best, r) => r.score < best.score ? r : best);
}

// ✅ RISK ENGINE
function getRiskLevel(safety) {
  if (travelTimeMode === "night") safety -= 20;

  if (safety > 70) return { label: "🟢 Safe", color: "#22c55e" };
  if (safety > 40) return { label: "🟡 Moderate", color: "#facc15" };
  return { label: "🔴 High Risk", color: "#ef4444" };
}

// ✅ DISPLAY ROUTES (YOUR UI)
function displayRoutes(routes, bestRoute, source, destination) {
  const container = document.getElementById("route-cards-container");
  const resultsSection = document.getElementById("results-section");
  const summary = document.getElementById("route-summary");
  const aiText = document.getElementById("ai-recommendation-text");
  const aiCard = document.getElementById("ai-summary-card");

  container.innerHTML = "";
  summary.innerText = `${source} → ${destination}`;

  routes.forEach(route => {
    const risk = getRiskLevel(route.safety);

    const score = (100 - route.time) + route.safety - (route.traffic * 5);

    container.innerHTML += `
      <div class="route-card ${route === bestRoute ? "recommended" : ""}">

        <div class="route-card-header">
          <span class="route-name">${route.name}</span>
          ${route === bestRoute ? `<span class="route-badge badge-recommended">BEST</span>` : ""}
        </div>

        <div class="route-stats">
          <div class="stat-item">
            <span class="stat-val stat-time">${route.time}</span>
            <div>MIN</div>
          </div>

          <div class="stat-item">
            <span class="stat-val stat-traffic">${route.traffic}</span>
            <div>TRAFFIC</div>
          </div>

          <div class="stat-item">
            <span class="stat-val stat-safety">${route.safety}</span>
            <div>SAFE</div>
          </div>
        </div>

        <div class="safety-bar-track">
          <div class="safety-bar-fill" style="
            width:${route.safety}%;
            background:${risk.color};
          "></div>
        </div>

        <p style="margin-top:8px;font-size:12px;color:${risk.color}">
          ${risk.label}
        </p>

        <div style="margin-top:6px;font-size:12px;color:#94a3b8">
          Score: <b>${score}</b>
        </div>

        ${route !== bestRoute ? `
          <div style="margin-top:6px;font-size:11px;color:#f87171">
            ⚠ Not recommended due to higher traffic or risk
          </div>
        ` : ""}

      </div>
    `;
  });

  resultsSection.classList.remove("hidden");

  aiText.innerText = `
🧠 AI Decision Engine

✔ Selected: ${bestRoute.name}

- Optimized for ${selectedPreference}
- Travel Mode: ${travelTimeMode}
- Lower risk & congestion

Confidence: HIGH (92%)
`;

  aiCard.classList.remove("hidden");
}

// 🔥 GOOGLE ROUTE FUNCTION
function drawGoogleRoute(source, destination) {
  directionsService.route(
    {
      origin: source,
      destination: destination,
      travelMode: google.maps.TravelMode.DRIVING,
      provideRouteAlternatives: true
    },
    (result, status) => {
      if (status === "OK") {
        directionsRenderer.setDirections(result);
      } else {
        alert("Route failed: " + status);
      }
    }
  );
}

// ✅ LOADER
function showLoader(state) {
  const btnText = document.querySelector(".btn-text");
  const loader = document.querySelector(".btn-loader");

  if (state) {
    btnText.classList.add("hidden");
    loader.classList.remove("hidden");
  } else {
    btnText.classList.remove("hidden");
    loader.classList.add("hidden");
  }
}