class CreditsScene extends Phaser.Scene {
    constructor() {
        super("CreditsScene");
    }

    create() {
        // Fondo
        const bg = this.add.rectangle(400, 300, 650, 450, 0x000000, 0.9);
        bg.setStrokeStyle(2, 0x8B0000);

        // Título
        this.add.text(400, 100, 'CRÉDITOS', {
            fontFamily: 'Courier New',
            fontSize: '36px',
            fill: '#FFD700',
            stroke: '#000',
            strokeThickness: 4
        }).setOrigin(0.5);

        // Créditos
        const credits = [
            'NUKLEAR',
            '',
            'DESARROLLADO POR:',
            'Francisco Javier Lerma Torres',
            'Jorge Ivan Platt Castañeda',
            '',
            'ARTE Y DISEÑO:',
            'Equipo de desarrollo',
            '',
            'MÚSICA:',
            'Ambientación post-apocalíptica',
            '',
            'AGRADECIMIENTOS ESPECIALES:',
            'A todos los sobrevivientes del yermo',
            '',
            '© 2025 - Bóveda 167'
        ];

        let y = 180;
        credits.forEach(line => {
            this.add.text(400, y, line, {
                fontFamily: 'Courier New',
                fontSize: line === 'NUKLEAR' ? '20px' : '16px',
                fill: line.includes('©') ? '#8B0000' : '#EEE',
                fontStyle: line === 'NUKLEAR' ? 'bold' : 'normal'
            }).setOrigin(0.5);
            y += 30;
        });

        // Botón volver
        const backButton = this.add.text(400, 500, '[ VOLVER ]', {
            fontFamily: 'Courier New',
            fontSize: '24px',
            fill: '#8B0000',
            stroke: '#000',
            strokeThickness: 3
        })
        .setOrigin(0.5)
        .setInteractive()
        .on('pointerover', () => backButton.setFill('#FF4500'))
        .on('pointerout', () => backButton.setFill('#8B0000'))
        .on('pointerdown', () => {
            this.scene.stop();
        });

        // Tecla ESC para volver
        this.input.keyboard.on('keydown-ESC', () => {
            this.scene.stop();
        });
    }
}