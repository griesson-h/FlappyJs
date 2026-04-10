const FPS = 75;
const dt = 1/FPS;

var gamecan = document.getElementById("game");
counter = document.getElementById("score-counter");
const game = gamecan.getContext("2d");
const width = gamecan.width;
const height = gamecan.height;
var loop;
var gameVelocity = 200;
var halt = false;
var gameovered = false;
var pipes = [];
var noclip = false;
var score = 0;

const Ground = {
  width: width,
  height: 100,
  posX: 0,
  posY: height - 100,
  drawSelf: function() {
      game.fillStyle = "#AA3300";
      game.fillRect(this.posX, this.posY, this.width, this.height);
  },
};

function initBottomPipe(pipeHeight, posX) {
  this.width = 100;
  this.height = height;
  this.posX = posX;
  this.posY = height - pipeHeight;
}

function initTopPipe(pipeHeight, posX) {
  this.width = 100;
  this.height = height - pipeHeight - 250;
  this.posX = posX;
  this.posY = 0;
}

function initPipes(posX) {
  let pipeHeight = 200 + Math.floor(Math.random() * (height - 450));
  const bottom = new initBottomPipe(pipeHeight, posX);
  const top = new initTopPipe(pipeHeight, posX);
  const collision = top.posX + top.width/2;
  return {
    bottom: bottom,
    top: top,
    scoreCollision: {
      collected: false,
      posX: collision
    },
    drawSelves: function() {
      game.fillStyle = "#00BB11"
      game.fillRect(this.bottom.posX, this.bottom.posY, this.bottom.width, this.bottom.height);
      game.fillRect(this.top.posX, this.top.posY, this.top.width, this.top.height);
    },
    processPositions: function() {
      if (this.bottom.posX <= -this.bottom.width) {
        pipes.push(initPipes(width));
        pipes.shift();
      }
      this.bottom.posX -= gameVelocity * dt;
      this.top.posX -= gameVelocity * dt;

      if (!this.scoreCollision.collected)
        this.scoreCollision.posX = this.top.posX + this.top.width/2;
    }
  }
}

const Cube = {
  width: 100,
  height: 100,
  velocityX: 0,
  velocityY: 250,
  accelerationX: 0,
  accelerationY: 700,
  posX: width/2 - 250,
  posY: height/2 - 200,
  drawSelf: function() {
      game.fillStyle = "red";
      game.strokeStyle = "red";
      game.beginPath();
      game.roundRect(this.posX, this.posY, this.width, this.height, 20);
      game.stroke();
      game.fill();
  },
  processPositions: function() {
    this.velocityX += this.accelerationX * dt;
    this.velocityY += this.accelerationY * dt;
    this.posX += this.velocityX * dt;
    this.posY += this.velocityY * dt;
  },
};

function checkCollisions(first, second) {
  if (noclip) return false;
  return !(
      ((first.posY + first.height) < (second.posY)) ||
      (first.posY > (second.posY + second.height)) ||
      ((first.posX + first.width) < second.posX) ||
      (first.posX > (second.posX + second.width))
  );
}

function gameover() {
  gameovered = true;
  clearInterval(loop);
  game.filter = "blur(5px)"
  renderLoop();
  game.filter = "none";
  game.font = "30px Times New Roman";
  game.fillText("GAME OVER", width/2 - game.measureText("GAME OVER").width/2, height/2);
}

function jump() {
  Cube.velocityY = -300;
}

function shift() {
  Cube.velocityY = 400;
}

function increase_score() {
  score++;
  counter.innerText = `Score: ${score}`;
}

function positionProcessing() {
  Cube.processPositions();
  checkCollisions(Cube, Ground)
  pipes.forEach((pipe) => {
    pipe.processPositions();
  })

  if (checkCollisions(Cube, Ground)) {
    gameover();
  }

  if (!noclip)
    pipes.forEach((pipe) => {
      if (!(
          ((Cube.posY + Cube.height) < pipe.bottom.posY) ||
          (Cube.posY > (pipe.bottom.posY + pipe.bottom.height)) ||
          ((Cube.posX + Cube.width) < pipe.bottom.posX) ||
          (Cube.posX > (pipe.bottom.posX + pipe.bottom.width)))
      || !(
          //((Cube.posY + Cube.height) < (pipe.top.posY)) ||
          (Cube.posY > (pipe.top.posY + pipe.top.height)) ||
          ((Cube.posX + Cube.width) < pipe.top.posX) ||
          (Cube.posX > (pipe.top.posX + pipe.top.width)))
      ) {
          console.log(pipes);
          gameover();
        }
    })
  
  pipes.forEach((pipe) => {
    console.log(pipe.scoreCollision.posX);
    if (Cube.posX > pipe.scoreCollision.posX) {
      console.log("got here");
      increase_score();
      pipe.scoreCollision.posX = width;
      pipe.scoreCollision.collected = true;
    }
  })

  
// DVD thing ------------------------------------
//  if (Cube.posX >= width - Cube.recLength ||
//      Cube.posX <= 0 ) {
//    Cube.accelerationX *= -1;
//  }
//  if (Cube.posY >= height - Cube.recLength || Cube.posY <= 0) {
//    Cube.accelerationY *= -1;
//  }
}

function renderLoop() {
  game.clearRect(0,0, width, height);
  Cube.drawSelf();
  pipes.forEach((pipe) => {
    pipe.drawSelves();
  })
  Ground.drawSelf();

}

function mainLoop() {
  if (halt) return;
  renderLoop();
  positionProcessing();
}

function restart() {
  score = 0;
  counter.innerText = "Score: 0";
  clearTimeout(loop);
  const body = document.body;
  body.addEventListener("keydown", keydownHandler);
  gamecan.addEventListener("mousedown", jump);

  pipes = [];
  for (let i = 0; i < 3; ++i) {
    pipes.push(initPipes(width + 400*i));
  }

  Cube.velocityX = 0;
  Cube.velocityY = 250;
  Cube.posX = width/2 - 250;
  Cube.posY = height/2 - 200;
  halt = false;
  gameovered = false;
  loop = setInterval(mainLoop, 1000/FPS)
}

function keydownHandler(event) {
  switch(event.code) {
    case "Escape":
    case "KeyP":
      halt = !halt;
      break;
    case "ArrowUp":
    case "Space":
    case "KeyZ":
      jump();
      break;
    case "KeyR":
      restart();
      break;
    case "KeyN":
      noclip = !noclip;
      break;
    case "KeyX":
    case "ArrowDown":
      shift();
      break;
  }
}

(() => {
  restart();
})();

