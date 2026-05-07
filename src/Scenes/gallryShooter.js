
//  TITLE SCENE 
class TitleScene extends Phaser.Scene {
    constructor() {
        super("titleScene");
    }

    preload() {
        this.load.setPath("./assets/");
        this.load.image("greenAlien", "shipGreen_manned.png");
        this.load.image("blueAlien",  "shipBlue_manned.png");
        this.load.image("tankBody",   "tanks_tankGreen_body3.png");
    }

    create() {
        //Scrolling starfield
        this.stars = [];
        for (let i = 0; i < 120; i++) {
            this.stars.push({
                x: Phaser.Math.Between(0, 800),
                y: Phaser.Math.Between(0, 600),
                speed: Phaser.Math.FloatBetween(0.3, 1.8),
                size: Phaser.Math.FloatBetween(1, 3)
            });
        }
        this.starGfx = this.add.graphics();

        // Attract demo aliens
        this.demoAliens = [];
        for (let i = 0; i < 6; i++) {
            let a = this.add.sprite(100 + i * 100, 160, "greenAlien").setAlpha(0.85);
            a.demoDir = 1;
            this.demoAliens.push(a);
        }
        this.demoBlue = this.add.sprite(400, 90, "blueAlien").setScale(1.3).setAlpha(0.9);
        this.demoDirX = 1;

        //Title text
        this.add.text(400, 260, "COWBOY INVADERS", {
            fontSize: '48px', fill: '#ffe066',
            stroke: '#000', strokeThickness: 6,
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(5);

        this.add.text(400, 320, "Gallery Shooter", {
            fontSize: '22px', fill: '#aaffee'
        }).setOrigin(0.5).setDepth(5);

        //Blinking prompt
        this.promptTxt = this.add.text(400, 400, "PRESS SPACE TO PLAY", {
            fontSize: '20px', fill: '#fff'
        }).setOrigin(0.5).setDepth(5);
        this.tweens.add({
            targets: this.promptTxt, alpha: 0, duration: 600,
            yoyo: true, repeat: -1
        });

        //Menu buttons
        this.add.text(400, 450, "[ C ] Controls      [ H ] High Scores      [ K ] Credits", {
            fontSize: '15px', fill: '#ccc'
        }).setOrigin(0.5).setDepth(5);

        // High score display
        let hs = localStorage.getItem("cowboyInvadersHS") || 0;
        this.add.text(400, 490, `High Score: ${hs}`, {
            fontSize: '17px', fill: '#ff0'
        }).setOrigin(0.5).setDepth(5);

        //Input
        this.input.keyboard.on("keydown-SPACE",() => this.scene.start("movementScene"));
        this.input.keyboard.on("keydown-C",() => this.scene.start("controlsScene"));
        this.input.keyboard.on("keydown-H",() => this.scene.start("highScoreScene"));
        this.input.keyboard.on("keydown-K",() => this.scene.start("creditsScene"));

        this.elapsed = 0;
    }

    update(time, delta) {
        this.elapsed += delta;

        // Draw stars
        this.starGfx.clear();
        this.starGfx.fillStyle(0xffffff, 1);
        for (let s of this.stars) {
            s.y += s.speed;
            if (s.y > 600) { s.y = 0; s.x = Phaser.Math.Between(0, 800); }
            this.starGfx.fillRect(s.x, s.y, s.size, s.size);
        }

        // Move demo aliens
        let speed = 55 * (delta / 1000);
        let right = Math.max(...this.demoAliens.map(a => a.x));
        let left  = Math.min(...this.demoAliens.map(a => a.x));
        if (right >= 760) this.demoDirX = -1;
        if (left  <=  40) this.demoDirX =  1;
        for (let a of this.demoAliens) a.x += this.demoDirX * speed;
        this.demoBlue.x += this.demoDirX * speed * 0.6;
        this.demoBlue.y = 90 + Math.sin(this.elapsed / 600) * 12;
    }
}

//  CONTROLS SCENE
class ControlsScene extends Phaser.Scene {
    constructor() { super("controlsScene"); }

    create() {
        // Starfield
        this.stars = [];
        for (let i = 0; i < 100; i++) {
            this.stars.push({ x: Phaser.Math.Between(0,800), y: Phaser.Math.Between(0,600),
                              speed: Phaser.Math.FloatBetween(0.3,1.5), size: Phaser.Math.FloatBetween(1,2.5) });
        }
        this.starGfx = this.add.graphics();

        this.add.text(400, 60, "CONTROLS", {
            fontSize: '40px', fill: '#ffe066', stroke: '#000', strokeThickness: 5, fontStyle: 'bold'
        }).setOrigin(0.5);

        const controls = [
            ["A / D",     "Move left / right"],
            ["SPACE",     "Fire bullet"],
            ["R",         "Next wave / Restart after game over"],
            ["C",         "Controls screen (from title)"],
            ["H",         "High score screen (from title)"],
            ["K",         "Credits screen (from title)"],
        ];

        controls.forEach(([key, desc], i) => {
            let y = 160 + i * 55;
            // Animated slide-in
            let keyTxt  = this.add.text(-200, y, `[ ${key} ]`,  { fontSize: '20px', fill: '#4ff', fontStyle: 'bold' });
            let descTxt = this.add.text(900,  y, desc,           { fontSize: '18px', fill: '#fff' });
            this.tweens.add({ targets: keyTxt,  x: 120, duration: 400, delay: i * 80, ease: 'Back.Out' });
            this.tweens.add({ targets: descTxt, x: 280, duration: 400, delay: i * 80, ease: 'Back.Out' });
        });

        this.add.text(400, 555, "Press BACKSPACE to return to title", {
            fontSize: '15px', fill: '#aaa'
        }).setOrigin(0.5);

        this.input.keyboard.on("keydown-BACKSPACE", () => this.scene.start("titleScene"));
    }

    update() {
        this.starGfx.clear();
        this.starGfx.fillStyle(0xffffff, 1);
        for (let s of this.stars) {
            s.y += s.speed;
            if (s.y > 600) { s.y = 0; s.x = Phaser.Math.Between(0, 800); }
            this.starGfx.fillRect(s.x, s.y, s.size, s.size);
        }
    }
}
//  HIGH SCORE SCENE
class HighScoreScene extends Phaser.Scene {
    constructor() { super("highScoreScene"); }

    create() {
        this.stars = [];
        for (let i = 0; i < 100; i++) {
            this.stars.push({ x: Phaser.Math.Between(0,800), y: Phaser.Math.Between(0,600),
                              speed: Phaser.Math.FloatBetween(0.3,1.5), size: Phaser.Math.FloatBetween(1,2.5) });
        }
        this.starGfx = this.add.graphics();

        this.add.text(400, 70, "HIGH SCORES", {
            fontSize: '42px', fill: '#ffe066', stroke: '#000', strokeThickness: 5, fontStyle: 'bold'
        }).setOrigin(0.5);

        // Load scores from localStorage
        let scores = JSON.parse(localStorage.getItem("cowboyInvadersScores") || "[]");
        // Top 3
        scores = scores.slice(0, 3);

        if (scores.length === 0) {
            this.add.text(400, 300, "No scores yet!\nPlay a game first.", {
                fontSize: '22px', fill: '#aaa', align: 'center'
            }).setOrigin(0.5);
        } else {
            scores.forEach((entry, i) => {
                let medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i+1}.`;
                let txt = this.add.text(400, 145 + i * 40,
                    `${medal}  ${entry.score.toString().padStart(8,' ')}   Wave ${entry.wave}   ${entry.accuracy}% acc`,
                    { fontSize: '18px', fill: i === 0 ? '#ffe066' : '#fff' }
                ).setOrigin(0.5).setAlpha(0);
                this.tweens.add({ targets: txt, alpha: 1, duration: 300, delay: i * 80 });
            });
        }

        this.add.text(400, 560, "Press BACKSPACE to return to title", {
            fontSize: '15px', fill: '#aaa'
        }).setOrigin(0.5);

        this.input.keyboard.on("keydown-BACKSPACE", () => this.scene.start("titleScene"));
    }

    update() {
        this.starGfx.clear();
        this.starGfx.fillStyle(0xffffff, 1);
        for (let s of this.stars) {
            s.y += s.speed;
            if (s.y > 600) { s.y = 0; s.x = Phaser.Math.Between(0, 800); }
            this.starGfx.fillRect(s.x, s.y, s.size, s.size);
        }
    }
}

//  CREDITS SCENE
class CreditsScene extends Phaser.Scene {
    constructor() { super("creditsScene"); }

    create() {
        this.stars = [];
        for (let i = 0; i < 100; i++) {
            this.stars.push({ x: Phaser.Math.Between(0,800), y: Phaser.Math.Between(0,600),
                              speed: Phaser.Math.FloatBetween(0.3,1.5), size: Phaser.Math.FloatBetween(1,2.5) });
        }
        this.starGfx = this.add.graphics();

        this.add.text(400, 65, "CREDITS", {
            fontSize: '42px', fill: '#ffe066', stroke: '#000', strokeThickness: 5, fontStyle: 'bold'
        }).setOrigin(0.5);

        const lines = [
            ["Game Design & Programming", "#4ff"],
            ["Kristan Jaro",            "#fff"],
            ["",                          "#fff"],
            ["Art Assets",                "#4ff"],
            ["Kenney.nl – Alien UFOs",    "#fff"],
            ["Kenney.nl – Tank Pack",     "#fff"],
            ["",                          "#fff"],
            ["Built With",               "#4ff"],
            ["Phaser 3",                  "#fff"],
            ["",                          "#fff"],
            ["Thank you for playing!",    "#ffe066"],
        ];

        lines.forEach(([text, color], i) => {
            if (!text) return;
            let t = this.add.text(400, 145 + i * 38, text, {
                fontSize: i % 3 === 0 ? '20px' : '17px',
                fill: color, fontStyle: i % 3 === 0 ? 'bold' : 'normal'
            }).setOrigin(0.5).setAlpha(0);
            this.tweens.add({ targets: t, alpha: 1, y: 145 + i * 38, duration: 500, delay: i * 100 });
        });

        this.add.text(400, 560, "Press BACKSPACE to return to title", {
            fontSize: '15px', fill: '#aaa'
        }).setOrigin(0.5);

        this.input.keyboard.on("keydown-BACKSPACE", () => this.scene.start("titleScene"));
    }

    update() {
        this.starGfx.clear();
        this.starGfx.fillStyle(0xffffff, 1);
        for (let s of this.stars) {
            s.y += s.speed;
            if (s.y > 600) { s.y = 0; s.x = Phaser.Math.Between(0, 800); }
            this.starGfx.fillRect(s.x, s.y, s.size, s.size);
        }
    }
}

//  MAIN GAME SCENE
class galleryShooter extends Phaser.Scene {
    constructor() {
        super("movementScene");
        document.getElementById('description').innerHTML = '<h2>Gallery Shooter: Cowboy Invaders</h2>';
    }

    init_game() {
        this.my = { sprite: {}, group: {} };

        this.bodyX = 400;
        this.bodyY = 560;
        this.speed = 350;

        this.bulletSpeed = 700;
        this.bulletActive = false;

        this.myScore = 0;
        this.lives = 3;
        this.invulnerable = false;
        this.invulnTimer = 0;
        this.shotsFired = 0;
        this.shotsHit = 0;

        this.wave = 1;
        this.waveCleared = false;

        // Minion movement
        this.minionDir   = 1;
        this.minionSpeed = 60;
        this.minionDropAmount = 20;

        // Superior
        this.superiorHP          = 20;
        this.superiorDir         = 1;        // left/right movement
        this.superiorSpeed       = 50;
        this.superiorChargeTimer = 0;
        this.superiorChargeDelay = 4000;
        this.superiorBeamActive  = false;
        this.superiorBeamTimer   = 0;
        this.superiorBeamDuration= 1500;

        // Enemy bullets
        this.enemyBulletSpeed = 250;
        this.enemyFireTimer   = 0;
        this.enemyFireDelay   = 1800;

        this.gameOver = false;
    }

    preload() {
        this.load.setPath("./assets/");
        this.load.image("tankBody","tanks_tankGreen_body3.png");
        this.load.image("tankTurret","tanks_turret4.png");
        this.load.image("tankBullet","tank_bulletFly3.png");
        this.load.image("greenAlien","shipGreen_manned.png");
        this.load.image("greenBullet","laserGreen1.png");
        this.load.image("blueAlien", "shipBlue_manned.png");
        this.load.image("blueBullet","laserBlue2.png");
    }

    create() {
        this.init_game();
        let my = this.my;

        // Scrolling starfield
        this.stars = [];
        for (let i = 0; i < 100; i++) {
            this.stars.push({
                x: Phaser.Math.Between(0, 800),
                y: Phaser.Math.Between(0, 600),
                speed: Phaser.Math.FloatBetween(0.3, 1.5),
                size:  Phaser.Math.FloatBetween(1, 2.5)
            });
        }
        this.starGfx = this.add.graphics().setDepth(0);

        //Input 
        this.aKey     = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.dKey     = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.rKey     = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);

        //Player 
        my.sprite.tankBody   = this.add.sprite(this.bodyX, this.bodyY,      "tankBody").setDepth(2);
        my.sprite.tankTurret = this.add.sprite(this.bodyX, this.bodyY - 30, "tankTurret").setDepth(2);
        my.sprite.tankTurret.angle = 270;

        my.sprite.tankBullet = this.add.sprite(-100, -100, "tankBullet").setDepth(2);
        my.sprite.tankBullet.visible = false;
        my.sprite.tankBullet.angle  = 270;

        //Minions
        my.group.minions = [];
        for (let i = 0; i < 6; i++) {
            let m = this.add.sprite(150 + i * 85, 110, "greenAlien").setDepth(2);
            m.alive = true;
            my.group.minions.push(m);
        }

        // Enemy bullet pool
        my.group.enemyBullets = [];
        for (let i = 0; i < 5; i++) {
            let eb = this.add.sprite(-200, -200, "greenBullet").setDepth(2);
            eb.active  = false;
            eb.visible = false;
            my.group.enemyBullets.push(eb);
        }

        // Superior 
        my.sprite.blueAlien = this.add.sprite(400, 50, "blueAlien").setScale(1.4).setDepth(2);
        my.sprite.blueAlien.alive = true;

        // Vertical beam 
        my.sprite.superiorBeam = this.add.sprite(400, 320, "blueBullet").setDepth(2);
        my.sprite.superiorBeam.setScale(2, 18);
        my.sprite.superiorBeam.visible = false;

        // HUD 
        this.scoreTxt = this.add.text(10, 10, "Score: 0",      { fontSize: '18px', fill: '#fff' }).setDepth(5);
        this.livesTxt = this.add.text(10, 34, this.livesStr(), { fontSize: '18px', fill: '#f55' }).setDepth(5);
        this.waveTxt  = this.add.text(10, 58, "Wave: 1",       { fontSize: '18px', fill: '#ff0' }).setDepth(5);
        this.hpTxt    = this.add.text(630, 10, "Boss HP: 20",  { fontSize: '18px', fill: '#4af' }).setDepth(5);

        // Overlay
        this.overlayTxt = this.add.text(400, 270, "", {
            fontSize: '38px', fill: '#fff',
            backgroundColor: '#000000cc',
            padding: { x: 24, y: 12 }, align: 'center'
        }).setOrigin(0.5).setDepth(10).setVisible(false);

        this.subTxt = this.add.text(400, 345, "", {
            fontSize: '17px', fill: '#ff0', align: 'center'
        }).setOrigin(0.5).setDepth(10).setVisible(false);
    }

    //Helpers

    collides(a, b) {
        if (!a.visible || !b.visible) return false;
        if (Math.abs(a.x - b.x) > (a.displayWidth  / 2 + b.displayWidth  / 2)) return false;
        if (Math.abs(a.y - b.y) > (a.displayHeight / 2 + b.displayHeight / 2)) return false;
        return true;
    }

    livesStr() { return "Lives: " + "♥".repeat(Math.max(0, this.lives)); }

    showOverlay(title, sub) {
        this.overlayTxt.setText(title).setVisible(true);
        this.subTxt.setText(sub).setVisible(true);
    }

    resetBullet() {
        this.my.sprite.tankBullet.setPosition(-100, -100);
        this.my.sprite.tankBullet.visible = false;
        this.bulletActive = false;
    }

    spawnEnemyBullet(x, y) {
        for (let eb of this.my.group.enemyBullets) {
            if (!eb.active) {
                eb.setPosition(x, y);
                eb.active = true; eb.visible = true;
                return;
            }
        }
    }

    saveScore() {
        let accuracy = this.shotsFired > 0 ? Math.round((this.shotsHit / this.shotsFired) * 100) : 0;
        let entry = { score: this.myScore, wave: this.wave, accuracy };
        let scores = JSON.parse(localStorage.getItem("cowboyInvadersScores") || "[]");
        scores.push(entry);
        scores.sort((a, b) => b.score - a.score);
        scores = scores.slice(0, 10);
        localStorage.setItem("cowboyInvadersScores", JSON.stringify(scores));
        // Also update simple high score key for title screen
        let hs = parseInt(localStorage.getItem("cowboyInvadersHS") || "0");
        if (this.myScore > hs) localStorage.setItem("cowboyInvadersHS", this.myScore);
    }

    //Next wave 

    startNextWave() {
        let my = this.my;
        this.wave++;
        this.waveCleared  = false;
        this.shotsFired   = 0;
        this.shotsHit     = 0;
        this.lives        = 3;

        this.minionSpeed        = 60  + (this.wave - 1) * 15;
        this.enemyFireDelay     = Math.max(600,  1800 - (this.wave - 1) * 200);
        this.superiorChargeDelay= Math.max(2000, 4000 - (this.wave - 1) * 300);
        this.superiorSpeed      = 50  + (this.wave - 1) * 12;
        this.superiorHP         = 20;

        for (let i = 0; i < my.group.minions.length; i++) {
            let m = my.group.minions[i];
            m.setPosition(150 + i * 85, 110);
            m.alive = true; m.visible = true;
        }

        my.sprite.blueAlien.setPosition(400, 50);
        my.sprite.blueAlien.alive   = true;
        my.sprite.blueAlien.visible = true;
        my.sprite.blueAlien.alpha   = 1;

        this.superiorBeamActive   = false;
        this.superiorBeamTimer    = 0;
        this.superiorChargeTimer  = 0;
        my.sprite.superiorBeam.visible = false;

        this.minionDir = 1;
        this.resetBullet();
        for (let eb of my.group.enemyBullets) { eb.active = false; eb.visible = false; }

        my.sprite.tankBody.visible   = true;
        my.sprite.tankTurret.visible = true;
        this.invulnerable = false;

        this.overlayTxt.setVisible(false);
        this.subTxt.setVisible(false);
        this.waveTxt.setText("Wave: "    + this.wave);
        this.hpTxt.setText("Boss HP: "  + this.superiorHP);
        this.livesTxt.setText(this.livesStr());
    }


    update(time, delta) {
        let my = this.my;

        // Scrolling starfield
        this.starGfx.clear();
        this.starGfx.fillStyle(0xffffff, 0.8);
        for (let s of this.stars) {
            s.y += s.speed;
            if (s.y > 600) { s.y = 0; s.x = Phaser.Math.Between(0, 800); }
            this.starGfx.fillRect(s.x, s.y, s.size, s.size);
        }

        if (this.gameOver) {
            if (Phaser.Input.Keyboard.JustDown(this.rKey)) this.scene.start("titleScene");
            return;
        }
        if (this.waveCleared) {
            if (Phaser.Input.Keyboard.JustDown(this.rKey)) this.startNextWave();
            return;
        }

        // ── Player movement ──────────────────────────────────────────────────
        if (this.aKey.isDown) {
            my.sprite.tankBody.x   -= this.speed * (delta / 1000);
            my.sprite.tankTurret.x -= this.speed * (delta / 1000);
        }
        if (this.dKey.isDown) {
            my.sprite.tankBody.x   += this.speed * (delta / 1000);
            my.sprite.tankTurret.x += this.speed * (delta / 1000);
        }
        my.sprite.tankBody.x   = Phaser.Math.Clamp(my.sprite.tankBody.x,   0, 800);
        my.sprite.tankTurret.x = Phaser.Math.Clamp(my.sprite.tankTurret.x, 0, 800);

        //Player fires
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey) && !this.bulletActive) {
            my.sprite.tankBullet.setPosition(my.sprite.tankBody.x, my.sprite.tankBody.y - 20);
            my.sprite.tankBullet.visible = true;
            this.bulletActive = true;
            this.shotsFired++;
        }
        if (this.bulletActive) {
            my.sprite.tankBullet.y -= this.bulletSpeed * (delta / 1000);
            if (my.sprite.tankBullet.y < 0) this.resetBullet();
        }

        // Invulnerability flash 
        if (this.invulnerable) {
            this.invulnTimer -= delta;
            let show = Math.floor(this.invulnTimer / 150) % 2 === 0;
            my.sprite.tankBody.visible   = show;
            my.sprite.tankTurret.visible = show;
            if (this.invulnTimer <= 0) {
                this.invulnerable = false;
                my.sprite.tankBody.visible   = true;
                my.sprite.tankTurret.visible = true;
            }
        }

        //Minion movement
        let aliveMinions = my.group.minions.filter(m => m.alive);
        if (aliveMinions.length > 0) {
            let right = Math.max(...aliveMinions.map(m => m.x));
            let left  = Math.min(...aliveMinions.map(m => m.x));
            let drop  = false;
            if (this.minionDir === 1 && right >= 775) { this.minionDir = -1; drop = true; }
            else if (this.minionDir === -1 && left <= 25) { this.minionDir = 1; drop = true; }
            for (let m of aliveMinions) {
                m.x += this.minionDir * this.minionSpeed * (delta / 1000);
                if (drop) m.y += this.minionDropAmount;
            }
            if (Math.max(...aliveMinions.map(m => m.y)) >= this.bodyY - 20) {
                this.endGame(); return;
            }
        }

        //Enemy fires
        this.enemyFireTimer += delta;
        if (this.enemyFireTimer >= this.enemyFireDelay && aliveMinions.length > 0) {
            this.enemyFireTimer = 0;
            let shooter = aliveMinions[Math.floor(Math.random() * aliveMinions.length)];
            this.spawnEnemyBullet(shooter.x, shooter.y + 20);
        }

        // Move enemy bullets 
        for (let eb of my.group.enemyBullets) {
            if (!eb.active) continue;
            eb.y += this.enemyBulletSpeed * (delta / 1000);
            if (eb.y > 620) { eb.active = false; eb.visible = false; continue; }
            if (!this.invulnerable && this.collides(eb, my.sprite.tankBody)) {
                eb.active = false; eb.visible = false;
                this.takeDamage();
            }
        }

        // Superior moves left & right
        if (my.sprite.blueAlien.alive) {
            my.sprite.blueAlien.x += this.superiorDir * this.superiorSpeed * (delta / 1000);
            if (my.sprite.blueAlien.x >= 760) this.superiorDir = -1;
            if (my.sprite.blueAlien.x <=  40) this.superiorDir =  1;

            // Charge & beam
            if (!this.superiorBeamActive) {
                this.superiorChargeTimer += delta;
                my.sprite.blueAlien.alpha =
                    this.superiorChargeTimer > this.superiorChargeDelay - 800
                        ? (Math.floor(time / 100) % 2 === 0 ? 0.3 : 1.0) : 1.0;

                if (this.superiorChargeTimer >= this.superiorChargeDelay) {
                    this.superiorBeamActive  = true;
                    this.superiorBeamTimer   = 0;
                    this.superiorChargeTimer = 0;
                    // Beam fires from superior's current X, straight down
                    my.sprite.superiorBeam.setPosition(my.sprite.blueAlien.x, 320);
                    my.sprite.superiorBeam.visible = true;
                    my.sprite.blueAlien.alpha = 1;
                }
            } else {
                this.superiorBeamTimer += delta;
                if (this.superiorBeamTimer >= this.superiorBeamDuration) {
                    this.superiorBeamActive = false;
                    my.sprite.superiorBeam.visible = false;
                }
                if (!this.invulnerable && this.collides(my.sprite.superiorBeam, my.sprite.tankBody)) {
                    this.takeDamage();
                }
            }
        }

        // Player bullet vs minions 
        if (this.bulletActive) {
            for (let m of my.group.minions) {
                if (!m.alive) continue;
                if (this.collides(my.sprite.tankBullet, m)) {
                    m.alive = false; m.visible = false;
                    this.resetBullet();
                    this.shotsHit++;
                    this.myScore += 100;
                    this.scoreTxt.setText("Score: " + this.myScore);
                    break;
                }
            }
        }

        // Player bullet vs superior
        if (this.bulletActive && my.sprite.blueAlien.alive) {
            if (this.collides(my.sprite.tankBullet, my.sprite.blueAlien)) {
                this.resetBullet();
                this.shotsHit++;
                this.superiorHP--;
                this.hpTxt.setText("Boss HP: " + this.superiorHP);
                if (this.superiorHP <= 0) {
                    my.sprite.blueAlien.alive   = false;
                    my.sprite.blueAlien.visible = false;
                    my.sprite.superiorBeam.visible = false;
                    this.superiorBeamActive = false;
                    this.myScore += 500;
                    this.scoreTxt.setText("Score: " + this.myScore);
                    this.waveComplete();
                }
            }
        }

        this.livesTxt.setText(this.livesStr());
    }

    takeDamage() {
        if (this.invulnerable) return;
        this.lives--;
        if (this.lives <= 0) { this.endGame(); }
        else { this.invulnerable = true; this.invulnTimer = 3000; }
    }

    waveComplete() {
        if (this.waveCleared) return;
        this.waveCleared = true;

        let accuracy = this.shotsFired > 0 ? this.shotsHit / this.shotsFired : 0;
        let bonus    = Math.round(this.myScore * accuracy);
        this.myScore += bonus;
        this.scoreTxt.setText("Score: " + this.myScore);
        this.saveScore();

        // Fireworks
        for (let i = 0; i < 12; i++) {
            this.time.delayedCall(i * 160, () => {
                let colors = ['#ff4','#f4f','#4ff','#f84','#4f8','#fff'];
                let fx = this.add.text(
                    Phaser.Math.Between(80, 720),
                    Phaser.Math.Between(60, 420),
                    "✦", { fontSize: '28px', fill: colors[i % colors.length] }
                ).setDepth(9);
                this.tweens.add({ targets: fx, y: fx.y - 80, alpha: 0, duration: 900,
                    onComplete: () => fx.destroy() });
            });
        }

        let pct = Math.round(accuracy * 100);
        this.showOverlay(
            "INVASION REPELLED!",
            `Score: ${this.myScore}  |  Accuracy: ${pct}%\n+${bonus} accuracy bonus\n\nPress R for Wave ${this.wave + 1}`
        );
    }

    endGame() {
        if (this.gameOver) return;
        this.gameOver = true;
        this.saveScore();

        let my = this.my;
        let accuracy = this.shotsFired > 0 ? Math.round((this.shotsHit / this.shotsFired) * 100) : 0;
        this.showOverlay("GAME OVER",
            `Final Score: ${this.myScore}  |  Accuracy: ${accuracy}%\n\nPress R to return to title`);

        my.sprite.tankBody.visible     = false;
        my.sprite.tankTurret.visible   = false;
        my.sprite.tankBullet.visible   = false;
        my.sprite.superiorBeam.visible = false;
        for (let m  of my.group.minions)      { m.visible  = false; }
        for (let eb of my.group.enemyBullets) { eb.visible = false; }
    }
}