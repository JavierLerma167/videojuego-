// BovedaScene.js
class BovedaScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BovedaScene' });
    }

    create() {
        console.log("BovedaScene creada!");
        
        // Fondo
        this.add.rectangle(400, 300, 800, 600, 0x1a1a1a);
        
        // Suelo con patrón simple
        for (let x = 50; x < 750; x += 100) {
            for (let y = 50; y < 550; y += 100) {
                this.add.rectangle(x, y, 90, 90, 0x222222);
            }
        }
        
        // Jugador (cuadrado verde)
        this.player = this.add.rectangle(100, 100, 32, 32, 0x00FF00);
        
        // Habilitar física para el jugador
        this.physics.add.existing(this.player);
        this.player.body.setCollideWorldBounds(true);
        
        // Crear paredes simples
        this.createWalls();
        
        // Crear salida
        this.createExit();
        
        // Controles
        this.cursors = this.input.keyboard.createCursorKeys();
        
        // Tecla ESC para volver al menú
        this.escKey = this.input.keyboard.addKey('ESC');
        
        // UI simple
        this.createUI();
    }
    
    createWalls() {
        // Grupo de paredes
        this.walls = this.physics.add.staticGroup();
        
        // Paredes exteriores
        const wall1 = this.add.rectangle(25, 300, 50, 600, 0x8B4513);
        const wall2 = this.add.rectangle(775, 300, 50, 600, 0x8B4513);
        const wall3 = this.add.rectangle(400, 25, 800, 50, 0x8B4513);
        const wall4 = this.add.rectangle(400, 575, 800, 50, 0x8B4513);
        
        // Hacerlas físicas y estáticas
        [wall1, wall2, wall3, wall4].forEach(wall => {
            this.physics.add.existing(wall, true);
            this.physics.add.collider(this.player, wall);
        });
        
        // Paredes internas
        const internalWalls = [
            { x: 300, y: 200, width: 120, height: 30 },
            { x: 500, y: 400, width: 160, height: 40 }
        ];
        
        internalWalls.forEach(wallData => {
            const wall = this.add.rectangle(wallData.x, wallData.y, wallData.width, wallData.height, 0xA0522D);
            this.physics.add.existing(wall, true);
            this.physics.add.collider(this.player, wall);
        });
    }
    
    createExit() {
        // Zona de salida (rectángulo verde semitransparente)
        this.exitZone = this.add.rectangle(700, 300, 80, 120, 0x00FF00, 0.3);
        
        // Texto
        this.add.text(700, 300, 'SALIR\nAL\nMERCADO', {
            fontSize: '14px',
            fill: '#FFFFFF',
            align: 'center',
            backgroundColor: '#000000',
            padding: { x: 10, y: 5 }
        }).setOrigin(0.5);
        
        // Hacerla física
        this.physics.add.existing(this.exitZone, true);
        
        // Overlap para cambiar de escena
        this.physics.add.overlap(this.player, this.exitZone, () => {
            console.log("Yendo al Mercado...");
            this.scene.start('MercadoScene');
        });
    }
    
    createUI() {
        // Panel de información
        const uiBg = this.add.rectangle(100, 50, 250, 100, 0x000000, 0.7);
        
        this.add.text(30, 30, 'BÓVEDA 167', {
            fontSize: '20px',
            fill: '#8B0000',
            fontFamily: 'Courier New'
        });
        
        this.add.text(30, 60, 'Flechas: Moverse', {
            fontSize: '14px',
            fill: '#CCCCCC'
        });
        
        this.add.text(30, 80, 'ESC: Menú', {
            fontSize: '14px',
            fill: '#CCCCCC'
        });
    }
    
    update() {
        // Movimiento
        this.player.body.setVelocity(0);
        
        if (this.cursors.left.isDown) {
            this.player.body.setVelocityX(-200);
        } else if (this.cursors.right.isDown) {
            this.player.body.setVelocityX(200);
        }
        
        if (this.cursors.up.isDown) {
            this.player.body.setVelocityY(-200);
        } else if (this.cursors.down.isDown) {
            this.player.body.setVelocityY(200);
        }
        
        // Tecla ESC
        if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
            this.scene.start('MenuScene');
        }
    }
}