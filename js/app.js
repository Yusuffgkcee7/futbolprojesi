// app.js

// Sabitler
const DEFAULT_FILTER_COUNT = 5;
const DEFAULT_GUESS_COUNT = 2;
const POINTS_FOR_CORRECT_GUESS = 50;
const TIME_BONUS_PER_SECOND = 2; 
const MAX_TIME_PER_ROUND = 60; 
const HIGH_SCORE_KEY = 'footballQuizHighScore';
const MAX_ROUNDS = 5;

// Oyun durumu
let players = [];
let scores = [];
let currentPlayer = 0;
let filterCount = [];
let guessCount = [];
let selectedPlayerCount = 1;
let secretPlayer = null;
let secretPlayerDetails = {}; 
let currentHighScore = 0;
let tumFutbolcular = [];
let currentRound = 0;

let availableCountries = [];
let availableLeagues = {};
let availableAgeRanges = {}; 

let timerId = null; 
let timeLeftInRound = MAX_TIME_PER_ROUND; 

// Lig tanımları
const LeagueDefinitions = {
  "İngiltere Premier Lig": ["Manchester City", "Manchester United", "Chelsea", "Liverpool", "Tottenham Hotspur", "Arsenal", "Wolverhampton Wanderers", "West Ham United", "Brighton"],
  "İspanya La Liga": ["Real Madrid", "Barcelona", "Atletico Madrid", "Sevilla", "Athletic Bilbao", "Getafe"],
  "İtalya Serie A": ["Juventus", "Inter Milan", "AC Milan", "Roma", "Napoli"],
  "Fransa Ligue 1": ["Paris Saint-Germain", "Monaco", "Lyon"],
  "Almanya Bundesliga": ["Bayern Münih", "Borussia Dortmund", "RB Leipzig", "Bayer Leverkusen", "Wolfsburg"],
  "Türkiye Süper Lig": ["Galatasaray", "Beşiktaş", "Fenerbahçe"],
  "Portekiz Primeira Liga": ["Benfica", "Sporting CP", "Porto"],
  "Eredivisie (Hollanda)": ["Ajax"],
  "MLS (ABD)": ["Inter Miami"],
  "Saudi Pro League": ["Al Nassr", "Al-Ittihad", "Al-Hilal"],
};

// Yaş hesaplama
function calculateAge(birthDateString) {
    if (!birthDateString) return null;
    try {
        const today = new Date();
        const birthDate = new Date(birthDateString);
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
        return age;
    } catch (e) {
        return null;
    }
}

// Zamanlayıcı
function updateTimer() {
    const timerDisplay = document.getElementById("timerDisplay");
    const timerCircle = document.getElementById("timerCircle");
    
    if (!timerDisplay || document.getElementById("gameArea").style.display !== "block") return stopTimer();
    
    timerDisplay.innerText = timeLeftInRound;
    
    // Dairesel progress
    const circumference = 2 * Math.PI * 35;
    const offset = circumference - (timeLeftInRound / MAX_TIME_PER_ROUND) * circumference;
    if (timerCircle) {
        timerCircle.style.strokeDashoffset = offset;
    }
    
    // Renk değişimleri
    timerDisplay.classList.remove("warning", "critical");
    if (timerCircle) {
        timerCircle.setAttribute("stroke", "#22c55e");
    }
    
    if (timeLeftInRound <= 10) {
        timerDisplay.classList.add("warning");
        if (timerCircle) timerCircle.setAttribute("stroke", "#fbbf24");
    }
    if (timeLeftInRound <= 5) {
        timerDisplay.classList.remove("warning");
        timerDisplay.classList.add("critical");
        if (timerCircle) timerCircle.setAttribute("stroke", "#ef4444");
    }
    
    if (timeLeftInRound <= 0) { endRoundByTime(); return; }
    
    timeLeftInRound--;
    timerId = setTimeout(updateTimer, 1000);
}

function stopTimer() {
    clearTimeout(timerId);
    timerId = null;
}

function endRoundByTime() {
    const playerName = secretPlayer ? secretPlayer.ad : "bilinmeyen oyuncu";
    alert(`⏰ Süre bitti! Gizli oyuncu ${playerName} idi. Yeni tura geçiliyor.`);
    currentRound < MAX_ROUNDS ? startNewRound() : endGame();
}

