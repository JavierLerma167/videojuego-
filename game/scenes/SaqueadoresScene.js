class SaqueadoresScene extends Phaser.Scene {
    constructor() {
        super("SaqueadoresScene");
    }

    preload() {
        console.log("Preload SaqueadoresScene ejecutado");
        
        // Intenta cargar JSON, si no existe usa fallback
        try {
            this.load.tilemapTiledJSON("mapa", "assets/maps/saqueadores.json");
            console.log("Intentando cargar saqueadores.json");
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
        console.log("Create SaqueadoresScene ejecutado");
        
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
            console.log("Creando Zona de Saqueadores simple");
            this.crearSaqueadoresSimple();
        } else {
            // Si el mapa cargó, configurar jugador y física
            this.configurarConMapaJSON(mapa);
        }
        
        // =============================================
        // 3. CREAR JUGADOR (SIEMPRE)
        // =============================================
        if (!this.player) {
            this.player = this.physics.add.sprite(200, 300, "player");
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
        // 6. ZONA DE REGRESO AL MERCADO
        // =============================================
        this.crearZonaRegreso();
        
        // =============================================
        // 7. CREAR BANDIDOS (ENEMIGOS)
        // =============================================
        this.crearBandidos();
        
        // =============================================
        // 8. UI Y MENSAJES
        // =============================================
        this.crearUI(mapaCargado);
        
        // =============================================
        // 9. EFECTOS DE AMBIENTE PELIGROSO
        // =============================================
        this.crearAmbientePeligroso();
        
        // =============================================
        // 10. TECLA ESC
        // =============================================
        this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.escCooldown = false;
        
        console.log("✅ Escena Saqueadores lista");
    }
    
    crearSaqueadoresSimple() {
        // Fondo de zona peligrosa
        this.add.rectangle(400, 300, 800, 600, 0x2F1B1B); // Rojo oscuro
        
        // Suelo roto/destruido
        for (let x = 0; x < 800; x += 60) {
            for (let y = 0; y < 600; y += 60) {
                const colors = [0x8B0000, 0xA52A2A, 0x800000, 0xB22222];
                const color = colors[Math.floor(Math.random() * colors.length)];
                this.add.rectangle(x + 30, y + 30, 56, 56, color);
                
                // Agregar grietas aleatorias
                if (Math.random() > 0.7) {
                    this.add.line(x + 30, y + 30, 0, 0, 
                        Phaser.Math.Between(-20, 20), 
                        Phaser.Math.Between(-20, 20), 
                        0x000000).setLineWidth(2);
                }
            }
        }
        
        // Paredes/estructuras destruidas con colisiones
        const walls = this.physics.add.staticGroup();
        
        // Límites de la zona
        walls.create(50, 300, null).setSize(100, 600);
        walls.create(750, 300, null).setSize(100, 600);
        walls.create(400, 50, null).setSize(800, 100);
        walls.create(400, 550, null).setSize(800, 100);
        
        // Escombros y obstáculos
        const escombros = [
            { x: 200, y: 200, w: 100, h: 40, color: 0x696969, name: "RUBBLE" },
            { x: 400, y: 150, w: 120, h: 60, color: 0x808080, name: "WRECK" },
            { x: 600, y: 200, w: 80, h: 50, color: 0x696969, name: "DEBRIS" },
            { x: 300, y: 400, w: 150, h: 40, color: 0x808080, name: "RUINS" },
            { x: 500, y: 350, w: 90, h: 70, color: 0x696969, name: "CRASH" },
            { x: 150, y: 450, w: 70, h: 60, color: 0x808080, name: "SCRAP" }
        ];
        
        escombros.forEach(escombro => {
            // Obstáculo físico (con colisión)
            const wall = walls.create(escombro.x, escombro.y, null);
            wall.setSize(escombro.w, escombro.h);
            
            // Visual del escombro
            this.add.rectangle(escombro.x, escombro.y, escombro.w, escombro.h, escombro.color);
            this.add.text(escombro.x, escombro.y, escombro.name, {
                fontSize: '10px',
                fill: '#FFF',
                fontFamily: 'Courier New'
            }).setOrigin(0.5);
        });
        
        // Vehículos destruidos (decoración)
        const vehiculos = [
            { x: 250, y: 300, w: 120, h: 60, color: 0x8B0000, name: "CAR" },
            { x: 550, y: 450, w: 140, h: 70, color: 0x2F4F4F, name: "TRUCK" }
        ];
        
        vehiculos.forEach(vehiculo => {
            // Cuerpo del vehículo
            this.add.rectangle(vehiculo.x, vehiculo.y, vehiculo.w, vehiculo.h, vehiculo.color);
            
            // Ventanas rotas
            this.add.rectangle(vehiculo.x - 30, vehiculo.y - 10, 40, 30, 0x87CEEB, 0.5);
            this.add.rectangle(vehiculo.x + 30, vehiculo.y - 10, 40, 30, 0x87CEEB, 0.5);
            
            // Nombre
            this.add.text(vehiculo.x, vehiculo.y, vehiculo.name, {
                fontSize: '12px',
                fill: '#FFF',
                fontFamily: 'Courier New'
            }).setOrigin(0.5);
            
            // Humo (efecto)
            const humo = this.add.ellipse(vehiculo.x, vehiculo.y - 40, 60, 30, 0x696969, 0.5);
        });
        
        // Crear jugador
        this.player = this.physics.add.sprite(200, 300, "player");
        this.player.setCollideWorldBounds(true);
        this.player.setScale(1.5);
        
        // Colisiones jugador-paredes
        this.physics.add.collider(this.player, walls);
    }
    
    configurarConMapaJSON(mapa) {
        // Configurar jugador si no existe
        if (!this.player) {
            this.player = this.physics.add.sprite(200, 300, "player");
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
    
    crearZonaRegreso() {
        // Zona para regresar al Mercado (esquina inferior izquierda)
        this.regresoZone = this.physics.add.staticSprite(50, 500, null);
        this.regresoZone.setSize(60, 100);
        
        // Indicador visual REGRESO
        const regresoGraphics = this.add.graphics();
        regresoGraphics.fillStyle(0x00FF00, 0.5); // Verde
        regresoGraphics.fillRect(20, 450, 60, 100);
        
        this.add.text(50, 500, 'VOLVER\nAL\nMERCADO', {
            fontSize: '14px',
            fill: '#0F0',
            fontFamily: 'Courier New',
            align: 'center',
            backgroundColor: '#000',
            padding: { x: 10, y: 5 },
            stroke: '#000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        this.physics.add.overlap(this.player, this.regresoZone, () => {
            this.scene.start("MercadoScene");
        });
    }
    
    crearBandidos() {
        // Grupo de bandidos
        this.bandidos = this.physics.add.group();
        
        // Posiciones de bandidos
        const bandidoPositions = [
            { x: 400, y: 200 },
            { x: 600, y: 350 },
            { x: 300, y: 450 },
            { x: 700, y: 150 },
            { x: 200, y: 100 },
            { x: 500, y: 500 }
        ];
        
        bandidoPositions.forEach((pos, index) => {
            // Crear bandido (usando sprite de jugador como placeholder)
            const bandido = this.bandidos.create(pos.x, pos.y, 'player');
            bandido.setTint(0xFF0000); // Rojo
            bandido.setScale(1.5);
            bandido.setCollideWorldBounds(true);
            bandido.setImmovable(true);
            
            // Nombre/identificador
            this.add.text(pos.x, pos.y - 30, `Bandido ${index + 1}`, {
                fontSize: '10px',
                fill: '#FF0000',
                fontFamily: 'Courier New'
            }).setOrigin(0.5);
            
            // Configurar colisiones con jugador
            this.physics.add.collider(this.player, bandido);
            
            // Propiedades del bandido
            bandido.alert = false;
            bandido.detectionRange = 150;
            bandido.speed = 50;
        });
        
        // Timer para movimiento aleatorio de bandidos
        this.time.addEvent({
            delay: 2000,
            callback: () => this.moverBandidos(),
            loop: true
        });
        
        // Timer para verificar detección del jugador
        this.time.addEvent({
            delay: 500,
            callback: () => this.detectarJugador(),
            loop: true
        });
    }
    
    moverBandidos() {
        // Movimiento aleatorio de bandidos
        this.bandidos.getChildren().forEach(bandido => {
            if (!bandido.alert) { // Solo se mueven si no están alerta
                const randomX = Phaser.Math.Between(-50, 50);
                const randomY = Phaser.Math.Between(-50, 50);
                
                bandido.x += randomX;
                bandido.y += randomY;
                
                // Mantener dentro de límites
                bandido.x = Phaser.Math.Clamp(bandido.x, 100, 700);
                bandido.y = Phaser.Math.Clamp(bandido.y, 100, 500);
            }
        });
    }
    
    detectarJugador() {
        // Verificar si algún bandido detecta al jugador
        this.bandidos.getChildren().forEach(bandido => {
            const distancia = Phaser.Math.Distance.Between(
                this.player.x, this.player.y,
                bandido.x, bandido.y
            );
            
            if (distancia < bandido.detectionRange) {
                // Bandido detecta al jugador
                if (!bandido.alert) {
                    bandido.alert = true;
                    bandido.setTint(0xFF4500); // Cambiar a naranja (alerta)
                    
                    // Mostrar indicador de alerta
                    const alerta = this.add.text(bandido.x, bandido.y - 50, '!', {
                        fontSize: '24px',
                        fill: '#FF0000',
                        fontFamily: 'Courier New',
                        stroke: '#000',
                        strokeThickness: 3
                    }).setOrigin(0.5);
                    
                    // Eliminar indicador después de 1 segundo
                    this.time.delayedCall(1000, () => {
                        alerta.destroy();
                    });
                }
                
                // Perseguir al jugador si está alerta
                if (bandido.alert) {
                    const angle = Phaser.Math.Angle.Between(
                        bandido.x, bandido.y,
                        this.player.x, this.player.y
                    );
                    
                    bandido.x += Math.cos(angle) * bandido.speed;
                    bandido.y += Math.sin(angle) * bandido.speed;
                }
            } else {
                // Perder alerta si el jugador se aleja
                if (bandido.alert) {
                    bandido.alert = false;
                    bandido.setTint(0xFF0000); // Volver a rojo normal
                }
            }
        });
    }
    
    crearUI(mapaCargado) {
        // =============================================
        // PANEL DE PELIGRO (ESQUINA SUPERIOR IZQUIERDA)
        // =============================================
        const uiBg = this.add.rectangle(20, 20, 350, 180, 0x000000, 0.7);
        uiBg.setScrollFactor(0);
        
        // Título con advertencia
        this.add.text(30, 30, '⚠️ ZONA DE SAQUEADORES ⚠️', {
            fontSize: '24px',
            fill: '#FF0000',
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
        
        // Advertencia
        this.add.text(30, 90, '¡EXTREMA PRECAUCIÓN!', {
            fontSize: '16px',
            fill: '#FF4500',
            fontFamily: 'Courier New',
            fontStyle: 'italic'
        }).setScrollFactor(0);
        
        // Descripción
        this.add.text(30, 115, 'Bandidos merodean esta zona', {
            fontSize: '12px',
            fill: '#FFD700'
        }).setScrollFactor(0);
        
        // Contador de bandidos
        this.bandidoCountText = this.add.text(30, 135, `Bandidos activos: ${this.bandidos?.getChildren().length || 6}`, {
            fontSize: '12px',
            fill: '#FF0000'
        }).setScrollFactor(0);
        
        // Controles
        this.add.text(30, 155, 'Flechas/WASD: Moverse | ESC: Menú', {
            fontSize: '12px',
            fill: '#CCC'
        }).setScrollFactor(0);
        
        // Zona segura
        this.add.text(30, 175, 'Verde: Regresar al Mercado', {
            fontSize: '12px',
            fill: '#0F0'
        }).setScrollFactor(0);
        
        // =============================================
        // INDICADOR DE PELIGRO (CENTRO SUPERIOR)
        // =============================================
        const peligroBg = this.add.rectangle(400, 50, 400, 40, 0x8B0000, 0.7)
            .setScrollFactor(0);
        
        this.peligroText = this.add.text(400, 50, '¡PELIGRO INMINENTE!', {
            fontSize: '20px',
            fill: '#FFFFFF',
            fontFamily: 'Courier New',
            stroke: '#000',
            strokeThickness: 3
        })
        .setOrigin(0.5)
        .setScrollFactor(0);
        
        // Efecto de parpadeo para el texto de peligro
        this.time.addEvent({
            delay: 1000,
            callback: () => {
                if (this.peligroText) {
                    this.peligroText.setVisible(!this.peligroText.visible);
                }
            },
            loop: true
        });
        
        // =============================================
        // PANEL DE CONSEJOS (ESQUINA INFERIOR DERECHA)
        // =============================================
        const consejosBg = this.add.rectangle(780, 580, 250, 100, 0x000000, 0.7)
            .setOrigin(1, 1)
            .setScrollFactor(0);
        
        this.add.text(780, 510, 'CONSEJOS DE SUPERVIVENCIA:', {
            fontSize: '14px',
            fill: '#FFD700',
            align: 'right'
        })
        .setOrigin(1, 0)
        .setScrollFactor(0);
        
        this.add.text(780, 530, '• Evita a los bandidos', {
            fontSize: '12px',
            fill: '#FF4500',
            align: 'right'
        })
        .setOrigin(1, 0)
        .setScrollFactor(0);
        
        this.add.text(780, 550, '• Usa el sigilo', {
            fontSize: '12px',
            fill: '#FF4500',
            align: 'right'
        })
        .setOrigin(1, 0)
        .setScrollFactor(0);
        
        this.add.text(780, 570, '• Escapa por la zona verde', {
            fontSize: '12px',
            fill: '#0F0',
            align: 'right'
        })
        .setOrigin(1, 0)
        .setScrollFactor(0);
    }
    
    crearAmbientePeligroso() {
        // Efectos de partículas rojas (sangre/polvo)
        const particulas = this.add.particles('player');
        
        this.emitter = particulas.createEmitter({
            x: { min: 0, max: 800 },
            y: { min: 0, max: 600 },
            speed: { min: 20, max: 50 },
            scale: { start: 0.1, end: 0 },
            alpha: { start: 0.5, end: 0 },
            blendMode: 'ADD',
            tint: 0xFF0000,
            frequency: 150,
            lifespan: 2000
        });
        
        // Sonido ambiente (placeholder visual)
        this.add.text(20, 570, '🔇 Ambiente tenso', {
            fontSize: '10px',
            fill: '#888',
            fontStyle: 'italic'
        }).setScrollFactor(0);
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
        // ACTUALIZAR CONTADOR DE BANDIDOS
        // =============================================
        if (this.bandidoCountText && this.bandidos) {
            const bandidosCerca = this.bandidos.getChildren().filter(bandido => 
                Phaser.Math.Distance.Between(this.player.x, this.player.y, bandido.x, bandido.y) < 200
            ).length;
            
            this.bandidoCountText.setText(`Bandidos: ${this.bandidos.getChildren().length} (cercanos: ${bandidosCerca})`);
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
        // DETECCIÓN DE PELIGRO INMINENTE
        // =============================================
        if (this.bandidos) {
            const bandidosMuyCerca = this.bandidos.getChildren().filter(bandido => 
                Phaser.Math.Distance.Between(this.player.x, this.player.y, bandido.x, bandido.y) < 80
            ).length;
            
            if (bandidosMuyCerca > 0 && this.peligroText) {
                this.peligroText.setText(`¡${bandidosMuyCerca} BANDIDO(S) CERCA!`);
                this.peligroText.setFill('#FF0000');
                
                // Intensificar partículas
                if (this.emitter) {
                    this.emitter.setFrequency(50);
                }
            } else if (this.peligroText) {
                this.peligroText.setText('¡PELIGRO INMINENTE!');
                this.peligroText.setFill('#FFFFFF');
                
                // Partículas normales
                if (this.emitter) {
                    this.emitter.setFrequency(150);
                }
            }
        }
        
        // =============================================
        // DEBUG INFO
        // =============================================
        if (window.debugMode) {
            const debugInfo = document.getElementById('debug-info');
            if (debugInfo && this.bandidos) {
                const bandidosAlerta = this.bandidos.getChildren().filter(b => b.alert).length;
                
                debugInfo.innerHTML = 
                    `Saqueadores | Pos: ${Math.round(this.player.x)}, ${Math.round(this.player.y)} | ` +
                    `Bandidos alerta: ${bandidosAlerta}/${this.bandidos.getChildren().length} | ` +
                    `Dist a salida: ${Math.round(Phaser.Math.Distance.Between(this.player.x, this.player.y, 50, 500))}px`;
            }
        }
    }
}