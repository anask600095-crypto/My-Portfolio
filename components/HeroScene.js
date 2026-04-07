// Hero Scene - Main 3D Environment for Portfolio
class HeroScene {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.objects = [];
        this.particles = null;
        this.isAnimating = false;
        this.init();
    }

    init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x0f172a, 10, 100);

        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            60,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 3, 15);

        // Create renderer
        this.renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);

        // Add lighting
        this.setupLighting();

        // Create central platform
        this.createCentralPlatform();

        // Create floating tech elements
        this.createFloatingElements();

        // Create particle system
        this.createParticleSystem();

        // Create interactive cubes
        this.createInteractiveCubes();

        // Create data stream effect
        this.createDataStreams();

        // Handle window resize
        window.addEventListener('resize', () => this.onResize());

        // Start animation
        this.startAnimation();
    }

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);

        // Main directional light
        const mainLight = new THREE.DirectionalLight(0x2563eb, 1);
        mainLight.position.set(10, 20, 10);
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.width = 2048;
        mainLight.shadow.mapSize.height = 2048;
        this.scene.add(mainLight);

        // Accent lights
        const accentLight1 = new THREE.PointLight(0x7c3aed, 0.8, 30);
        accentLight1.position.set(5, 5, 5);
        this.scene.add(accentLight1);

        const accentLight2 = new THREE.PointLight(0x06b6d4, 0.6, 30);
        accentLight2.position.set(-5, 3, -5);
        this.scene.add(accentLight2);

        // Rim light
        const rimLight = new THREE.DirectionalLight(0xffffff, 0.3);
        rimLight.position.set(-5, 5, -10);
        this.scene.add(rimLight);
    }

    createCentralPlatform() {
        // Main platform geometry
        const platformGeometry = new THREE.CylinderGeometry(8, 9, 0.5, 64);
        const platformMaterial = new THREE.MeshPhysicalMaterial({
            color: 0x1e293b,
            metalness: 0.4,
            roughness: 0.6,
            transmission: 0.2,
            opacity: 0.9,
            transparent: true,
            side: THREE.DoubleSide
        });

        const platform = new THREE.Mesh(platformGeometry, platformMaterial);
        platform.position.y = -2;
        platform.receiveShadow = true;
        this.scene.add(platform);
        this.objects.push(platform);

        // Platform edge glow
        const edgeGeometry = new THREE.TorusGeometry(8.5, 0.1, 16, 100);
        const edgeMaterial = new THREE.MeshBasicMaterial({
            color: 0x2563eb,
            transparent: true,
            opacity: 0.3
        });
        const edge = new THREE.Mesh(edgeGeometry, edgeMaterial);
        edge.position.y = -1.7;
        edge.rotation.x = Math.PI / 2;
        this.scene.add(edge);
        this.objects.push(edge);
    }

    createFloatingElements() {
        const techIcons = [
            { icon: '{ }', color: 0x61dafb, size: 1.5 },    // React/JS
            { icon: '</>', color: 0xe34c26, size: 1.3 },    // HTML
            { icon: '#', color: 0x264de4, size: 1.2 },      // CSS
            { icon: '{}', color: 0xf0db4f, size: 1.4 },     // JS
            { icon: '()', color: 0x007acc, size: 1.3 },     // TypeScript
            { icon: '[]', color: 0x339933, size: 1.2 },     // Node.js
            { icon: '=>', color: 0x4479a1, size: 1.5 },     // Lambda/Serverless
            { icon: '∞', color: 0x00d8ff, size: 1.4 }       // Infinity/Scale
        ];

        techIcons.forEach((tech, index) => {
            // Create text geometry for icon
            const loader = new THREE.FontLoader();
            // Note: You'll need to load a font file for actual text
            // For now, using cubes as placeholders
            
            const geometry = new THREE.BoxGeometry(tech.size, tech.size, tech.size);
            const material = new THREE.MeshPhysicalMaterial({
                color: tech.color,
                metalness: 0.8,
                roughness: 0.2,
                transmission: 0.6,
                opacity: 0.8,
                transparent: true
            });

            const cube = new THREE.Mesh(geometry, material);
            
            // Position in a circle
            const radius = 6;
            const angle = (index / techIcons.length) * Math.PI * 2;
            cube.position.set(
                Math.cos(angle) * radius,
                Math.sin(Date.now() * 0.001 + index) * 0.5 + 1,
                Math.sin(angle) * radius
            );

            cube.castShadow = true;
            cube.receiveShadow = true;

            // Store animation properties
            cube.userData = {
                originalY: cube.position.y,
                speed: 0.5 + Math.random() * 0.5,
                rotationSpeed: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.02,
                    (Math.random() - 0.5) * 0.02,
                    (Math.random() - 0.5) * 0.02
                ),
                hover: false,
                targetScale: 1
            };

            this.scene.add(cube);
            this.objects.push(cube);
        });
    }

    createParticleSystem() {
        const particleCount = 1000;
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);

        const color = new THREE.Color();

        for (let i = 0; i < particleCount; i++) {
            // Position in a sphere
            const radius = 15;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi);

            // Color based on position
            color.setHSL(
                0.6 + positions[i * 3 + 1] * 0.02,
                0.7,
                0.5
            );
            
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;

            // Random size
            sizes[i] = Math.random() * 2 + 0.5;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const material = new THREE.PointsMaterial({
            size: 0.1,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }

    createInteractiveCubes() {
        // Create CEO and Engineer perspective cubes
        const perspectives = [
            {
                type: 'ceo',
                color: 0x2563eb,
                position: new THREE.Vector3(-3, 2, 0),
                size: 1.5
            },
            {
                type: 'engineer',
                color: 0x7c3aed,
                position: new THREE.Vector3(3, 2, 0),
                size: 1.5
            }
        ];

        perspectives.forEach(perspective => {
            const geometry = new THREE.BoxGeometry(perspective.size, perspective.size, perspective.size);
            const material = new THREE.MeshPhysicalMaterial({
                color: perspective.color,
                metalness: 0.9,
                roughness: 0.1,
                transmission: 0.7,
                opacity: 0.8,
                transparent: true
            });

            const cube = new THREE.Mesh(geometry, material);
            cube.position.copy(perspective.position);
            cube.castShadow = true;
            cube.receiveShadow = true;

            // Store perspective data
            cube.userData = {
                type: perspective.type,
                originalPos: perspective.position.clone(),
                hover: false,
                selected: false,
                pulseSpeed: 1 + Math.random() * 0.5
            };

            this.scene.add(cube);
            this.objects.push(cube);
        });
    }

    createDataStreams() {
        // Create flowing data streams
        const streamCount = 5;
        
        for (let i = 0; i < streamCount; i++) {
            const points = [];
            const streamLength = 20;
            
            for (let j = 0; j < streamLength; j++) {
                points.push(new THREE.Vector3(
                    Math.sin(j * 0.3 + i) * 2,
                    j * 0.5,
                    Math.cos(j * 0.3 + i) * 2
                ));
            }

            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const material = new THREE.LineBasicMaterial({
                color: 0x06b6d4,
                transparent: true,
                opacity: 0.5,
                linewidth: 2
            });

            const line = new THREE.Line(geometry, material);
            line.position.y = -5;
            
            line.userData = {
                speed: 0.5 + Math.random() * 0.5,
                offset: i * Math.PI * 2 / streamCount
            };

            this.scene.add(line);
            this.objects.push(line);
        }
    }

    startAnimation() {
        this.isAnimating = true;
        this.animate();
    }

    animate() {
        if (!this.isAnimating) return;

        requestAnimationFrame(() => this.animate());
        const time = Date.now() * 0.001;

        // Animate floating elements
        this.objects.forEach(obj => {
            if (obj.userData) {
                // Float animation
                if (obj.userData.originalY !== undefined) {
                    obj.position.y = obj.userData.originalY + 
                        Math.sin(time * obj.userData.speed) * 0.3;
                }

                // Rotation animation
                if (obj.userData.rotationSpeed) {
                    obj.rotation.x += obj.userData.rotationSpeed.x;
                    obj.rotation.y += obj.userData.rotationSpeed.y;
                    obj.rotation.z += obj.userData.rotationSpeed.z;
                }

                // Hover scale animation
                if (obj.userData.hover) {
                    obj.userData.targetScale = 1.2;
                } else {
                    obj.userData.targetScale = 1;
                }

                // Smooth scale interpolation
                obj.scale.lerp(
                    new THREE.Vector3(
                        obj.userData.targetScale,
                        obj.userData.targetScale,
                        obj.userData.targetScale
                    ),
                    0.1
                );

                // Pulse animation for perspective cubes
                if (obj.userData.pulseSpeed) {
                    const pulse = Math.sin(time * obj.userData.pulseSpeed) * 0.1 + 1;
                    if (obj.userData.selected) {
                        obj.scale.setScalar(pulse * 1.3);
                    }
                }

                // Data stream animation
                if (obj.userData.speed && obj.type === 'Line') {
                    obj.geometry.attributes.position.array.forEach((value, index) => {
                        if (index % 3 === 1) { // y coordinate
                            obj.geometry.attributes.position.array[index] = 
                                value - obj.userData.speed * 0.1;
                            
                            // Reset position when out of bounds
                            if (value < -5) {
                                obj.geometry.attributes.position.array[index] = 10;
                            }
                        }
                    });
                    obj.geometry.attributes.position.needsUpdate = true;
                }
            }
        });

        // Rotate particles
        if (this.particles) {
            this.particles.rotation.y += 0.001;
            this.particles.rotation.x += 0.0005;
        }

        // Gentle camera movement
        this.camera.position.x = Math.sin(time * 0.1) * 1;
        this.camera.position.z = 15 + Math.cos(time * 0.05) * 0.5;
        this.camera.lookAt(0, 0, 0);

        this.renderer.render(this.scene, this.camera);
    }

    onResize() {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    setPerspective(type) {
        // Highlight selected perspective cube
        this.objects.forEach(obj => {
            if (obj.userData && obj.userData.type) {
                obj.userData.selected = obj.userData.type === type;
            }
        });
    }

    destroy() {
        this.isAnimating = false;
        
        // Clean up Three.js resources
        this.objects.forEach(obj => {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
                if (Array.isArray(obj.material)) {
                    obj.material.forEach(material => material.dispose());
                } else {
                    obj.material.dispose();
                }
            }
        });

        if (this.renderer) {
            this.renderer.dispose();
            this.container.removeChild(this.renderer.domElement);
        }
    }
}

export default HeroScene;