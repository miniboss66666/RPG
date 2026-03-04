import Phaser from 'phaser';

export default class MainScene extends Phaser.Scene {
  private player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private score: number = 0;
  private timeLeft: number = 30;
  
  private scoreText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private timerEvent!: Phaser.Time.TimerEvent;
  private particles!: Phaser.GameObjects.Particles.ParticleEmitterManager;

  constructor() {
    super({ key: 'MainScene' });
  }

  create() {
    this.score = 0;
    this.timeLeft = 30;

    // Generate Player Texture (Neon Cyan Square)
    const pGraphic = this.add.graphics();
    pGraphic.fillStyle(0x00ffff, 1);
    pGraphic.lineStyle(2, 0xffffff, 1);
    pGraphic.fillRect(0, 0, 32, 32);
    pGraphic.strokeRect(0, 0, 32, 32);
    pGraphic.generateTexture('player', 32, 32);
    pGraphic.destroy();

    // Generate Collectible Texture (Hot Pink Circle)
    const cGraphic = this.add.graphics();
    cGraphic.fillStyle(0xff1493, 1);
    cGraphic.lineStyle(2, 0xffffff, 0.8);
    cGraphic.fillCircle(12, 12, 12);
    cGraphic.strokeCircle(12, 12, 12);
    cGraphic.generateTexture('coin', 24, 24);
    cGraphic.destroy();

    // Generate Particle Texture
    const ptGraphic = this.add.graphics();
    ptGraphic.fillStyle(0xff1493, 1);
    ptGraphic.fillRect(0, 0, 6, 6);
    ptGraphic.generateTexture('particle', 6, 6);
    ptGraphic.destroy();

    // Setup World & Player
    this.physics.world.setBoundsCollision(true, true, true, true);
    this.player = this.physics.add.sprite(
      this.cameras.main.width / 2, 
      this.cameras.main.height / 2, 
      'player'
    );
    this.player.setCollideWorldBounds(true);
    this.player.setBounce(0.2);
    this.player.setDrag(0.95); // Simulated friction

    // Particles for collection effect
    this.particles = this.add.particles('particle');

    // Controls
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      
      // Add WASD support
      this.cursors = {
        ...this.cursors,
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
    }

    // Collectibles Group
    const coins = this.physics.add.group({
      key: 'coin',
      repeat: 6,
      setXY: { x: 50, y: 50, stepX: 110 }
    });

    // Randomize initial coin positions safely inside bounds
    coins.children.iterate((child) => {
      const coin = child as Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
      const rx = Phaser.Math.Between(40, this.cameras.main.width - 40);
      const ry = Phaser.Math.Between(60, this.cameras.main.height - 40);
      coin.setPosition(rx, ry);
      
      // Add a subtle floating animation
      this.tweens.add({
        targets: coin,
        y: coin.y - 10,
        duration: 1000 + Math.random() * 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      return null;
    });

    this.physics.add.overlap(this.player, coins, this.collectCoin as any, undefined, this);

    // UI Text
    const textStyle = { 
      fontSize: '28px', 
      fill: '#ffffff', 
      fontFamily: '"Fredoka", sans-serif',
      stroke: '#ff1493',
      strokeThickness: 4,
      shadow: { blur: 10, color: '#ff1493', fill: true }
    };
    
    this.scoreText = this.add.text(24, 24, 'SCORE: 0', textStyle);
    this.timerText = this.add.text(this.cameras.main.width - 160, 24, 'TIME: 30', textStyle);

    // Timer Event
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: this.updateTimer,
      callbackScope: this,
      loop: true
    });
  }

  collectCoin(player: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody, coin: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody) {
    coin.disableBody(true, true);
    
    // Particle Explosion
    const emitter = this.particles.createEmitter({
      x: coin.x,
      y: coin.y,
      speed: { min: -200, max: 200 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      blendMode: 'ADD',
      lifespan: 500,
      quantity: 15
    });

    this.time.delayedCall(500, () => {
      emitter.stop();
      emitter.remove();
    });

    this.score += 10;
    this.scoreText.setText(`SCORE: ${this.score}`);
    
    // Score popup text
    const popup = this.add.text(coin.x, coin.y - 20, '+10', {
      fontSize: '20px', fill: '#00ffff', fontFamily: '"Fredoka", sans-serif', stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5);
    
    this.tweens.add({
      targets: popup,
      y: popup.y - 40,
      alpha: 0,
      duration: 800,
      ease: 'Cubic.easeOut',
      onComplete: () => popup.destroy()
    });

    // Respawn coin somewhere else
    const x = Phaser.Math.Between(40, this.cameras.main.width - 40);
    const y = Phaser.Math.Between(60, this.cameras.main.height - 40);
    coin.enableBody(true, x, y, true, true);
  }

  updateTimer() {
    this.timeLeft--;
    this.timerText.setText(`TIME: ${this.timeLeft}`);
    
    if (this.timeLeft <= 10) {
      this.timerText.setTint(0xff0000);
      this.timerText.setStroke('#ffffff', 2);
    }
    
    if (this.timeLeft <= 0) {
      this.physics.pause();
      this.timerEvent.remove();
      this.player.setTint(0x555555);
      
      // Game Over Overlay internally
      const goText = this.add.text(
        this.cameras.main.width / 2, 
        this.cameras.main.height / 2, 
        'TIME UP!', 
        { 
          fontSize: '64px', fill: '#ffffff', fontFamily: '"Fredoka", sans-serif',
          stroke: '#ff1493', strokeThickness: 8, shadow: { blur: 20, color: '#ff1493', fill: true }
        }
      ).setOrigin(0.5).setAlpha(0);
      
      this.tweens.add({
        targets: goText,
        alpha: 1,
        y: goText.y - 20,
        duration: 500,
        ease: 'Bounce.easeOut',
        onComplete: () => {
          this.time.delayedCall(1000, () => {
            this.game.events.emit('game-over', this.score);
          });
        }
      });
    }
  }

  update() {
    if (this.timeLeft <= 0) return;

    const speed = 350;
    let velX = 0;
    let velY = 0;

    if (this.cursors.left.isDown) velX = -speed;
    else if (this.cursors.right.isDown) velX = speed;

    if (this.cursors.up.isDown) velY = -speed;
    else if (this.cursors.down.isDown) velY = speed;

    // Normalize diagonal movement
    if (velX !== 0 && velY !== 0) {
      velX *= 0.7071; // Math.SQRT1_2
      velY *= 0.7071;
    }

    this.player.setVelocity(velX, velY);
  }
}
