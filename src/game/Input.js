import * as THREE from 'three';

export class Input {
    constructor(canvas, onShoot, onRotate, onReset) {
        this.canvas = canvas;
        this.onShoot = onShoot;
        this.onRotate = onRotate;
        this.onReset = onReset;
        this.isDragging = false;
        this.isRotating = false;
        this.startPoint = new THREE.Vector2();
        this.currentPoint = new THREE.Vector2();
        this.lastRotatePoint = new THREE.Vector2();

        this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
        window.addEventListener('pointermove', (e) => this.onPointerMove(e));
        window.addEventListener('pointerup', (e) => this.onPointerUp(e));
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        window.addEventListener('keydown', (e) => {
            if (e.key.toLowerCase() === 'r') {
                if (this.onReset) this.onReset();
            }
        });
    }

    onPointerDown(e) {
        if (e.button === 2 || (e.pointerType === 'touch' && e.shiftKey)) {
            this.isRotating = true;
            this.lastRotatePoint.set(e.clientX, e.clientY);
        } else {
            this.isDragging = true;
            this.startPoint.set(e.clientX, e.clientY);
            this.currentPoint.copy(this.startPoint);
        }
    }

    onPointerMove(e) {
        if (this.isRotating) {
            const deltaX = e.clientX - this.lastRotatePoint.x;
            this.onRotate(deltaX);
            this.lastRotatePoint.set(e.clientX, e.clientY);
        }
        if (this.isDragging) {
            this.currentPoint.set(e.clientX, e.clientY);
        }
    }

    onPointerUp(e) {
        if (this.isRotating) {
            this.isRotating = false;
        }

        if (this.isDragging) {
            this.isDragging = false;

            const delta = new THREE.Vector2().subVectors(this.startPoint, this.currentPoint);
            if (delta.length() > 10) {
                // Die Kraft muss relativ zur Kamera-Rotation sein
                this.onShoot(delta);
            }
        }
    }

    getDragVector() {
        if (!this.isDragging) return null;
        return new THREE.Vector2().subVectors(this.startPoint, this.currentPoint);
    }
}
