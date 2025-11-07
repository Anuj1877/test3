const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Bird
let birdX = 50;
let birdY = 150;
let birdRadius = 15;
let velocity = 0;
let gravity = 0.3;
let jump = -5.5;

// Bird animation
const birdFrames = [];
let currentBirdFrame = 0;
let birdFrameDelay = 6;  // smaller = faster animation
let birdFrameCount = 0;

for (let i = 1; i <= 4; i++) {
  const img = new Image();
  img.src = `images/bird${i}.png`; // bird1.png, bird2.png, bird3.png
  birdFrames.push(img);
}

// Pipes
let pipes = [];
let pipeWidth = 60;
let pipeGap = 250;
let pipeSpeed = 2.5;
let frame = 0;

// Score
let score = 0;
let highScore = 0;
let gameOver = false;

// Timer before start
let countdown = 3;        
let gameStarted = false;  
let countdownInterval;

// Images
const bgImg = new Image();
bgImg.src = "images/background.jpg";   // background
const pipeTopImg = new Image();
pipeTopImg.src = "images/pipeTop.png"; // top pipe
const pipeBottomImg = new Image();
pipeBottomImg.src = "images/pipeBottom.png"; // bottom pipe

// Control
document.addEventListener("keydown", handleInput);
document.addEventListener("click", handleInput);

function handleInput() {
  if (!gameStarted && countdown <= 0) {
    gameStarted = true;
    velocity = jump;
  } else if (!gameOver && gameStarted) {
    velocity = jump;
  } else if (gameOver) {
    resetGame();
  }
}

function drawBackground() {
  ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
}

function drawBird() {
  let birdImg = birdFrames[currentBirdFrame];
  ctx.drawImage(birdImg, birdX - birdRadius, birdY - birdRadius, birdRadius * 2, birdRadius * 2);

  // Animate bird when not game over
  if (!gameOver) {
    birdFrameCount++;
    if (birdFrameCount >= birdFrameDelay) {
      currentBirdFrame = (currentBirdFrame + 1) % birdFrames.length;
      birdFrameCount = 0;
    }
  }
}

function drawPipes() {
  for (let i = 0; i < pipes.length; i++) {
    let p = pipes[i];
    // Top pipe
    ctx.drawImage(pipeTopImg, p.x, p.top - pipeTopImg.height, pipeWidth, pipeTopImg.height);
    // Bottom pipe
    ctx.drawImage(pipeBottomImg, p.x, p.top + pipeGap, pipeWidth, pipeBottomImg.height);
  }
}

function updatePipes() {
  if (frame % 140 === 0) {
    let top = Math.random() * (canvas.height - pipeGap - 100) + 50;
    pipes.push({ x: canvas.width, top: top, passed: false });
  }

  for (let i = 0; i < pipes.length; i++) {
    pipes[i].x -= pipeSpeed;

    // Scoring
    if (!pipes[i].passed && pipes[i].x + pipeWidth < birdX) {
      score++;
      pipes[i].passed = true;
    }

    // Collision
    if (
      birdX + birdRadius > pipes[i].x &&
      birdX - birdRadius < pipes[i].x + pipeWidth &&
      (birdY - birdRadius < pipes[i].top ||
        birdY + birdRadius > pipes[i].top + pipeGap)
    ) {
      gameOver = true;
      if (score > highScore) highScore = score;
    }
  }

  // Remove old pipes
  if (pipes.length && pipes[0].x + pipeWidth < 0) {
    pipes.shift();
  }
}

function drawScore() {
  ctx.fillStyle = "black";
  ctx.font = "24px Arial";
  ctx.fillText("Score: " + score, 10, 30);
  ctx.fillText("High Score: " + highScore, 10, 60);

  if (gameOver) {
    ctx.fillStyle = "red";
    ctx.font = "40px Arial";
    ctx.fillText("Game Over", canvas.width / 2 - 100, canvas.height / 2);
    ctx.font = "20px Arial";
    ctx.fillText("Press any key/click to restart", canvas.width / 2 - 120, canvas.height / 2 + 40);
  }
}

function drawCountdown() {
  if (!gameStarted && countdown > 0) {
    ctx.fillStyle = "black";
    ctx.font = "60px Arial";
    ctx.fillText(countdown, canvas.width / 2 - 15, canvas.height / 2);
  }
}

function resetGame() {
  birdY = 150;
  velocity = 0;
  pipes = [];
  score = 0;
  gameOver = false;
  frame = 0;
  countdown = 3;
  gameStarted = false;

  // Reset bird animation
  currentBirdFrame = 0;
  birdFrameCount = 0;

  // Clear old interval and start countdown
  clearInterval(countdownInterval);
  countdownInterval = setInterval(() => {
    countdown--;
    if (countdown <= 0) clearInterval(countdownInterval);
  }, 1000);
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw background
  drawBackground();

  // Bird movement
  if (gameStarted && !gameOver) {
    velocity += gravity;
    if (velocity > 8) velocity = 8; // terminal velocity
    birdY += velocity;
  }

  // Ground/ceiling collision
  if (birdY + birdRadius > canvas.height || birdY - birdRadius < 0) {
    gameOver = true;
    if (score > highScore) highScore = score;
  }

  if (!gameOver && gameStarted) {
    updatePipes();
    frame++;
  }

  drawPipes();
  drawBird();
  drawScore();
  drawCountdown();

  requestAnimationFrame(gameLoop);
}

// Initialize first countdown
resetGame();
gameLoop();
