import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Ball {
    constructor(scene, world, material, type = 'PLAYER') {
        this.radius = 0.15;
        this.type = type;

        // Visual
        const geometry = new THREE.SphereGeometry(this.radius, 32, 32);
        const ballMaterial = new THREE.MeshStandardMaterial({
            color: type === 'PLAYER' ? 0xffffff : 0xff3366,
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

        this.initTrail(scene);
    }

    initTrail(scene) {
        this.trailPoints = [];
        this.maxTrailPoints = 20;
        this.trailGeometry = new THREE.BufferGeometry();
        this.trailMaterial = new THREE.LineBasicMaterial({
            color: this.type === 'PLAYER' ? 0x00ff88 : 0xff3366,
            transparent: true,
            opacity: 0.5
        });
        this.trailLine = new THREE.Line(this.trailGeometry, this.trailMaterial);
        scene.add(this.trailLine);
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

        // Update trail
        if (this.isMoving()) {
            this.trailPoints.push(this.mesh.position.clone());
            if (this.trailPoints.length > this.maxTrailPoints) {
                this.trailPoints.shift();
            }
        } else {
            if (this.trailPoints.length > 0) {
                this.trailPoints.shift();
            }
        }

        if (this.trailPoints.length > 1) {
            this.trailGeometry.setFromPoints(this.trailPoints);
            this.trailLine.visible = true;
        } else {
            this.trailLine.visible = false;
        }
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