// Veri işleme
function processPlayerData() {
  if (typeof futbolcuVerileri === 'undefined' || !Array.isArray(futbolcuVerileri) || futbolcuVerileri.length === 0) {
    console.error("KRİTİK HATA: players.js'ten oyuncu verisi yüklenemedi!");
    alert("Oyuncu verisi yüklenemedi. Lütfen Console'daki hatayı ve players.js dosyasını kontrol edin.");
    return; 
  }

  tumFutbolcular = futbolcuVerileri.map(oyuncu => {
      const yas = calculateAge(oyuncu.dogum_tarihi);
      return { ...oyuncu, yas: yas }; 
  }).filter(oyuncu => oyuncu.yas !== null); 

  if (tumFutbolcular.length === 0) { console.error("KRİTİK HATA: Hiçbir oyuncunun geçerli doğum tarihi bilgisi yok!"); return; }

  const countries = new Set();
  const leaguesMap = {};

  tumFutbolcular.forEach(o => {
    countries.add(o.ulke);
    const clubs = Array.isArray(o.kulup_listesi) ? o.kulup_listesi : (o.kulup ? [o.kulup] : []); 
    clubs.forEach(kulup => {
      for (const [lig, takimlar] of Object.entries(LeagueDefinitions)) {
        if (takimlar.includes(kulup)) {
          if (!leaguesMap[lig]) leaguesMap[lig] = new Set();
          leaguesMap[lig].add(kulup);
        }
      }
    });
  });

  availableCountries = Array.from(countries).sort();
  availableLeagues = {};
  for (const [lig, takimSet] of Object.entries(leaguesMap)) {
    availableLeagues[lig] = Array.from(takimSet).sort();
  }

  availableAgeRanges = {
      "21 yaş altı": { min: 0, max: 21 },
      "22-25 yaş arası": { min: 22, max: 25 },
      "26-29 yaş arası": { min: 26, max: 29 },
      "30-33 yaş arası": { min: 30, max: 33 },
      "34 yaş ve üstü": { min: 34, max: 100 }, 
  };
}

function loadHighScore() {
  currentHighScore = parseInt(localStorage.getItem(HIGH_SCORE_KEY) || 0);
  const display = document.getElementById("highScoreDisplay");
  if (display) display.innerText = currentHighScore;
}

// Oyun akışı
function startNewRound() {
  stopTimer();
  if (tumFutbolcular.length === 0) return;
  
  currentRound++;
  const newSecretPlayer = tumFutbolcular[Math.floor(Math.random() * tumFutbolcular.length)];
  secretPlayer = newSecretPlayer; 

  const mainClub = Array.isArray(newSecretPlayer.kulup_listesi) ? newSecretPlayer.kulup_listesi[0] : newSecretPlayer.kulup;
  let mainLeague = "Bilinmiyor";
  if (mainClub) {
      for (const [lig, takimlar] of Object.entries(LeagueDefinitions)) {
          if (takimlar.includes(mainClub)) { mainLeague = lig; break; }
      }
  }

  secretPlayerDetails = {
      name: newSecretPlayer.ad,
      country: newSecretPlayer.ulke,
      team: mainClub,
      position: newSecretPlayer.pozisyon,
      league: mainLeague,
      age: newSecretPlayer.yas, 
      height: newSecretPlayer.boy
  };

  for (let i = 0; i < selectedPlayerCount; i++) {
    filterCount[i] = DEFAULT_FILTER_COUNT;
    guessCount[i] = DEFAULT_GUESS_COUNT;
  }

  document.getElementById("answers").innerHTML = `<p class="text-white-50 small mb-0">Tur ${currentRound} başladı! Filtrelerinizi kullanarak oyuncuyu tahmin edin.</p>`;
  currentPlayer = 0;

  timeLeftInRound = MAX_TIME_PER_ROUND;
  updateTimer(); 

  updateStatus();
  updateScoreboard();
  populateFilters();
  resetPlayerCard();
}

function endGame() {
  stopTimer();
  document.getElementById("gameArea").style.display = "none";
  const resultArea = document.getElementById("resultArea");
  if (resultArea) resultArea.style.display = "block";

  const maxScore = Math.max(...scores);
  const winnerIndex = scores.indexOf(maxScore);
  const winner = players[winnerIndex] || "Bilinmeyen Oyuncu";

  let html = `<h3 class="text-warning fw-bold mb-3">🏆 KAZANAN: ${winner}</h3>
  <h4 class="text-success mb-4">${maxScore} Puan</h4>
  <p class="text-white-50 mb-4">Toplam ${MAX_ROUNDS} tur tamamlandı.</p>
  <h5 class="mb-3">Final Skorları:</h5><ul class='list-unstyled'>`;

  players.forEach((p, i) => {
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '🏅';
    html += `<li class="mb-2">${medal} ${p}: <span class='badge bg-warning text-dark'>${scores[i]} puan</span></li>`;
  });
  html += `</ul>`;

  document.getElementById("resultDisplay").innerHTML = html;
}
