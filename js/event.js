// event.js

// Arama fonksiyonu - Canlı filtreleme
function handleSearch() {
    const searchQuery = document.getElementById("searchInput").value.toLowerCase();
    
    if (!searchQuery) {
        return;
    }
    
    // Ülkeleri filtrele
    const countryFilter = document.getElementById("countryFilter");
    if (availableCountries) {
        const countries = availableCountries.filter(c => c.toLowerCase().includes(searchQuery));
        if (countries.length > 0 && countries.length < availableCountries.length) {
            countryFilter.value = countries[0];
        }
    }
    
    // Takımları filtrele  
    if (availableLeagues) {
        const allTeams = Object.values(availableLeagues).flat();
        const matchingTeams = allTeams.filter(t => t.toLowerCase().includes(searchQuery));
        if (matchingTeams.length > 0) {
            // Takımın ligini bul
            for (const [league, teams] of Object.entries(availableLeagues)) {
                if (teams.some(t => t.toLowerCase().includes(searchQuery))) {
                    document.getElementById("leagueFilter").value = league;
                    updateTeamFilter();
                    document.getElementById("teamFilter").value = matchingTeams[0];
                    break;
                }
            }
        }
    }
}

function clearFilters() {
    const filters = [
        document.getElementById("ageFilter"),
        document.getElementById("countryFilter"),
        document.getElementById("positionFilter"),
        document.getElementById("leagueFilter"),
    ];

    filters.forEach(filter => {
        if (filter) filter.value = "";
    });
    
    const teamFilter = document.getElementById("teamFilter");
    if (teamFilter) {
        teamFilter.value = "";
        teamFilter.disabled = true;
        teamFilter.innerHTML = '<option value="">Takım Seç</option>'; 
    }
    
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.value = "";
    }
}

function updateCard(type, detail, isMatch) {
    if (!isMatch) return; 

    let statId;
    switch(type) {
        case 'country': statId = 'statCountry'; break;
        case 'position': statId = 'statPosition'; break;
        case 'team': 
            statId = 'statTeam'; 
            if (secretPlayerDetails.league) updateCard('league', secretPlayerDetails.league, true);
            break; 
        case 'league': statId = 'statLeague'; break;
        case 'age': statId = 'statAge'; break;
        default: return;
    }
    
    const element = document.getElementById(statId);
    if (element) {
        element.classList.add("revealed");
        const valueSpan = element.querySelector(".fw-bold");
        if (valueSpan) {
            valueSpan.innerHTML = detail;
            valueSpan.classList.remove("text-warning");
            valueSpan.classList.add("text-success");
        }
    }
}

function checkFilterMatch(type, value) {
    if (!value || !secretPlayer) return { match: false, message: "", detail: "" };
    const v = value.toLowerCase();
    const clubsArray = Array.isArray(secretPlayer.kulup_listesi) ? secretPlayer.kulup_listesi : (secretPlayer.kulup ? [secretPlayer.kulup] : []);
    const secretClubs = new Set(clubsArray.map(k => k.toLowerCase()));

    let isMatch = false;
    let message = "";
    let detail = ""; 

    switch (type) {
        case 'country':
            isMatch = (secretPlayer.ulke || '').toLowerCase() === v;
            detail = secretPlayerDetails.country;
            break;
        case 'position': 
            isMatch = (secretPlayer.pozisyon || '').toLowerCase() === v; 
            detail = secretPlayerDetails.position;
            break;
        case 'team': 
            isMatch = secretClubs.has(v);
            detail = secretPlayerDetails.team;
            break;
        case 'league':
            const leagueTeams = LeagueDefinitions[value] || [];
            isMatch = [...secretClubs].some(club => leagueTeams.map(t => t.toLowerCase()).includes(club));
            detail = secretPlayerDetails.league;
            break;
        case 'age':
            const range = availableAgeRanges[value]; 
            const secretAge = secretPlayer.yas;
            detail = `${secretAge} yaşında`; 
            if (!range || secretAge === null) { message = "Bilinmiyor"; break; }
            isMatch = secretAge >= range.min && secretAge <= range.max;
            message = isMatch ? "✅ Doğru Aralığı Buldun!" : (secretAge < range.min ? "❌ Oyuncu bu aralıktan daha genç." : "❌ Oyuncu bu aralıktan daha yaşlı.");
            return { match: isMatch, message: message, detail: detail }; 
        default: 
            return { match: false, message: "Bilinmeyen Filtre", detail: "" };
    }
    
    message = isMatch ? "✅" : "❌";
    return { match: isMatch, message: message, detail: detail };
}

