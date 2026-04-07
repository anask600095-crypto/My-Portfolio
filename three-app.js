// 3D Scene Manager
class ThreeDScene {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.objects = [];
        this.clock = new THREE.Clock();
        this.mouse = new THREE.Vector2();
        this.raycaster = new THREE.Raycaster();
        this.init();
    }

    init() {
        // Setup scene
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x0f172a, 10, 50);

        // Setup camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 2, 10);

        // Setup renderer
        const canvas = document.getElementById('bgCanvas');
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Setup controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.enableZoom = true;
        this.controls.enablePan = false;
        this.controls.minDistance = 5;
        this.controls.maxDistance = 20;
        this.controls.maxPolarAngle = Math.PI / 2 - 0.1;

        // Add lights
        this.addLights();

        // Add 3D objects
        this.addObjects();

        // Add particle system
        this.createParticles();

        // Add event listeners
        this.setupEventListeners();

        // Start animation loop
        this.animate();

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    addLights() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        // Directional light (sun)
        const directionalLight = new THREE.DirectionalLight(0x2563eb, 1);
        directionalLight.position.set(5, 5, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // Point lights
        const pointLight1 = new THREE.PointLight(0x7c3aed, 0.8, 20);
        pointLight1.position.set(3, 3, 3);
        this.scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0x06b6d4, 0.6, 20);
        pointLight2.position.set(-3, 2, -3);
        this.scene.add(pointLight2);

        // Hemisphere light for sky/fill
        const hemisphereLight = new THREE.HemisphereLight(0x2563eb, 0x1e293b, 0.3);
        this.scene.add(hemisphereLight);
    }

    addObjects() {
        // Create central platform
        const platformGeometry = new THREE.CylinderGeometry(4, 4.5, 0.5, 32);
        const platformMaterial = new THREE.MeshPhysicalMaterial({
            color: 0x1e293b,
            metalness: 0.3,
            roughness: 0.8,
            transmission: 0.1,
            opacity: 0.9,
            transparent: true,
            side: THREE.DoubleSide
        });
        const platform = new THREE.Mesh(platformGeometry, platformMaterial);
        platform.position.y = -1;
        platform.receiveShadow = true;
        this.scene.add(platform);
        this.objects.push(platform);

        // Create floating cubes representing skills
        const cubePositions = [
            { x: -3, y: 1, z: -2 },
            { x: 3, y: 1.5, z: -1 },
            { x: -2, y: 2, z: 2 },
            { x: 2, y: 0.5, z: 3 },
            { x: 0, y: 2.5, z: -3 }
        ];

        cubePositions.forEach((pos, i) => {
            const size = 0.5 + Math.random() * 0.3;
            const geometry = new THREE.BoxGeometry(size, size, size);
            const material = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color(
                    Math.random() * 0.5 + 0.5,
                    Math.random() * 0.5 + 0.5,
                    Math.random() * 0.5 + 0.5
                ),
                metalness: 0.7,
                roughness: 0.2,
                transmission: 0.5,
                opacity: 0.8,
                transparent: true,
                side: THREE.DoubleSide
            });

            const cube = new THREE.Mesh(geometry, material);
            cube.position.set(pos.x, pos.y, pos.z);
            cube.castShadow = true;
            cube.receiveShadow = true;

            // Store animation properties
            cube.userData = {
                originalY: pos.y,
                speed: 0.5 + Math.random() * 1,
                rotationSpeed: {
                    x: (Math.random() - 0.5) * 0.02,
                    y: (Math.random() - 0.5) * 0.02,
                    z: (Math.random() - 0.5) * 0.02
                }
            };

            this.scene.add(cube);
            this.objects.push(cube);
        });

        // Create tech icons as 3D text
        this.createTechIcons();
    }

    createTechIcons() {
        const loader = new THREE.FontLoader();
        const iconGroup = new THREE.Group();
        
        // Sample tech icons (would need actual font file)
        const techIcons = ['{ }', '</>', '()', '[]', '=>'];
        
        techIcons.forEach((icon, i) => {
            // For now, using simple planes with texture
            // In production, you'd want to use actual 3D text or SVGs
            const geometry = new THREE.PlaneGeometry(1, 1);
            const material = new THREE.MeshBasicMaterial({
                color: 0x2563eb,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.7
            });
            
            const plane = new THREE.Mesh(geometry, material);
            const angle = (i / techIcons.length) * Math.PI * 2;
            const radius = 3;
            
            plane.position.set(
                Math.cos(angle) * radius,
                2,
                Math.sin(angle) * radius
            );
            
            plane.lookAt(0, 2, 0);
            
            plane.userData = {
                originalPos: plane.position.clone(),
                hover: false
            };
            
            iconGroup.add(plane);
        });
        
        this.scene.add(iconGroup);
        this.objects.push(iconGroup);
    }

    createParticles() {
        const particleCount = 500;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 50;
            positions[i + 1] = (Math.random() - 0.5) * 50;
            positions[i + 2] = (Math.random() - 0.5) * 50;

            colors[i] = Math.random() * 0.5 + 0.5;
            colors[i + 1] = Math.random() * 0.5 + 0.5;
            colors[i + 2] = Math.random() * 0.5 + 0.5;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 0.1,
            vertexColors: true,
            transparent: true,
            opacity: 0.6
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }

    setupEventListeners() {
        // Mouse move for interaction
        window.addEventListener('mousemove', (event) => {
            this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        });

        // Scroll-based camera movement
        window.addEventListener('scroll', () => {
            const scrollPercent = window.scrollY / (document.body.scrollHeight - window.innerHeight);
            this.camera.position.y = 2 + scrollPercent * 5;
        });
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const delta = this.clock.getDelta();

        // Update controls
        this.controls.update();

        // Animate floating cubes
        this.objects.forEach(obj => {
            if (obj.userData && obj.userData.originalY !== undefined) {
                // Float up and down
                obj.position.y = obj.userData.originalY + Math.sin(Date.now() * 0.001 * obj.userData.speed) * 0.3;
                
                // Rotate
                obj.rotation.x += obj.userData.rotationSpeed.x;
                obj.rotation.y += obj.userData.rotationSpeed.y;
                obj.rotation.z += obj.userData.rotationSpeed.z;
            }

            // Tech icon hover effect
            if (obj.type === 'Group') {
                obj.children.forEach(child => {
                    if (child.userData.hover) {
                        child.scale.lerp(new THREE.Vector3(1.2, 1.2, 1.2), 0.1);
                        child.material.opacity = 1;
                    } else {
                        child.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
                        child.material.opacity = 0.7;
                    }
                });
            }
        });

        // Rotate particles
        if (this.particles) {
            this.particles.rotation.y += 0.001;
        }

        // Update raycaster for mouse interactions
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);

        // Reset all hover states
        this.objects.forEach(obj => {
            if (obj.type === 'Group') {
                obj.children.forEach(child => {
                    child.userData.hover = false;
                });
            }
        });

        // Set hover state for intersected objects
        intersects.forEach(intersect => {
            if (intersect.object.parent && intersect.object.parent.type === 'Group') {
                intersect.object.userData.hover = true;
            }
        });

        // Render scene
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize 3D scene
let threeDScene = null;
window.addEventListener('load', () => {
    threeDScene = new ThreeDScene();
});
// Performance monitoring
class PerformanceMonitor {
    constructor() {
        this.fps = 0;
        this.frameCount = 0;
        this.lastTime = performance.now();
    }

    update() {
        this.frameCount++;
        const currentTime = performance.now();
        
        if (currentTime >= this.lastTime + 1000) {
            this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastTime));
            this.frameCount = 0;
            this.lastTime = currentTime;
            
            // Adjust quality based on FPS
            this.adjustQuality(this.fps);
        }
    }

    adjustQuality(fps) {
        if (fps < 30) {
            // Reduce quality
            this.reduceRenderQuality();
        } else if (fps > 50) {
            // Increase quality
            this.increaseRenderQuality();
        }
    }

    reduceRenderQuality() {
        // Implement quality reduction logic
    }

    increaseRenderQuality() {
        // Implement quality increase logic
    }
}