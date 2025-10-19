var isMobile = false;

// Touuch Screen Controls
const joystickEnabled = true;
const buttonEnabled = false;

// JOYSTICK DOCUMENTATION: https://rexrainbow.github.io/phaser3-rex-notes/docs/site/virtualjoystick/
const rexJoystickUrl = "https://raw.githubusercontent.com/rexrainbow/phaser3-rex-notes/master/dist/rexvirtualjoystickplugin.min.js";

// BUTTON DOCMENTATION: https://rexrainbow.github.io/phaser3-rex-notes/docs/site/button/
const rexButtonUrl = "https://raw.githubusercontent.com/rexrainbow/phaser3-rex-notes/master/dist/rexbuttonplugin.min.js";
// Game Scene
class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.trackWidth = 500;
        this.borderStripWidth = 10;
        this.playerStep = 5;
        this.enemies = [];
        this.enemySpeeds = {
            normal: 2,
            fast: 4,
            veryFast: 6
        };
        this.powerUpStep = 2;
        this.score = 0;
        this.spawnDelay = 1500;
        this.enemySpawnEvent = null;
        this.blocks = [];
        this.isGameOver = false;
        this.lives = 3;
        this.leftLaneCenter = 0; // Will be calculated in create()
        this.rightLaneCenter = 0; // Will be calculated in create()
        this.laneWidth = 0; 
        this.baseSpeed = 4; // Initial base speed
    this.currentSpeed = 4; // Current speed that will increase
    this.speedIncreaseInterval = 50; // Increase speed every 50 points
    this.speedIncreaseAmount = 0.5;
    this.verticalStep = 5; // Speed for up/down movement
    this.verticalBoundaryOffset = 100;
    this.liquidShotsAvailable = 0;
    this.maxLiquidShots = 5;
    this.canShoot = false;
    this.shotCooldown = 10000; // 10 seconds
    this.shotCooldownActive = false;
    this.liquidProjectiles = null;
    
    this.startTime = 0; // Initialize start time
        this.gameTimer = null; // To store the timer event
        this.elapsedSeconds = 0;
        this.moveSpeed = isMobile ? 1.5 : 3; // Conditional moveSpeed
        this.doubleTapTimer = null;
    }

    preload() {
        this.score = 0;
        this.spawnDelay = 1500;
        this.isGameOver = false;

        addEventListenersPhaser.bind(this)();

        if (joystickEnabled) this.load.plugin('rexvirtualjoystickplugin', rexJoystickUrl, true);
        if (buttonEnabled) this.load.plugin('rexbuttonplugin', rexButtonUrl, true);
        for (const key in _CONFIG.imageLoader) {
            this.load.image(key, _CONFIG.imageLoader[key]);
        }

        for (const key in _CONFIG.soundsLoader) {
            this.load.audio(key, [_CONFIG.soundsLoader[key]]);
        }
        this.load.image('heart', 'https://aicade-ui-assets.s3.amazonaws.com/GameAssets/icons/heart.png');
        this.load.image("pauseButton", "https://aicade-ui-assets.s3.amazonaws.com/GameAssets/icons/pause.png");
        this.load.image("pillar", "https://aicade-ui-assets.s3.amazonaws.com/GameAssets/textures/Bricks/s2+Brick+01+Grey.png");
        const fontName = 'pix';
        const fontBaseURL = "https://aicade-ui-assets.s3.amazonaws.com/GameAssets/fonts/"
        this.load.bitmapFont('pixelfont', fontBaseURL + fontName + '.png', fontBaseURL + fontName + '.xml');
        this.load.image('liquid', 'https://aicade-user-store.s3.amazonaws.com/1310301592/games/QtOUAazdyN7Lbbnn/assets/images/new_asset_7.png');
        displayProgressLoader.call(this);

    }

    create() {
        isMobile = !this.sys.game.device.os.desktop;
        
        this.sounds = {};
        for (const key in _CONFIG.soundsLoader) {
            this.sounds[key] = this.sound.add(key, { loop: false, volume: 0.5 });
        }

        this.maxLives = 5; // Set the maximum number of lives
        this.lives = 3; // Start with 3 lives
        this.hearts = [];
        this.updateHearts();

        this.sounds.background.setVolume(1).setLoop(true).play()

        this.vfx = new VFXLibrary(this);

        this.gamePoint = 0;
        this.spawnDelay = 1500;
         
        this.add.image(0, 0, 'background').setOrigin(0, 0).setDisplaySize(this.sys.game.config.width, this.sys.game.config.height);

        this.width = this.game.config.width;
        this.height = this.game.config.height;
        this.bg = this.add.sprite(0, 0, 'background').setOrigin(0, 0);
        this.bg.setScrollFactor(0);
        this.bg.displayHeight = this.game.config.height;
        this.bg.displayWidth = this.game.config.width;

        // Add UI elements
        this.scoreText = this.add.bitmapText(this.width / 2, 100, 'pixelfont', '0', 128).setOrigin(0.5, 0.5);
        this.scoreText.setDepth(11)

        // Add input listeners
        this.input.keyboard.on('keydown-ESC', () => this.pauseGame());

        this.pauseButton = this.add.sprite(this.game.config.width - 60, 60, "pauseButton").setOrigin(0.5, 0.5).setDepth(1);
        this.pauseButton.setInteractive({ cursor: 'pointer' });
        this.pauseButton.setScale(3);
        this.pauseButton.on('pointerdown', () => this.pauseGame());
        this.wasdKeys = {
            up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
            down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
            left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
            right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        };
 
        if (joystickEnabled) {
            const joyStickRadius = 50; // Original radius
            const scaleFactor = 0.8; 
            this.joyStick = this.plugins.get('rexvirtualjoystickplugin').add(this, {
                x: (this.scale.width / 2)*0.5, // Center horizontally
                y: this.scale.height - (joyStickRadius * 1.5 * scaleFactor), // Center vertically, adjust 1.5 for better position
                radius: joyStickRadius * scaleFactor, // Scale the radius
                base: this.add.circle(0, 0, 80 * scaleFactor, 0x888888, 0.5).setDepth(12), // Scale base
                thumb: this.add.circle(0, 0, 40 * scaleFactor, 0xcccccc, 0.5).setDepth(12), // Scale thumb
                dir: '8dir' 
            });
    
            this.joyStick.base.setDepth(12);
            this.joyStick.thumb.setDepth(12);
    
            this.joystickKeys = this.joyStick.createCursorKeys();
    
            if(!isMobile){
                this.joyStick.base.setVisible(false);
                this.joyStick.thumb.setVisible(false);
               }
        }

        if (buttonEnabled) {
            this.buttonA = this.add.rectangle(this.width - 80, this.height - 100, 80, 80, 0xcccccc, 0.5)
            this.buttonA.button = this.plugins.get('rexbuttonplugin').add(this.buttonA, {
                mode: 1,
                clickInterval: 100,
            });

            this.buttonA.button.on('down', (button, gameObject) => {
                console.log("buttonA clicked");
            });
        }
        if (isMobile) { // Only for mobile
            this.input.on('pointerdown', this.handleDoubleTap, this);
        }
        this.add.rectangle(0, 0, (this.scale.width - this.trackWidth) / 2, this.scale.height, 0xE5989B).setOrigin(0, 0);
this.add.rectangle(this.scale.width - (this.scale.width - this.trackWidth) / 2, 0, (this.scale.width - this.trackWidth) / 2, this.scale.height, 0xE5989B).setOrigin(0, 0);

        // Draw the racing track
        this.add.rectangle(this.scale.width / 2, this.scale.height / 2, this.trackWidth, this.scale.height, 0x3B6790);
        this.laneWidth = this.trackWidth / 2;
        const trackLeftEdge = (this.scale.width - this.trackWidth) / 2;
        this.leftLaneCenter = trackLeftEdge + (this.laneWidth / 2);
        this.rightLaneCenter = trackLeftEdge + this.trackWidth - (this.laneWidth / 2);
        // Draw the alternating red and white border stripes
        this.drawBorder();
        this.player = this.physics.add.sprite(this.scale.width / 2, this.scale.height - 190, 'player').setScale(0.18).setDepth(11);
       // this.police = this.physics.add.sprite(this.scale.width / 2, this.scale.height - 40, 'avoidable').setScale(0.18).setDepth(1);

        // Input handling for left and right arrows
        this.cursors = this.input.keyboard.createCursorKeys();
        this.enemies = this.physics.add.group();

        // Add collision between player and enemies
        this.physics.add.collider(this.player, this.enemies, this.handleEnemyCollision, null, this);
       // this.physics.add.collider(this.player, this.police, this.resetGame, null, this);

        this.setupEnemySpawn();

        this.powerUps = this.physics.add.group();

        // Collision between player and power-ups
        this.physics.add.overlap(this.player, this.powerUps, this.collectPowerup, null, this);

        // Spawn a power-up every 5 seconds
        this.time.addEvent({
            delay: Phaser.Math.Between(1000, 7000),
            callback: this.spawnPowerUp,
            callbackScope: this,
            loop: true
        });
        this.graphics = this.add.graphics({ fillStyle: { color: 0x000000 } });
        this.isGameOver = false;
        this.toggleControlsVisibility(isMobile);
        this.input.keyboard.disableGlobalCapture();
        this.liquidProjectiles = this.physics.add.group();
        
        // Add collision between liquid and enemies/police
        this.physics.add.overlap(this.liquidProjectiles, this.enemies, this.hitEnemy, null, this);
       // this.physics.add.overlap(this.liquidProjectiles, this.police, this.hitPolice, null, this);

        // Add UI elements for shooting
        this.shotBar = this.add.graphics();
        this.shotText = this.add.bitmapText(this.width/2+50, 700, 'pixelfont', '', 42)
            .setOrigin(0.5)
            .setVisible(false);
        this.powerBarLabel = this.add.bitmapText(50, 7, 'pixelfont', 'Vimal power Bar:', 24) // Adjust x, y, and size as needed
            .setTint(0xffffff) // White color for visibility
            .setDepth(11); // Ensure it's on top
            const railColor = 0xF5F5F5; 
            const railWidth = 20;
            const railHeight = this.scale.height; // Match the game height
            
            // Left rail
            const leftRail = this.add.rectangle(
                (this.scale.width - this.trackWidth) / 2 - railWidth / 2,
                railHeight / 2,
                railWidth,
                railHeight,
                railColor
            );
            
            // Right rail with glow
            const rightRail = this.add.rectangle(
                this.scale.width - (this.scale.width - this.trackWidth) / 2 - railWidth / 2,
                railHeight / 2,
                railWidth,
                railHeight,
                railColor
            );
            this.leftRailBound = leftRail.x + railWidth;
            this.rightRailBound = rightRail.x - railWidth;
            this.startTime = Date.now(); // Record game start time
            this.elapsedSeconds = 0; // Initialize elapsed time
            this.gameTimer = this.time.addEvent({
                delay: 1000, // Update every second
                callback: this.updateTimer,
                callbackScope: this,
                loop: true
            });
    }
    updateHearts() {
        // Destroy existing hearts
        this.hearts.forEach(heart => heart.destroy());
        this.hearts = [];
    
        // Create hearts based on current lives (up to maxLives)
        for (let i = 0; i < Math.min(this.lives, this.maxLives); i++) { // Limit to maxLives
            let x = 50 + (i * 50);
            this.hearts[i] = this.add.image(x, 150, "heart").setScale(0.050).setDepth(11);
        }
    }
    
    updateTimer() {
        if (!this.isGameOver) { // Only update if the game is running
            this.elapsedSeconds = Math.floor((Date.now() - this.startTime) / 1000);
            // You can optionally display the timer in the UI here if you want:
            // Example: this.timerText.setText(`Time: ${this.formatTime(this.elapsedSeconds)}`);
        }
    }

    formatTime(seconds) { // Helper function to format time
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    toggleControlsVisibility(visibility) {
        this.joyStick.base.visible = visibility;
        this.joyStick.thumb.visible = visibility;
    }
    handleDoubleTap(pointer) {
        if (!this.canShoot || this.shotCooldownActive) return;

        if (this.doubleTapTimer) {
            clearTimeout(this.doubleTapTimer);
            this.doubleTapTimer = null;
            this.shootLiquid();
        } else {
            this.doubleTapTimer = setTimeout(() => {
                this.doubleTapTimer = null;
            }, 250);
        }
    }
    setupEnemySpawn() {
        if (this.enemySpawnEvent) {
            this.enemySpawnEvent.remove();
        }

        this.enemySpawnEvent = this.time.addEvent({
            delay: this.spawnDelay,
            callback: this.spawnEnemy,
            callbackScope: this,
            loop: true
        });
    }
    adjustDifficulty() {
        this.spawnDelay = Math.max(500, this.spawnDelay - 200);
        // console.log("spawnDelay: " + this.spawnDelay);
        this.setupEnemySpawn();
        this.playerStep *= 1.3;
        this.verticalStep *= 1.3;
    }
    drawBorder() {
        const lineWidth = 14;
        const segmentLength = 50;
        const gapLength = 40;
        this.blocks = []; // Clear existing blocks array
        
        // Calculate how many segments we need (add extra to ensure smooth scrolling)
        const totalSegments = Math.ceil(this.scale.height / (segmentLength + gapLength)) + 1;
        
        const centerX = this.scale.width / 2;
        
        for (let i = 0; i < totalSegments; i++) {
            let y = i * (segmentLength + gapLength);
            const segment = this.add.rectangle(centerX, y, lineWidth, segmentLength,0XEAE2C6);
            this.blocks.push(segment);
        }
    }

    update(time, delta) {

        // How to use joystick with keyboard
  
        if (!this.isGameOver) {
            this.shootKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
            if (this.canShoot && Phaser.Input.Keyboard.JustDown(this.shootKey)) {
                this.shootLiquid();
                this.player.clearTint(); 
            }
    
            // Update shot bar
            this.updateShotBar();
            // Clamp player's position
            this.player.x = Phaser.Math.Clamp(
                this.player.x,
                (this.scale.width - this.trackWidth) / 2 + this.player.displayWidth * this.player.scale / 2 + 30,
                this.scale.width - (this.scale.width - this.trackWidth) / 2 - this.player.displayWidth * this.player.scale / 2 - 30
            );
    
            // Add vertical clamping
            this.player.y = Phaser.Math.Clamp(
                this.player.y,
                this.verticalBoundaryOffset, // Top boundary
                this.scale.height - this.verticalBoundaryOffset // Bottom boundary
            );
            // this.police.x = Phaser.Math.Clamp(
            //     this.police.x,
            //     (this.scale.width - this.trackWidth) / 2 + this.police.displayWidth * this.police.scale / 2 + 50,
            //     this.scale.width - (this.scale.width - this.trackWidth) / 2 - this.police.displayWidth * this.police.scale / 2 - 30
            // );
            var joystickKeys = this.joyStick.createCursorKeys();
            var joystickKeys = this.joyStick.createCursorKeys();
            let dx = 0;
            let dy = 0;

            if (this.joystickKeys.left.isDown || this.cursors.left.isDown) {
                dx = -1;
            } else if (this.joystickKeys.right.isDown || this.cursors.right.isDown) {
                dx = 1;
            }

            if (this.joystickKeys.up.isDown || this.cursors.up.isDown) {
                dy = -1; // Inverted Y-axis fix: -1 for up
            } else if (this.joystickKeys.down.isDown || this.cursors.down.isDown) {
                dy = 1;  // Inverted Y-axis fix: 1 for down
            }
            if (dx !== 0 && dy !== 0) {
                // Calculate the length of the vector
                const length = Math.sqrt(dx * dx + dy * dy);
                // Normalize the vector components
                dx = dx / length;
                dy = dy / length;
            }
            const moveX = dx * this.moveSpeed;
            const moveY = dy * this.moveSpeed;

            // Update player position
            if (moveX !== 0) {
                const newX = this.player.x + moveX;
                // Clamp horizontal position
                this.player.x = Phaser.Math.Clamp(
                    newX,
                    (this.scale.width - this.trackWidth) / 2 + this.player.displayWidth * this.player.scale / 2 + 30,
                    this.scale.width - (this.scale.width - this.trackWidth) / 2 - this.player.displayWidth * this.player.scale / 2 - 30
                );
            }
            if (moveY !== 0) {
                const newY = this.player.y + moveY;
                // Clamp vertical position
                this.player.y = Phaser.Math.Clamp(
                    newY,
                    this.verticalBoundaryOffset,
                    this.scale.height - this.verticalBoundaryOffset
                );
            }
            // Horizontal movement
            if (this.wasdKeys.left.isDown || joystickKeys.left.isDown || this.cursors.left.isDown) {
                this.player.x -= this.playerStep;
            } else if (this.wasdKeys.right.isDown ||joystickKeys.right.isDown || this.cursors.right.isDown) {
                this.player.x += this.playerStep;
            }
    
            // Add vertical movement
            if (this.wasdKeys.up.isDown ||joystickKeys.up.isDown || this.cursors.up.isDown) {
                this.player.y -= this.verticalStep;
            } else if (this.wasdKeys.down.isDown || joystickKeys.down.isDown || this.cursors.down.isDown) {
                this.player.y += this.verticalStep;
            }
            const deadZone = isMobile ? 0.1 : 0; // Conditional dead zone

            const magnitude = Math.sqrt(dx * dx + dy * dy);

            if (magnitude > deadZone) {
                const moveX = dx * this.moveSpeed;
                const moveY = dy * this.moveSpeed;

                // ... (rest of movement logic) ...
            }
        }

        // How to use button

        // if (this.buttonA.button.isDown) {
        //     console.log("button pressed");
        // }
        if (!this.isGameOver) {  // Only move blocks if game is not over
            const moveSpeed = 4;
            this.blocks.forEach(block => {
                block.y += this.currentSpeed;
                if (block.y > this.scale.height) {
                    block.y -= this.scale.height + (20 + 20);
                }
            });
    
        
        // console.log(this.score);
        this.enemies.children.iterate((enemy) => {
            if (enemy) {
                const baseEnemySpeed = enemy.getData('speed');
                const speedMultiplier = this.currentSpeed / this.baseSpeed;
                enemy.y += baseEnemySpeed * speedMultiplier;
                
                // Remove enemy when it goes off screen
                if (enemy.getData('movingUp') && enemy.y < -100 || 
                    !enemy.getData('movingUp') && enemy.y > this.scale.height + 100) {
                    this.enemies.remove(enemy, true, true);
                }
                
                // Keep enemy in their lane with some natural movement
                const targetX = enemy.getData('movingUp') ? this.rightLaneCenter : this.leftLaneCenter;
                const drift = Math.sin(time / 1000 + enemy.y / 100) * 20;
                enemy.x = Phaser.Math.Linear(enemy.x, targetX + drift, 0.1);
            }
        });
        this.powerUps.children.iterate((powerUp) => {
            if (powerUp) {
                powerUp.y += this.powerUpStep * (this.currentSpeed / this.baseSpeed);
                if (powerUp.y > this.scale.height) {
                    this.powerUps.remove(powerUp, true, true);
                }
            }
        });

       // this.updatePolicePosition(delta);
    }
    this.player.x = Phaser.Math.Clamp(
        this.player.x,
        this.leftRailBound + this.player.displayWidth * this.player.scale / 2,
        this.rightRailBound - this.player.displayWidth * this.player.scale / 2
    );


    }
    // updatePolicePosition(delta) {
    //     if (!this.isGameOver) {
    //         const chaseSpeed = 0.02;
    //         const horizontalDistance = this.player.x - this.police.x;
    //         const verticalDistance = (this.player.y + 150) - this.police.y; // Add offset to keep police below player
    //         const minDistance = 5;
    
    //         if (Math.abs(horizontalDistance) > minDistance) {
    //             this.police.x += chaseSpeed * horizontalDistance * delta;
    //         }
    //         if (Math.abs(verticalDistance) > minDistance) {
    //             this.police.y += chaseSpeed * verticalDistance * delta;
    //         }
    //     }
    // }
    handleEnemyCollision(player, enemy) {
        this.lives--;
    if (this.lives >= 0) { // Check if lives are still non-negative before accessing the array
      if (this.hearts[this.lives]) {
        this.hearts[this.lives].destroy();
      }
    }
    this.sounds.damage.setVolume(1).setLoop(false).play();
    enemy.destroy();

    if (this.lives <= 0) {
        this.resetGame();
    }
    }
    spawnEnemy() {
        // Determine if enemy should move up or down
        const movingUp = Phaser.Math.Between(0, 1) === 1;
        let xPosition, yPosition, targetY;
        const speeds = Object.values(this.enemySpeeds);
        const speed = speeds[Phaser.Math.Between(0, speeds.length - 1)];
    
        if (movingUp) {
            // Spawn on right lane (correct side for oncoming traffic)
            xPosition = this.rightLaneCenter + Phaser.Math.Between(-30, 30);
            yPosition = this.scale.height + 50;
            targetY = -50;
        } else {
            // Spawn on left lane (correct side for traffic going down)
            xPosition = this.leftLaneCenter + Phaser.Math.Between(-30, 30);
            yPosition = -50;
            targetY = this.scale.height + 50;
        }
    
        const enemy = this.enemies.create(xPosition, yPosition, 'enemy');
        enemy.setScale(0.18);
        
        // Store movement properties
        enemy.setData('speed', movingUp ? -speed : speed);
        enemy.setData('movingUp', movingUp);
        
        // Rotate enemy based on direction
        enemy.setAngle(movingUp ? 180 : 0);
    }

    spawnPowerUp() {
        // console.log("powerup");

        const xPosition = Phaser.Math.Between((this.scale.width - this.trackWidth) / 2, this.scale.width - (this.scale.width - this.trackWidth) / 2);
        const powerUp = this.powerUps.create(xPosition, -50, 'collectible');
        powerUp.setScale(.2); // Scale if necessary

        this.tweens.add({
            targets: powerUp,
            alpha: 0,
            ease: 'Linear',
            duration: 500,
            repeat: -1,
            yoyo: true
        });
    }

    collectPowerup(player, powerup) {
        this.sounds.collect.setVolume(1).setLoop(false).play()

        let pointsText = this.add.bitmapText(powerup.x, powerup.y, 'pixelfont', '+10', 30)
            .setOrigin(0.5, 0.5);

        this.tweens.add({
            targets: pointsText,
            y: pointsText.y - 50, // Move up by 50 pixels
            alpha: 0, // Fade out
            ease: 'Linear', // Animation ease
            duration: 1000,
            onComplete: function () {
                pointsText.destroy();
            }
        });
        powerup.destroy();
        this.updateScore(10);
        if (this.liquidShotsAvailable < this.maxLiquidShots) {
            this.liquidShotsAvailable++;
            if (this.liquidShotsAvailable === this.maxLiquidShots) {
                this.canShoot = true;
                this.shotText.setText('PRESS F TO BOLO ZUBAN KESARI').setVisible(true).setDepth(12);
                this.tweens.add({
                    targets: this.player,
                    duration: 200, // Adjust duration for speed
                    yoyo: true, // Pulse back and forth
                    repeat: 2, // Number of pulses
                    ease: 'Sine.easeInOut', // Smooth effect
                    onComplete: () => {
                        this.player.setTint(0xFFFF00); // Set to yellow (or fire color)
                    }
                });
            }
        }

    }
    policecar(player, enemy) {
        this.lives--;
        this.hearts[this.lives].destroy();
        this.sounds.damage.setVolume(1).setLoop(false).play();
        enemy.destroy();
    
        if (this.lives <= 0) {
            this.resetGame();
        } // Reset the game if no lives are left
        // } else {
        //     // Shake the camera and move the police car
        //     this.tweens.add({
        //         targets: this.police,
        //         y: this.police.y - 40,
        //         ease: 'Sine.easeInOut',
        //         duration: 1000,
        //         onStart: () => {
        //             this.vfx.shakeCamera();
        //         }
        //     });
        // }
    }
    shootLiquid() {
        if (!this.canShoot || this.shotCooldownActive) return;

        // Create liquid projectile
        const liquid = this.liquidProjectiles.create(
            this.player.x,
            this.player.y - 50,
            'liquid'
        ).setScale(0.2);

        liquid.body.setVelocityY(-800);

        // Reset and start cooldown
        this.liquidShotsAvailable = 0;
        this.canShoot = false;
        this.shotCooldownActive = true;
        this.shotText.setVisible(false);

        // Cooldown timer
        this.time.delayedCall(this.shotCooldown, () => {
            this.shotCooldownActive = false;
        });

        // Destroy projectile after 2 seconds
        this.time.delayedCall(2000, () => {
            liquid.destroy();
        });
    }

    updateShotBar() {
        this.shotBar.clear();
        
        // Background
        this.shotBar.fillStyle(0x444444, 1);
        this.shotBar.fillRect(50, 20, 200, 20);
        
        // Progress
        this.shotBar.fillStyle(0x00ff00, 1);
        const width = (this.liquidShotsAvailable / this.maxLiquidShots) * 200;
        this.shotBar.fillRect(50, 20, width, 20);
    }

    hitEnemy(projectile, enemy) {
        projectile.destroy();
        enemy.destroy();
        this.updateScore(50);
    
        // Increase life if below maximum
        if (this.lives < this.maxLives) {
            this.lives++;
            this.updateHearts();// Redraw hearts
        }
        // Bonus points for shooting enemies
    }

    // hitPolice(projectile, police) {
    //     projectile.destroy();
    //     police.destroy();
    //     this.updateScore(100); // More points for shooting police
    // }


    resetGame() {
        if (this.isGameOver) return; // Prevent multiple resets
        const finalScore = this.score;
        const finalTime = this.formatTime(this.elapsedSeconds);
        this.isGameOver = true;
        this.physics.pause();
    
        // Destroy the player and police
        this.player.destroy();
      //  this.police.destroy();
    
        // Stop spawning enemies and power-ups
        if (this.enemySpawnEvent) {
            this.enemySpawnEvent.remove();
        }
    
        // Reset the score and lives
         
        this.lives = 3; // Reset lives to 3 at the start of a new game
        this.updateHearts(); // Redraw hearts
    
        // Reset hearts UI
        this.hearts.forEach(heart => heart.destroy());
        this.hearts = [];
        for (let i = 0; i < this.lives; i++) {
            let x = 50 + (i * 35);
            this.hearts[i] = this.add.image(x, 50, "heart").setScale(0.025).setDepth(11);
        }
        this.liquidShotsAvailable = 0;
        this.canShoot = false;
        this.shotCooldownActive = false;
        this.shotText.setVisible(false);
        this.liquidProjectiles.clear(true, true);
    
        // Shake the camera
        this.vfx.shakeCamera();
    
        // Show game over text
        let gameOverText = this.add.bitmapText(
            this.cameras.main.centerX,
            this.cameras.main.centerY - 200,
            'pixelfont',
            `Game Over\nScore: ${finalScore}\nTime: ${finalTime}`, // Include finalTime
            64
        ).setOrigin(0.5)
        .setVisible(true)
        .setAngle(-15);
        this.scaleGameOverElements(); 


    
         this.tweens.add({
            targets: gameOverText,
            y: '+=200',
            angle: 0,
            scale: { from: 0.5, to: 2 },
            alpha: { from: 0, to: 1 },
            ease: 'Elastic.easeOut',
            duration: 1500,
            onComplete: () => {
                this.time.delayedCall(1000, () => {
                    this.gameOver(finalScore, finalTime); // Pass finalTime
                });
            }
        });
        this.score = 0;
        this.score = 0;
        this.elapsedSeconds = 0; // Reset timer for a new game
        this.startTime = Date.now(); // Restart the timer
        this.gameTimer.reset({
            delay: 1000,
            callback: this.updateTimer,
            callbackScope: this,
            loop: true
        });
    }


    updateScore(points) {
        this.score += points;
        this.gamePoint = this.score;
    
        // Increase speed every speedIncreaseInterval points
        if (this.score % this.speedIncreaseInterval === 0) {
            this.currentSpeed += this.speedIncreaseAmount;
            this.adjustDifficulty();
            
            // Optional: Show speed increase text
            let speedUpText = this.add.bitmapText(this.cameras.main.centerX, this.cameras.main.centerY, 'pixelfont', 'Speed Up!', 48)
                .setOrigin(0.5)
                .setDepth(11);
                
            this.tweens.add({
                targets: speedUpText,
                alpha: { from: 1, to: 0 },
                y: speedUpText.y - 50,
                duration: 1000,
                onComplete: () => {
                    speedUpText.destroy();
                }
            });
        }
        this.tweens.add({
            targets: this.scoreText,
            scale: { from: 1, to: 1.2 }, // Scale up slightly
            duration: 100, // Short duration
            yoyo: true, // Scale back down
            ease: 'Linear'
        });
    
        // You can also add a tint effect:
        this.scoreText.setTint(0xFFFF00); // Temporary yellow tint
        this.time.delayedCall(100, () => { // Remove tint after a delay
            this.scoreText.setTint(0xffffff) // Set back to default color
        });
    
    
        this.updateScoreText();
    }

    updateScoreText() {
        this.scoreText.setText(this.score);
    }
    scaleGameOverElements() {
        if (isMobile) {
            const gameOverTextElements = document.querySelectorAll('#finalScore, #finalTime, #gameOver, #retryButton'); // Select all elements

            gameOverTextElements.forEach(element => {
                if (element) {
                    element.style.transform = 'scale(0.2)';
                    element.style.fontSize = 'inherit'; // Reset font size if needed
                } else {
                    console.error("Game Over text element not found!");
                }
            });
        }
    }

    gameOver(finalScore, finalTime) { // Accept finalTime
        this.sounds.background.stop();
        if (this.gameTimer) {
            this.gameTimer.remove(); // Stop the timer
            this.gameTimer = null;
        }
        initiateGameOver.bind(this)({
            score: finalScore,
          
        });
    }

    pauseGame() {
        handlePauseGame.bind(this)();
    }
}

