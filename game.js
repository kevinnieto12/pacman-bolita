const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const tileSize = 36;
const rows = 16;
const cols = 20;

let score = 0;
let record = localStorage.getItem('record') || 0;

// Laberinto: 0=vacio, 1=pared, 2=gemas, 3=power-ups
let maze = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,2,2,2,2,1,2,2,2,2,2,2,2,1,2,2,2,2,2,1],
  [1,2,1,1,2,1,2,1,1,1,1,1,2,1,2,1,1,1,2,1],
  [1,3,1,1,2,2,2,2,2,0,2,2,2,2,2,2,1,1,3,1],
  [1,2,2,2,2,1,1,1,2,1,2,1,1,1,2,2,2,2,2,1],
  [1,2,1,1,2,2,2,1,2,1,2,1,2,2,2,1,1,1,2,1],
  [1,2,2,2,2,1,2,2,2,2,2,2,2,1,2,2,2,2,2,1],
  [1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,3,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,1,1,1,1,2,1,2,1,1,1,1,1,1,1,2,1],
  [1,2,2,2,2,2,2,1,2,1,2,1,2,2,2,2,2,2,2,1],
  [1,1,1,1,1,1,2,1,2,1,2,1,2,1,1,1,1,1,1,1],
  [1,2,2,2,2,1,2,2,2,2,2,2,2,1,2,2,2,2,2,1],
  [1,2,1,1,2,2,2,1,1,1,1,1,2,2,2,1,1,1,2,1],
  [1,3,2,2,2,1,2,2,2,3,2,2,2,1,2,2,2,2,3,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

let player = {x:1, y:1, immune:false, immuneFrames:0};
let enemies = [
  {x:18, y:1, tick:0},
  {x:18, y:13, tick:0}
];

let moveDir = {x:0, y:0};
document.addEventListener('keydown', e=>{
  if(e.key==='ArrowLeft') moveDir={x:-1,y:0};
  if(e.key==='ArrowRight') moveDir={x:1,y:0};
  if(e.key==='ArrowUp') moveDir={x:0,y:-1};
  if(e.key==='ArrowDown') moveDir={x:0,y:1};
});

let playerSpeed = 15; // frames por movimiento
let frameCount = 0;

function movePlayer(){
  if(frameCount % playerSpeed !==0) return; // lento
  let nx = player.x + moveDir.x;
  let ny = player.y + moveDir.y;
  if(maze[ny] && maze[ny][nx]!==1){
    player.x = nx;
    player.y = ny;
    if(maze[ny][nx]===2){ maze[ny][nx]=0; score++; document.getElementById('score').innerText=score; }
    if(maze[ny][nx]===3){ player.immune=true; player.immuneFrames=300; maze[ny][nx]=0; }
  }
}

function moveEnemies(){
  enemies.forEach(e=>{
    e.tick++;
    if(e.tick % 10 !==0) return; // enemigos más rápidos que jugador pero no vuelan
    let options = [];
    if(maze[e.y-1][e.x]!==1) options.push({x:e.x,y:e.y-1});
    if(maze[e.y+1][e.x]!==1) options.push({x:e.x,y:e.y+1});
    if(maze[e.y][e.x-1]!==1) options.push({x:e.x-1,y:e.y});
    if(maze[e.y][e.x+1]!==1) options.push({x:e.x+1,y:e.y});
    if(options.length>0){
      options.sort((a,b)=>Math.abs(a.x-player.x)+Math.abs(a.y-player.y) - (Math.abs(b.x-player.x)+Math.abs(b.y-player.y)));
      e.x = options[0].x;
      e.y = options[0].y;
    }
    if(e.x===player.x && e.y===player.y && !player.immune) gameOver();
  });
}

function checkWin(){
  for(let row of maze) if(row.includes(2)) return false;
  alert(`¡Ganaste! Score: ${score}`);
  if(score>record){ record=score; localStorage.setItem('record',score); record=score; }
  resetGame();
}

function gameOver(){ alert(`¡Perdiste! Score: ${score} Record: ${record}`); resetGame(); }

function resetGame(){
  score=0; player={x:1,y:1,immune:false,immuneFrames:0};
  document.getElementById('score').innerText=score;
  for(let y=0;y<maze.length;y++){ for(let x=0;x<maze[y].length;x++){ if(maze[y][x]===0) maze[y][x]=2; } }
}

function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let y=0;y<maze.length;y++){
    for(let x=0;x<maze[y].length;x++){
      let val=maze[y][x];
      let px=x*tileSize; let py=y*tileSize;
      if(val===1){ ctx.fillStyle='#0ff'; ctx.fillRect(px,py,tileSize,tileSize);}
      if(val===2){ ctx.fillStyle='yellow'; ctx.beginPath(); ctx.arc(px+tileSize/2,py+tileSize/2,tileSize/6,0,2*Math.PI); ctx.fill();}
      if(val===3){ ctx.fillStyle='magenta'; ctx.beginPath(); ctx.arc(px+tileSize/2,py+tileSize/2,tileSize/4,0,2*Math.PI); ctx.fill();}
    }
  }
  ctx.fillStyle = player.immune?'lime':'cyan';
  ctx.beginPath();
  ctx.arc(player.x*tileSize+tileSize/2,player.y*tileSize+tileSize/2,tileSize/2-2,0,2*Math.PI);
  ctx.fill();
  enemies.forEach(e=>{
    ctx.fillStyle='red';
    ctx.beginPath();
    ctx.arc(e.x*tileSize+tileSize/2,e.y*tileSize+tileSize/2,tileSize/2-2,0,2*Math.PI);
    ctx.fill();
  });
}

function gameLoop(){
  frameCount++;
  if(player.immune){ player.immuneFrames--; if(player.immuneFrames<=0) player.immune=false; }
  movePlayer();
  moveEnemies();
  draw();
  checkWin();
  document.getElementById('record').innerText=record;
  requestAnimationFrame(gameLoop);
}

gameLoop();
