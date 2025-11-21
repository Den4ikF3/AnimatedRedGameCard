const canvas = document.getElementById('lightning-canvas');
const ctx = canvas.getContext('2d');
const card = document.querySelector('.inner-container');

canvas.width = card.offsetWidth;
canvas.height = card.offsetHeight;

const lightningColor = 'rgb(255, 0, 0)';
const lightningGlowColor = 'rgba(255, 0, 0, 0.6)';
let bolts = [];
let lastBoltTime = 0;
const boltCooldown = 20;

class LightningBolt {
    constructor(startX, startY, endX, endY) {
        this.startX = startX;
        this.startY = startY;
        this.endX = endX;
        this.endY = endY;
        this.segments = [];
        this.life = 1.0;
        this.segmentLength = 5;
        this.jitter = 10;

        this.createSegments();
    }

    createSegments() {
        let currentX = this.startX;
        let currentY = this.startY;
        this.segments.push([currentX, currentY]);

        let dx = this.endX - this.startX;
        let dy = this.endY - this.startY;
        let distance = Math.sqrt(dx * dx + dy * dy);
        let segmentCount = Math.floor(distance / this.segmentLength);

        let nx = dx / distance || 0;
        let ny = dy / distance || 0;

        for (let i = 0; i < segmentCount; i++) {
            currentX += nx * this.segmentLength;
            currentY += ny * this.segmentLength;

            let jitterX = (Math.random() - 0.5) * this.jitter * ny;
            let jitterY = (Math.random() - 0.5) * this.jitter * nx;

            this.segments.push([currentX + jitterX, currentY + jitterY]);
        }
        this.segments.push([this.endX, this.endY]);
    }

    update() {
        this.life -= 0.08; 
    }

    draw() {
        if (this.life <= 0) return;

        ctx.save();
        ctx.globalAlpha = this.life;

        ctx.beginPath();
        ctx.moveTo(this.segments[0][0], this.segments[0][1]);
        for (let i = 1; i < this.segments.length; i++) {
            ctx.lineTo(this.segments[i][0], this.segments[i][1]);
        }
        ctx.strokeStyle = lightningGlowColor;
        ctx.lineWidth = 3;
        ctx.shadowColor = lightningGlowColor;
        ctx.shadowBlur = 10;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(this.segments[0][0], this.segments[0][1]);
        for (let i = 1; i < this.segments.length; i++) {
            ctx.lineTo(this.segments[i][0], this.segments[i][1]);
        }
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 0.5;
        ctx.shadowColor = 'white';
        ctx.shadowBlur = 3;
        ctx.stroke();

        ctx.restore();
    }
}

function createBolt() {
    let side = Math.floor(Math.random() * 4);
    let startX, startY, endX, endY;
    let margin = 10;
    let length = (40 + Math.random() * 80) * (Math.random() > 0.5 ? 1 : -1); 

    switch (side) {
        case 0:
            startY = margin;
            endY = margin;
            startX = Math.random() * (canvas.width - margin * 2) + margin;
            endX = startX + length;
            endX = Math.max(margin, Math.min(canvas.width - margin, endX));
            break;
        case 1:
            startX = canvas.width - margin;
            endX = canvas.width - margin;
            startY = Math.random() * (canvas.height - margin * 2) + margin;
            endY = startY + length;
            endY = Math.max(margin, Math.min(canvas.height - margin, endY));
            break;
        case 2:
            startY = canvas.height - margin;
            endY = canvas.height - margin;
            startX = Math.random() * (canvas.width - margin * 2) + margin;
            endX = startX + length;
            endX = Math.max(margin, Math.min(canvas.width - margin, endX));
            break;
        case 3:
            startX = margin;
            endX = margin;
            startY = Math.random() * (canvas.height - margin * 2) + margin;
            endY = startY + length;
            endY = Math.max(margin, Math.min(canvas.height - margin, endY));
            break;
    }

    if (Math.abs(startX - endX) > 15 || Math.abs(startY - endY) > 15) {
         bolts.push(new LightningBolt(startX, startY, endX, endY));
    }
}

function animate(currentTime) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (currentTime - lastBoltTime > boltCooldown) {
        let boltCount = 1 + Math.floor(Math.random() * 3); 
        for (let i = 0; i < boltCount; i++) {
            createBolt();
        }
        lastBoltTime = currentTime;
    }

    for (let i = bolts.length - 1; i >= 0; i--) {
        bolts[i].update();
        bolts[i].draw();

        if (bolts[i].life <= 0) {
            bolts.splice(i, 1);
        }
    }

    requestAnimationFrame(animate);
}

animate(0);

window.addEventListener('resize', () => {
    canvas.width = card.offsetWidth;
    canvas.height = card.offsetHeight;
});