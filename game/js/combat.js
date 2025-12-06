// main.js
const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    pixelArt: true,
    physics: {
        default: "arcade",
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [
        MenuScene,
        BovedaScene,
        MercadoScene,
        TiendaScene,
        SaqueadoresScene,
        ConfigScene,
        CreditsScene
    ]
};

const game = new Phaser.Game(config);

// Activar modo debug si es necesario
window.debugMode = false;