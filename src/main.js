import * as THREE from 'three';
import { Scene } from './game/Scene.js';
import { Physics } from './game/Physics.js';
import { Ball } from './game/Ball.js';
import { Track } from './game/Track.js';
import { Camera } from './game/Camera.js';
import { Input } from './game/Input.js';
import { GameManager } from './game/GameManager.js';
import { AimHelper } from './game/AimHelper.js';
import { ParticleSystem } from './game/Particles.js';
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
        this.particles = new ParticleSystem(this.scene.scene);

        this.input = new Input(
            this.scene.renderer.domElement,
            (delta) => this.processShoot(delta),
            (deltaX) => this.camera.rotate(deltaX),
            () => this.loadLevel(this.gameManager.currentLevel)
        );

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
        if (this.activeObstacles) {
            this.activeObstacles.forEach(obs => obs.dispose());
        }
        this.track.clear();
        this.gameManager.reset(levelNum);
        this.activeObstacles = [];

        const levels = {
            1: () => {
                this.track.addStraight(0, 0, 0, 2, 10);
                this.track.addHole(0, 0, 4);
                this.ball.setPosition(0, 1, -4);
            },
            2: () => {
                this.track.addStraight(0, 0, -4, 2, 4);
                this.track.addRamp(0, 0, 0, 2, 4, 1);
                this.track.addStraight(0, 1, 4, 2, 4);
                this.track.addHole(0, 1, 5);
                this.ball.setPosition(0, 1, -5);
            },
            3: () => {
                this.track.addStraight(0, 0, 0, 2, 6);
                this.track.addStraight(2, 0, 4, 6, 2);
                this.track.addStraight(4, 0, 8, 2, 6);
                this.track.addHole(4, 0, 10);
                this.ball.setPosition(0, 1, -2);
            },
            4: () => {
                this.track.addStraight(0, 0, -5, 2, 6);
                this.track.addRamp(0, 0, 0, 2, 4, 1);
                this.track.addStraight(0, 1, 4, 2, 4);
                this.track.addRamp(0, 1, 8, 2, 4, 1);
                this.track.addStraight(0, 2, 12, 2, 4);
                this.track.addHole(0, 2, 13);
                this.ball.setPosition(0, 1, -7);
            },
            5: () => {
                this.track.addStraight(0, 0, 0, 2, 6);
                this.track.addStraight(4, 0, 2, 6, 2, Math.PI / 2);
                this.track.addStraight(8, 0, 6, 2, 6);
                this.track.addStraight(4, 0, 10, 6, 2, Math.PI / 2);
                this.track.addStraight(0, 0, 14, 2, 6);
                this.track.addHole(0, 0, 16);
                this.ball.setPosition(0, 1, -2);
            },
            6: () => {
                this.track.addStraight(0, 0, 0, 2, 15);
                this.track.addHole(0, 0, 6);
                this.ball.setPosition(0, 1, -6);

                // Windmill Obstacle
                const obsGeo = new THREE.BoxGeometry(4, 0.5, 0.2);
                const obsMat = new THREE.MeshStandardMaterial({ color: 0xff0088, emissive: 0xff0088, emissiveIntensity: 0.5 });
                const obsMesh = new THREE.Mesh(obsGeo, obsMat);
                obsMesh.position.set(0, 0.5, 0);
                this.scene.scene.add(obsMesh);

                const obsShape = new CANNON.Box(new CANNON.Vec3(2, 0.25, 0.1));
                const obsBody = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC });
                obsBody.addShape(obsShape);
                obsBody.position.set(0, 0.5, 0);
                this.physics.world.addBody(obsBody);

                this.activeObstacles.push({
                    mesh: obsMesh,
                    body: obsBody,
                    update: (t) => {
                        obsBody.quaternion.setFromEuler(0, t * 2, 0);
                        obsMesh.quaternion.copy(obsBody.quaternion);
                    },
                    dispose: () => {
                        this.scene.scene.remove(obsMesh);
                        obsGeo.dispose();
                        obsMat.dispose();
                        this.physics.world.removeBody(obsBody);
                    }
                });
            }
        };

        if (levels[levelNum]) levels[levelNum]();
    }

    processShoot(delta) {
        if (this.gameManager.gameState !== 'PLAYING' || this.ball.isMoving()) return;

        // Kraft relativ zur Kamera-Rotation berechnen
        const angle = this.camera.rotationY;
        const forceMultiplier = 0.05;

        // delta.x ist seitlich (relativ zum Bildschirm), delta.y ist vor/zurück
        // Wir müssen dies in Welt-Koordinaten umrechnen basierend auf Kamera-Gier-Winkel
        const impulse = {
            x: (delta.x * Math.cos(angle) - delta.y * Math.sin(angle)) * forceMultiplier,
            y: 0,
            z: (delta.x * Math.sin(angle) + delta.y * Math.cos(angle)) * forceMultiplier
        };

        this.ball.applyImpulse(impulse);
        this.gameManager.incrementStrokes();

        const force = new THREE.Vector3(impulse.x, impulse.y, impulse.z).length();
        this.audio.playHitSound(force * 0.5);
        this.particles.createExplosion(this.ball.mesh.position, 0xffffff, 5);
        this.aimHelper.hidePowerBar();
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const deltaTime = 1 / 60;
        const time = performance.now() * 0.001;

        this.physics.update(deltaTime);
        this.ball.update();
        this.particles.update();
        this.track.update(time);
        this.camera.update(this.ball.mesh.position);

        if (this.activeObstacles) {
            this.activeObstacles.forEach(obs => obs.update(time));
        }

        const dragVector = this.input.getDragVector();
        if (this.gameManager.gameState === 'PLAYING' && !this.ball.isMoving() && dragVector) {
            // Aiming vector needs to be rotated by camera rotation
            const angle = this.camera.rotationY;
            const rotatedDrag = new THREE.Vector2(
                dragVector.x * Math.cos(angle) - dragVector.y * Math.sin(angle),
                dragVector.x * Math.sin(angle) + dragVector.y * Math.cos(angle)
            );
            this.aimHelper.update(this.ball.mesh.position, rotatedDrag);
        } else {
            this.aimHelper.update(null, null);
        }

        // Win-Check
        if (this.gameManager.gameState === 'PLAYING') {
            if (this.gameManager.checkWin(this.ball.mesh.position, this.ball.body.velocity, this.track.holePosition)) {
                this.audio.playCupSound();
                this.particles.createExplosion(this.track.holePosition, 0xffff00, 30);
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
