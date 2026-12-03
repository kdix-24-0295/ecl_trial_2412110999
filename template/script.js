(function(){
  var cv=document.getElementById('cv'), ctx=cv.getContext('2d');
  var W=cv.width, H=cv.height;
  var ROWS=3, COLS=7, GAP=8, SIDE=24, TOP=70, BH=26;   // ブロックの行数・列数など
  var BW=(W-SIDE*2-GAP*(COLS-1))/COLS;
  var ROW_COLORS=['#ff6b57','#ffd166','#4ecdc4'];
  var screens={start:el('start'),clear:el('clear'),over:el('over')};
  var state='start', bricks, paddle, ball, keys={}, raf;

  function el(id){return document.getElementById(id)}
  function show(name){
    for(var k in screens) screens[k].classList.toggle('active',k===name);
  }

  function reset(){
    bricks=[];
    for(var r=0;r<ROWS;r++) for(var c=0;c<COLS;c++)
      bricks.push({x:SIDE+c*(BW+GAP), y:TOP+r*(BH+GAP), alive:true, color:ROW_COLORS[r]});
    paddle={w:92,h:12,x:(W-92)/2,y:H-40};
    var a=-Math.PI/2+(Math.random()*0.8-0.4);
    ball={r:8,x:W/2,y:paddle.y-12,vx:Math.cos(a)*5,vy:Math.sin(a)*5};  // 5 = 初速
  }

  function begin(){
    reset(); state='play'; show(null);
    cancelAnimationFrame(raf); raf=requestAnimationFrame(loop);
  }
  function end(name){ state=name; show(name); draw(); }

  function update(){
    if(keys.ArrowLeft) paddle.x-=7;
    if(keys.ArrowRight) paddle.x+=7;
    paddle.x=Math.max(0,Math.min(W-paddle.w,paddle.x));

    ball.x+=ball.vx; ball.y+=ball.vy;
    if(ball.x<ball.r){ball.x=ball.r;ball.vx=Math.abs(ball.vx)}
    if(ball.x>W-ball.r){ball.x=W-ball.r;ball.vx=-Math.abs(ball.vx)}
    if(ball.y<ball.r){ball.y=ball.r;ball.vy=Math.abs(ball.vy)}

    // バーとの衝突
    if(ball.vy>0 && ball.y+ball.r>=paddle.y && ball.y+ball.r<=paddle.y+paddle.h+8 &&
       ball.x>=paddle.x-ball.r && ball.x<=paddle.x+paddle.w+ball.r){
      var t=(ball.x-(paddle.x+paddle.w/2))/(paddle.w/2);
      var ang=t*(Math.PI/3), sp=Math.min(8,Math.hypot(ball.vx,ball.vy)*1.02);
      ball.vx=Math.sin(ang)*sp; ball.vy=-Math.cos(ang)*sp;
      ball.y=paddle.y-ball.r;
    }

    // ブロックとの衝突
    for(var i=0;i<bricks.length;i++){
      var b=bricks[i]; if(!b.alive) continue;
      if(ball.x+ball.r>b.x && ball.x-ball.r<b.x+BW && ball.y+ball.r>b.y && ball.y-ball.r<b.y+BH){
        b.alive=false;
        var ox=Math.min(ball.x+ball.r-b.x, b.x+BW-(ball.x-ball.r));
        var oy=Math.min(ball.y+ball.r-b.y, b.y+BH-(ball.y-ball.r));
        if(ox<oy) ball.vx=-ball.vx; else ball.vy=-ball.vy;
        break;
      }
    }
    if(bricks.every(function(b){return !b.alive})) return end('clear');
    if(ball.y-ball.r>H) return end('over');
  }

  function draw(){
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle='#1c2541'; ctx.fillRect(0,0,W,H);
    bricks.forEach(function(b){
      if(!b.alive) return;
      ctx.fillStyle=b.color; ctx.beginPath(); ctx.roundRect(b.x,b.y,BW,BH,5); ctx.fill();
    });
    ctx.fillStyle='#f4f6f8'; ctx.beginPath(); ctx.roundRect(paddle.x,paddle.y,paddle.w,paddle.h,6); ctx.fill();
    ctx.beginPath(); ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill();
  }

  function loop(){
    if(state!=='play') return;
    update(); draw();
    if(state==='play') raf=requestAnimationFrame(loop);
  }

  function moveTo(clientX){
    var rect=cv.getBoundingClientRect();
    var x=(clientX-rect.left)*(W/rect.width);
    paddle.x=Math.max(0,Math.min(W-paddle.w,x-paddle.w/2));
  }
  cv.addEventListener('mousemove',function(e){ if(state==='play') moveTo(e.clientX) });
  cv.addEventListener('touchmove',function(e){ if(state==='play'){ moveTo(e.touches[0].clientX); e.preventDefault() } },{passive:false});
  cv.addEventListener('touchstart',function(e){ if(state==='play') moveTo(e.touches[0].clientX) },{passive:true});
  window.addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){keys[e.key]=true;e.preventDefault()}
  });
  window.addEventListener('keyup',function(e){keys[e.key]=false});

  el('startBtn').addEventListener('click',begin);
  Array.prototype.forEach.call(document.querySelectorAll('.toStart'),function(b){
    b.addEventListener('click',function(){ state='start'; show('start'); reset(); draw(); });
  });

  reset(); draw();
})();
