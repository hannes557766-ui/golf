import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Ball {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;

        const radius = 0.2;
        const geometry = new THREE.SphereGeometry(radius, 32, 32);
        const material = new THREE.MeshPhongMaterial({ color: 0xffffff });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.castShadow = true;
        this.scene.add(this.mesh);

        const shape = new CANNON.Sphere(radius);
        this.body = new CANNON.Body({
            mass: 1,
            shape: shape,
            material: new CANNON.Material({ friction: 0.1, restitution: 0.7 })
        });
        this.body.position.set(0, 5, 0);
        this.body.linearDamping = 0.5;
        this.body.angularDamping = 0.5;
        this.world.addBody(this.body);
    }

    update() {
        this.mesh.position.copy(this.body.position);
        this.mesh.quaternion.copy(this.body.quaternion);
    }

    applyImpulse(direction, force) {
        const impulse = new CANNON.Vec3(direction.x * force, direction.y * force, direction.z * force);
        this.body.applyImpulse(impulse, this.body.position);
    }

    reset(position) {
        this.body.position.set(position.x, position.y, position.z);
        this.body.velocity.set(0, 0, 0);
        this.body.angularVelocity.set(0, 0, 0);
    }
}
