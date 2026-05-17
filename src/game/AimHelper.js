import * as THREE from 'three';

export class AimHelper {
    constructor(scene) {
        this.scene = scene;
        this.line = null;
        this.init();
    }

    init() {
        const material = new THREE.LineDashedMaterial({
            color: 0x00ff88,
            dashSize: 0.2,
            gapSize: 0.1,
            linewidth: 3
        });

        const geometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0, 0, 0)
        ]);

        this.line = new THREE.Line(geometry, material);
        this.line.visible = false;
        this.scene.add(this.line);
    }

    update(ballPos, dragVector) {
        if (!dragVector) {
            this.line.visible = false;
            return;
        }

        this.line.visible = true;

        // Berechne Zielrichtung
        const forceMultiplier = 0.02;
        // dragVector is already rotated in main.js
        const direction = new THREE.Vector3(dragVector.x * forceMultiplier, 0, dragVector.y * forceMultiplier);
        const length = direction.length();

        // Farben basierend auf Stärke
        const color = new THREE.Color().setHSL(Math.max(0, 0.3 - length * 0.1), 1, 0.5);
        this.line.material.color.copy(color);

        const points = [
            ballPos.clone().add(new THREE.Vector3(0, 0.1, 0)),
            ballPos.clone().add(new THREE.Vector3(0, 0.1, 0)).add(direction)
        ];

        this.line.geometry.setFromPoints(points);
        this.line.computeLineDistances();

        // Update Power Bar UI
        const powerBar = document.getElementById('power-bar');
        const powerBarContainer = document.getElementById('power-bar-container');
        if (powerBar && powerBarContainer) {
            powerBarContainer.classList.remove('hidden');
            const powerPercent = Math.min(100, (length / 5) * 100);
            powerBar.style.width = `${powerPercent}%`;
        }
    }

    hidePowerBar() {
        const powerBarContainer = document.getElementById('power-bar-container');
        if (powerBarContainer) powerBarContainer.classList.add('hidden');
    }
}
