import * as THREE from 'three';

export class InputManager {
    constructor(canvas, onShoot) {
        this.canvas = canvas;
        this.onShoot = onShoot;
        this.isDragging = false;
        this.startPos = new THREE.Vector2();
        this.currentPos = new THREE.Vector2();

        this.canvas.addEventListener('pointerdown', this.onPointerDown.bind(this));
        window.addEventListener('pointermove', this.onPointerMove.bind(this));
        window.addEventListener('pointerup', this.onPointerUp.bind(this));
    }

    onPointerDown(event) {
        this.isDragging = true;
        this.startPos.set(event.clientX, event.clientY);
        this.currentPos.copy(this.startPos);
    }

    onPointerMove(event) {
        if (!this.isDragging) return;
        this.currentPos.set(event.clientX, event.clientY);
    }

    onPointerUp(event) {
        if (!this.isDragging) return;
        this.isDragging = false;

        const direction = new THREE.Vector3(
            this.startPos.x - event.clientX,
            0,
            this.startPos.y - event.clientY
        ).normalize();

        const force = this.startPos.distanceTo(new THREE.Vector2(event.clientX, event.clientY)) * 0.05;
        this.onShoot(direction, force);
    }
}
