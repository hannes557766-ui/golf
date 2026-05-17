import * as THREE from 'three';

export class Camera {
    constructor() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.offset = new THREE.Vector3(0, 5, 5);
        this.camera.position.copy(this.offset);

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
        });
    }

    update(targetPosition) {
        const desiredPosition = targetPosition.clone().add(this.offset);
        this.camera.position.lerp(desiredPosition, 0.1);
        this.camera.lookAt(targetPosition);
    }
}
