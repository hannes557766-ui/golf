import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Ball {
    constructor(scene, world, material) {
        this.radius = 0.15;

        // Visual
        const geometry = new THREE.SphereGeometry(this.radius, 32, 32);
        const ballMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.2,
            metalness: 0.1
        });
        this.mesh = new THREE.Mesh(geometry, ballMaterial);
        this.mesh.castShadow = true;
        scene.add(this.mesh);

        // Physics
        const shape = new CANNON.Sphere(this.radius);
        this.body = new CANNON.Body({
            mass: 0.1,
            shape: shape,
            material: material,
            linearDamping: 0.5,
            angularDamping: 0.5
        });
        world.addBody(this.body);
    }

    setPosition(x, y, z) {
        this.body.position.set(x, y, z);
        this.body.velocity.set(0, 0, 0);
        this.body.angularVelocity.set(0, 0, 0);
        this.update();
    }

    update() {
        this.mesh.position.copy(this.body.position);
        this.mesh.quaternion.copy(this.body.quaternion);
    }

    applyImpulse(vector) {
        this.body.applyImpulse(
            new CANNON.Vec3(vector.x, vector.y, vector.z),
            this.body.position
        );
    }

    isMoving() {
        return this.body.velocity.length() > 0.05;
    }
}
