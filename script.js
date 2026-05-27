const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('scoreEl');
const gameOverOverlay = document.getElementById('gameOverOverlay');
const finalScoreEl = document.getElementById('finalScoreEl');
const restartBtn = document.getElementById('restartBtn');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// --- GAME STATE VARIABLES ---
let score = 0;
let animationId;
let spawnInterval;
let gameRunning = true;

// Input tracking
const keys = { ArrowUp: false, ArrowLeft: false, ArrowDown: false, ArrowRight: false };
const mouse = { x: canvas.width / 2, y: canvas.height / 2 };

// Arrays to hold our active entities
let bullets = [];
let enemies = [];
let particles = [];

// --- EVENT LISTENERS ---
window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

window.addEventListener('keydown', (e) => {
  if (Object.prototype.hasOwnProperty.call(keys, e.key)) keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
  if (Object.prototype.hasOwnProperty.call(keys, e.key)) keys[e.key] = false;
});

window.addEventListener('mousedown', () => {
  // Application Stage Math: Calculate the velocity vector for the bullet
  const angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
  const velocity = { x: Math.cos(angle) * 10, y: Math.sin(angle) * 10 };
  bullets.push(new Bullet(player.x, player.y, velocity));
});

// --- CLASSES ---
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 15;
    this.color = '#00f3ff';
    this.velocity = { x: 0, y: 0 };
    this.speed = 0.5;
    this.friction = 0.92;
    this.angle = 0;
  }

  update() {
    // 1. APPLICATION STAGE: Apply movement physics and bounds checking
    if (keys.ArrowUp) this.velocity.y -= this.speed;
    if (keys.ArrowDown) this.velocity.y += this.speed;
    if (keys.ArrowLeft) this.velocity.x -= this.speed;
    if (keys.ArrowRight) this.velocity.x += this.speed;

    this.velocity.x *= this.friction;
    this.velocity.y *= this.friction;

    this.x += this.velocity.x;
    this.y += this.velocity.y;

    // Keep player on screen
    this.x = Math.max(this.radius, Math.min(canvas.width - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(canvas.height - this.radius, this.y));

    // Calculate rotation angle towards mouse
    this.angle = Math.atan2(mouse.y - this.y, mouse.x - this.x);
  }

  draw() {
    // 2. GEOMETRY STAGE: Transform World Coordinates to View Coordinates
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // 3. RASTERIZATION STAGE: Define vector paths and convert to glowing pixels
    ctx.beginPath();
    ctx.moveTo(this.radius, 0); // Nose of the ship
    ctx.lineTo(-this.radius, this.radius - 5); // Bottom left
    ctx.lineTo(-this.radius, -this.radius + 5); // Top left
    ctx.closePath();

    ctx.strokeStyle = this.color;
    ctx.lineWidth = 3;
    ctx.shadowBlur = 20;
    ctx.shadowColor = this.color;
    ctx.stroke();
    
    // Fill the center slightly
    ctx.fillStyle = "rgba(0, 243, 255, 0.2)";
    ctx.fill();
    ctx.restore();
  }
}

class Bullet {
  constructor(x, y, velocity) {
    this.x = x;
    this.y = y;
    this.radius = 8;
    this.color = '#ffea00';
    this.velocity = velocity;
    this.angle = Math.atan2(velocity.y, velocity.x);
  }

  update() {
    this.x += this.velocity.x;
    this.y += this.velocity.y;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Draw projectile as a mini spaceship body.
    ctx.beginPath();
    ctx.moveTo(this.radius, 0);
    ctx.lineTo(-this.radius + 1, this.radius * 0.5);
    ctx.lineTo(-this.radius * 0.15, 0);
    ctx.lineTo(-this.radius + 1, -this.radius * 0.5);
    ctx.closePath();

    ctx.fillStyle = this.color;
    ctx.shadowBlur = 15;
    ctx.shadowColor = this.color;
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.shadowBlur = 0;
    ctx.stroke();

    // Cockpit glow.
    ctx.beginPath();
    ctx.arc(-this.radius * 0.2, 0, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = '#00f3ff';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#00f3ff';
    ctx.fill();

    // Tiny thruster flame so it reads as a spaceship at speed.
    ctx.beginPath();
    ctx.moveTo(-this.radius + 1, 0);
    ctx.lineTo(-this.radius - 4, 1.8);
    ctx.lineTo(-this.radius - 4, -1.8);
    ctx.closePath();
    ctx.fillStyle = '#ff6a00';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ff6a00';
    ctx.fill();

    ctx.restore();
  }
}

class Enemy {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 18;
    this.color = `hsl(${Math.random() * 60 + 300}, 100%, 50%)`; // Random pink/magenta/red
    this.velocity = { x: 0, y: 0 };
    this.speed = Math.random() * 1.5 + 0.5;
    this.angle = 0;
  }

  update() {
    // APPLICATION STAGE: Chase the player
    this.angle = Math.atan2(player.y - this.y, player.x - this.x);
    this.velocity.x = Math.cos(this.angle) * this.speed;
    this.velocity.y = Math.sin(this.angle) * this.speed;
    this.x += this.velocity.x;
    this.y += this.velocity.y;
  }

