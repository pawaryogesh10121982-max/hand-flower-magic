const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let flowers = [];

function createFlower(x, y) {
  flowers.push({
    x: x,
    y: y,
    size: 25,
    life: 100
  });
}

function drawFlowers() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  flowers.forEach((flower, index) => {
    ctx.font = flower.size + "px Arial";
    ctx.fillText("🌸", flower.x, flower.y);

    flower.life--;

    if (flower.life <= 0) {
      flowers.splice(index, 1);
    }
  });
}

const hands = new Hands({
  locateFile: (file) =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 2,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7
});

hands.onResults((results) => {

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  drawFlowers();

  if (results.multiHandLandmarks) {

    results.multiHandLandmarks.forEach(hand => {

      let thumb = hand[4];
      let index = hand[8];

      let distance = Math.hypot(
        thumb.x - index.x,
        thumb.y - index.y
      );

      if (distance < 0.05) {
        createFlower(
          index.x * canvas.width,
          index.y * canvas.height
        );
      }

      let openHand =
        hand[8].y < hand[6].y &&
        hand[12].y < hand[10].y &&
        hand[16].y < hand[14].y &&
        hand[20].y < hand[18].y;

      if (openHand) {
        flowers = [];
      }

    });
  }
});


const camera = new Camera(video, {
  onFrame: async () => {
    await hands.send({image: video});
  },
  width: 640,
  height: 480
});

camera.start();