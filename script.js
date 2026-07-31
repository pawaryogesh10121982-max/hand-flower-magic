const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let flowers = [];
let particles = [];

const flowerTypes = [
  "🌸","🌹","🌻","🌷","🌺","🌼",
  "💮","🏵️","🪷","🥀","🌿","🌱"
];

function createFlower(x, y) {
  flowers.push({
    x,
    y,
    size: 25 + Math.random() * 35,
    speedX: (Math.random() - 0.5) * 3,
    speedY: -1 - Math.random() * 3,
    angle: Math.random() * 6,
    emoji: flowerTypes[Math.floor(Math.random() * flowerTypes.length)],
    life: 150
  });

  // चमकते particles
  for (let i = 0; i < 8; i++) {
    particles.push({
      x,
      y,
      size: Math.random() * 6 + 2,
      speedX: (Math.random() - 0.5) * 5,
      speedY: (Math.random() - 0.5) * 5,
      life: 50
    });
  }
}

function drawEffects() {
  ctx.clearRect(0,0,canvas.width,canvas.height);

  flowers.forEach((f,index)=>{
    ctx.save();

    ctx.font = f.size + "px Arial";
    ctx.translate(f.x,f.y);
    ctx.rotate(f.angle);

    ctx.fillText(f.emoji,0,0);

    ctx.restore();

    f.x += f.speedX;
    f.y += f.speedY;
    f.angle += 0.03;
    f.life--;

    if(f.life <= 0){
      flowers.splice(index,1);
    }
  });


  particles.forEach((p,index)=>{
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
    ctx.fillStyle="white";
    ctx.fill();

    p.x += p.speedX;
    p.y += p.speedY;
    p.life--;

    if(p.life <= 0){
      particles.splice(index,1);
    }
  });
}


const hands = new Hands({
  locateFile:(file)=>
  `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});


hands.setOptions({
  maxNumHands:2,
  modelComplexity:1,
  minDetectionConfidence:0.7,
  minTrackingConfidence:0.7
});


hands.onResults(results=>{

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  drawEffects();


  if(results.multiHandLandmarks){

    results.multiHandLandmarks.forEach(hand=>{

      let finger = hand[8];

      if(Math.random()<0.2){
        createFlower(
          finger.x * canvas.width,
          finger.y * canvas.height
        );
      }


      let openHand =
      hand[8].y < hand[6].y &&
      hand[12].y < hand[10].y &&
      hand[16].y < hand[14].y &&
      hand[20].y < hand[18].y;


      if(openHand){
        flowers=[];
        particles=[];
      }

    });
  }

});


const camera = new Camera(video,{
  onFrame:async()=>{
    await hands.send({image:video});
  },
  width:640,
  height:480
});


camera.start();
