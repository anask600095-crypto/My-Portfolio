// Project Galaxy - 3D Interactive Project Portfolio
class ProjectGalaxy {
    constructor(container, projects) {
        this.container = container;
        this.projects = projects;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.projectSpheres = [];
        this.selectedSphere = null;
        this.rotationSpeed = 0.002;
        this.isDragging = false;
        this.previousMousePosition = { x: 0, y: 0 };
        this.init();
    }

    init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a1a);

        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 0, 15);

        // Create renderer
        this.renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.container.appendChild(this.renderer.domElement);

        // Add lighting
        this.setupLighting();

        // Create project spheres
        this.createProjectGalaxy();

        // Create connecting lines
        this.createConnections();

        // Add event listeners
        this.setupEventListeners();

        // Start animation
        this.animate();
    }

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambientLight);

        // Main directional light
        const mainLight = new THREE.DirectionalLight(0x2563eb, 0.8);
        mainLight.position.set(10, 10, 10);
        mainLight.castShadow = true;
        this.scene.add(mainLight);

        // Accent lights
        const accentLights = [
            { color: 0x7c3aed, position: [5, 5, -5] },
            { color: 0x06b6d4, position: [-5, 3, 5] },
            { color: 0x10b981, position: [0, -5, 0] }
        ];

        accentLights.forEach(light => {
            const pointLight = new THREE.PointLight(light.color, 0.6, 50);
            pointLight.position.set(...light.position);
            this.scene.add(pointLight);
        });

        // Hemisphere light for ambient color
        const hemisphereLight = new THREE.HemisphereLight(0x2563eb, 0x1e293b, 0.5);
        this.scene.add(hemisphereLight);
    }

    createProjectGalaxy() {
        const galaxyGroup = new THREE.Group();
        
        this.projects.forEach((project, index) => {
            // Calculate position on a sphere
            const radius = 8;
            const phi = Math.acos(-1 + (2 * index) / this.projects.length);
            const theta = Math.sqrt(this.projects.length * Math.PI) * phi;
            
            const x = radius * Math.sin(phi) * Math.cos(theta);
            const y = radius * Math.sin(phi) * Math.sin(theta);
            const z = radius * Math.cos(phi);

            // Create sphere geometry
            const geometry = new THREE.SphereGeometry(0.8, 32, 32);
            
            // Color based on project category
            let color;
            switch(project.category) {
                case 'ceo':
                    color = 0x2563eb; // Blue
                    break;
                case 'engineering':
                    color = 0x06b6d4; // Cyan
                    break;
                case 'startup':
                    color = 0x7c3aed; // Purple
                    break;
                default:
                    color = 0x64748b; // Gray
            }

            // Create material with glow effect
            const material = new THREE.MeshPhysicalMaterial({
                color: color,
                metalness: 0.7,
                roughness: 0.2,
                transmission: 0.8,
                opacity: 0.9,
                transparent: true,
                side: THREE.DoubleSide,
                emissive: color,
                emissiveIntensity: 0.2
            });

            // Create sphere mesh
            const sphere = new THREE.Mesh(geometry, material);
            sphere.position.set(x, y, z);
            sphere.castShadow = true;
            sphere.receiveShadow = true;

            // Store project data
            sphere.userData = {
                project: project,
                originalPosition: new THREE.Vector3(x, y, z),
                targetPosition: new THREE.Vector3(x, y, z),
                hover: false,
                selected: false,
                pulseSpeed: 0.5 + Math.random() * 0.5,
                rotationSpeed: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.02,
                    (Math.random() - 0.5) * 0.02,
                    (Math.random() - 0.5) * 0.02
                )
            };

            // Create glow effect
            this.createSphereGlow(sphere, color);

            // Create label
            this.createSphereLabel(sphere, project.title);

            galaxyGroup.add(sphere);
            this.projectSpheres.push(sphere);
        });

        this.scene.add(galaxyGroup);
    }

    createSphereGlow(sphere, color) {
        const glowGeometry = new THREE.SphereGeometry(1.2, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.2,
            side: THREE.BackSide
        });

        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.position.copy(sphere.position);
        
        glow.userData = {
            parent: sphere,
            pulseSpeed: 0.3 + Math.random() * 0.3
        };

        sphere.add(glow);
    }

    createSphereLabel(sphere, text) {
        // Create canvas for text texture
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 128;

        // Draw text
        context.fillStyle = 'rgba(255, 255, 255, 0.9)';
        context.font = 'bold 48px Inter, sans-serif';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(text, canvas.width / 2, canvas.height / 2);

        // Create texture from canvas
        const texture = new THREE.CanvasTexture(canvas);
        
        // Create sprite material
        const spriteMaterial = new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            opacity: 0
        });

        // Create sprite
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.position.y = 2;
        sprite.scale.set(4, 1, 1);

        sprite.userData = {
            parent: sphere,
            visible: false
        };

        sphere.add(sprite);
    }

    createConnections() {
        // Create lines connecting related projects
        const lineMaterial = new THREE.LineBasicMaterial({
            color: 0x4f46e5,
            transparent: true,
            opacity: 0.2,
            linewidth: 1
        });

        // Connect each sphere to a few others
        this.projectSpheres.forEach((sphere, i) => {
            // Connect to next 3 spheres
            for (let j = 1; j <= 3; j++) {
                const targetIndex = (i + j) % this.projectSpheres.length;
                const targetSphere = this.projectSpheres[targetIndex];

                const points = [
                    sphere.position.clone(),
                    targetSphere.position.clone()
                ];

                const geometry = new THREE.BufferGeometry().setFromPoints(points);
                const line = new THREE.Line(geometry, lineMaterial);

                line.userData = {
                    source: sphere,
                    target: targetSphere,
                    pulseOffset: Math.random() * Math.PI * 2
                };

                this.scene.add(line);
                this.objects.push(line);
            }
        });
    }

    setupEventListeners() {
        // Mouse events for interaction
        this.container.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.container.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.container.addEventListener('mouseup', () => this.onMouseUp());
        this.container.addEventListener('wheel', (e) => this.onMouseWheel(e));

        // Touch events for mobile
        this.container.addEventListener('touchstart', (e) => this.onTouchStart(e));
        this.container.addEventListener('touchmove', (e) => this.onTouchMove(e));
        this.container.addEventListener('touchend', () => this.onTouchEnd());

        // Raycaster for object selection
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
    }

    onMouseDown(event) {
        this.isDragging = true;
        this.previousMousePosition = {
            x: event.clientX,
            y: event.clientY
        };

        // Check for sphere click
        this.updateMousePosition(event);
        this.checkIntersections();
    }

    onMouseMove(event) {
        if (this.isDragging) {
            const deltaMove = {
                x: event.clientX - this.previousMousePosition.x,
                y: event.clientY - this.previousMousePosition.y
            };

            // Rotate galaxy
            this.rotateGalaxy(deltaMove.x * 0.01, deltaMove.y * 0.01);

            this.previousMousePosition = {
                x: event.clientX,
                y: event.clientY
            };
        } else {
            // Hover detection
            this.updateMousePosition(event);
            this.checkHover();
        }
    }

    onMouseUp() {
        this.isDragging = false;
    }

    onMouseWheel(event) {
        // Zoom in/out
        const zoomSpeed = 0.001;
        this.camera.position.z += event.deltaY * zoomSpeed;
        this.camera.position.z = Math.max(5, Math.min(30, this.camera.position.z));
    }

    onTouchStart(event) {
        event.preventDefault();
        this.isDragging = true;
        this.previousMousePosition = {
            x: event.touches[0].clientX,
            y: event.touches[0].clientY
        };
    }

    onTouchMove(event) {
        event.preventDefault();
        if (this.isDragging && event.touches.length === 1) {
            const deltaMove = {
                x: event.touches[0].clientX - this.previousMousePosition.x,
                y: event.touches[0].clientY - this.previousMousePosition.y
            };

            this.rotateGalaxy(deltaMove.x * 0.02, deltaMove.y * 0.02);

            this.previousMousePosition = {
                x: event.touches[0].clientX,
                y: event.touches[0].clientY
            };
        }
    }

    onTouchEnd() {
        this.isDragging = false;
    }

    updateMousePosition(event) {
        const rect = this.container.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / this.container.clientWidth) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / this.container.clientHeight) * 2 + 1;
    }

    checkHover() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.projectSpheres);

        // Reset all hover states
        this.projectSpheres.forEach(sphere => {
            if (sphere.userData.hover && !sphere.userData.selected) {
                sphere.userData.hover = false;
                sphere.scale.setScalar(1);
                
                // Hide label
                const label = sphere.children.find(child => child.type === 'Sprite');
                if (label) label.material.opacity = 0;
            }
        });

        // Set hover state for intersected sphere
        if (intersects.length > 0) {
            const sphere = intersects[0].object;
            if (!sphere.userData.selected) {
                sphere.userData.hover = true;
                
                // Show label
                const label = sphere.children.find(child => child.type === 'Sprite');
                if (label) {
                    label.material.opacity = 1;
                    label.userData.visible = true;
                }
            }
        }
    }

    checkIntersections() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.projectSpheres);

        if (intersects.length > 0) {
            this.selectSphere(intersects[0].object);
        }
    }

    selectSphere(sphere) {
        // Deselect previous sphere
        if (this.selectedSphere && this.selectedSphere !== sphere) {
            this.selectedSphere.userData.selected = false;
            this.selectedSphere.userData.targetPosition.copy(
                this.selectedSphere.userData.originalPosition
            );
            
            // Hide label
            const label = this.selectedSphere.children.find(child => child.type === 'Sprite');
            if (label) label.material.opacity = 0;
        }

        // Select new sphere
        this.selectedSphere = sphere;
        sphere.userData.selected = true;
        sphere.userData.hover = false;
        
        // Move sphere to center
        sphere.userData.targetPosition.set(0, 0, 0);

        // Show label
        const label = sphere.children.find(child => child.type === 'Sprite');
        if (label) label.material.opacity = 1;

        // Dispatch custom event for project selection
        const event = new CustomEvent('projectSelected', {
            detail: sphere.userData.project
        });
        this.container.dispatchEvent(event);
    }

    rotateGalaxy(deltaX, deltaY) {
        this.projectSpheres.forEach(sphere => {
            if (!sphere.userData.selected) {
                // Rotate around center
                const axis = new THREE.Vector3(-deltaY, deltaX, 0).normalize();
                const angle = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
                
                sphere.position.applyAxisAngle(axis, angle);
                sphere.userData.originalPosition.applyAxisAngle(axis, angle);
                sphere.userData.targetPosition.applyAxisAngle(axis, angle);
            }
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const time = Date.now() * 0.001;

        // Update sphere positions and animations
        this.projectSpheres.forEach(sphere => {
            // Smooth position interpolation
            sphere.position.lerp(sphere.userData.targetPosition, 0.1);

            // Rotation animation
            if (sphere.userData.rotationSpeed) {
                sphere.rotation.x += sphere.userData.rotationSpeed.x;
                sphere.rotation.y += sphere.userData.rotationSpeed.y;
                sphere.rotation.z += sphere.userData.rotationSpeed.z;
            }

            // Scale animation based on state
            let targetScale = 1;
            if (sphere.userData.hover) targetScale = 1.2;
            if (sphere.userData.selected) targetScale = 1.5;
            
            sphere.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);

            // Pulse animation for glow
            const glow = sphere.children.find(child => child.type === 'Mesh' && child.material.side === THREE.BackSide);
            if (glow) {
                const pulse = Math.sin(time * glow.userData.pulseSpeed) * 0.1 + 1;
                glow.scale.setScalar(pulse);
            }

            // Update label position to face camera
            const label = sphere.children.find(child => child.type === 'Sprite');
            if (label && label.userData.visible) {
                label.lookAt(this.camera.position);
            }
        });

        // Animate connection lines
        this.objects.forEach(obj => {
            if (obj.type === 'Line' && obj.userData) {
                // Pulsing opacity
                const opacity = 0.2 + Math.sin(time * 2 + obj.userData.pulseOffset) * 0.1;
                obj.material.opacity = opacity;

                // Update line positions if spheres moved
                const positions = obj.geometry.attributes.position.array;
                positions[0] = obj.userData.source.position.x;
                positions[1] = obj.userData.source.position.y;
                positions[2] = obj.userData.source.position.z;
                positions[3] = obj.userData.target.position.x;
                positions[4] = obj.userData.target.position.y;
                positions[5] = obj.userData.target.position.z;
                obj.geometry.attributes.position.needsUpdate = true;
            }
        });

        // Auto-rotate when not dragging
        if (!this.isDragging && !this.selectedSphere) {
            this.projectSpheres.forEach(sphere => {
                if (!sphere.userData.selected) {
                    sphere.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.rotationSpeed);
                    sphere.userData.originalPosition.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.rotationSpeed);
                    sphere.userData.targetPosition.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.rotationSpeed);
                }
            });
        }

        this.renderer.render(this.scene, this.camera);
    }

    filterProjects(category) {
        this.projectSpheres.forEach(sphere => {
            const shouldShow = category === 'all' || sphere.userData.project.category === category;
            
            sphere.visible = shouldShow;
            sphere.children.forEach(child => {
                child.visible = shouldShow;
            });
        });
    }

    onResize() {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    destroy() {
        // Clean up
        this.projectSpheres.forEach(sphere => {
            if (sphere.geometry) sphere.geometry.dispose();
            if (sphere.material) sphere.material.dispose();
            
            sphere.children.forEach(child => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) child.material.dispose();
            });
        });

        this.objects.forEach(obj => {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) obj.material.dispose();
        });

        if (this.renderer) {
            this.renderer.dispose();
            this.container.removeChild(this.renderer.domElement);
        }
    }
}

export default ProjectGalaxy;