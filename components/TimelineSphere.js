// Timeline Sphere - 3D Interactive Career Timeline
class TimelineSphere {
    constructor(container, milestones) {
        this.container = container;
        this.milestones = milestones;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.timelinePoints = [];
        this.selectedMilestone = null;
        this.sphereRadius = 10;
        this.init();
    }

    init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0f172a);

        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            60,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 0, 20);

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

        // Create timeline sphere
        this.createTimelineSphere();

        // Create milestone points
        this.createMilestonePoints();

        // Create connecting path
        this.createTimelinePath();

        // Create year labels
        this.createYearLabels();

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

        // Point lights for each milestone
        this.milestones.forEach((milestone, index) => {
            const position = this.getSpherePosition(index);
            const pointLight = new THREE.PointLight(0x06b6d4, 0.5, 20);
            pointLight.position.copy(position);
            this.scene.add(pointLight);
        });

        // Hemisphere light
        const hemisphereLight = new THREE.HemisphereLight(0x2563eb, 0x1e293b, 0.5);
        this.scene.add(hemisphereLight);
    }

    createTimelineSphere() {
        // Create transparent sphere as timeline base
        const sphereGeometry = new THREE.SphereGeometry(this.sphereRadius, 64, 64);
        const sphereMaterial = new THREE.MeshPhysicalMaterial({
            color: 0x1e293b,
            metalness: 0.2,
            roughness: 0.8,
            transmission: 0.9,
            opacity: 0.1,
            transparent: true,
            side: THREE.DoubleSide
        });

        const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
        sphere.receiveShadow = true;
        this.scene.add(sphere);

        // Add wireframe for structure
        const wireframe = new THREE.WireframeGeometry(sphereGeometry);
        const lineMaterial = new THREE.LineBasicMaterial({
            color: 0x4f46e5,
            transparent: true,
            opacity: 0.2,
            linewidth: 1
        });

        const lines = new THREE.LineSegments(wireframe, lineMaterial);
        lines.position.copy(sphere.position);
        this.scene.add(lines);
    }

    createMilestonePoints() {
        const milestoneGroup = new THREE.Group();

        this.milestones.forEach((milestone, index) => {
            const position = this.getSpherePosition(index);
            
            // Create milestone point
            const pointGeometry = new THREE.SphereGeometry(0.3, 16, 16);
            
            // Color based on milestone type
            let color;
            if (milestone.type === 'education') color = 0x10b981;
            else if (milestone.type === 'work') color = 0x2563eb;
            else if (milestone.type === 'achievement') color = 0xf59e0b;
            else color = 0x7c3aed;

            const pointMaterial = new THREE.MeshPhysicalMaterial({
                color: color,
                metalness: 0.8,
                roughness: 0.2,
                transmission: 0.6,
                opacity: 0.9,
                transparent: true,
                emissive: color,
                emissiveIntensity: 0.3
            });

            const point = new THREE.Mesh(pointGeometry, pointMaterial);
            point.position.copy(position);
            point.castShadow = true;

            // Store milestone data
            point.userData = {
                milestone: milestone,
                index: index,
                originalPosition: position.clone(),
                hover: false,
                selected: false,
                pulseSpeed: 0.5 + Math.random() * 0.5,
                rotationSpeed: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.01,
                    (Math.random() - 0.5) * 0.01,
                    (Math.random() - 0.5) * 0.01
                )
            };

            // Create glow effect
            this.createPointGlow(point, color);

            // Create connection line to center
            this.createConnectionLine(point);

            // Create milestone info panel
            this.createInfoPanel(point);

            milestoneGroup.add(point);
            this.timelinePoints.push(point);
        });

        this.scene.add(milestoneGroup);
    }

    getSpherePosition(index) {
        // Position milestones along a spiral on the sphere
        const total = this.milestones.length;
        const phi = Math.acos(-1 + (2 * index) / total);
        const theta = Math.sqrt(total * Math.PI) * phi;
        
        const x = this.sphereRadius * Math.sin(phi) * Math.cos(theta);
        const y = this.sphereRadius * Math.sin(phi) * Math.sin(theta);
        const z = this.sphereRadius * Math.cos(phi);
        
        return new THREE.Vector3(x, y, z);
    }

    createPointGlow(point, color) {
        const glowGeometry = new THREE.SphereGeometry(0.6, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.3,
            side: THREE.BackSide
        });

        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.position.copy(point.position);
        
        glow.userData = {
            parent: point,
            pulseSpeed: 0.3 + Math.random() * 0.3
        };

        point.add(glow);
    }

    createConnectionLine(point) {
        const lineGeometry = new THREE.BufferGeometry();
        const points = [
            new THREE.Vector3(0, 0, 0),
            point.position.clone()
        ];
        lineGeometry.setFromPoints(points);

        const lineMaterial = new THREE.LineBasicMaterial({
            color: 0x4f46e5,
            transparent: true,
            opacity: 0.1,
            linewidth: 1
        });

        const line = new THREE.Line(lineGeometry, lineMaterial);
        
        line.userData = {
            parent: point
        };

        this.scene.add(line);
        this.objects.push(line);
    }

    createInfoPanel(point) {
        // Create canvas for info texture
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 256;

        // Draw background
        context.fillStyle = 'rgba(15, 23, 42, 0.9)';
        context.fillRect(0, 0, canvas.width, canvas.height);

        // Draw text
        const milestone = point.userData.milestone;
        
        // Year
        context.fillStyle = '#06b6d4';
        context.font = 'bold 32px Inter, sans-serif';
        context.textAlign = 'center';
        context.fillText(milestone.year, canvas.width / 2, 50);

        // Title
        context.fillStyle = '#ffffff';
        context.font = 'bold 24px Inter, sans-serif';
        context.fillText(milestone.title, canvas.width / 2, 100);

        // Company
        context.fillStyle = '#94a3b8';
        context.font = '18px Inter, sans-serif';
        context.fillText(milestone.company, canvas.width / 2, 130);

        // Description (truncated)
        context.fillStyle = '#cbd5e1';
        context.font = '16px Inter, sans-serif';
        context.textAlign = 'left';
        this.wrapText(context, milestone.description, 50, 160, canvas.width - 100, 24);

        // Create texture from canvas
        const texture = new THREE.CanvasTexture(canvas);
        
        // Create plane for info panel
        const planeGeometry = new THREE.PlaneGeometry(3, 1.5);
        const planeMaterial = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide
        });

        const plane = new THREE.Mesh(planeGeometry, planeMaterial);
        plane.position.y = 1.5;
        
        plane.userData = {
            parent: point,
            visible: false
        };

        point.add(plane);
    }

    wrapText(context, text, x, y, maxWidth, lineHeight) {
        const words = text.split(' ');
        let line = '';
        let lineCount = 0;

        for (let i = 0; i < words.length; i++) {
            const testLine = line + words[i] + ' ';
            const metrics = context.measureText(testLine);
            const testWidth = metrics.width;

            if (testWidth > maxWidth && i > 0) {
                context.fillText(line, x, y);
                line = words[i] + ' ';
                y += lineHeight;
                lineCount++;
                
                if (lineCount >= 3) {
                    context.fillText('...', x, y);
                    break;
                }
            } else {
                line = testLine;
            }
        }
        
        if (lineCount < 3) {
            context.fillText(line, x, y);
        }
    }

    createTimelinePath() {
        // Create a smooth path connecting all milestones
        const pathPoints = this.timelinePoints.map(point => 
            point.userData.originalPosition.clone()
        );

        // Add first point at end to close the path
        pathPoints.push(pathPoints[0].clone());

        const curve = new THREE.CatmullRomCurve3(pathPoints);
        const curvePoints = curve.getPoints(100);

        const pathGeometry = new THREE.BufferGeometry().setFromPoints(curvePoints);
        const pathMaterial = new THREE.LineBasicMaterial({
            color: 0x7c3aed,
            transparent: true,
            opacity: 0.3,
            linewidth: 2
        });

        const path = new THREE.Line(pathGeometry, pathMaterial);
        this.scene.add(path);
        this.objects.push(path);
    }

    createYearLabels() {
        // Create floating year labels
        this.timelinePoints.forEach((point, index) => {
            const milestone = point.userData.milestone;
            
            // Create canvas for year label
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.width = 128;
            canvas.height = 64;

            // Draw year
            context.fillStyle = 'rgba(255, 255, 255, 0.8)';
            context.font = 'bold 24px Inter, sans-serif';
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.fillText(milestone.year, canvas.width / 2, canvas.height / 2);

            // Create texture
            const texture = new THREE.CanvasTexture(canvas);
            
            // Create sprite
            const spriteMaterial = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                opacity: 0.5
            });

            const sprite = new THREE.Sprite(spriteMaterial);
            const offset = point.position.clone().normalize().multiplyScalar(1.5);
            sprite.position.copy(point.position).add(offset);
            sprite.scale.set(2, 1, 1);

            sprite.userData = {
                parent: point
            };

            this.scene.add(sprite);
            this.objects.push(sprite);
        });
    }

    setupEventListeners() {
        // Mouse events
        this.container.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.container.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.container.addEventListener('mouseup', () => this.onMouseUp());
        this.container.addEventListener('wheel', (e) => this.onMouseWheel(e));

        // Touch events
        this.container.addEventListener('touchstart', (e) => this.onTouchStart(e));
        this.container.addEventListener('touchmove', (e) => this.onTouchMove(e));
        this.container.addEventListener('touchend', () => this.onTouchEnd());

        // Raycaster for interaction
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
    }

    onMouseDown(event) {
        this.isDragging = true;
        this.previousMousePosition = {
            x: event.clientX,
            y: event.clientY
        };

        // Check for milestone click
        this.updateMousePosition(event);
        this.checkIntersections();
    }

    onMouseMove(event) {
        if (this.isDragging) {
            const deltaMove = {
                x: event.clientX - this.previousMousePosition.x,
                y: event.clientY - this.previousMousePosition.y
            };

            // Rotate timeline sphere
            this.rotateSphere(deltaMove.x * 0.01, deltaMove.y * 0.01);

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
        this.camera.position.z = Math.max(10, Math.min(50, this.camera.position.z));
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

            this.rotateSphere(deltaMove.x * 0.02, deltaMove.y * 0.02);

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
        const intersects = this.raycaster.intersectObjects(this.timelinePoints);

        // Reset all hover states
        this.timelinePoints.forEach(point => {
            if (point.userData.hover && !point.userData.selected) {
                point.userData.hover = false;
                point.scale.setScalar(1);
                
                // Hide info panel
                const infoPanel = point.children.find(child => child.type === 'Mesh' && child.material.map);
                if (infoPanel) infoPanel.material.opacity = 0;
            }
        });

        // Set hover state for intersected point
        if (intersects.length > 0) {
            const point = intersects[0].object;
            if (!point.userData.selected) {
                point.userData.hover = true;
                
                // Show info panel
                const infoPanel = point.children.find(child => child.type === 'Mesh' && child.material.map);
                if (infoPanel) {
                    infoPanel.material.opacity = 1;
                    infoPanel.userData.visible = true;
                    infoPanel.lookAt(this.camera.position);
                }
            }
        }
    }

    checkIntersections() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.timelinePoints);

        if (intersects.length > 0) {
            this.selectMilestone(intersects[0].object);
        }
    }

    selectMilestone(point) {
        // Deselect previous milestone
        if (this.selectedMilestone && this.selectedMilestone !== point) {
            this.selectedMilestone.userData.selected = false;
            this.selectedMilestone.userData.targetPosition.copy(
                this.selectedMilestone.userData.originalPosition
            );
            
            // Hide info panel
            const infoPanel = this.selectedMilestone.children.find(child => 
                child.type === 'Mesh' && child.material.map
            );
            if (infoPanel) infoPanel.material.opacity = 0;
        }

        // Select new milestone
        this.selectedMilestone = point;
        point.userData.selected = true;
        point.userData.hover = false;
        
        // Move milestone forward
        point.userData.targetPosition.copy(
            point.userData.originalPosition.clone().normalize().multiplyScalar(this.sphereRadius * 1.2)
        );

        // Show info panel
        const infoPanel = point.children.find(child => 
            child.type === 'Mesh' && child.material.map
        );
        if (infoPanel) {
            infoPanel.material.opacity = 1;
            infoPanel.lookAt(this.camera.position);
        }

        // Dispatch custom event
        const event = new CustomEvent('milestoneSelected', {
            detail: point.userData.milestone
        });
        this.container.dispatchEvent(event);
    }

    rotateSphere(deltaX, deltaY) {
        const axis = new THREE.Vector3(-deltaY, deltaX, 0).normalize();
        const angle = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        
        // Rotate all timeline points
        this.timelinePoints.forEach(point => {
            if (!point.userData.selected) {
                point.position.applyAxisAngle(axis, angle);
                point.userData.originalPosition.applyAxisAngle(axis, angle);
                point.userData.targetPosition.applyAxisAngle(axis, angle);
            }
        });

        // Update connection lines
        this.objects.forEach(obj => {
            if (obj.type === 'Line' && obj.userData && obj.userData.parent) {
                const point = obj.userData.parent;
                const positions = obj.geometry.attributes.position.array;
                
                // Update line from center to point
                positions[0] = 0;
                positions[1] = 0;
                positions[2] = 0;
                positions[3] = point.position.x;
                positions[4] = point.position.y;
                positions[5] = point.position.z;
                
                obj.geometry.attributes.position.needsUpdate = true;
            }
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const time = Date.now() * 0.001;

        // Update milestone points
        this.timelinePoints.forEach(point => {
            // Smooth position interpolation
            point.position.lerp(point.userData.targetPosition, 0.1);

            // Rotation animation
            if (point.userData.rotationSpeed) {
                point.rotation.x += point.userData.rotationSpeed.x;
                point.rotation.y += point.userData.rotationSpeed.y;
                point.rotation.z += point.userData.rotationSpeed.z;
            }

            // Scale animation
            let targetScale = 1;
            if (point.userData.hover) targetScale = 1.5;
            if (point.userData.selected) targetScale = 2;
            
            point.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);

            // Pulse animation for glow
            const glow = point.children.find(child => 
                child.type === 'Mesh' && child.material.side === THREE.BackSide
            );
            if (glow) {
                const pulse = Math.sin(time * glow.userData.pulseSpeed) * 0.1 + 1;
                glow.scale.setScalar(pulse);
            }

            // Update info panel to face camera
            const infoPanel = point.children.find(child => 
                child.type === 'Mesh' && child.material.map
            );
            if (infoPanel && infoPanel.userData.visible) {
                infoPanel.lookAt(this.camera.position);
            }
        });

        // Auto-rotate when not interacting
        if (!this.isDragging && !this.selectedMilestone) {
            this.timelinePoints.forEach(point => {
                if (!point.userData.selected) {
                    const axis = new THREE.Vector3(0, 1, 0);
                    point.position.applyAxisAngle(axis, 0.001);
                    point.userData.originalPosition.applyAxisAngle(axis, 0.001);
                    point.userData.targetPosition.applyAxisAngle(axis, 0.001);
                }
            });
        }

        // Update camera to look at center
        this.camera.lookAt(0, 0, 0);

        this.renderer.render(this.scene, this.camera);
    }

    onResize() {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    destroy() {
        // Clean up resources
        this.timelinePoints.forEach(point => {
            if (point.geometry) point.geometry.dispose();
            if (point.material) point.material.dispose();
            
            point.children.forEach(child => {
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

export default TimelineSphere;