// scripts/storage.js
// Obsługa przechowywania danych w localStorage

const STORAGE_KEY = 'snakeGameScores';

/**
 * Zapisuje nowy wynik gracza do localStorage.
 * @param {string} playerName - Imię gracza.
 * @param {number} score - Wynik uzyskany w grze.
 * @param {number} gameTime - Czas trwania gry w milisekundach.
 */
function saveScore(playerName, score, gameTime) {
    let scores = getScores();
    const newScore = {
        id: `timestamp_${Date.now()}`,
        playerName: playerName,
        score: score,
        date: new Date().toISOString(),
        gameTime: gameTime
    };
    scores.push(newScore);
    scores.sort((a, b) => b.score - a.score); // Sortuj malejąco po wyniku
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
}

/**
 * Pobiera wszystkie wyniki z localStorage.
 * @returns {Array} Tablica obiektów wyników.
 */
function getScores() {
    const scoresJSON = localStorage.getItem(STORAGE_KEY);
    return scoresJSON ? JSON.parse(scoresJSON) : [];
}

/**
 * Pobiera najlepsze wyniki z localStorage, opcjonalnie z limitem.
 * @param {number} limit - Maksymalna liczba wyników do pobrania.
 * @returns {Array} Tablica najlepszych wyników.
 */
function getTopScores(limit = 10) {
    return getScores().slice(0, limit);
}

/**
 * Czyści wszystkie wyniki z localStorage.
 */
function clearScores() {
    localStorage.removeItem(STORAGE_KEY);
}
