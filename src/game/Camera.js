import * as THREE from 'three';

export class Camera {
    constructor() {
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

        this.distance = 8;
        this.height = 5;
        this.rotationY = 0; // In radians
        this.targetRotationY = 0;

        this.targetPosition = new THREE.Vector3();
        this.currentPosition = new THREE.Vector3(0, this.height, this.distance);
        this.camera.position.copy(this.currentPosition);
    }

    update(ballPosition) {
        // Interpolate rotation
        this.rotationY += (this.targetRotationY - this.rotationY) * 0.1;

        // Calculate offset based on rotation
        const offsetX = Math.sin(this.rotationY) * this.distance;
        const offsetZ = Math.cos(this.rotationY) * this.distance;

        this.targetPosition.set(
            ballPosition.x + offsetX,
            ballPosition.y + this.height,
            ballPosition.z + offsetZ
        );

        // Smooth movement
        this.camera.position.lerp(this.targetPosition, 0.1);
        this.camera.lookAt(ballPosition);
    }

    rotate(deltaX) {
        this.targetRotationY += deltaX * 0.01;
    }
}
