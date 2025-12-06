class MercadoScene extends Phaser.Scene {
    constructor() {
        super("MercadoScene");
    }

    preload() {
        console.log("Preload MercadoScene ejecutado");
        
        // Intenta cargar JSON, si no existe usa fallback
        try {
            this.load.tilemapTiledJSON("mapa", "assets/maps/mercado_chatarra.json");
            console.log("Intentando cargar mercado_chatarra.json");
        } catch (e) {
            console.log("No se pudo cargar JSON, usando modo simple");
        }
        
        // Cargar jugador SIEMPRE
        this.load.spritesheet("player", "assets/sprites/synth 1.png", {
            frameWidth: 32,
            frameHeight: 32
        });
    }

    create() {
        console.log("Create MercadoScene ejecutado");
        
        // =============================================
        // 1. INTENTAR CARGAR MAPA DESDE JSON
        // =============================================
        let mapaCargado = false;
        let mapa = null;
        
        try {
            mapa = this.make.tilemap({ key: "mapa" });
            console.log("Mapa JSON cargado:", mapa);
            
            if (mapa) {
                // Verificar tilesets
                console.log("Tilesets en mapa:", mapa.tilesets);
                
                if (mapa.tilesets && mapa.tilesets.length > 0) {
                    // Cargar tilesets
                    const tilesets = [];
                    mapa.tilesets.forEach(tileset => {
                        console.log(`Procesando tileset: ${tileset.name}`);
                        const ts = mapa.addTilesetImage(tileset.name);
                        if (ts) tilesets.push(ts);
                    });
                    
                    if (tilesets.length > 0) {
                        // Crear capas
                        mapa.layers.forEach(layer => {
                            if (layer.type === "tilelayer") {
                                const capa = mapa.createLayer(layer.name, tilesets, 0, 0);
                                console.log(`Capa creada: ${layer.name}`, capa);
                                
                                // Configurar colisiones si es pared
                                if (layer.name.toLowerCase().includes("pared") || 
                                    layer.name.toLowerCase().includes("wall") ||
                                    layer.name.toLowerCase().includes("muro")) {
                                    if (capa) {
                                        capa.setCollisionByExclusion([-1]);
                                        console.log(`  ✓ Colisiones activadas para ${layer.name}`);
                                    }
                                }
                            }
                        });
                        
                        mapaCargado = true;
                        console.log("✅ Mapa JSON cargado correctamente");
                    }
                }
            }
        } catch (error) {
            console.error("❌ Error al cargar JSON:", error);
            mapaCargado = false;
        }
        
        // =============================================
        // 2. SI EL JSON NO CARGA, CREAR MAPA SIMPLE
        // =============================================
        if (!mapaCargado) {
            console.log("Creando Mercado Chatarra simple");
            this.crearMercadoSimple();
        } else {
            // Si el mapa cargó, configurar jugador y física
            this.configurarConMapaJSON(mapa);
        }
        
        // =============================================
        // 3. CREAR JUGADOR (SIEMPRE)
        // =============================================
        if (!this.player) {
            this.player = this.physics.add.sprite(400, 300, "player");
            this.player.setCollideWorldBounds(true);
            this.player.setScale(1.5);
        }
        
        // =============================================
        // 4. ANIMACIONES
        // =============================================
        this.crearAnimaciones();
        
        // =============================================
        // 5. CONTROLES
        // =============================================
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
            W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
            A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
            S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
            D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
        };
        
        // =============================================
        // 6. ZONAS DE TRANSICIÓN (Tienda y Saqueadores)
        // =============================================
        this.crearZonasTransicion();
        
        // =============================================
        // 7. UI Y MENSAJES
        // =============================================
        this.crearUI(mapaCargado);
        
        // =============================================
        // 8. TECLA ESC
        // =============================================
        this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.escCooldown = false;
        
        console.log("✅ Escena Mercado lista");
    }
    
    crearMercadoSimple() {
        // Fondo del mercado
        this.add.rectangle(400, 300, 800, 600, 0x2F4F4F); // Fondo oscuro tipo desierto
        
        // Suelo de tierra/grava del mercado
        for (let x = 0; x < 800; x += 60) {
            for (let y = 0; y < 600; y += 60) {
                const color = Phaser.Math.Between(0x8B4513, 0xA0522D); // Variedad de marrones
                this.add.rectangle(x + 30, y + 30, 56, 56, color);
            }
        }
        
        // Paredes/limites del mercado con colisiones
        const walls = this.physics.add.staticGroup();
        
        // Límites del mercado (exteriores)
        walls.create(50, 300, null).setSize(100, 600);  // Pared Oeste
        walls.create(750, 300, null).setSize(100, 600); // Pared Este
        walls.create(400, 50, null).setSize(800, 100);  // Pared Norte
        walls.create(400, 550, null).setSize(800, 100); // Pared Sur
        
        // Puestos del mercado (obstáculos)
        const puestos = [
            { x: 200, y: 200, w: 80, h: 60, color: 0x8B4513, name: "CHATARRA" },
            { x: 350, y: 200, w: 80, h: 60, color: 0xA0522D, name: "ARMAS" },
            { x: 500, y: 200, w: 80, h: 60, color: 0x8B4513, name: "COMIDA" },
            { x: 650, y: 200, w: 80, h: 60, color: 0xA0522D, name: "MEDICINA" },
            { x: 200, y: 400, w: 80, h: 60, color: 0x8B4513, name: "ROPA" },
            { x: 350, y: 400, w: 80, h: 60, color: 0xA0522D, name: "HERRAM." },
            { x: 500, y: 400, w: 80, h: 60, color: 0x8B4513, name: "COMBUST." },
            { x: 650, y: 400, w: 80, h: 60, color: 0xA0522D, name: "AGUA" }
        ];
        
        puestos.forEach(puesto => {
            // Puesto físico (con colisión)
            const wall = walls.create(puesto.x, puesto.y, null);
            wall.setSize(puesto.w, puesto.h);
            
            // Visual del puesto
            this.add.rectangle(puesto.x, puesto.y, puesto.w - 10, puesto.h - 10, puesto.color);
            this.add.text(puesto.x, puesto.y, puesto.name, {
                fontSize: '10px',
                fill: '#FFF',
                fontFamily: 'Courier New'
            }).setOrigin(0.5);
            
            // Sombra del puesto
            this.add.rectangle(puesto.x + 4, puesto.y + 4, puesto.w - 10, puesto.h - 10, 0x000000, 0.3);
        });
        
        // Carpas/toldos
        const carpas = [
            { x: 150, y: 150, w: 120, h: 80, color: 0x8B0000 },
            { x: 450, y: 150, w: 120, h: 80, color: 0x006400 },
            { x: 150, y: 450, w: 120, h: 80, color: 0x4B0082 },
            { x: 450, y: 450, w: 120, h: 80, color: 0x8B4513 }
        ];
        
        carpas.forEach(carpa => {
            // Toldo triangular
            const toldo = this.add.triangle(
                carpa.x, carpa.y - 20,
                0, 40,           // punto 1
                carpa.w/2, 0,    // punto 2 (pico)
                carpa.w, 40,     // punto 3
                carpa.color,     // color
                0.7              // alpha
            );
            
            // Postes
            this.add.rectangle(carpa.x - carpa.w/4, carpa.y + 20, 10, 60, 0x8B4513);
            this.add.rectangle(carpa.x + carpa.w/4, carpa.y + 20, 10, 60, 0x8B4513);
        });
        
        // Crear jugador
        this.player = this.physics.add.sprite(400, 300, "player");
        this.player.setCollideWorldBounds(true);
        this.player.setScale(1.5);
        
        // Colisiones jugador-paredes
        this.physics.add.collider(this.player, walls);
        
        // Viejo Tuk (NPC)
        const tuk = this.add.sprite(400, 150, 'player');
        tuk.setTint(0xFFD700); // Dorado
        tuk.setScale(2.0);
        
        this.add.text(400, 180, 'VIEJO TUK', {
            fontSize: '16px',
            fill: '#FFD700',
            fontFamily: 'Courier New',
            stroke: '#000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        this.add.text(400, 200, '"¿Qué necesitas, sobreviviente?"', {
            fontSize: '12px',
            fill: '#FFF',
            fontFamily: 'Courier New',
            fontStyle: 'italic',
            backgroundColor: '#000',
            padding: { x: 5, y: 2 }
        }).setOrigin(0.5);
        
        // Fogatas/iluminación
        const fogata = this.add.circle(100, 500, 25, 0xFF4500);
        fogata.setAlpha(0.6);
        
        const fogata2 = this.add.circle(700, 500, 25, 0xFF4500);
        fogata2.setAlpha(0.6);
    }
    
    configurarConMapaJSON(mapa) {
        // Configurar jugador si no existe
        if (!this.player) {
            this.player = this.physics.add.sprite(400, 300, "player");
            this.player.setScale(1.5);
        }
        
        // Configurar colisiones con capas de paredes
        mapa.layers.forEach(layer => {
            if (layer.type === "tilelayer") {
                const capa = mapa.getLayer(layer.name).tilemapLayer;
                if (capa && (layer.name.toLowerCase().includes("pared") || 
                            layer.name.toLowerCase().includes("wall"))) {
                    this.physics.add.collider(this.player, capa);
                }
            }
        });
        
        // Configurar cámara si el mapa es grande
        if (mapa.widthInPixels > 800 || mapa.heightInPixels > 600) {
            this.cameras.main.setBounds(0, 0, mapa.widthInPixels, mapa.heightInPixels);
            this.cameras.main.startFollow(this.player);
            this.cameras.main.setZoom(1.0);
        }
    }
    
    crearZonasTransicion() {
        // =============================================
        // ZONA A TIENDA (IZQUIERDA - AMARILLA)
        // =============================================
        this.tiendaZone = this.physics.add.staticSprite(100, 300, null);
        this.tiendaZone.setSize(60, 100);
        
        // Indicador visual TIENDA
        const tiendaGraphics = this.add.graphics();
        tiendaGraphics.fillStyle(0xFFFF00, 0.5); // Amarillo
        tiendaGraphics.fillRect(70, 250, 60, 100);
        
        this.add.text(100, 300, 'TIENDA\nDE\nTUK', {
            fontSize: '14px',
            fill: '#FF0',
            fontFamily: 'Courier New',
            align: 'center',
            backgroundColor: '#000',
            padding: { x: 10, y: 5 },
            stroke: '#000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        this.physics.add.overlap(this.player, this.tiendaZone, () => {
            this.scene.start("TiendaScene");
        });
        
        // =============================================
        // ZONA A SAQUEADORES (DERECHA - NARANJA)
        // =============================================
        this.saqueadoresZone = this.physics.add.staticSprite(700, 300, null);
        this.saqueadoresZone.setSize(60, 100);
        
        // Indicador visual SAQUEADORES
        const saqueadoresGraphics = this.add.graphics();
        saqueadoresGraphics.fillStyle(0xFF4500, 0.5); // Naranja
        saqueadoresGraphics.fillRect(670, 250, 60, 100);
        
        this.add.text(700, 300, 'ZONA\nSAQUEADORES', {
            fontSize: '12px',
            fill: '#FF4500',
            fontFamily: 'Courier New',
            align: 'center',
            backgroundColor: '#000',
            padding: { x: 10, y: 5 },
            stroke: '#000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        this.physics.add.overlap(this.player, this.saqueadoresZone, () => {
            this.scene.start("SaqueadoresScene");
        });
    }
    
    crearUI(mapaCargado) {
        // =============================================
        // PANEL DE INFORMACIÓN (ESQUINA SUPERIOR IZQUIERDA)
        // =============================================
        const uiBg = this.add.rectangle(20, 20, 350, 160, 0x000000, 0.7);
        uiBg.setScrollFactor(0);
        
        // Título
        this.add.text(30, 30, 'MERCADO CHATARRA', {
            fontSize: '28px',
            fill: '#8B0000',
            fontFamily: 'Courier New',
            stroke: '#000',
            strokeThickness: 3
        }).setScrollFactor(0);
        
        // Estado de carga
        this.add.text(30, 65, mapaCargado ? '✅ MAPA JSON CARGADO' : '⚠️ MODO SIMPLE ACTIVADO', {
            fontSize: '14px',
            fill: mapaCargado ? '#0F0' : '#FFA500',
            fontFamily: 'Courier New'
        }).setScrollFactor(0);
        
        // Descripción atmosférica
        this.add.text(30, 90, 'Nadie confía en nadie aquí...', {
            fontSize: '12px',
            fill: '#FFD700',
            fontStyle: 'italic'
        }).setScrollFactor(0);
        
        // Zonas disponibles
        this.add.text(30, 110, 'Amarillo: Tienda de Tuk', {
            fontSize: '12px',
            fill: '#FF0'
        }).setScrollFactor(0);
        
        this.add.text(30, 130, 'Naranja: Zona de Saqueadores', {
            fontSize: '12px',
            fill: '#FF4500'
        }).setScrollFactor(0);
        
        // Controles
        this.add.text(30, 150, 'ESC: Menú | Habla con los NPCs', {
            fontSize: '12px',
            fill: '#CCC'
        }).setScrollFactor(0);
        
        // =============================================
        // PANEL DE DESTINOS (ESQUINA INFERIOR DERECHA)
        // =============================================
        const transBg = this.add.rectangle(780, 580, 200, 80, 0x000000, 0.7)
            .setOrigin(1, 1)
            .setScrollFactor(0);
        
        this.add.text(780, 530, 'DESTINOS DISPONIBLES:', {
            fontSize: '14px',
            fill: '#FFD700',
            align: 'right'
        })
        .setOrigin(1, 0)
        .setScrollFactor(0);
        
        this.add.text(780, 550, '• Tienda de Viejo Tuk', {
            fontSize: '12px',
            fill: '#FF0',
            align: 'right'
        })
        .setOrigin(1, 0)
        .setScrollFactor(0);
        
        this.add.text(780, 570, '• Zona de Saqueadores', {
            fontSize: '12px',
            fill: '#FF4500',
            align: 'right'
        })
        .setOrigin(1, 0)
        .setScrollFactor(0);
        
        // =============================================
        // MENSAJE DE MISIÓN (CENTRO SUPERIOR)
        // =============================================
        const misionBg = this.add.rectangle(400, 50, 400, 40, 0x000000, 0.7)
            .setScrollFactor(0);
        
        this.add.text(400, 50, 'OBJETIVO: Encontrar el filtro de aire', {
            fontSize: '14px',
            fill: '#0F0',
            fontFamily: 'Courier New'
        })
        .setOrigin(0.5)
        .setScrollFactor(0);
    }
    
    crearAnimaciones() {
        // Crear animaciones solo si no existen
        if (!this.anims.exists('idle')) {
            this.anims.create({
                key: 'idle',
                frames: this.anims.generateFrameNumbers('player', { start: 0, end: 0 }),
                frameRate: 10,
                repeat: -1
            });
            
            this.anims.create({
                key: 'walk_down',
                frames: this.anims.generateFrameNumbers('player', { start: 0, end: 3 }),
                frameRate: 10,
                repeat: -1
            });
            
            this.anims.create({
                key: 'walk_up',
                frames: this.anims.generateFrameNumbers('player', { start: 4, end: 7 }),
                frameRate: 10,
                repeat: -1
            });
            
            this.anims.create({
                key: 'walk_left',
                frames: this.anims.generateFrameNumbers('player', { start: 8, end: 11 }),
                frameRate: 10,
                repeat: -1
            });
            
            this.anims.create({
                key: 'walk_right',
                frames: this.anims.generateFrameNumbers('player', { start: 12, end: 15 }),
                frameRate: 10,
                repeat: -1
            });
        }
        
        // Iniciar con animación idle
        if (this.player) {
            this.player.anims.play('idle');
        }
    }
    
    update() {
        // =============================================
        // CONTROL ESC PARA MENÚ
        // =============================================
        if (Phaser.Input.Keyboard.JustDown(this.escKey) && !this.escCooldown) {
            this.escCooldown = true;
            if (confirm('¿Volver al menú principal?\nEl progreso no se guardará.')) {
                this.scene.start('MenuScene');
            }
            this.time.delayedCall(500, () => {
                this.escCooldown = false;
            });
        }
        
        // =============================================
        // MOVIMIENTO DEL JUGADOR
        // =============================================
        this.player.setVelocity(0);
        
        let moving = false;
        let direction = 'idle';
        const speed = 150;
        
        // Movimiento horizontal
        if (this.cursors.left.isDown || this.keys.A.isDown) {
            this.player.setVelocityX(-speed);
            moving = true;
            direction = 'left';
        } else if (this.cursors.right.isDown || this.keys.D.isDown) {
            this.player.setVelocityX(speed);
            moving = true;
            direction = 'right';
        }
        
        // Movimiento vertical
        if (this.cursors.up.isDown || this.keys.W.isDown) {
            this.player.setVelocityY(-speed);
            moving = true;
            direction = 'up';
        } else if (this.cursors.down.isDown || this.keys.S.isDown) {
            this.player.setVelocityY(speed);
            moving = true;
            direction = 'down';
        }
        
        // Ajuste para movimiento diagonal
        if (this.player.body.velocity.x !== 0 && this.player.body.velocity.y !== 0) {
            this.player.body.velocity.normalize().scale(speed);
        }
        
        // =============================================
        // ANIMACIONES
        // =============================================
        if (moving) {
            switch(direction) {
                case 'left':
                    this.player.anims.play('walk_left', true);
                    break;
                case 'right':
                    this.player.anims.play('walk_right', true);
                    break;
                case 'up':
                    this.player.anims.play('walk_up', true);
                    break;
                case 'down':
                    this.player.anims.play('walk_down', true);
                    break;
            }
        } else {
            this.player.anims.play('idle', true);
        }
        
        // =============================================
        // DETECCIÓN DE PROXIMIDAD (DEBUG)
        // =============================================
        if (window.debugMode) {
            const cercaTienda = Phaser.Math.Distance.Between(this.player.x, this.player.y, 100, 300) < 100;
            const cercaSaqueadores = Phaser.Math.Distance.Between(this.player.x, this.player.y, 700, 300) < 100;
            
            const debugInfo = document.getElementById('debug-info');
            if (debugInfo) {
                debugInfo.innerHTML = 
                    `Mercado | Pos: ${Math.round(this.player.x)}, ${Math.round(this.player.y)} | ` +
                    `Tienda: ${cercaTienda ? 'CERCA' : 'lejos'} | ` +
                    `Saqueadores: ${cercaSaqueadores ? 'CERCA' : 'lejos'}`;
            }
        }
    }
}