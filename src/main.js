import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { Ball } from './objects/Ball.js';
import { TrackManager } from './objects/TrackManager.js';
import { InputManager } from './utils/InputManager.js';
import { AimHelper } from './utils/AimHelper.js';
import { saveHighscore, getHighscores } from './firebase.js';

class Game {
    constructor() {
        this.initThree();
        this.initPhysics();
        this.initGame();
        this.initUI();
        this.animate();
    }

    initThree() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87ceeb);

        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 10, 10);
        this.camera.lookAt(0, 0, 0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        document.body.appendChild(this.renderer.domElement);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        const sunLight = new THREE.DirectionalLight(0xffffff, 1);
        sunLight.position.set(5, 10, 5);
        sunLight.castShadow = true;
        this.scene.add(sunLight);

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    initPhysics() {
        this.world = new CANNON.World();
        this.world.gravity.set(0, -9.82, 0);
    }

    initGame() {
        this.trackManager = new TrackManager(this.scene, this.world);
        this.ball = new Ball(this.scene, this.world);
        this.aimHelper = new AimHelper(this.scene);
        this.inputManager = new InputManager(this.renderer.domElement, (dir, force) => {
            this.ball.applyImpulse(dir, force);
            this.strokes++;
            this.updateStrokesUI();
        });

        this.strokes = 0;
        this.isGameOver = false;
    }

    initUI() {
        this.strokeCountEl = document.getElementById('strokeCount');
        this.scoreListEl = document.getElementById('scoreList');
        this.overlayEl = document.getElementById('overlay');
        this.finalScoreEl = document.getElementById('finalScore');
        this.playerNameInput = document.getElementById('playerName');
        this.submitBtn = document.getElementById('submitScore');

        this.submitBtn.onclick = async () => {
            const name = this.playerNameInput.value || 'Anonym';
            await saveHighscore(name, this.strokes);
            this.overlayEl.style.display = 'none';
            this.resetGame();
        };

        getHighscores((scores) => {
            this.scoreListEl.innerHTML = '';
            scores.forEach(s => {
                const li = document.createElement('li');
                li.textContent = `${s.playerName}: ${s.score}`;
                this.scoreListEl.appendChild(li);
            });
        });
    }

    updateStrokesUI() {
        this.strokeCountEl.textContent = `Schläge: ${this.strokes}`;
    }

    resetGame() {
        this.strokes = 0;
        this.updateStrokesUI();
        this.ball.reset({ x: 0, y: 5, z: 0 });
        this.isGameOver = false;
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        this.world.fixedStep();
        this.ball.update();

        // Check if goal reached (red platform at z=20)
        if (!this.isGameOver && this.ball.mesh.position.z > 18 && this.ball.mesh.position.y > -0.5) {
            if (this.ball.body.velocity.length() < 0.1) {
                this.isGameOver = true;
                this.showGameOver();
            }
        }

        // Camera follow
        this.camera.position.set(this.ball.mesh.position.x, this.ball.mesh.position.y + 5, this.ball.mesh.position.z + 10);
        this.camera.lookAt(this.ball.mesh.position);

        if (this.inputManager.isDragging) {
            this.aimHelper.update(this.ball.mesh.position, this.inputManager.startPos, this.inputManager.currentPos);
        } else {
            this.aimHelper.hide();
        }

        this.renderer.render(this.scene, this.camera);
    }

    showGameOver() {
        this.finalScoreEl.textContent = this.strokes;
        this.overlayEl.style.display = 'block';
    }
}

new Game();
