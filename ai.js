class AI {
    constructor(difficulty = 3) {
        this.difficulty = difficulty;
    }

    getMove(board) {
        switch (this.difficulty) {
            case 1: return this.easyMove(board);
            case 2: return this.mediumEasyMove(board);
            case 3: return this.mediumMove(board);
            case 4: return this.hardMove(board);
            case 5: return this.veryHardMove(board);
            default: return this.mediumMove(board);
        }
    }

    easyMove(board) {
        const moves = board.getEmptyMoves();
        return moves[Math.floor(Math.random() * moves.length)];
    }

    mediumEasyMove(board) {
        const moves = board.getEmptyMoves();
        const scored = [];

        for (const move of moves) {
            const score = board.evaluatePosition(move.row, move.col, 2);
            const defenseScore = board.evaluatePosition(move.row, move.col, 1);

            if (score >= 10000) {
                return move;
            }

            if (defenseScore >= 10000) {
                return move;
            }

            scored.push({ move, score: score + defenseScore * 0.8 });
        }

        scored.sort((a, b) => b.score - a.score);
        const topMoves = scored.slice(0, Math.max(1, Math.floor(moves.length * 0.3)));
        return topMoves[Math.floor(Math.random() * topMoves.length)].move;
    }

    mediumMove(board) {
        const moves = board.getEmptyMoves();
        let bestMove = null;
        let bestScore = -Infinity;

        for (const move of moves) {
            const score = board.evaluatePosition(move.row, move.col, 2);
            const defenseScore = board.evaluatePosition(move.row, move.col, 1);

            const totalScore = score + defenseScore * 0.9;

            if (totalScore > bestScore) {
                bestScore = totalScore;
                bestMove = move;
            }
        }

        return bestMove || moves[0];
    }

    hardMove(board) {
        const moves = this.getCandidateMoves(board, 3);
        let bestMove = null;
        let bestScore = -Infinity;

        for (const move of moves.slice(0, 15)) {
            board.grid[move.row][move.col] = 2;
            const score = this.minimax(board, 3, false, -Infinity, Infinity);
            board.grid[move.row][move.col] = 0;

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }

        return bestMove || moves[0];
    }

    veryHardMove(board) {
        const moves = this.getCandidateMoves(board, 4);
        let bestMove = null;
        let bestScore = -Infinity;

        for (const move of moves.slice(0, 20)) {
            board.grid[move.row][move.col] = 2;
            const score = this.minimax(board, 5, false, -Infinity, Infinity);
            board.grid[move.row][move.col] = 0;

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }

        return bestMove || moves[0];
    }

    getCandidateMoves(board, range) {
        const candidates = new Set();

        for (let i = 0; i < board.size; i++) {
            for (let j = 0; j < board.size; j++) {
                if (board.grid[i][j] !== 0) {
                    for (let di = -range; di <= range; di++) {
                        for (let dj = -range; dj <= range; dj++) {
                            const ni = i + di;
                            const nj = j + dj;
                            if (board.isValidMove(ni, nj)) {
                                candidates.add(`${ni},${nj}`);
                            }
                        }
                    }
                }
            }
        }

        return Array.from(candidates).map(str => {
            const [row, col] = str.split(',').map(Number);
            return { row, col };
        }).sort((a, b) => {
            const scoreA = board.evaluatePosition(a.row, a.col, 2) + board.evaluatePosition(a.row, a.col, 1) * 0.8;
            const scoreB = board.evaluatePosition(b.row, b.col, 2) + board.evaluatePosition(b.row, b.col, 1) * 0.8;
            return scoreB - scoreA;
        });
    }

    minimax(board, depth, isMaximizing, alpha, beta) {
        const emptyMoves = board.getEmptyMoves();

        if (depth === 0 || emptyMoves.length === 0) {
            return this.evaluate(board);
        }

        if (isMaximizing) {
            let maxScore = -Infinity;
            const moves = emptyMoves.slice(0, Math.min(10, emptyMoves.length));

            for (const move of moves) {
                board.grid[move.row][move.col] = 2;

                if (board.checkWin(move.row, move.col, 2)) {
                    board.grid[move.row][move.col] = 0;
                    return 100000;
                }

                const score = this.minimax(board, depth - 1, false, alpha, beta);
                board.grid[move.row][move.col] = 0;

                maxScore = Math.max(maxScore, score);
                alpha = Math.max(alpha, score);

                if (beta <= alpha) break;
            }

            return maxScore;
        } else {
            let minScore = Infinity;
            const moves = emptyMoves.slice(0, Math.min(10, emptyMoves.length));

            for (const move of moves) {
                board.grid[move.row][move.col] = 1;

                if (board.checkWin(move.row, move.col, 1)) {
                    board.grid[move.row][move.col] = 0;
                    return -100000;
                }

                const score = this.minimax(board, depth - 1, true, alpha, beta);
                board.grid[move.row][move.col] = 0;

                minScore = Math.min(minScore, score);
                beta = Math.min(beta, score);

                if (beta <= alpha) break;
            }

            return minScore;
        }
    }

    evaluate(board) {
        let aiScore = 0;
        let playerScore = 0;

        for (let i = 0; i < board.size; i++) {
            for (let j = 0; j < board.size; j++) {
                if (board.grid[i][j] === 2) {
                    aiScore += board.evaluatePosition(i, j, 2);
                } else if (board.grid[i][j] === 1) {
                    playerScore += board.evaluatePosition(i, j, 1);
                }
            }
        }

        return aiScore - playerScore;
    }
}
