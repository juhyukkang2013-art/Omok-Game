class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        this.board = new Board(15);
        this.ai = new AI(3);

        this.currentPlayer = 1;
        this.gameOver = false;
        this.winner = null;
        this.thinking = false;

        this.playerWins = 0;
        this.aiWins = 0;
        this.draws = 0;

        this.cellSize = this.canvas.width / 15;

        this.setupEventListeners();
        this.draw();
    }

    setupEventListeners() {
        this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));

        document.getElementById('newGameBtn').addEventListener('click', () => this.newGame());
        document.getElementById('undoBtn').addEventListener('click', () => this.undo());
        document.getElementById('resetBtn').addEventListener('click', () => this.reset());

        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.ai.difficulty = parseInt(e.target.value);
            this.newGame();
        });
    }

    handleCanvasClick(e) {
        if (this.gameOver || this.currentPlayer !== 1 || this.thinking) return;

        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;

        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        const col = Math.round(x / this.cellSize);
        const row = Math.round(y / this.cellSize);

        if (this.board.isValidMove(row, col)) {
            this.playerMove(row, col);
        }
    }

    playerMove(row, col) {
        if (this.board.move(row, col, 1)) {
            if (this.board.checkWin(row, col, 1)) {
                this.endGame(1);
            } else {
                this.currentPlayer = 2;
                this.draw();
                setTimeout(() => this.aiMove(), 500);
            }
        }
    }

    aiMove() {
        this.thinking = true;
        const move = this.ai.getMove(this.board);

        if (move && this.board.move(move.row, move.col, 2)) {
            if (this.board.checkWin(move.row, move.col, 2)) {
                this.endGame(2);
            } else if (this.board.isFull()) {
                this.endGame(0);
            } else {
                this.currentPlayer = 1;
                this.thinking = false;
                this.draw();
            }
        }
    }

    undo() {
        if (this.board.history.length < 2) return;

        this.board.undo();
        this.board.undo();

        this.currentPlayer = 1;
        this.gameOver = false;
        this.winner = null;
        this.thinking = false;

        document.getElementById('undoBtn').disabled = true;
        this.draw();
    }

    endGame(winner) {
        this.gameOver = true;
        this.winner = winner;
        this.thinking = false;

        if (winner === 1) {
            this.playerWins++;
            document.getElementById('statusMessage').textContent = '🎉 당신이 승리했습니다!';
        } else if (winner === 2) {
            this.aiWins++;
            document.getElementById('statusMessage').textContent = '😔 AI가 승리했습니다!';
        } else {
            this.draws++;
            document.getElementById('statusMessage').textContent = '⏸️ 무승부입니다!';
        }

        document.getElementById('playerWins').textContent = this.playerWins;
        document.getElementById('aiWins').textContent = this.aiWins;
        document.getElementById('draws').textContent = this.draws;

        document.getElementById('undoBtn').disabled = false;
        this.draw();
    }

    newGame() {
        this.board.reset();
        this.currentPlayer = 1;
        this.gameOver = false;
        this.winner = null;
        this.thinking = false;

        document.getElementById('statusMessage').textContent = '새 게임을 시작했습니다!';
        document.getElementById('undoBtn').disabled = true;
        this.draw();
    }

    reset() {
        this.playerWins = 0;
        this.aiWins = 0;
        this.draws = 0;

        document.getElementById('playerWins').textContent = '0';
        document.getElementById('aiWins').textContent = '0';
        document.getElementById('draws').textContent = '0';

        this.newGame();
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.drawBoard();
        this.drawStones();
        this.updateUI();
    }

    drawBoard() {
        const ctx = this.ctx;
        const size = 15;
        const cellSize = this.cellSize;

        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;

        for (let i = 0; i <= size; i++) {
            const pos = i * cellSize;

            ctx.beginPath();
            ctx.moveTo(pos, 0);
            ctx.lineTo(pos, this.canvas.height);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(0, pos);
            ctx.lineTo(this.canvas.width, pos);
            ctx.stroke();
        }

        ctx.fillStyle = '#000';
        const starPoints = [3, 7, 11];
        for (const x of starPoints) {
            for (const y of starPoints) {
                const px = x * cellSize;
                const py = y * cellSize;
                ctx.beginPath();
                ctx.arc(px, py, 4, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    drawStones() {
        const ctx = this.ctx;
        const cellSize = this.cellSize;

        for (let i = 0; i < this.board.size; i++) {
            for (let j = 0; j < this.board.size; j++) {
                if (this.board.grid[i][j] !== 0) {
                    const x = j * cellSize;
                    const y = i * cellSize;
                    const radius = cellSize * 0.3;

                    ctx.fillStyle = this.board.grid[i][j] === 1 ? '#000' : '#fff';
                    ctx.beginPath();
                    ctx.arc(x, y, radius, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.strokeStyle = this.board.grid[i][j] === 1 ? '#333' : '#999';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }
            }
        }
    }

    updateUI() {
        const turnEl = document.getElementById('turnIndicator');

        if (this.gameOver) {
            if (this.winner === 1) {
                turnEl.className = 'turn-black';
                turnEl.textContent = '👑 당신이 승리!';
            } else if (this.winner === 2) {
                turnEl.className = 'turn-white';
                turnEl.textContent = '🤖 AI 승리!';
            } else {
                turnEl.className = 'turn-black';
                turnEl.textContent = '🤝 무승부';
            }
        } else {
            if (this.currentPlayer === 1) {
                turnEl.className = 'turn-black';
                turnEl.textContent = '당신의 차례 ●';
            } else {
                turnEl.className = 'turn-white';
                turnEl.textContent = this.thinking ? '🤖 AI가 생각 중...' : 'AI의 차례 ○';
            }
        }
    }
}

window.addEventListener('load', () => {
    new Game();
});
