// scripts/game.js
// Główna logika gry Snake

class SnakeGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20; // Rozmiar pojedynczego segmentu węża i jedzenia
        this.tileCount = this.canvas.width / this.gridSize; // Liczba pól na planszy
        
        this.snake = [{x: 10, y: 10}]; // Początkowa pozycja węża
        this.food = this.generateFood(); // Początkowa pozycja jedzenia
        this.dx = 0; // Kierunek ruchu X (horizontal)
        this.dy = 0; // Kierunek ruchu Y (vertical)
        this.score = 0; // Wynik gracza
        this.isPlaying = false; // Czy gra trwa
        this.isPaused = false; // Czy gra jest wstrzymana
        this.gameLoopInterval = null; // Zmienna do przechowywania interwału pętli gry
        this.gameStartTime = 0; // Czas rozpoczęcia gry
        this.gameTime = 0; // Czas trwania gry w milisekundach
        this.lastDirection = ''; // Ostatnio wybrany kierunek, aby zapobiec odwrotowi o 180 stopni
    }

    /**
     * Generuje losową pozycję dla jedzenia, upewniając się, że nie koliduje z wężem.
     * @returns {{x: number, y: number}} Obiekt z współrzędnymi X i Y jedzenia.
     */
    generateFood() {
        let newFood;
        while (true) {
            newFood = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
            // Sprawdź, czy jedzenie nie koliduje z wężem
            let collisionWithSnake = this.snake.some(segment => 
                segment.x === newFood.x && segment.y === newFood.y
            );
            if (!collisionWithSnake) {
                return newFood;
            }
        }
    }

    /**
     * Główna pętla gry, odpowiedzialna za aktualizację stanu gry i renderowanie.
     */
    gameLoop() {
        if (!this.isPlaying || this.isPaused) {
            return;
        }

        this.update();
        this.draw();
        updateScoreDisplay(this.score); // Aktualizuj wyświetlany wynik

        if (this.isGameOver()) {
            this.endGame();
            return;
        }
        
        this.gameLoopInterval = setTimeout(() => this.gameLoop(), 1000 / 8); // 8 FPS
    }

    /**
     * Aktualizuje stan gry (ruch węża, jedzenie, kolizje).
     */
    update() {
        const head = {
            x: this.snake[0].x + this.dx,
            y: this.snake[0].y + this.dy
        };
        
        this.snake.unshift(head); // Dodaj nową głowę
        this.lastDirection = this.getCurrentDirection(); // Zaktualizuj ostatni kierunek

        // Sprawdź, czy wąż zjadł jedzenie
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.food = this.generateFood(); // Wygeneruj nowe jedzenie
        } else {
            this.snake.pop(); // Usuń ogon, jeśli nie było jedzenia
        }
    }

    /**
     * Rysuje elementy gry na canvasie (wąż, jedzenie).
     */
    draw() {
        // Wyczyść canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Narysuj węża
        this.ctx.fillStyle = '#0f0'; // Zielony wąż
        this.snake.forEach(segment => {
            this.ctx.fillRect(
                segment.x * this.gridSize, 
                segment.y * this.gridSize, 
                this.gridSize - 2, // Mały margines dla widoczności segmentów
                this.gridSize - 2
            );
        });
        
        // Narysuj jedzenie
        this.ctx.fillStyle = '#f00'; // Czerwone jedzenie
        this.ctx.fillRect(
            this.food.x * this.gridSize, 
            this.food.y * this.gridSize, 
            this.gridSize - 2, 
            this.gridSize - 2
        );
    }

    /**
     * Sprawdza, czy gra powinna się zakończyć (kolizja ze ścianą lub własnym ciałem).
     * @returns {boolean} True, jeśli gra się skończyła, w przeciwnym razie false.
     */
    isGameOver() {
        const head = this.snake[0];
        // Kolizja ze ścianą
        const hitWall = head.x < 0 || head.x >= this.tileCount || 
                        head.y < 0 || head.y >= this.tileCount;
        
        // Kolizja z własnym ciałem (zaczynamy od 4 segmentu, aby nie kolidować z głową)
        const hitSelf = this.snake.slice(1).some(segment => 
            segment.x === head.x && segment.y === head.y
        );

        return hitWall || hitSelf;
    }

    /**
     * Kończy grę, wyświetla komunikat i zapisuje wynik.
     */
    endGame() {
        this.isPlaying = false;
        clearTimeout(this.gameLoopInterval);
        this.gameTime = Date.now() - this.gameStartTime;
        saveScore(currentPlayerName, this.score, this.gameTime); // Zapisz wynik
        renderRanking(); // Zaktualizuj ranking
        alert(`Koniec gry, ${currentPlayerName}! Twój wynik: ${this.score}`);
    }

    /**
     * Inicjalizuje nową grę.
     */
    startGame() {
        if (this.isPlaying) return; // Nie uruchamiaj, jeśli już trwa
        if (!currentPlayerName) {
            showPlayerNameModal(); // Pokaż modal jeśli imię nie ustawione
            return;
        }

        this.resetGame();
        this.isPlaying = true;
        this.isPaused = false;
        this.gameStartTime = Date.now();
        this.gameLoop();
    }

    /**
     * Resetuje stan gry do początkowych wartości.
     */
    resetGame() {
        clearTimeout(this.gameLoopInterval);
        this.snake = [{x: 10, y: 10}];
        this.food = this.generateFood();
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.isPlaying = false;
        this.isPaused = false;
        this.gameTime = 0;
        updateScoreDisplay(0);
        this.draw(); // Rysuj początkowy stan gry
    }

    /**
     * Wstrzymuje grę.
     */
    pauseGame() {
        if (this.isPlaying) {
            this.isPaused = !this.isPaused;
            if (this.isPaused) {
                clearTimeout(this.gameLoopInterval);
            } else {
                this.gameLoop(); // Wznów grę
            }
        }
    }

    /**
     * Obsługuje zdarzenia naciśnięcia klawiszy, zmieniając kierunek ruchu węża.
     * @param {KeyboardEvent} event - Obiekt zdarzenia klawiatury.
     */
    changeDirection(event) {
        const keyPressed = event.key;
        const goingUp = this.dy === -1;
        const goingDown = this.dy === 1;
        const goingLeft = this.dx === -1;
        const goingRight = this.dx === 1;

        // Zapobiegaj odwracaniu kierunku o 180 stopni
        if (keyPressed === 'ArrowLeft' || keyPressed === 'a') {
            if (goingRight) return;
            this.dx = -1;
            this.dy = 0;
        } else if (keyPressed === 'ArrowUp' || keyPressed === 'w') {
            if (goingDown) return;
            this.dx = 0;
            this.dy = -1;
        } else if (keyPressed === 'ArrowRight' || keyPressed === 'd') {
            if (goingLeft) return;
            this.dx = 1;
            this.dy = 0;
        } else if (keyPressed === 'ArrowDown' || keyPressed === 's') {
            if (goingUp) return;
            this.dx = 0;
            this.dy = 1;
        }
    }

    /**
     * Zwraca aktualny kierunek ruchu węża jako string.
     * @returns {string} Kierunek ('up', 'down', 'left', 'right').
     */
    getCurrentDirection() {
        if (this.dx === -1) return 'left';
        if (this.dx === 1) return 'right';
        if (this.dy === -1) return 'up';
        if (this.dy === 1) return 'down';
        return '';
    }
}

game = new SnakeGame('gameCanvas');

// Przyciski sterujące
document.getElementById('startBtn').addEventListener('click', () => game.startGame());
document.getElementById('pauseBtn').addEventListener('click', () => game.pauseGame());
document.getElementById('resetBtn').addEventListener('click', () => game.resetGame());

// Obsługa klawiatury
document.addEventListener('keydown', event => game.changeDirection(event));
