import * as THREE from 'three';

export class AimHelper {
    constructor(scene) {
        this.scene = scene;
        const geometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0, 0, 1)
        ]);
        const material = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
        this.line = new THREE.Line(geometry, material);
        this.line.visible = false;
        this.scene.add(this.line);
    }

    update(ballPosition, dragVector) {
        if (!dragVector) {
            this.line.visible = false;
            return;
        }

        this.line.visible = true;
        this.line.position.copy(ballPosition);

        // Vektor umkehren, da wir "ziehen" um zu schießen (wie ein Gummiband)
        const direction = new THREE.Vector3(dragVector.x * 0.05, 0, dragVector.y * 0.05);
        const target = new THREE.Vector3().copy(this.line.position).add(direction);

        this.line.geometry.setFromPoints([
            new THREE.Vector3(0, 0.1, 0),
            new THREE.Vector3(direction.x, 0.1, direction.z)
        ]);
    }
}
