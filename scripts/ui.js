// scripts/ui.js
// Obsługa interfejsu użytkownika

const rankingList = document.getElementById('rankingList');
const scoreDisplay = document.getElementById('score');
const playerNameModal = document.getElementById('playerNameModal');
const playerNameInput = document.getElementById('playerNameInput');
const savePlayerNameBtn = document.getElementById('savePlayerNameBtn');

let currentPlayerName = '';

/**
 * Wyświetla modal do wprowadzenia imienia gracza.
 */
function showPlayerNameModal() {
    playerNameModal.style.display = 'flex';
    playerNameInput.focus();
}

/**
 * Ukrywa modal do wprowadzenia imienia gracza.
 */
function hidePlayerNameModal() {
    playerNameModal.style.display = 'none';
}

/**
 * Aktualizuje wyświetlany wynik gry.
 * @param {number} score - Aktualny wynik.
 */
function updateScoreDisplay(score) {
    scoreDisplay.textContent = score;
}

/**
 * Renderuje listę najlepszych wyników w rankingu.
 */
function renderRanking() {
    const topScores = getTopScores(10); // Pobierz top 10 wyników
    rankingList.innerHTML = ''; // Wyczyść listę
    
    if (topScores.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'Brak wyników w rankingu.';
        rankingList.appendChild(li);
        return;
    }

    topScores.forEach((entry, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${index + 1}. ${entry.playerName}</span>
            <span>${entry.score}</span>
        `;
        rankingList.appendChild(li);
    });
}

// Obsługa przycisku zapisu imienia gracza
savePlayerNameBtn.addEventListener('click', () => {
    const name = playerNameInput.value.trim();
    if (name) {
        currentPlayerName = name;
        hidePlayerNameModal();
        game.startGame(); // Rozpocznij grę po wprowadzeniu imienia
    } else {
        alert('Proszę wprowadzić imię gracza!');
    }
});

// Inicjalizacja rankingu przy ładowaniu strony
document.addEventListener('DOMContentLoaded', () => {
    renderRanking();
    showPlayerNameModal(); // Pokaż modal po załadowaniu
});
