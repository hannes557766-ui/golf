import * as THREE from 'three';
import { Scene } from './game/Scene.js';
import { Physics } from './game/Physics.js';
import { Ball } from './game/Ball.js';
import { Track } from './game/Track.js';
import { Camera } from './game/Camera.js';
import { Input } from './game/Input.js';
import { GameManager } from './game/GameManager.js';
import { AimHelper } from './game/AimHelper.js';
import { AudioManager } from './audio/AudioManager.js';
import { Menu } from './ui/Menu.js';
import { Settings } from './ui/Settings.js';
import { HUD } from './ui/HUD.js';

class Game {
    constructor() {
        this.scene = new Scene();
        this.physics = new Physics();
        this.camera = new Camera();
        this.gameManager = new GameManager();
        this.hud = new HUD();
        this.audio = new AudioManager(this.camera.camera);

        this.ball = new Ball(this.scene.scene, this.physics.world, this.physics.ballMaterial);
        this.track = new Track(this.scene.scene, this.physics.world, this.physics.groundMaterial);
        this.aimHelper = new AimHelper(this.scene.scene);

        this.input = new Input(this.scene.renderer.domElement, (impulse) => this.shoot(impulse));

        this.initUI();
        this.setupLevel();
        this.animate();
    }

    initUI() {
        this.menu = new Menu({
            onStart: () => {
                this.gameManager.gameState = 'PLAYING';
            },
            getHighscores: () => this.gameManager.getHighscores(),
            onSaveScore: (name, strokes) => this.gameManager.saveHighscore(name, strokes)
        });

        new Settings(this.audio);
    }

    setupLevel() {
        // Beispiel-Level
        this.track.addStraight(0, 0, 0, 2, 10);
        this.track.addStraight(0, 0, 10, 10, 2, 0); // T-Kreuzung artig
        this.track.addHole(0, 0, 8);

        this.ball.setPosition(0, 1, -4);
    }

    shoot(impulse) {
        if (this.gameManager.gameState !== 'PLAYING' || this.ball.isMoving()) return;

        this.ball.applyImpulse(impulse);
        this.gameManager.incrementStrokes();
        this.audio.playTone(440, 'triangle', 0.1); // Schlag-Sound
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const deltaTime = 1 / 60;
        this.physics.update(deltaTime);
        this.ball.update();
        this.camera.update(this.ball.mesh.position);
        this.aimHelper.update(this.ball.mesh.position, this.input.getDragVector());

        // Win-Check
        if (this.gameManager.gameState === 'PLAYING') {
            if (this.gameManager.checkWin(this.ball.mesh.position, this.track.holePosition)) {
                this.audio.playTone(880, 'sine', 0.5); // Win-Sound
                this.menu.showWinScreen(this.gameManager.strokeCount, () => {
                    this.gameManager.reset();
                    this.ball.setPosition(0, 1, -4);
                    this.gameManager.gameState = 'PLAYING';
                });
            }
        }

        this.scene.render(this.camera.camera);
    }
}

// Start das Spiel
window.addEventListener('load', () => {
    new Game();
});
