import * as THREE from 'three';

export class Input {
    constructor(canvas, onShoot) {
        this.canvas = canvas;
        this.onShoot = onShoot;
        this.isDragging = false;
        this.startPoint = new THREE.Vector2();
        this.currentPoint = new THREE.Vector2();

        this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
        window.addEventListener('pointermove', (e) => this.onPointerMove(e));
        window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    }

    onPointerDown(e) {
        this.isDragging = true;
        this.startPoint.set(e.clientX, e.clientY);
        this.currentPoint.copy(this.startPoint);
    }

    onPointerMove(e) {
        if (!this.isDragging) return;
        this.currentPoint.set(e.clientX, e.clientY);
    }

    onPointerUp(e) {
        if (!this.isDragging) return;
        this.isDragging = false;

        const delta = new THREE.Vector2().subVectors(this.startPoint, this.currentPoint);
        if (delta.length() > 10) {
            // Skaliere die Kraft
            const forceMultiplier = 0.05;
            this.onShoot({
                x: delta.x * forceMultiplier,
                y: 0,
                z: delta.y * forceMultiplier
            });
        }
    }

    getDragVector() {
        if (!this.isDragging) return null;
        return new THREE.Vector2().subVectors(this.startPoint, this.currentPoint);
    }
}
