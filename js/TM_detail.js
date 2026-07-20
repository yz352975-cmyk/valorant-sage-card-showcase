const items = document.querySelectorAll('.animate-item');
const observer = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
        if(entry.isIntersecting){
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        }
    })
},{threshold:0.3});

items.forEach(el=>observer.observe(el));

const canvas = document.getElementById('leafCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Leaf {
    constructor() {
        this.phase = Math.random() * Math.PI * 2;
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = -10;

        this.baseSize = Math.random() * 12 + 3;

        // 只缩小中景叶片，前景和远景不变
        if (this.depth >= 0.4 && this.depth <= 1.15) {
            this.size = this.baseSize * this.depth * 0.8;
        } else {
            this.size = this.baseSize * this.depth;
        }

        // 远近分层配色
        if (this.depth > 1.15) {
            this.colorList = ['#3a4716','#503e20'];
        } else if (this.depth < 0.4) {
            this.colorList = ['#d2d899','#abb361'];
        } else {
            this.colorList = ['#727d30','#866528'];
        }

        this.color = this.colorList[Math.floor(Math.random() * this.colorList.length)];

        this.vy = (Math.random() * 0.35 + 0.12) * this.depth;
        this.vx = (Math.random() - 0.5) * 0.7 * this.depth;

        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.013 * this.depth;
    }

    update() {
        const wind = Math.sin(Date.now()/800 + this.phase);
        this.vx += wind * 0.002 * this.depth;

        this.vy *= 0.997;
        this.vy += 0.0025 * this.depth;

        this.y += this.vy;
        this.x += this.vx;
        this.rotation += this.rotSpeed;

        if (this.y > canvas.height) {
            this.reset();
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        if(this.depth > 1.15){
            // 加大前景模糊强度
            const blurAmount = (this.depth - 1.15) * 8 + 3;
            ctx.filter = `blur(${blurAmount}px)`;
            ctx.globalAlpha = 1;
        }
        else if(this.depth < 0.4){
            ctx.filter = 'none';
            ctx.globalAlpha = 0.5;
        }
        else{
            ctx.filter = 'none';
            // 最小叶子从屏幕 45% 高度开始逐渐消失
            const fadeStart = canvas.height * 0.6;
            const fadeEnd = canvas.height * 1;

            let fadeProgress = (this.y - fadeStart) / (fadeEnd - fadeStart);

            // 限制在 0 到 1 之间
            fadeProgress = Math.min(Math.max(fadeProgress, 0), 1);

            // 初始透明度 0.5，越往下越接近 0
            ctx.globalAlpha = 0.5 * (1 - fadeProgress);
        }

        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size, this.size / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

const leafList = [];
const maxLeaf = 8;

function addLeaf() {
    if (leafList.length >= maxLeaf) return;

    // 概率：前景大叶70%，中景20%，远景小叶仅10%
    let rnd = Math.random();
    let depth;
    if (rnd < 0.70) {
        // 70% 前景大叶
        depth = Math.random() * 0.25 + 1.15;
    } else if (rnd < 0.90) {
        // 20% 中景
        depth = Math.random() * 0.75 + 0.4;
    } else {
        // 10% 远景小叶
        depth = Math.random() * 0.25 + 0.15;
    }

    let leaf = new Leaf();
    leaf.depth = depth;
    leaf.reset();
    leafList.push(leaf);
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    addLeaf();
    leafList.forEach(leaf => {
        leaf.update();
        leaf.draw();
    });
    requestAnimationFrame(render);
}
render();