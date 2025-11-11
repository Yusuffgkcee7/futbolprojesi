// ui.js

function startSetup() {
  selectedPlayerCount = parseInt(document.getElementById("playerCount").value);
  document.getElementById("setupArea").style.display = "none";
  const inputContainer = document.getElementById("playerInputs");
  inputContainer.innerHTML = "";
  for (let i = 0; i < selectedPlayerCount; i++) {
    inputContainer.innerHTML += `<div class="col-md-6 mb-2">
      <input type="text" id="player${i}" class="form-control form-control-lg bg-dark text-white border-success" placeholder="Oyuncu ${i + 1}" />
    </div>`;
  }
  document.getElementById("playerSetup").style.display = "block";
}

function startGame() {
  players = [];
  scores = [];
  filterCount = [];
  guessCount = [];
  currentPlayer = 0;
  currentRound = 0;

  for (let i = 0; i < selectedPlayerCount; i++) {
    let name = document.getElementById(`player${i}`).value.trim() || `Oyuncu ${i + 1}`;
    players.push(name);
    scores.push(0);
    filterCount.push(DEFAULT_FILTER_COUNT); 
    guessCount.push(DEFAULT_GUESS_COUNT);   
  }

  startNewRound(); 
  
  document.getElementById("playerSetup").style.display = "none";
  document.getElementById("gameArea").style.display = "block";
}

function populateFilters() {
  if (typeof availableAgeRanges === 'undefined' || typeof availableCountries === 'undefined') return;

  const age = document.getElementById("ageFilter");
  age.innerHTML = '<option value="">Yaş Aralığı Seç</option>';
  Object.keys(availableAgeRanges).forEach(rangeLabel => {
      age.innerHTML += `<option value="${rangeLabel}">${rangeLabel}</option>`;
  });
  
  const country = document.getElementById("countryFilter");
  country.innerHTML = '<option value="">Ülke Seç</option>';
  availableCountries.forEach(c => country.innerHTML += `<option value="${c}">${c}</option>`);

  const league = document.getElementById("leagueFilter");
  league.innerHTML = '<option value="">Lig Seç</option>';
  Object.keys(availableLeagues).sort().forEach(l => league.innerHTML += `<option value="${l}">${l}</option>`);
  
  const team = document.getElementById("teamFilter");
  team.innerHTML = '<option value="">Takım Seç</option>';
  team.disabled = true;
}

function updateTeamFilter() {
  const league = document.getElementById("leagueFilter").value;
  const team = document.getElementById("teamFilter");
  team.innerHTML = '<option value="">Takım Seç</option>';
  
  if (availableLeagues[league] && availableLeagues[league].length > 0) {
    availableLeagues[league].forEach(t => team.innerHTML += `<option value="${t}">${t}</option>`);
    team.disabled = false;
  } else {
    team.disabled = true;
  }
}

function updateStatus() {
  const status = document.getElementById("status");
  status.innerHTML = `<i class="bi bi-person-circle"></i> ${players[currentPlayer]} sırası`;
  
  document.getElementById("filterBadge").innerText = `${filterCount[currentPlayer]} filtre`;
  document.getElementById("guessBadge").innerText = `${guessCount[currentPlayer]} tahmin`;
  document.getElementById("roundBadge").innerText = `Tur: ${currentRound}/${MAX_ROUNDS}`;
  
  document.getElementById("playerScore").innerText = scores[currentPlayer];
}

function updateScoreboard() {
  const list = document.getElementById("scoreList");
  list.innerHTML = `<li class="mb-2 pb-2 border-bottom border-secondary">
    <div class="d-flex justify-content-between">
      <span class="text-white-50"><i class="bi bi-trophy-fill"></i> EN YÜKSEK SKOR:</span>
      <span class="text-warning fw-bold" id="highScoreDisplay">${currentHighScore}</span>
    </div>
  </li>`;
  
  players.forEach((p, i) => {
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '🏅';
    list.innerHTML += `<li class="mb-2">
      <div class="d-flex justify-content-between align-items-center">
        <span>${medal} ${p}</span>
        <span class="badge bg-warning text-dark">${scores[i]} puan</span>
      </div>
    </li>`;
  });
}

function resetPlayerCard() {
    document.getElementById("cardName").innerText = "Bilinmiyor";
    document.getElementById("cardName").classList.add("text-white-50");
    document.getElementById("cardName").classList.remove("text-success");

    const siluetEl = document.getElementById("cardSiluet");
    if (siluetEl) {
        siluetEl.classList.remove("revealed");
        siluetEl.innerHTML = '<i class="bi bi-person-fill text-white-50"></i>';
    }
    
    // Tüm statları sıfırla
    ["statCountry", "statPosition", "statLeague", "statTeam", "statAge"].forEach(id => {
        const el = document.getElementById(id);
        if(el) {
            el.classList.remove("revealed");
            const valueSpan = el.querySelector(".fw-bold");
            if (valueSpan) {
                valueSpan.innerHTML = "❓";
                valueSpan.classList.add("text-warning");
                valueSpan.classList.remove("text-success");
            }
        }
    });
}
