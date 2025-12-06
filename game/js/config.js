// config.js
const GameConfig = {
    // Tamaño del juego
    width: 800,
    height: 600,
    
    // Colores para placeholders
    colors: {
        player: 0x00FF00,      // Verde
        npc: 0xFFD700,         // Dorado
        enemy: 0xFF0000,       // Rojo
        wall: 0x8B4513,        // Marrón
        floor: 0x2F4F4F,       // Gris oscuro
        interactive: 0x00FF00, // Verde brillante
        uiBg: 0x000000,        // Negro
        text: 0xFFFFFF         // Blanco
    },
    
    // Velocidades
    playerSpeed: 150,
    enemySpeed: 50,
    
    // Tamaños
    tileSize: 32,
    playerSize: 24,
    npcSize: 28
};