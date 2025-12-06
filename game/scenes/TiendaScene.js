// TiendaScene.js - Versión simplificada
class TiendaScene extends Phaser.Scene {
    constructor() {
        super("TiendaScene");
    }

    create() {
        // Fondo simple
        this.add.rectangle(400, 300, 800, 600, 0x3A2F1B);
        
        // Paredes
        this.createWalls();
        
        // Jugador
        this.player = this.physics.add.sprite(100, 300, "player");
        this.player.setCollideWorldBounds(true);
        
        // Viejo Tuk (NPC simple)
        this.tuk = GameUtils.createNPC(this, 400, 200, 'VIEJO TUK');
        
        // Mostrador con items
        this.createShopCounter();
        
        // Zona de regreso
        this.createExit();
        
        // UI simple
        this.createUI();
        
        // Controles
        this.setupControls();
    }
    
    createWalls() {
        const walls = this.physics.add.staticGroup();
        
        // Límites simples
        const bounds = [
            { x: 50, y: 300, w: 100, h: 600 },
            { x: 750, y: 300, w: 100, h: 600 },
            { x: 400, y: 50, w: 800, h: 100 },
            { x: 400, y: 550, w: 800, h: 100 }
        ];
        
        bounds.forEach(bound => {
            GameUtils.createWall(this, bound.x, bound.y, bound.w, bound.h);
        });
    }
    
    createShopCounter() {
        // Mostrador simple
        this.add.rectangle(400, 400, 300, 40, 0x8B4513);
        this.add.text(400, 400, 'MERCADERÍA', {
            fontSize: '16px',
            fill: '#FFF'
        }).setOrigin(0.5);
        
        // Items simples (cuadrados)
        const items = [
            { x: 300, y: 350, name: 'FILTRO', color: 0x00FF00 },
            { x: 400, y: 350, name: 'ARMA', color: 0xFF0000 },
            { x: 500, y: 350, name: 'CURA', color: 0x0000FF }
        ];
        
        items.forEach(item => {
            this.add.rectangle(item.x, item.y, 40, 40, item.color);
            this.add.text(item.x, item.y, item.name, {
                fontSize: '10px',
                fill: '#FFF'
            }).setOrigin(0.5);
        });
    }
    
    createExit() {
        const exit = GameUtils.createInteractiveZone(this, 100, 500, 60, 100, 'VOLVER\nAL\nMERCADO');
        
        this.physics.add.overlap(this.player, exit.zone, () => {
            this.scene.start("MercadoScene");
        });
    }
    
    createUI() {
        // UI mínima
        const uiBg = this.add.rectangle(20, 20, 300, 100, 0x000000, 0.7)
            .setScrollFactor(0);
        
        this.add.text(30, 30, 'TIENDA DE TUK', {
            fontSize: '20px',
            fill: '#FFD700'
        }).setScrollFactor(0);
        
        this.add.text(30, 60, 'Habla con Tuk (cerca)', {
            fontSize: '12px',
            fill: '#FFF'
        }).setScrollFactor(0);
        
        this.add.text(30, 80, 'Verde: Volver al Mercado', {
            fontSize: '12px',
            fill: '#0F0'
        }).setScrollFactor(0);
    }
    
    setupControls() {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
            W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
            A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
            S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
            D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
            E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E)
        };
    }
    
    update() {
        // Movimiento básico (igual que BovedaScene)
        this.player.setVelocity(0);
        
        if (this.cursors.left.isDown || this.keys.A.isDown) {
            this.player.setVelocityX(-150);
        } else if (this.cursors.right.isDown || this.keys.D.isDown) {
            this.player.setVelocityX(150);
        }
        
        if (this.cursors.up.isDown || this.keys.W.isDown) {
            this.player.setVelocityY(-150);
        } else if (this.cursors.down.isDown || this.keys.S.isDown) {
            this.player.setVelocityY(150);
        }
        
        // Interacción simple con E
        if (Phaser.Input.Keyboard.JustDown(this.keys.E)) {
            const dist = Phaser.Math.Distance.Between(
                this.player.x, this.player.y,
                this.tuk.x, this.tuk.y
            );
            
            if (dist < 100) {
                const messages = [
                    "¿Necesitas algo?",
                    "El filtro cuesta 100 tuercas",
                    "Ten cuidado allá afuera"
                ];
                const randomMsg = messages[Math.floor(Math.random() * messages.length)];
                
                this.showMessage(randomMsg);
            }
        }
    }
    
    showMessage(text) {
        const msg = this.add.text(400, 100, text, {
            fontSize: '16px',
            fill: '#FFD700',
            backgroundColor: '#000',
            padding: { x: 10, y: 5 }
        }).setOrigin(0.5);
        
        this.time.delayedCall(2000, () => msg.destroy());
    }
}