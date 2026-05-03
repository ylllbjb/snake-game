(() => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('score');
    const highScoreEl = document.getElementById('highScore');
    const finalScoreEl = document.getElementById('finalScore');
    const startOverlay = document.getElementById('startOverlay');
    const gameOverOverlay = document.getElementById('gameOverOverlay');
    const startBtn = document.getElementById('startBtn');
    const restartBtn = document.getElementById('restartBtn');

    const GRID = 20;
    const COLS = canvas.width / GRID;
    const ROWS = canvas.height / GRID;
    const SPEED = 120;

    let snake, direction, nextDirection, food, score, highScore, gameLoop, paused;

    highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
    highScoreEl.textContent = highScore;

    function init() {
        snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];
        direction = { x: 1, y: 0 };
        nextDirection = { x: 1, y: 0 };
        score = 0;
        paused = false;
        scoreEl.textContent = 0;
        spawnFood();
    }

    function spawnFood() {
        let pos;
        do {
            pos = {
                x: Math.floor(Math.random() * COLS),
                y: Math.floor(Math.random() * ROWS)
            };
        } while (snake.some(s => s.x === pos.x && s.y === pos.y));
        food = pos;
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 网格线
        ctx.strokeStyle = 'rgba(255,255,255,0.03)';
        for (let i = 0; i < COLS; i++) {
            ctx.beginPath();
            ctx.moveTo(i * GRID, 0);
            ctx.lineTo(i * GRID, canvas.height);
            ctx.stroke();
        }
        for (let i = 0; i < ROWS; i++) {
            ctx.beginPath();
            ctx.moveTo(0, i * GRID);
            ctx.lineTo(canvas.width, i * GRID);
            ctx.stroke();
        }

        // 食物
        ctx.fillStyle = '#ff6b6b';
        ctx.shadowColor = '#ff6b6b';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(
            food.x * GRID + GRID / 2,
            food.y * GRID + GRID / 2,
            GRID / 2 - 2, 0, Math.PI * 2
        );
        ctx.fill();
        ctx.shadowBlur = 0;

        // 蛇身
        snake.forEach((seg, i) => {
            const ratio = 1 - i / snake.length;
            const g = Math.floor(200 * ratio + 55);
            ctx.fillStyle = i === 0 ? '#00d4aa' : `rgb(0, ${g}, ${Math.floor(g * 0.7)})`;
            ctx.shadowColor = i === 0 ? '#00d4aa' : 'transparent';
            ctx.shadowBlur = i === 0 ? 8 : 0;
            ctx.fillRect(seg.x * GRID + 1, seg.y * GRID + 1, GRID - 2, GRID - 2);
        });
        ctx.shadowBlur = 0;

        // 暂停提示
        if (paused) {
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 24px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('已暂停', canvas.width / 2, canvas.height / 2);
        }
    }

    function update() {
        if (paused) return;

        direction = { ...nextDirection };
        const head = {
            x: snake[0].x + direction.x,
            y: snake[0].y + direction.y
        };

        // 碰墙或碰自身
        if (
            head.x < 0 || head.x >= COLS ||
            head.y < 0 || head.y >= ROWS ||
            snake.some(s => s.x === head.x && s.y === head.y)
        ) {
            gameOver();
            return;
        }

        snake.unshift(head);

        if (head.x === food.x && head.y === food.y) {
            score++;
            scoreEl.textContent = score;
            if (score > highScore) {
                highScore = score;
                highScoreEl.textContent = highScore;
                localStorage.setItem('snakeHighScore', highScore);
            }
            spawnFood();
        } else {
            snake.pop();
        }
    }

    function gameOver() {
        clearInterval(gameLoop);
        finalScoreEl.textContent = score;
        gameOverOverlay.style.display = 'flex';
    }

    function start() {
        init();
        startOverlay.style.display = 'none';
        gameOverOverlay.style.display = 'none';
        draw();
        gameLoop = setInterval(() => {
            update();
            draw();
        }, SPEED);
    }

    // 键盘控制
    document.addEventListener('keydown', e => {
        const key = e.key.toLowerCase();
        if (key === 'p') {
            paused = !paused;
            draw();
            return;
        }

        const map = {
            arrowup:    { x: 0, y: -1 },
            arrowdown:  { x: 0, y: 1 },
            arrowleft:  { x: -1, y: 0 },
            arrowright: { x: 1, y: 0 },
            w: { x: 0, y: -1 },
            s: { x: 0, y: 1 },
            a: { x: -1, y: 0 },
            d: { x: 1, y: 0 }
        };
        const dir = map[key];
        if (dir && (dir.x + direction.x !== 0 || dir.y + direction.y !== 0)) {
            nextDirection = dir;
            e.preventDefault();
        }
    });

    startBtn.addEventListener('click', start);
    restartBtn.addEventListener('click', start);
})();
