const gameContainer = document.getElementById("gameContainer");
const basket = document.getElementById("basket");
const scoreEl = document.getElementById("score");
const bestScoreEl = document.getElementById("bestScore");
const livesEl = document.getElementById("lives");
const bonusSound = document.getElementById("bonusSound");
const malusSound = document.getElementById("malusSound");
const gameOverSound = document.getElementById("gameOverSound");
const bgMusic = document.getElementById("bgMusic");

let score = 0;
let bestScore = localStorage.getItem("bestScore") || 0;
let lives = 3;
let basketX = 140;
const objects = [];
let fallSpeed = 3;
const fallIntervalTime = 30;
let fallInterval, moveInterval;
let lastSpeedIncreaseScore = 0;

bestScoreEl.textContent = bestScore;
 bgMusic.play();
function updateLives() {
  livesEl.textContent = "❤".repeat(lives);
}
function enableMusic() {
  bgMusic.play();
  gameContainer.removeEventListener("mousemove", enableMusic);
  gameContainer.removeEventListener("touchstart", enableMusic);
}

gameContainer.addEventListener("mousemove", enableMusic);
gameContainer.addEventListener("touchstart", enableMusic);

gameContainer.addEventListener("mousemove", (e) => {
  const rect = gameContainer.getBoundingClientRect();
  basketX = e.clientX - rect.left - basket.offsetWidth / 2;
  if (basketX < 0) basketX = 0;
  if (basketX > gameContainer.clientWidth - basket.offsetWidth)
    basketX = gameContainer.clientWidth - basket.offsetWidth;
  basket.style.left = basketX + "px";
});

// --- SUPPORT TACTILE ---
gameContainer.addEventListener("touchmove", (e) => {
  const rect = gameContainer.getBoundingClientRect();
  basketX = e.touches[0].clientX - rect.left - basket.offsetWidth / 2;
  if (basketX < 0) basketX = 0;
  if (basketX > gameContainer.clientWidth - basket.offsetWidth)
    basketX = gameContainer.clientWidth - basket.offsetWidth;
  basket.style.left = basketX + "px";
});

function createObject() {
  const obj = document.createElement("div");
  const type = Math.random() < 0.85 ? "bonus" : "malus";
  obj.classList.add("falling-object", type);

  const fruits = ["🍊", "🍉", "🍇", "🍒", "🍓", "🥭", "🍅", "🍑", "🍋"];
  const bombs = ["💥", "💣"];
  obj.textContent =
    type === "bonus"
      ? fruits[Math.floor(Math.random() * fruits.length)]
      : bombs[Math.floor(Math.random() * bombs.length)];
  obj.style.left =
    Math.random() * (gameContainer.clientWidth - 50) + "px";
  obj.style.top = "0px";
  gameContainer.appendChild(obj);
  objects.push({ el: obj, type, y: 0 });
}

function moveObjects() {
  for (let i = objects.length - 1; i >= 0; i--) {
    let obj = objects[i];
    obj.y += fallSpeed;
    obj.el.style.top = obj.y + "px";

    const basketRect = basket.getBoundingClientRect();
    const objRect = obj.el.getBoundingClientRect();

    if (
      !(
        objRect.right < basketRect.left ||
        objRect.left > basketRect.right ||
        objRect.bottom < basketRect.top ||
        objRect.top > basketRect.bottom
      )
    ) {
      obj.el.classList.add("caught");
      if (obj.type === "bonus") {
        score += 10;
        bonusSound.play();
      } else {
        lives--;
        malusSound.play();
        updateLives();
      }
      setTimeout(() => {
        gameContainer.removeChild(obj.el);
      }, 500);
      objects.splice(i, 1);
    } else if (obj.y > gameContainer.clientHeight - 50) {
      if (obj.type === "bonus") {
        score -= 5;
        if (score < 0) score = 0;
        if (score === 0) endGame();
      }
      gameContainer.removeChild(obj.el);
      objects.splice(i, 1);
    }
  }

  scoreEl.textContent = score;

  if (score - lastSpeedIncreaseScore >= 100 && fallSpeed < 15) {
    fallSpeed += 1;
    lastSpeedIncreaseScore = score;
  }

  if (lives <= 0) endGame();
}

function startGame() {

    bgMusic.play();

  score = 0;
  lives = 3;
  fallSpeed = 3;
  lastSpeedIncreaseScore = 0;
  scoreEl.textContent = score;
  updateLives();
  objects.forEach((o) => gameContainer.removeChild(o.el));
  objects.length = 0;

  fallInterval = setInterval(createObject, 1000);
  moveInterval = setInterval(moveObjects, fallIntervalTime);
}

function endGame() {
  clearInterval(fallInterval);
  clearInterval(moveInterval);

  bgMusic.pause();
  bgMusic.currentTime = 0;

  let newRecord = false;
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("bestScore", bestScore);
    newRecord = true;
  }

  document.getElementById("finalScore").textContent = score;
  document.getElementById("finalBestScore").textContent = bestScore;
  document.getElementById("newRecordText").innerHTML = newRecord
    ? '🎉 Nouveau record ! <span class="blink">👑</span>'
    : "";

  gameOverSound.play();

  const gameOverModal = new bootstrap.Modal(
    document.getElementById("gameOverModal")
  );
  gameOverModal.show();

  const restartBtn = document.getElementById("restartGameBtn");
  restartBtn.onclick = () => {
    gameOverModal.hide();
    setTimeout(startGame, 500);
  };
}

startGame();
