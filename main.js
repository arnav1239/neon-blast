
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Player
const player = {
  x: canvas.width / 2 - 25,
  y: canvas.height - 60,
  width: 50,
  height: 50,
  speed: 7,
  color: "lime"
};

// Bullets
const bullets = [];

// Enemies
const enemies = [];
const enemyWidth = 50;
const enemyHeight = 50;
let enemySpeed = 2;

// Score
let score = 0;

// Key controls
const keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// Load sounds
const shootSound = new Audio("sounds/shoot.mp3");      
const explosionSound = new Audio("sounds/explosion.mp3"); 

// Shoot bullets
function shoot() {
  shootSound.currentTime = 0; // restart sound each time
  shootSound.play();
  bullets.push({
    x: player.x + player.width/2 - 5,
    y: player.y,
    width: 10,
    height: 20,
    speed: 10
    });
}

document.addEventListener("keydown", e => {
  if (e.key === " ") shoot();
});

// Spawn enemies
function spawnEnemy() {
  const x = Math.random() * (canvas.width - enemyWidth);
  enemies.push({x: x, y: -enemyHeight, width: enemyWidth, height: enemyHeight, color: "red"});
}

setInterval(spawnEnemy, 1500);

// Create Try Again button but hide it initially
const tryButton = document.createElement("button");
tryButton.innerText = "Try Again";
tryButton.style.position = "absolute";
tryButton.style.top = "50%";
tryButton.style.left = "50%";
tryButton.style.transform = "translate(-50%, -50%)";
tryButton.style.fontSize = "32px";
tryButton.style.padding = "20px";
tryButton.style.display = "none";
document.body.appendChild(tryButton);

tryButton.addEventListener("click", () => {
  // Reset everything
  enemies.length = 0;
  bullets.length = 0;
  score = 0;
  player.x = canvas.width / 2 - 25;
  document.getElementById("score").innerText = "Score: 0";
  tryButton.style.display = "none";
  gameLoop();
});

// Game over function
function gameOver() {
  explosionSound.currentTime = 0;
  explosionSound.play();
  tryButton.style.display = "block"; // show Try Again button
  cancelAnimationFrame(animationId);
}

// Store animation frame ID
let animationId;

// Game loop
function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Move player
  if (keys["ArrowLeft"] && player.x > 0) player.x -= player.speed;
  if (keys["ArrowRight"] && player.x + player.width < canvas.width) player.x += player.speed;

  // Draw player
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Move and draw bullets
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.y -= b.speed;
    ctx.fillStyle = "yellow";
    ctx.fillRect(b.x, b.y, b.width, b.height);

    if (b.y + b.height < 0) bullets.splice(i, 1);
  }

  // Move and draw enemies
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.y += enemySpeed;
    ctx.fillStyle = e.color;
    ctx.fillRect(e.x, e.y, e.width, e.height);

    // Collision with bullets
    for (let j = bullets.length - 1; j >= 0; j--) {
      const b = bullets[j];
      if (b.x < e.x + e.width && b.x + b.width > e.x &&
          b.y < e.y + e.height && b.y + b.height > e.y) {
        bullets.splice(j, 1);
        enemies.splice(i, 1);
        score += 10;
        document.getElementById("score").innerText = "Score: " + score;

        explosionSound.currentTime = 0; // restart sound each time
        explosionSound.play();
        break;
      }
    }

    // Game over if enemy reaches bottom
    if (e.y + e.height > canvas.height) {
      gameOver();
      return; // stop the loop
    }
  }

  animationId = requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();
