const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const finalScoreElement = document.getElementById('finalScore');

// Configuración del canvas
canvas.width = 1200;
canvas.height = 400;

// Variables del juego
let gameRunning = false;
let score = 0;
let lives = 3;
let gameSpeed = 5;
let obstacles = [];
let frameCount = 0;
let invulnerable = false;
let explosions = [];

// Cargar imágenes
const dinoImg = new Image();
dinoImg.src = 'dino.png';

const cactusImg = new Image();
cactusImg.src = 'cactus.png';

const expImg = new Image();
expImg.src = 'exp.png';

// Objeto dinosaurio
let dino = {
    x: 80,
    y: 320,
    width: 60,
    height: 60,
    velocityY: 0,
    gravity: 0.8,
    jumpPower: -16,
    isJumping: false,
    grounded: true
};

// Función para dibujar el dinosaurio
function drawDino() {
    if (dinoImg.complete) {
        ctx.drawImage(dinoImg, dino.x, dino.y, dino.width, dino.height);
    } else {
        ctx.fillStyle = '#535353';
        ctx.fillRect(dino.x, dino.y, dino.width, dino.height);
    }
}

// Función para dibujar obstáculos
function drawObstacles() {
    obstacles.forEach(obstacle => {
        if (cactusImg.complete) {
            ctx.drawImage(cactusImg, obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        } else {
            ctx.fillStyle = '#228B22';
            ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        }
    });
}

// Función para dibujar explosiones
function drawExplosions() {
    explosions.forEach(explosion => {
        if (expImg.complete) {
            ctx.drawImage(expImg, explosion.x, explosion.y, explosion.size, explosion.size);
        } else {
            // Fallback: dibujar círculo amarillo/naranja
            ctx.fillStyle = 'rgba(255, 165, 0, ' + explosion.alpha + ')';
            ctx.beginPath();
            ctx.arc(explosion.x + explosion.size / 2, explosion.y + explosion.size / 2, explosion.size / 2, 0, Math.PI * 2);
            ctx.fill();
        }
    });
}

// Función para actualizar el dinosaurio
function updateDino() {
    if (dino.isJumping) {
        dino.velocityY += dino.gravity;
        dino.y += dino.velocityY;
        
        if (dino.y >= 320) {
            dino.y = 320;
            dino.isJumping = false;
            dino.grounded = true;
            dino.velocityY = 0;
        }
    }
}

// Función para saltar
function jump() {
    if (dino.grounded && gameRunning) {
        dino.isJumping = true;
        dino.grounded = false;
        dino.velocityY = dino.jumpPower;
    }
}

// Crear obstáculos
function createObstacle() {
    const obstacle = {
        x: canvas.width,
        y: 330,
        width: 45,
        height: 50,
        passed: false
    };
    obstacles.push(obstacle);
}

// Actualizar obstáculos
function updateObstacles() {
    obstacles.forEach((obstacle, index) => {
        obstacle.x -= gameSpeed;
        
        // Incrementar puntuación cuando pasa el obstáculo
        if (!obstacle.passed && obstacle.x + obstacle.width < dino.x) {
            obstacle.passed = true;
            score += 10;
            scoreElement.textContent = score;
        }
        
        // Eliminar obstáculos fuera de pantalla
        if (obstacle.x + obstacle.width < 0) {
            obstacles.splice(index, 1);
        }
        
        // Detectar colisión
        if (checkCollision(dino, obstacle) && !invulnerable) {
            createExplosion(obstacle.x, obstacle.y);
            loseLife();
        }
    });
}

// Crear explosión
function createExplosion(x, y) {
    const explosion = {
        x: x - 20,
        y: y - 20,
        size: 80,
        alpha: 1,
        frame: 0,
        maxFrames: 30
    };
    explosions.push(explosion);
}

// Actualizar explosiones
function updateExplosions() {
    explosions.forEach((explosion, index) => {
        explosion.frame++;
        explosion.alpha = 1 - (explosion.frame / explosion.maxFrames);
        explosion.size += 2;
        
        if (explosion.frame >= explosion.maxFrames) {
            explosions.splice(index, 1);
        }
    });
}

// Detectar colisión
function checkCollision(dino, obstacle) {
    return dino.x < obstacle.x + obstacle.width &&
           dino.x + dino.width > obstacle.x &&
           dino.y < obstacle.y + obstacle.height &&
           dino.y + dino.height > obstacle.y;
}

// Perder una vida
function loseLife() {
    lives--;
    updateLivesDisplay();
    invulnerable = true;
    
    // Hacer parpadear al dinosaurio
    let blinkCount = 0;
    const blinkInterval = setInterval(() => {
        blinkCount++;
        if (blinkCount > 10) {
            clearInterval(blinkInterval);
            invulnerable = false;
        }
    }, 100);
    
    // Limpiar obstáculos cercanos
    obstacles = obstacles.filter(obs => obs.x > canvas.width / 2);
    
    if (lives <= 0) {
        endGame();
    }
}

// Actualizar display de vidas
function updateLivesDisplay() {
    const hearts = '❤️'.repeat(lives);
    const emptyHearts = '☠︎'.repeat(3 - lives);
    livesElement.textContent = hearts + emptyHearts;
}

// Dibujar suelo
function drawGround() {
    ctx.strokeStyle = '#535353';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 380);
    ctx.lineTo(canvas.width, 380);
    ctx.stroke();
}

// Loop principal del juego
function gameLoop() {
    if (!gameRunning) return;
    
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar elementos
    drawGround();
    drawObstacles();
    drawExplosions();
    
    // Parpadeo cuando es invulnerable
    if (!invulnerable || frameCount % 10 < 5) {
        drawDino();
    }
    
    // Actualizar
    updateDino();
    updateObstacles();
    updateExplosions();
    
    // Crear obstáculos
    frameCount++;
    if (frameCount % 120 === 0) {
        createObstacle();
    }
    
    // Aumentar dificultad
    if (score > 0 && score % 100 === 0 && frameCount % 120 === 0) {
        gameSpeed += 0.5;
    }
    
    requestAnimationFrame(gameLoop);
}

// Iniciar juego
function startGame() {
    gameRunning = true;
    score = 0;
    lives = 3;
    gameSpeed = 5;
    obstacles = [];
    explosions = [];
    frameCount = 0;
    invulnerable = false;
    dino.y = 320;
    dino.isJumping = false;
    dino.grounded = true;
    dino.velocityY = 0;
    
    scoreElement.textContent = score;
    updateLivesDisplay();
    
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    
    gameLoop();
}

// Terminar juego
function endGame() {
    gameRunning = false;
    finalScoreElement.textContent = score;
    gameOverScreen.style.display = 'block';
}

// Event Listeners
startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', startGame);

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        jump();
    }
});

canvas.addEventListener('click', jump);

// Dibujar pantalla inicial
ctx.fillStyle = '#f0f0f0';
ctx.fillRect(0, 0, canvas.width, canvas.height);
drawGround();