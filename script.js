// Main Application Controller
class PortfolioApp {
    constructor() {
        this.currentView = 'ceo'; // 'ceo' or 'engineer'
        this.projects = [];
        this.isLoading = true;
        this.init();
    }

    async init() {
        this.setupEventListeners();
        this.loadProjects();
        this.setupScrollAnimations();
        this.setupTypewriter();
        this.setupStatsCounter();
        this.setupTechConstellation();
        this.setupTimeline();
        
        // Simulate loading
        setTimeout(() => {
            this.hideLoadingScreen();
        }, 2000);
    }

    setupEventListeners() {
        // Theme Toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            document.body.classList.toggle('light-mode');
            const icon = document.querySelector('#themeToggle i');
            if (document.body.classList.contains('light-mode')) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
        });

        // View Toggle
        document.getElementById('viewToggle').addEventListener('click', () => {
            this.currentView = this.currentView === 'ceo' ? 'engineer' : 'ceo';
            const label = document.querySelector('.toggle-label');
            const switchBtn = document.querySelector('.toggle-switch');
            
            label.textContent = this.currentView === 'MY' ? 'MY View' : 'Engineer View';
            switchBtn.style.transform = this.currentView === 'MY' ? 'translateX(0)' : 'translateX(16px)';
            
            this.updateView();
        });

        // Navigation Smooth Scroll
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                const targetSection = document.querySelector(targetId);
                
                if (targetSection) {
                    targetSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    
                    // Update active nav link
                    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                }
            });
        });

        // Filter Projects
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.filterProjects(btn.dataset.filter);
            });
        });

        // Contact Form
        document.getElementById('contactForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitContactForm();
        });

        // Explore Projects Button
        document.getElementById('exploreProjects').addEventListener('click', () => {
            document.getElementById('projects').scrollIntoView({
                behavior: 'smooth'
            });
        });

        // Connect Button
        document.getElementById('connectBtn').addEventListener('click', () => {
            document.getElementById('contact').scrollIntoView({
                behavior: 'smooth'
            });
        });

        // Scroll Spy for Navigation
        window.addEventListener('scroll', () => {
            this.updateActiveNav();
        });
    }

    updateView() {
        const sections = document.querySelectorAll('.section');
        sections.forEach(section => {
            if (this.currentView === 'My') {
                section.classList.remove('engineer-view');
                section.classList.add('ceo-view');
            } else {
                section.classList.remove('My-view');
                section.classList.add('engineer-view');
            }
        });
    }

    async loadProjects() {
        // Sample project data
        this.projects = [
            {
                id: 1,
                title: "Enterprise AI Platform",
                description: "Led development of an AI-powered analytics platform serving Fortune 500 companies. Architected microservices and ML pipeline handling 1M+ requests daily.",
                tags: ["AI", "CEO", "Engineering"],
                category: "ceo",
                metrics: {
                    scale: "Enterprise",
                    users: "10K+",
                    revenue: "$5M ARR"
                },
                color: "#2563eb"
            },
            {
                id: 2,
                title: "FinTech Startup MVP",
                description: "Built and launched a financial technology startup from concept to Series A funding. Full-stack development and business strategy.",
                tags: ["Startup", "CEO", "Full-Stack"],
                category: "startup",
                metrics: {
                    scale: "Startup",
                    users: "50K+",
                    funding: "$2M"
                },
                color: "#7c3aed"
            },
            {
                id: 3,
                title: "Cloud Migration Strategy",
                description: "Architected and executed cloud migration for legacy systems, reducing costs by 40% while improving scalability and performance.",
                tags: ["Cloud", "Engineering", "DevOps"],
                category: "engineering",
                metrics: {
                    scale: "Enterprise",
                    savings: "40%",
                    performance: "+300%"
                },
                color: "#06b6d4"
            },
            {
                id: 4,
                title: "Team Leadership Platform",
                description: "Developed internal platform for managing distributed engineering teams with AI-driven productivity insights.",
                tags: ["Management", "CEO", "Product"],
                category: "ceo",
                metrics: {
                    scale: "Internal",
                    teams: "15+",
                    productivity: "+25%"
                },
                color: "#10b981"
            },
            {
                id: 5,
                title: "Real-time Analytics Engine",
                description: "Built high-performance analytics engine processing 10TB+ of data daily with sub-second query response times.",
                tags: ["Big Data", "Engineering", "Backend"],
                category: "engineering",
                metrics: {
                    scale: "Enterprise",
                    data: "10TB/day",
                    latency: "<1s"
                },
                color: "#f59e0b"
            },
            {
                id: 6,
                title: "Backend Infrastructure API",
                description: "Designed and deployed a resilient backend API platform with fault-tolerant services and real-time monitoring.",
                tags: ["Backend", "API", "Engineering"],
                category: "engineering",
                metrics: {
                    uptime: "99.99%",
                    requests: "500K/day",
                    latency: "<120ms"
                },
                color: "#22c55e"
            },
            {
                id: 7,
                title: "Developer Tools Startup",
                description: "Founded and led developer tools company, building products used by 100K+ developers worldwide.",
                tags: ["Startup", "CEO", "Tools"],
                category: "startup",
                metrics: {
                    scale: "Global",
                    developers: "100K+",
                    revenue: "$1.5M ARR"
                },
                color: "#8b5cf6"
            }
        ];

        this.renderProjects();
    }

    renderProjects() {
        const grid = document.getElementById('projectsGrid');
        grid.innerHTML = '';
        
        this.projects.forEach(project => {
            const projectCard = this.createProjectCard(project);
            grid.appendChild(projectCard);
        });
    }

    createProjectCard(project) {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.dataset.category = project.category;
        
        card.innerHTML = `
            <div class="project-image" style="background: linear-gradient(45deg, ${project.color}, ${this.lightenColor(project.color, 30)})">
                <div class="project-tags">
                    ${project.tags.map(tag => `<span class="project-tag">${tag}</span>`).join('')}
                </div>
            </div>
            <div class="project-content">
                <h3>${project.title}</h3>
                <p>${project.description}</p>
                <div class="project-stats">
                    ${Object.entries(project.metrics).map(([key, value]) => `
                        <div class="stat">
                            <div class="stat-value">${value}</div>
                            <div class="stat-label">${key}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        card.addEventListener('click', () => {
            this.openProjectModal(project);
        });
        
        return card;
    }

    filterProjects(filter) {
        const cards = document.querySelectorAll('.project-card');
        cards.forEach(card => {
            if (filter === 'all' || card.dataset.category === filter) {
                card.style.display = 'block';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 10);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });
    }

    setupTypewriter() {
        // Word rotation animation is handled by CSS
    }

    setupStatsCounter() {
        const stats = document.querySelectorAll('.stat-number');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const stat = entry.target;
                    const target = parseInt(stat.dataset.count);
                    const duration = 2000;
                    const step = target / (duration / 16);
                    let current = 0;
                    
                    const timer = setInterval(() => {
                        current += step;
                        if (current >= target) {
                            current = target;
                            clearInterval(timer);
                        }
                        stat.textContent = Math.floor(current);
                    }, 16);
                    
                    observer.unobserve(stat);
                }
            });
        }, { threshold: 0.5 });
        
        stats.forEach(stat => observer.observe(stat));
    }

    setupTechConstellation() {
        const container = document.getElementById('techConstellation');
        if (!container) {
            // When the left tech constellation is removed, do not throw an error.
            return;
        }

        const techs = [
            { name: 'React', level: 95, color: '#61dafb' },
            { name: 'Node.js', level: 90, color: '#68a063' },
            { name: 'Python', level: 85, color: '#3572A5' },
            { name: 'AWS', level: 88, color: '#FF9900' },
            { name: 'Docker', level: 82, color: '#2496ed' },
            { name: 'Kubernetes', level: 80, color: '#326ce5' },
            { name: 'TypeScript', level: 92, color: '#3178c6' },
            { name: 'GraphQL', level: 85, color: '#e10098' },
            { name: 'PostgreSQL', level: 87, color: '#336791' },
            { name: 'Redis', level: 83, color: '#d82c20' },
            { name: 'Elasticsearch', level: 78, color: '#005571' },
            { name: 'Terraform', level: 75, color: '#7b42bc' }
        ];

        techs.forEach((tech, index) => {
            const angle = (index / techs.length) * Math.PI * 2;
            const radius = 150;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            const techNode = document.createElement('div');
            techNode.className = 'tech-node';
            techNode.style.cssText = `
                position: absolute;
                left: 50%;
                top: 50%;
                transform: translate(${x}px, ${y}px);
                width: 60px;
                height: 60px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: ${tech.color};
                font-size: 24px;
                cursor: pointer;
                transition: all 0.3s ease;
                border: 2px solid ${tech.color};
            `;
            
            techNode.innerHTML = `<i class="fab fa-${tech.name.toLowerCase()}"></i>`;
            
            techNode.addEventListener('mouseenter', () => {
                techNode.style.transform = `translate(${x}px, ${y}px) scale(1.2)`;
                techNode.style.boxShadow = `0 0 30px ${tech.color}`;
                this.showTechTooltip(tech);
            });
            
            techNode.addEventListener('mouseleave', () => {
                techNode.style.transform = `translate(${x}px, ${y}px)`;
                techNode.style.boxShadow = 'none';
                this.hideTechTooltip();
            });
            
            container.appendChild(techNode);
            
            // Create connection lines
            const line = document.createElement('div');
            line.className = 'tech-connection';
            line.style.cssText = `
                position: absolute;
                left: 50%;
                top: 50%;
                width: ${radius * 2}px;
                height: ${radius * 2}px;
                border-radius: 50%;
                border: 1px solid rgba(255, 255, 255, 0.1);
                transform: translate(-50%, -50%);
            `;
            container.appendChild(line);
        });
    }

    showTechTooltip(tech) {
        let tooltip = document.querySelector('.tech-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.className = 'tech-tooltip';
            document.body.appendChild(tooltip);
        }
        
        tooltip.innerHTML = `
            <h4>${tech.name}</h4>
            <div class="skill-level">
                <div class="level-bar">
                    <div class="level-fill" style="width: ${tech.level}%; background: ${tech.color};"></div>
                </div>
                <span class="level-percent">${tech.level}%</span>
            </div>
        `;
        
        tooltip.style.display = 'block';
    }

    hideTechTooltip() {
        const tooltip = document.querySelector('.tech-tooltip');
        if (tooltip) {
            tooltip.style.display = 'none';
        }
    }

    setupTimeline() {
        const milestones = [
            {
                year: "2025-Present",
                title: "Front-End & UI/UX Designer",
                company: "TechVision Inc.",
                description: "Leading AI startup with 50+ team members. Raised $20M Series B."
            },
          
            
            {
                year: "2020-2021",
                title: "Asst Procurement Officer",
                company: "Meko Textile",
                description: "Assisted in managing procurement processes and supplier relationships."
            },
            {
                year: "2022-2022",
                title: "Sales Executive",
                company: "S.S Associates",
                description: "Managed sales operations and client relationships."
            },
            {
                year: "2025-2025",
                title: "Sales Executive",
                company: "Xtremers Pack",
                description: "Managed sales operations and client relationships."
            }
        ];

        const container = document.querySelector('.timeline-milestones');
        
        milestones.forEach(milestone => {
            const milestoneEl = document.createElement('div');
            milestoneEl.className = 'milestone';
            
            milestoneEl.innerHTML = `
                <div class="milestone-year">${milestone.year}</div>
                <h3 class="milestone-title">${milestone.title}</h3>
                <div class="milestone-role">${milestone.company}</div>
                <p class="milestone-description">${milestone.description}</p>
            `;
            
            container.appendChild(milestoneEl);
        });
    }

    setupScrollAnimations() {
        // Initialize GSAP ScrollTrigger
        gsap.registerPlugin(ScrollTrigger);

        // Hero entrance animation
        gsap.from('.hero-badge', {
            opacity: 0,
            y: 20,
            duration: 1,
            delay: 0.2,
            ease: 'power3.out'
        });

        gsap.from('.hero-title', {
            opacity: 0,
            y: 40,
            duration: 1.1,
            delay: 0.3,
            ease: 'power3.out'
        });

        gsap.from('.hero-subtitle', {
            opacity: 0,
            y: 40,
            duration: 1,
            delay: 0.45,
            ease: 'power3.out'
        });

        gsap.from('.hero-actions .btn', {
            opacity: 0,
            y: 30,
            duration: 0.9,
            delay: 0.55,
            stagger: 0.12,
            ease: 'power3.out'
        });

        gsap.from('.hero-stats .stat-item', {
            opacity: 0,
            y: 30,
            duration: 0.9,
            delay: 0.7,
            stagger: 0.12,
            ease: 'power3.out'
        });

        // Animate sections on scroll
        gsap.utils.toArray('.section').forEach(section => {
            gsap.from(section, {
                opacity: 0,
                y: 50,
                duration: 1,
                scrollTrigger: {
                    trigger: section,
                    start: 'top 80%',
                    end: 'bottom 20%',
                    toggleActions: 'play none none reverse'
                }
            });
        });

        // Animate dashboard cards
        gsap.utils.toArray('.dashboard-card').forEach((card, i) => {
            gsap.from(card, {
                opacity: 0,
                x: i % 2 === 0 ? -50 : 50,
                duration: 1,
                scrollTrigger: {
                    trigger: card,
                    start: 'top 80%',
                    end: 'bottom 20%',
                    toggleActions: 'play none none reverse'
                }
            });
        });

        // Animate project cards
        gsap.utils.toArray('.project-card').forEach((card, i) => {
            gsap.from(card, {
                opacity: 0,
                y: 50,
                duration: 0.8,
                delay: i * 0.1,
                scrollTrigger: {
                    trigger: card,
                    start: 'top 85%',
                    end: 'bottom 20%',
                    toggleActions: 'play none none reverse'
                }
            });
        });
    }

    updateActiveNav() {
        const sections = document.querySelectorAll('.section');
        const navLinks = document.querySelectorAll('.nav-link');
        
        let currentSection = '';
        const scrollPos = window.scrollY + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                currentSection = '#' + section.id;
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === currentSection) {
                link.classList.add('active');
            }
        });
    }

    submitContactForm() {
        const form = document.getElementById('contactForm');
        const submitBtn = form.querySelector('.submit-btn');
        const originalText = submitBtn.querySelector('span').textContent;
        const originalIcon = submitBtn.querySelector('i').className;
        
        // Show loading state
        submitBtn.querySelector('span').textContent = 'Sending...';
        submitBtn.querySelector('i').className = 'fas fa-spinner fa-spin';
        submitBtn.disabled = true;
        
        // Simulate API call
        setTimeout(() => {
            // Show success message
            submitBtn.querySelector('span').textContent = 'Message Sent!';
            submitBtn.querySelector('i').className = 'fas fa-check';
            submitBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
            
            // Reset form
            setTimeout(() => {
                form.reset();
                submitBtn.querySelector('span').textContent = originalText;
                submitBtn.querySelector('i').className = originalIcon;
                submitBtn.style.background = '';
                submitBtn.disabled = false;
            }, 2000);
        }, 1500);
    }

    openProjectModal(project) {
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'project-modal';
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <button class="modal-close">&times;</button>
                <div class="modal-header" style="background: linear-gradient(45deg, ${project.color}, ${this.lightenColor(project.color, 30)})">
                    <div class="modal-tags">
                        ${project.tags.map(tag => `<span class="modal-tag">${tag}</span>`).join('')}
                    </div>
                </div>
                <div class="modal-body">
                    <h2>${project.title}</h2>
                    <p>${project.description}</p>
                    
                    <div class="modal-metrics">
                        ${Object.entries(project.metrics).map(([key, value]) => `
                            <div class="modal-metric">
                                <div class="metric-value">${value}</div>
                                <div class="metric-label">${key}</div>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="modal-details">
                        <h3>Key Achievements</h3>
                        <ul>
                            <li>Architected and implemented scalable microservices architecture</li>
                            <li>Led cross-functional team of 15+ engineers and designers</li>
                            <li>Achieved 99.9% uptime with automated monitoring</li>
                            <li>Reduced infrastructure costs by 40% through optimization</li>
                        </ul>
                        
                        <h3>Technologies Used</h3>
                        <div class="modal-tech">
                            <span>React</span>
                            <span>Node.js</span>
                            <span>PostgreSQL</span>
                            <span>AWS</span>
                            <span>Docker</span>
                            <span>Kubernetes</span>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary">View Case Study</button>
                    <button class="btn btn-primary">Live Demo</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add modal styles
        const style = document.createElement('style');
        style.textContent = `
            .project-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 1000;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            .modal-overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                backdrop-filter: blur(10px);
            }
            
            .modal-content {
                position: relative;
                background: var(--dark-surface);
                border-radius: 16px;
                max-width: 800px;
                width: 90%;
                max-height: 90vh;
                overflow-y: auto;
                animation: modalAppear 0.3s ease;
            }
            
            @keyframes modalAppear {
                from {
                    opacity: 0;
                    transform: translateY(50px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            .modal-close {
                position: absolute;
                top: 20px;
                right: 20px;
                background: none;
                border: none;
                color: white;
                font-size: 30px;
                cursor: pointer;
                z-index: 1;
            }
            
            .modal-header {
                height: 200px;
                border-radius: 16px 16px 0 0;
                position: relative;
            }
            
            .modal-tags {
                position: absolute;
                top: 20px;
                right: 20px;
                display: flex;
                gap: 8px;
            }
            
            .modal-tag {
                padding: 6px 12px;
                background: rgba(255, 255, 255, 0.9);
                color: var(--dark-bg);
                border-radius: 20px;
                font-size: 12px;
                font-weight: 600;
            }
            
            .modal-body {
                padding: 40px;
            }
            
            .modal-metrics {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 20px;
                margin: 30px 0;
                padding: 20px;
                background: rgba(255, 255, 255, 0.05);
                border-radius: 12px;
            }
            
            .modal-footer {
                padding: 30px 40px;
                display: flex;
                gap: 20px;
                justify-content: flex-end;
                border-top: 1px solid rgba(255, 255, 255, 0.1);
            }
        `;
        document.head.appendChild(style);
        
        // Close modal
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
            style.remove();
        });
        
        modal.querySelector('.modal-overlay').addEventListener('click', () => {
            modal.remove();
            style.remove();
        });
    }

    hideLoadingScreen() {
        const loadingScreen = document.querySelector('.loading-screen');
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
            this.isLoading = false;
        }, 500);
    }

    lightenColor(color, percent) {
        const num = parseInt(color.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        
        return "#" + (
            0x1000000 +
            (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255)
        ).toString(16).slice(1);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.portfolioApp = new PortfolioApp();
});

