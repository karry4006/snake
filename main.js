// main.js - 按規格實作遊戲邏輯
const GRID_SIZE = 30;

let snake = [];
let direction = {x:1,y:0};
let nextDirection = {x:1,y:0};
let food = {x:0,y:0};
let score = 0;
let speed = 200;
let gameInterval = null;
let isRunning = false;

function initBoard(){
  const board = document.getElementById('gameBoard');
  board.innerHTML = '';
  for(let y=0;y<GRID_SIZE;y++){
    for(let x=0;x<GRID_SIZE;x++){
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.x = x;
      cell.dataset.y = y;
      board.appendChild(cell);
    }
  }
}

function startGame(){
  if(gameInterval) { clearInterval(gameInterval); gameInterval = null; }
  initBoard();
  snake = [{x:2,y:0},{x:1,y:0},{x:0,y:0}];
  direction = {x:1,y:0};
  nextDirection = {x:1,y:0};
  food = randomFood();
  score = 0;
  speed = 200;
  isRunning = true;
  updateScore();
  gameInterval = setInterval(gameLoop, speed);
}

function togglePause(){
  if(!isRunning) return; // 已結束或尚未開始
  if(gameInterval){ clearInterval(gameInterval); gameInterval = null; }
  else { gameInterval = setInterval(gameLoop, speed); }
}

function gameLoop(){
  if(!isRunning) return;
  update();
  draw();
}

function update(){
  // apply nextDirection unless it's a direct reverse
  if(!(nextDirection.x === -direction.x && nextDirection.y === -direction.y)){
    direction = {...nextDirection};
  }

  const newHead = {
    x: wrapPosition(snake[0].x + direction.x),
    y: wrapPosition(snake[0].y + direction.y)
  };

  if(isCollision(newHead)){
    if(gameInterval){ clearInterval(gameInterval); gameInterval = null; }
    isRunning = false;
    alert('Game Over');
    return;
  }

  snake.unshift(newHead);
  const ate = handleFood(newHead);
  if(!ate) snake.pop();
}

function wrapPosition(val){
  if(val < 0) return GRID_SIZE - 1;
  if(val >= GRID_SIZE) return 0;
  return val;
}

function isCollision(pos){
  return snake.some(seg => seg.x === pos.x && seg.y === pos.y);
}

function handleFood(head){
  if(head.x === food.x && head.y === food.y){
    score += 1;
    updateScore();
    food = randomFood();
    speed = Math.max(10, speed - 2);
    if(gameInterval){ clearInterval(gameInterval); gameInterval = setInterval(gameLoop, speed); }
    return true;
  }
  return false;
}

function randomFood(){
  return { x: Math.floor(Math.random()*GRID_SIZE), y: Math.floor(Math.random()*GRID_SIZE) };
}

function updateScore(){
  const el = document.getElementById('score');
  if(el) el.textContent = 'Score: ' + score;
}

function clearBoard(){
  document.querySelectorAll('.cell').forEach(c => { c.classList.remove('snake','food'); });
}

function drawFood(){
  const cell = document.querySelector(`.cell[data-x="${food.x}"][data-y="${food.y}"]`);
  if(cell) cell.classList.add('food');
}

function drawSnake(){
  snake.forEach(s => {
    const cell = document.querySelector(`.cell[data-x="${s.x}"][data-y="${s.y}"]`);
    if(cell) cell.classList.add('snake');
  });
}

function draw(){
  clearBoard();
  drawFood();
  drawSnake();
}

function handleKey(e){
  const key = e.key;
  let dir = null;
  if(key === 'ArrowUp') dir = {x:0,y:-1};
  else if(key === 'ArrowDown') dir = {x:0,y:1};
  else if(key === 'ArrowLeft') dir = {x:-1,y:0};
  else if(key === 'ArrowRight') dir = {x:1,y:0};
  if(dir){
    // 不允許 180 度反向
    if(dir.x === -direction.x && dir.y === -direction.y) return;
    nextDirection = dir;
  }
}

window.addEventListener('DOMContentLoaded', ()=>{
  document.getElementById('startBtn').addEventListener('click', startGame);
  document.getElementById('pauseBtn').addEventListener('click', togglePause);
  document.addEventListener('keydown', handleKey);
  initBoard();
  updateScore();
});
