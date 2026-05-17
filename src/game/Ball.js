import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Ball {
    constructor(scene, world, material) {
        this.scene = scene;
        this.radius = 0.15;

        this.trail = [];

        // Reuse geometry and material for trail
        this.trailGeometry = new THREE.SphereGeometry(this.radius * 0.8, 8, 8);
        this.trailMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.3
        });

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

        this.updateTrail();
    }

    updateTrail() {
        if (this.isMoving()) {
            // Use reused geometry and a CLONED material to allow individual opacity
            // Actually, we can use a single material and just change scale/opacity if we use InstancedMesh,
            // but for simplicity we just clone the material or use vertex colors.
            // Let's clone for now, but dispose later.
            const material = this.trailMaterial.clone();
            const ghost = new THREE.Mesh(this.trailGeometry, material);
            ghost.position.copy(this.mesh.position);
            this.scene.add(ghost);
            this.trail.push({ mesh: ghost, material: material, life: 1.0 });
        }

        for (let i = this.trail.length - 1; i >= 0; i--) {
            const t = this.trail[i];
            t.life -= 0.05;
            t.mesh.scale.setScalar(t.life);
            t.material.opacity = t.life * 0.3;

            if (t.life <= 0) {
                this.scene.remove(t.mesh);
                t.material.dispose();
                this.trail.splice(i, 1);
            }
        }
    }

    applyImpulse(vector) {
        this.body.applyImpulse(
            new CANNON.Vec3(vector.x, vector.y, vector.z),
            this.body.position
        );
    }

    isMoving() {
        return this.body.velocity.length() > 0.05 || this.body.angularVelocity.length() > 0.1;
    }

    dispose() {
        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
        this.trailGeometry.dispose();
        this.trailMaterial.dispose();
        this.trail.forEach(t => {
            this.scene.remove(t.mesh);
            t.material.dispose();
        });
    }
}
