import * as THREE from 'three';

export class Scene {
    constructor() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a10); // Darker space-like background
        this.scene.fog = new THREE.FogExp2(0x0a0a10, 0.02);

        this.renderer = new THREE.WebGLRenderer({
            canvas: document.getElementById('game-canvas'),
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;

        this.setupLights();
        this.setupStars();

        window.addEventListener('resize', () => this.onWindowResize());
    }

    setupStars() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsCount = 2000;
        const posArray = new Float32Array(starsCount * 3);

        for (let i = 0; i < starsCount * 3; i++) {
            posArray[i] = (Math.random() - 0.5) * 200;
        }

        starsGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        const starsMaterial = new THREE.PointsMaterial({
            size: 0.1,
            color: 0xffffff,
            transparent: true,
            opacity: 0.8
        });

        const starsMesh = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(starsMesh);
    }

    setupLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);

        this.sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
        this.sunLight.position.set(15, 30, 20);
        this.sunLight.castShadow = true;

        // Optimize shadow camera
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.sunLight.shadow.camera.left = -25;
        this.sunLight.shadow.camera.right = 25;
        this.sunLight.shadow.camera.top = 25;
        this.sunLight.shadow.camera.bottom = -25;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 100;
        this.sunLight.shadow.bias = -0.0001;

        this.scene.add(this.sunLight);

        // Decorative points of light
        const pointLight = new THREE.PointLight(0x00ff88, 1, 50);
        pointLight.position.set(-10, 10, -10);
        this.scene.add(pointLight);
    }

    setQuality(quality) {
        switch(quality) {
            case 'low':
                this.renderer.setPixelRatio(1);
                this.sunLight.shadow.mapSize.width = 512;
                this.sunLight.shadow.mapSize.height = 512;
                break;
            case 'medium':
                this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
                this.sunLight.shadow.mapSize.width = 1024;
                this.sunLight.shadow.mapSize.height = 1024;
                break;
            case 'high':
                this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
                this.sunLight.shadow.mapSize.width = 2048;
                this.sunLight.shadow.mapSize.height = 2048;
                break;
        }
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
    }

    toggleShadows(enabled) {
        this.renderer.shadowMap.enabled = enabled;
        this.scene.traverse((node) => {
            if (node instanceof THREE.Mesh) {
                node.castShadow = enabled;
                node.receiveShadow = enabled;
            }
        });
    }

    onWindowResize() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    render(camera) {
        this.renderer.render(this.scene, camera);
    }
}
