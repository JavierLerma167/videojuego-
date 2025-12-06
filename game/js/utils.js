// utils.js
class GameUtils {
    static createSimpleRect(scene, x, y, width, height, color, alpha = 1) {
        return scene.add.rectangle(x, y, width, height, color, alpha);
    }
    
    static createWall(scene, x, y, width, height) {
        const wall = scene.physics.add.staticSprite(x, y, null);
        wall.setSize(width, height);
        wall.setVisible(false); // Invisible, solo colisión
        
        // Visual placeholder
        scene.add.rectangle(x, y, width, height, GameConfig.colors.wall);
        return wall;
    }
    
    static createNPC(scene, x, y, name, color = GameConfig.colors.npc) {
        const npc = scene.add.rectangle(x, y, GameConfig.npcSize, GameConfig.npcSize, color);
        
        // Nombre encima
        scene.add.text(x, y - 20, name, {
            fontSize: '12px',
            fill: '#FFF',
            fontFamily: 'Courier New'
        }).setOrigin(0.5);
        
        return npc;
    }
    
    static createEnemy(scene, x, y, name) {
        const enemy = scene.physics.add.sprite(x, y, null);
        enemy.setSize(GameConfig.npcSize, GameConfig.npcSize);
        enemy.setTint(GameConfig.colors.enemy);
        enemy.setCollideWorldBounds(true);
        
        // Visual placeholder
        scene.add.rectangle(x, y, GameConfig.npcSize, GameConfig.npcSize, GameConfig.colors.enemy);
        
        // Nombre
        scene.add.text(x, y - 20, name, {
            fontSize: '10px',
            fill: '#FFF',
            fontFamily: 'Courier New'
        }).setOrigin(0.5);
        
        return enemy;
    }
    
    static createInteractiveZone(scene, x, y, width, height, label, color = GameConfig.colors.interactive) {
        const zone = scene.physics.add.staticSprite(x, y, null);
        zone.setSize(width, height);
        zone.setVisible(false);
        
        // Visual
        const visual = scene.add.rectangle(x, y, width, height, color, 0.3);
        
        // Texto
        scene.add.text(x, y, label, {
            fontSize: '12px',
            fill: '#FFF',
            fontFamily: 'Courier New',
            align: 'center',
            backgroundColor: '#000',
            padding: { x: 5, y: 3 }
        }).setOrigin(0.5);
        
        return { zone, visual };
    }
}