// Oynanış Fonksiyonları
function askFilter() {
    if (filterCount[currentPlayer] <= 0) return alert("Filtre hakkın bitti!");
    
    const age = document.getElementById("ageFilter").value;
    const country = document.getElementById("countryFilter").value;
    const position = document.getElementById("positionFilter").value;
    const league = document.getElementById("leagueFilter").value;
    const team = document.getElementById("teamFilter").value;

    if (!age && !country && !position && !league && !team) return alert("Lütfen en az bir filtre seçin!");

    const filters = { age, country, position, league, team };
    const results = [];

    for (const type in filters) {
        const value = filters[type];
        if (value) {
            const { match, message, detail } = checkFilterMatch(type, value);
            let label = type.charAt(0).toUpperCase() + type.slice(1);
            if (type === 'age') label = 'Yaş Aralığı';
            if (type === 'country') label = 'Ülke';
            if (type === 'position') label = 'Pozisyon';
            if (type === 'league') label = 'Lig';
            if (type === 'team') label = 'Takım';
            
            const icon = match ? '<i class="bi bi-check-circle-fill text-success"></i>' : '<i class="bi bi-x-circle-fill text-danger"></i>';
            results.push(`${icon} <strong>${label}:</strong> ${value} ${message}`);
            updateCard(type, detail, match); 
        }
    }

    const div = document.getElementById("answers");
    div.innerHTML += `<div class="filter-result">
        <strong class="text-warning">${players[currentPlayer]}:</strong><br>
        <small>${results.join(" | ")}</small>
    </div>`;
    
    filterCount[currentPlayer]--;
    updateStatus();
    
    clearFilters(); 
}

function makeGuess() {
    if (guessCount[currentPlayer] <= 0) return alert("Tahmin hakkın bitti!");
    
    const guess = prompt(`${players[currentPlayer]}, tahminin nedir?`);
    if (!guess) return;

    if (guess.trim().toLowerCase() === secretPlayer.ad.toLowerCase()) {
        stopTimer(); 
        const timeBonus = timeLeftInRound * TIME_BONUS_PER_SECOND; 
        const roundScore = (filterCount[currentPlayer] * 10) + (guessCount[currentPlayer] * 20) + POINTS_FOR_CORRECT_GUESS + timeBonus;
        alert(`🎉 DOĞRU BİLDİN! ${secretPlayer.ad}\n\nKazanılan Puan: ${roundScore} (Süre Bonusu: ${timeBonus} puan)`);

        scores[currentPlayer] += roundScore;
        
        // Kartı göster
        document.getElementById("cardName").innerText = secretPlayer.ad;
        document.getElementById("cardName").classList.remove("text-white-50");
        document.getElementById("cardName").classList.add("text-success");
        
        const siluetEl = document.getElementById("cardSiluet");
        if (siluetEl) {
            siluetEl.classList.add("revealed");
            siluetEl.innerHTML = '<i class="bi bi-trophy-fill text-warning"></i>';
        }
        
        // Tüm statları aç
        updateCard('country', secretPlayerDetails.country, true);
        updateCard('position', secretPlayerDetails.position, true);
        updateCard('league', secretPlayerDetails.league, true);
        updateCard('team', secretPlayerDetails.team, true);
        updateCard('age', `${secretPlayerDetails.age} yaşında`, true);

        if (scores[currentPlayer] > currentHighScore) {
            currentHighScore = scores[currentPlayer];
            localStorage.setItem(HIGH_SCORE_KEY, currentHighScore);
        }
        
        updateScoreboard();
        currentRound < MAX_ROUNDS ? setTimeout(startNewRound, 2000) : setTimeout(endGame, 2000);
    } else {
        alert("Yanlış tahmin!");
        guessCount[currentPlayer]--;
        updateStatus();
    }
}

function nextTurn() {
    currentPlayer = (currentPlayer + 1) % selectedPlayerCount;
    updateStatus();
}

function skipRound() {
    if (confirm(`Mevcut oyuncuyu atlayıp yeni bir futbolcu seçmek istiyor musun? (${MAX_ROUNDS - currentRound} tur kaldı)`)) {
        stopTimer();
        currentRound < MAX_ROUNDS ? startNewRound() : endGame();
    }
}

function resetGame() {
    if (confirm("Oyunu sıfırlamak istediğinizden emin misiniz?")) {
        window.location.reload();
    }
}

function initializeGame() {
    processPlayerData(); 
    if (tumFutbolcular.length > 0) {
        loadHighScore(); 
    }
}

document.addEventListener("DOMContentLoaded", initializeGame);
