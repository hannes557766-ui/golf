import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Track {
    constructor(scene, world, groundMaterial) {
        this.scene = scene;
        this.world = world;
        this.groundMaterial = groundMaterial;
        this.parts = [];
    }

    addStraight(x, y, z, width, length, rotation = 0) {
        // Visual
        const geometry = new THREE.BoxGeometry(width, 0.2, length);
        const material = new THREE.MeshStandardMaterial({ color: 0x228b22 }); // Forest Green
        const mesh = new THREE.Mesh(geometry, material);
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

        this.addWalls(x, y, z, width, length, rotation);
        this.parts.push({ mesh, body });
    }

    addWalls(x, y, z, width, length, rotation) {
        const wallHeight = 0.4;
        const wallThickness = 0.1;

        const createWall = (offsetX, offsetZ, w, l) => {
            const wallGeo = new THREE.BoxGeometry(w, wallHeight, l);
            const wallMat = new THREE.MeshStandardMaterial({ color: 0x8b4513 }); // Saddle Brown
            const wallMesh = new THREE.Mesh(wallGeo, wallMat);

            // Rotation berechnen
            const cos = Math.cos(rotation);
            const sin = Math.sin(rotation);

            const relX = offsetX * cos - offsetZ * sin;
            const relZ = offsetX * sin + offsetZ * cos;

            wallMesh.position.set(x + relX, y + wallHeight/2, z + relZ);
            wallMesh.rotation.y = rotation;
            this.scene.add(wallMesh);

            const wallShape = new CANNON.Box(new CANNON.Vec3(w/2, wallHeight/2, l/2));
            const wallBody = new CANNON.Body({ mass: 0, shape: wallShape });
            wallBody.position.set(x + relX, y + wallHeight/2, z + relZ);
            wallBody.quaternion.setFromEuler(0, rotation, 0);
            this.world.addBody(wallBody);
        };

        // Seitliche Wände
        createWall(-width/2 - wallThickness/2, 0, wallThickness, length);
        createWall(width/2 + wallThickness/2, 0, wallThickness, length);
    }

    addHole(x, y, z) {
        const holeGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.05, 32);
        const holeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const holeMesh = new THREE.Mesh(holeGeo, holeMat);
        holeMesh.position.set(x, y + 0.01, z);
        this.scene.add(holeMesh);
        this.holePosition = new THREE.Vector3(x, y, z);
    }
}
