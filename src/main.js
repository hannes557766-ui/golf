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

class Game {
    constructor() {
        this.scene = new Scene();
        this.physics = new Physics();
        this.camera = new Camera();
        this.gameManager = new GameManager();
        this.audio = new AudioManager(this.camera.camera);

        this.ball = new Ball(this.scene.scene, this.physics.world, this.physics.ballMaterial);
        this.track = new Track(this.scene.scene, this.physics.world, this.physics.groundMaterial);
        this.aimHelper = new AimHelper(this.scene.scene);

        this.input = new Input(this.scene.renderer.domElement, (impulse) => this.shoot(impulse));

        this.initUI();
        this.loadLevel(1);
        this.animate();
    }

    initUI() {
        this.menu = new Menu({
            onStart: () => {
                this.audio.init();
                this.gameManager.gameState = 'PLAYING';
                document.getElementById('hud').classList.remove('hidden');
            },
            onLevelSelect: (level) => {
                this.loadLevel(level);
                this.gameManager.gameState = 'PLAYING';
                document.getElementById('hud').classList.remove('hidden');
            },
            getHighscores: (level) => this.gameManager.getHighscores(level),
            onSaveScore: (name, strokes, level) => this.gameManager.saveHighscore(name, strokes, level),
            onRestart: () => this.loadLevel(this.gameManager.currentLevel)
        });

        new Settings(this.audio, this.scene);
    }

    loadLevel(levelNum) {
        this.track.clear();
        this.gameManager.reset(levelNum);

        switch(levelNum) {
            case 1:
                this.track.addStraight(0, 0, 0, 2, 10);
                this.track.addHole(0, 0, 4);
                this.ball.setPosition(0, 1, -4);
                break;
            case 2:
                this.track.addStraight(0, 0, -4, 2, 4);
                this.track.addRamp(0, 0, 0, 2, 4, 1);
                this.track.addStraight(0, 1, 4, 2, 4);
                this.track.addHole(0, 1, 5);
                this.ball.setPosition(0, 1, -5);
                break;
            case 3:
                this.track.addStraight(0, 0, 0, 2, 6);
                this.track.addStraight(2, 0, 4, 6, 2);
                this.track.addStraight(4, 0, 8, 2, 6);
                this.track.addHole(4, 0, 10);
                this.ball.setPosition(0, 1, -2);
                break;
        }
    }

    shoot(impulse) {
        if (this.gameManager.gameState !== 'PLAYING' || this.ball.isMoving()) return;

        this.ball.applyImpulse(impulse);
        this.gameManager.incrementStrokes();

        const force = new THREE.Vector3(impulse.x, impulse.y, impulse.z).length();
        this.audio.playHitSound(force * 0.5);
        this.aimHelper.hidePowerBar();
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const deltaTime = 1 / 60;
        this.physics.update(deltaTime);
        this.ball.update();
        this.camera.update(this.ball.mesh.position);

        const dragVector = this.input.getDragVector();
        if (this.gameManager.gameState === 'PLAYING' && !this.ball.isMoving()) {
            this.aimHelper.update(this.ball.mesh.position, dragVector);
        } else {
            this.aimHelper.update(null, null);
        }

        // Win-Check
        if (this.gameManager.gameState === 'PLAYING') {
            if (this.gameManager.checkWin(this.ball.mesh.position, this.track.holePosition)) {
                this.audio.playCupSound();
                this.menu.showWinScreen(this.gameManager.strokeCount, this.gameManager.currentLevel);
            }
        }

        // Out of bounds check
        if (this.ball.mesh.position.y < -5) {
            this.loadLevel(this.gameManager.currentLevel);
        }

        this.scene.render(this.camera.camera);
    }
}

window.addEventListener('load', () => {
    new Game();
});
