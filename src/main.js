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
import { HUD } from './ui/HUD.js';
import { Menu } from './ui/Menu.js';
import { Settings } from './ui/Settings.js';
import { AIController } from './game/AIController.js';
import { ParticleSystem } from './game/ParticleSystem.js';

class Game {
    constructor() {
        this.scene = new Scene();
        this.physics = new Physics();
        this.camera = new Camera();
        this.gameManager = new GameManager();
        this.audio = new AudioManager(this.camera.camera);
        this.aiController = new AIController();
        this.particles = new ParticleSystem(this.scene.scene);
        this.hud = new HUD();

        this.ball = new Ball(this.scene.scene, this.physics.world, this.physics.ballMaterial, 'PLAYER');
        this.aiBall = null; // Created when needed

        this.track = new Track(this.scene.scene, this.physics.world, this.physics.groundMaterial);
        this.aimHelper = new AimHelper(this.scene.scene);

        this.input = new Input(this.scene.renderer.domElement, (impulse) => this.shoot(impulse));

        this.settings = new Settings(this.audio, this.scene);
        this.initUI();
        this.loadLevel(1);
        this.animate();

        this.setupPhysicsEvents();
    }

    setupPhysicsEvents() {
        this.physics.world.addEventListener('beginContact', (event) => {
            const impact = event.contact.getImpactVelocityAlongNormal();
            if (impact > 1) {
                this.audio.playCollisionSound(impact * 0.1);
                // Simple impact particles
                const pos = event.bodyA.position;
                this.particles.emit(new THREE.Vector3(pos.x, pos.y, pos.z), 0xaaaaaa, 5);
            }
        });
    }

    initUI() {
        this.menu = new Menu({
            onStart: (mode) => {
                this.audio.init();
                this.gameManager.gameMode = mode;
                this.gameManager.gameState = 'PLAYING';
                this.hud.show();
                this.gameManager.aiDifficulty = this.settings.config.aiDifficulty;
                this.loadLevel(this.gameManager.currentLevel);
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

        if (this.aiBall) {
            this.scene.scene.remove(this.aiBall.mesh);
            this.physics.world.removeBody(this.aiBall.body);
            if (this.aiBall.trailLine) this.scene.scene.remove(this.aiBall.trailLine);
            this.aiBall = null;
        }

        if (this.gameManager.gameMode === 'VS_AI') {
            this.aiBall = new Ball(this.scene.scene, this.physics.world, this.physics.ballMaterial, 'AI');
        }

        let startPos = new THREE.Vector3(0, 1, -4);

        switch(levelNum) {
            case 1:
                this.track.addStraight(0, 0, 0, 2, 10);
                this.track.addHole(0, 0, 4);
                startPos.set(0, 1, -4);
                break;
            case 2:
                this.track.addStraight(0, 0, -4, 2, 4);
                this.track.addRamp(0, 0, 0, 2, 4, 1);
                this.track.addStraight(0, 1, 4, 2, 4);
                this.track.addHole(0, 1, 5);
                startPos.set(0, 1, -5);
                break;
            case 3:
                this.track.addStraight(0, 0, 0, 2, 6);
                this.track.addStraight(2, 0, 4, 6, 2);
                this.track.addStraight(4, 0, 8, 2, 6);
                this.track.addHole(4, 0, 10);
                startPos.set(0, 1, -2);
                break;
        }

        this.ball.setPosition(startPos.x, startPos.y, startPos.z);
        if (this.aiBall) this.aiBall.setPosition(startPos.x, startPos.y, startPos.z);

        this.camera.startIntro(startPos);
        this.audio.startRollingSound();

        const isVsAi = this.gameManager.gameMode === 'VS_AI';
        document.getElementById('turn-indicator').classList.toggle('hidden', !isVsAi);
        this.updateHUD();
    }

    updateHUD() {
        if (this.gameManager.gameState !== 'PLAYING') {
            this.hud.hide();
            return;
        }
        this.hud.show();
        this.hud.updateStrokes(this.gameManager.strokeCount, 'PLAYER');
        this.hud.updateStrokes(this.gameManager.aiStrokeCount, 'AI');
        this.hud.updateHole(this.gameManager.currentLevel);
        this.hud.updateTurn(this.gameManager.currentPlayer, this.gameManager.gameMode === 'VS_AI');
    }

    shoot(impulse) {
        if (this.gameManager.gameState !== 'PLAYING') return;

        const currentBall = this.gameManager.currentPlayer === 'PLAYER' ? this.ball : this.aiBall;
        if (currentBall.isMoving()) return;

        currentBall.applyImpulse(impulse);
        this.gameManager.incrementStrokes();

        const force = new THREE.Vector3(impulse.x, impulse.y, impulse.z).length();
        this.audio.playHitSound(force * 0.5);
        this.aimHelper.hidePowerBar();
        this.updateHUD();

        this.isWaitingForTurn = true;
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const deltaTime = 1 / 60;
        this.physics.update(deltaTime);

        this.ball.update();
        if (this.aiBall) this.aiBall.update();
        this.particles.update();

        const activeBall = this.gameManager.currentPlayer === 'PLAYER' ? this.ball : (this.aiBall || this.ball);
        this.camera.update(activeBall.mesh.position);

        // Update rolling sound
        const speed = activeBall.body.velocity.length();
        this.audio.updateRollingSound(speed);

        const dragVector = this.input.getDragVector();
        const canShoot = this.gameManager.gameState === 'PLAYING' && !activeBall.isMoving() && this.gameManager.currentPlayer === 'PLAYER';

        if (canShoot) {
            this.aimHelper.update(this.ball.mesh.position, dragVector);
        } else {
            this.aimHelper.update(null, null);
        }

        // AI Turn Logic
        if (this.gameManager.gameState === 'PLAYING' &&
            this.gameManager.gameMode === 'VS_AI' &&
            this.gameManager.currentPlayer === 'AI' &&
            !this.aiBall.isMoving() &&
            !this.isAiThinking) {

            this.isAiThinking = true;
            setTimeout(() => {
                const impulse = this.aiController.calculateShot(
                    this.aiBall.mesh.position,
                    this.track.holePosition,
                    this.gameManager.aiDifficulty
                );
                this.shoot(impulse);
                this.isAiThinking = false;
            }, 1000);
        }

        // Turn switching logic
        if (this.isWaitingForTurn && !activeBall.isMoving()) {
            this.isWaitingForTurn = false;

            // Check if active ball won
            if (this.gameManager.checkWin(activeBall.mesh.position, this.track.holePosition)) {
                this.audio.playCupSound();
                this.particles.emit(this.track.holePosition, 0xffff00, 30);

                const winner = this.gameManager.currentPlayer;
                const strokes = winner === 'PLAYER' ? this.gameManager.strokeCount : this.gameManager.aiStrokeCount;

                setTimeout(() => {
                    this.menu.showWinScreen(strokes, this.gameManager.currentLevel);
                }, 1000);
            } else {
                this.gameManager.switchPlayer();
                this.updateHUD();
            }
        }

        // Out of bounds check
        if (activeBall.mesh.position.y < -5) {
            const startPos = this.gameManager.currentLevel === 1 ? new THREE.Vector3(0, 1, -4) :
                             this.gameManager.currentLevel === 2 ? new THREE.Vector3(0, 1, -5) :
                             new THREE.Vector3(0, 1, -2);
            activeBall.setPosition(startPos.x, startPos.y, startPos.z);
        }

        this.scene.render(this.camera.camera);
    }
}

window.addEventListener('load', () => {
    new Game();
});
