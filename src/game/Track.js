import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Track {
    constructor(scene, world, groundMaterial) {
        this.scene = scene;
        this.world = world;
        this.groundMaterial = groundMaterial;
        this.parts = [];
        this.holePosition = new THREE.Vector3();

        // Materials
        this.trackMaterial = new THREE.MeshStandardMaterial({
            color: 0x00ff88,
            roughness: 0.7,
            metalness: 0.2
        });
        this.wallMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            roughness: 0.5,
            metalness: 0.5
        });
    }

    clear() {
        this.parts.forEach(p => {
            this.scene.remove(p.mesh);
            this.world.removeBody(p.body);
            if (p.walls) {
                p.walls.forEach(w => {
                    this.scene.remove(w.mesh);
                    this.world.removeBody(w.body);
                });
            }
        });
        this.parts = [];
        // Hole entfernen
        if (this.holeMesh) this.scene.remove(this.holeMesh);
    }

    addStraight(x, y, z, width, length, rotation = 0) {
        // Visual
        const geometry = new THREE.BoxGeometry(width, 0.2, length);
        const mesh = new THREE.Mesh(geometry, this.trackMaterial);
        mesh.position.set(x, y, z);
        mesh.rotation.y = rotation;
        mesh.receiveShadow = true;
        this.scene.add(mesh);

        // Physics
        const shape = new CANNON.Box(new CANNON.Vec3(width / 2, 0.1, length / 2));
        const body = new CANNON.Body({
            mass: 0,
            shape: shape,
            material: this.groundMaterial
        });
        body.position.set(x, y, z);
        body.quaternion.setFromEuler(0, rotation, 0);
        this.world.addBody(body);

        const walls = this.addWalls(x, y, z, width, length, rotation);
        this.parts.push({ mesh, body, walls });
    }

    addRamp(x, y, z, width, length, height, rotation = 0) {
        const angle = Math.atan2(height, length);
        const actualLength = Math.sqrt(length * length + height * height);

        // Visual
        const geometry = new THREE.BoxGeometry(width, 0.2, actualLength);
        const mesh = new THREE.Mesh(geometry, this.trackMaterial);

        // Positionierung (Mitte der Rampe)
        mesh.position.set(x, y + height / 2, z);
        mesh.rotation.y = rotation;
        mesh.rotation.x = -angle;
        mesh.receiveShadow = true;
        this.scene.add(mesh);

        // Physics
        const shape = new CANNON.Box(new CANNON.Vec3(width / 2, 0.1, actualLength / 2));
        const body = new CANNON.Body({
            mass: 0,
            shape: shape,
            material: this.groundMaterial
        });
        body.position.set(x, y + height / 2, z);
        body.quaternion.setFromEuler(-angle, rotation, 0);
        this.world.addBody(body);

        this.parts.push({ mesh, body });
    }

    addWalls(x, y, z, width, length, rotation) {
        const wallHeight = 0.6;
        const wallThickness = 0.15;
        const walls = [];

        const createWall = (offsetX, offsetZ, w, l) => {
            const wallGeo = new THREE.BoxGeometry(w, wallHeight, l);
            const wallMesh = new THREE.Mesh(wallGeo, this.wallMaterial);

            const cos = Math.cos(rotation);
            const sin = Math.sin(rotation);

            const relX = offsetX * cos - offsetZ * sin;
            const relZ = offsetX * sin + offsetZ * cos;

            wallMesh.position.set(x + relX, y + wallHeight / 2, z + relZ);
            wallMesh.rotation.y = rotation;
            wallMesh.castShadow = true;
            wallMesh.receiveShadow = true;
            this.scene.add(wallMesh);

            const wallShape = new CANNON.Box(new CANNON.Vec3(w / 2, wallHeight / 2, l / 2));
            const wallBody = new CANNON.Body({ mass: 0, shape: wallShape });
            wallBody.position.set(x + relX, y + wallHeight / 2, z + relZ);
            wallBody.quaternion.setFromEuler(0, rotation, 0);
            this.world.addBody(wallBody);

            walls.push({ mesh: wallMesh, body: wallBody });
        };

        createWall(-width / 2 - wallThickness / 2, 0, wallThickness, length);
        createWall(width / 2 + wallThickness / 2, 0, wallThickness, length);
        return walls;
    }

    addHole(x, y, z) {
        const holeGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.06, 32);
        const holeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        this.holeMesh = new THREE.Mesh(holeGeo, holeMat);
        this.holeMesh.position.set(x, y + 0.01, z);
        this.scene.add(this.holeMesh);
        this.holePosition.set(x, y, z);
    }
}