  draw() {
    // GEOMETRY STAGE: Translate to rotate the square
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // RASTERIZATION STAGE: Draw glowing enemy box
    ctx.beginPath();
    ctx.rect(-this.radius, -this.radius, this.radius * 2, this.radius * 2);
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;
    ctx.shadowBlur = 15;
    ctx.shadowColor = this.color;
    ctx.stroke();
    ctx.restore();
  }
}

class Particle {
  constructor(x, y, velocity, color) {
    this.x = x;
    this.y = y;
    this.radius = Math.random() * 3 + 1;
    this.color = color;
    this.velocity = velocity;
    this.alpha = 1;
    this.friction = 0.98; // Slows down over time
  }

  update() {
    this.velocity.x *= this.friction;
    this.velocity.y *= this.friction;
    this.x += this.velocity.x;
    this.y += this.velocity.y;
    this.alpha -= 0.02; // Fade out
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;
    ctx.fill();
    ctx.restore();
  }
}

// --- INITIALIZATION ---
const player = new Player(canvas.width / 2, canvas.height / 2);

function spawnEnemies() {
  clearInterval(spawnInterval);
  spawnInterval = setInterval(() => {
    let x, y;
    const radius = 18;
    if (Math.random() < 0.5) {
      x = Math.random() < 0.5 ? 0 - radius : canvas.width + radius;
      y = Math.random() * canvas.height;
    } else {
      x = Math.random() * canvas.width;
      y = Math.random() < 0.5 ? 0 - radius : canvas.height + radius;
    }
    enemies.push(new Enemy(x, y));
  }, 1000); // Spawn an enemy every second
}

function endGame() {
  gameRunning = false;
  cancelAnimationFrame(animationId);
  clearInterval(spawnInterval);
  finalScoreEl.textContent = score;
  gameOverOverlay.classList.remove('hidden');
}

function restartGame() {
  score = 0;
  scoreEl.textContent = score;

  bullets = [];
  enemies = [];
  particles = [];

  player.x = canvas.width / 2;
  player.y = canvas.height / 2;
  player.velocity.x = 0;
  player.velocity.y = 0;
  player.angle = 0;

  mouse.x = canvas.width / 2;
  mouse.y = canvas.height / 2;

  gameOverOverlay.classList.add('hidden');
  gameRunning = true;

  spawnEnemies();
  animate();
}

restartBtn.addEventListener('click', restartGame);

// --- MAIN GAME LOOP ---
function animate() {
  if (!gameRunning) return;

  animationId = requestAnimationFrame(animate);

  // =====================================================================
  // RASTERIZATION STAGE (BACKGROUND)
  // Instead of clearRect, we fill a semi-transparent dark rectangle.
  // This causes the old frames to slowly fade out, leaving a glowing motion trail.
  // =====================================================================
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(5, 5, 8, 0.3)'; 
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Set additive blending so overlapping neons become bright white
  ctx.globalCompositeOperation = 'lighter';

  // =====================================================================
  // APPLICATION STAGE (LOGIC & COLLISION)
  // We update state, process arrays, and check for collisions.
  // No geometric transforms or pixels are painted here.
  // =====================================================================
  player.update();

  // Update Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (p.alpha <= 0) particles.splice(i, 1);
    else p.update();
  }

  // Update Bullets
  for (let i = bullets.length - 1; i >= 0; i--) {
    const bullet = bullets[i];
    bullet.update();
    
    // Remove if off screen
    if (bullet.x < 0 || bullet.x > canvas.width || bullet.y < 0 || bullet.y > canvas.height) {
      bullets.splice(i, 1);
    }
  }

  // Update Enemies and check collisions
  for (let i = enemies.length - 1; i >= 0; i--) {
    const enemy = enemies[i];
    enemy.update();

    // 1. Check Collision: Player vs Enemy (Game Over logic)
    const distToPlayer = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    if (distToPlayer - enemy.radius - player.radius < 0) {
      endGame();
      return;
    }

    // 2. Check Collision: Bullet vs Enemy
    for (let j = bullets.length - 1; j >= 0; j--) {
      const bullet = bullets[j];
      const distToBullet = Math.hypot(bullet.x - enemy.x, bullet.y - enemy.y);
      
      if (distToBullet - enemy.radius - bullet.radius < 0) {
        // Create Explosion Particles
        for (let k = 0; k < 12; k++) {
          const velocity = { x: (Math.random() - 0.5) * 6, y: (Math.random() - 0.5) * 6 };
          particles.push(new Particle(enemy.x, enemy.y, velocity, enemy.color));
        }
        
        score += 100;
        scoreEl.innerHTML = score;
        
        // Remove bullet and enemy from arrays
        bullets.splice(j, 1);
        enemies.splice(i, 1);
        break; // Break inner loop so a bullet doesn't hit two enemies at once
      }
    }
  }

  // =====================================================================
  // GEOMETRY & RASTERIZATION STAGE (OBJECTS)
  // We call the draw methods on our objects, triggering their individual
  // ctx.translate / ctx.rotate (Geometry) and ctx.fill/stroke (Rasterization) methods.
  // =====================================================================
  particles.forEach(p => p.draw());
  bullets.forEach(b => b.draw());
  enemies.forEach(e => e.draw());
  player.draw();
}

spawnEnemies();
animate();