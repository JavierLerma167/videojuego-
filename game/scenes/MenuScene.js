// MenuScene.js
class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    preload() {
        // No necesitamos cargar nada para empezar
        console.log("MenuScene cargando...");
    }

    create() {
        console.log("MenuScene creada!");
        
        // Fondo negro
        this.add.rectangle(400, 300, 800, 600, 0x000000);
        
        // Título grande
        this.add.text(400, 150, 'NUKLEAR', {
            fontSize: '64px',
            fill: '#8B0000',
            fontFamily: 'Courier New',
            stroke: '#000',
            strokeThickness: 6
        }).setOrigin(0.5);
        
        // Subtítulo
        this.add.text(400, 220, 'RPG Post-Apocalíptico', {
            fontSize: '24px',
            fill: '#CCCCCC'
        }).setOrigin(0.5);
        
        // Botón JUGAR (simple)
        const playButton = this.add.rectangle(400, 320, 200, 50, 0x8B0000);
        const playText = this.add.text(400, 320, '[ JUGAR ]', {
            fontSize: '24px',
            fill: '#FFFFFF'
        }).setOrigin(0.5);
        
        // Hacer el botón interactivo
        playButton.setInteractive({ useHandCursor: true });
        playButton.on('pointerover', () => {
            playButton.setFillStyle(0xFF0000);
        });
        playButton.on('pointerout', () => {
            playButton.setFillStyle(0x8B0000);
        });
        playButton.on('pointerdown', () => {
            console.log("Iniciando juego...");
            this.scene.start('BovedaScene');
        });
        
        // Botón SALIR
        const exitButton = this.add.rectangle(400, 400, 200, 50, 0x333333);
        const exitText = this.add.text(400, 400, '[ SALIR ]', {
            fontSize: '24px',
            fill: '#FFFFFF'
        }).setOrigin(0.5);
        
        exitButton.setInteractive({ useHandCursor: true });
        exitButton.on('pointerover', () => {
            exitButton.setFillStyle(0x555555);
        });
        exitButton.on('pointerout', () => {
            exitButton.setFillStyle(0x333333);
        });
        exitButton.on('pointerdown', () => {
            if (confirm('¿Salir del juego?')) {
                // window.close(); // No funciona en todos los navegadores
                console.log("Juego cerrado");
            }
        });
        
        // Instrucciones
        this.add.text(400, 500, 'Presiona ENTER para jugar rápidamente', {
            fontSize: '16px',
            fill: '#666666'
        }).setOrigin(0.5);
        
        // Tecla ENTER para jugar
        this.input.keyboard.on('keydown-ENTER', () => {
            this.scene.start('BovedaScene');
        });
    }
}