function displayProgressLoader() {
    let width = 320;
    let height = 50;
    let x = (this.game.config.width / 2) - 160;
    let y = (this.game.config.height / 2) - 50;

    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(x, y, width, height);

    const loadingText = this.make.text({
        x: this.game.config.width / 2,
        y: this.game.config.height / 2 + 20,
        text: 'Loading...',
        style: {
            font: '20px monospace',
            fill: '#ffffff'
        }
    }).setOrigin(0.5, 0.5);
    loadingText.setOrigin(0.5, 0.5);

    const progressBar = this.add.graphics();
    this.load.on('progress', (value) => {
        progressBar.clear();
        progressBar.fillStyle(0x364afe, 1);
        progressBar.fillRect(x, y, width * value, height);
    });
    this.load.on('fileprogress', function (file) {
        
    });
    this.load.on('complete', function () {
        progressBar.destroy();
        progressBox.destroy();
        loadingText.destroy();
    });
}

const config = {
    type: Phaser.AUTO,
    width: _CONFIG.orientationSizes[_CONFIG.deviceOrientation].width,
    height: _CONFIG.orientationSizes[_CONFIG.deviceOrientation].height,
    scene: [GameScene],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        orientation: Phaser.Scale.Orientation.LANDSCAPE
    },
    pixelArt: true,
    physics: {
        default: "arcade",
        arcade: {
            gravity: { y: 0 },
            debug: false,
        },
    },
    dataObject: {
        name: _CONFIG.title,
        description: _CONFIG.description,
        instructions: _CONFIG.instructions,
    },
    deviceOrientation: _CONFIG.deviceOrientation==="landscape"
};