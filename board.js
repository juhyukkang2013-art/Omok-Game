class Board {
    constructor(size = 15) {
        this.size = size;
        this.grid = Array(size).fill(null).map(() => Array(size).fill(0));
        this.history = [];
    }

    move(row, col, player) {
        if (!this.isValidMove(row, col)) return false;
        this.grid[row][col] = player;
        this.history.push({ row, col, player });
        return true;
    }

    isValidMove(row, col) {
        if (row < 0 || row >= this.size || col < 0 || col >= this.size) return false;
        return this.grid[row][col] === 0;
    }

    undo() {
        if (this.history.length === 0) return false;
        const last = this.history.pop();
        this.grid[last.row][last.col] = 0;
        return true;
    }

    isFull() {
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                if (this.grid[i][j] === 0) return false;
            }
        }
        return true;
    }

    checkWin(row, col, player) {
        const directions = [
            [0, 1], [1, 0], [1, 1], [1, -1]
        ];

        for (const [dr, dc] of directions) {
            let count = 1;

            for (let i = 1; i < 5; i++) {
                const r = row + dr * i;
                const c = col + dc * i;
                if (r < 0 || r >= this.size || c < 0 || c >= this.size) break;
                if (this.grid[r][c] !== player) break;
                count++;
            }

            for (let i = 1; i < 5; i++) {
                const r = row - dr * i;
                const c = col - dc * i;
                if (r < 0 || r >= this.size || c < 0 || c >= this.size) break;
                if (this.grid[r][c] !== player) break;
                count++;
            }

            if (count >= 5) return true;
        }

        return false;
    }

    getEmptyMoves() {
        const moves = [];
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                if (this.grid[i][j] === 0) {
                    moves.push({ row: i, col: j });
                }
            }
        }
        return moves;
    }

    countLine(row, col, player, dr, dc) {
        let count = 1;
        for (let i = 1; i < 5; i++) {
            const r = row + dr * i;
            const c = col + dc * i;
            if (r < 0 || r >= this.size || c < 0 || c >= this.size) break;
            if (this.grid[r][c] !== player) break;
            count++;
        }
        for (let i = 1; i < 5; i++) {
            const r = row - dr * i;
            const c = col - dc * i;
            if (r < 0 || r >= this.size || c < 0 || c >= this.size) break;
            if (this.grid[r][c] !== player) break;
            count++;
        }
        return count;
    }

    evaluatePosition(row, col, player) {
        const directions = [
            [0, 1], [1, 0], [1, 1], [1, -1]
        ];

        let score = 0;

        for (const [dr, dc] of directions) {
            const count = this.countLine(row, col, player, dr, dc);

            if (count >= 5) return 100000;

            if (count === 4) score += 10000;
            else if (count === 3) score += 1000;
            else if (count === 2) score += 100;
            else if (count === 1) score += 10;
        }

        return score;
    }

    reset() {
        this.grid = Array(this.size).fill(null).map(() => Array(this.size).fill(0));
        this.history = [];
    }
}
