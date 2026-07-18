/* ==========================================================================
   NETFLY Interactive Script - 3D Parallax, Particle Dynamics, Web Audio Synth
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    init3DParallaxScene();
    initCustomizer();
    initStatsCounter();
    initWebAudio();
    initGlobe();
});

/* ==========================================================================
   1. Interactive Particle Backdrop (Digital Liquidity Canvas)
   ========================================================================== */
let particleSettings = {
    density: 40,
    speed: 0.8,
    color: '#d4af37'
};

function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const mouse = { x: null, y: null, radius: 150 };
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * particleSettings.speed;
            this.vy = (Math.random() - 0.5) * particleSettings.speed;
            this.size = Math.random() * 2 + 1;
            this.alpha = Math.random() * 0.5 + 0.1;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce off boundaries
            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;

            // Mouse interaction (Push particles away slightly)
            if (mouse.x !== null && mouse.y !== null) {
                const dx = this.x - mouse.x;
                const dy = this.y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    const force = (mouse.radius - dist) / mouse.radius;
                    this.x += (dx / dist) * force * 3;
                    this.y += (dy / dist) * force * 3;
                }
            }
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = particleSettings.color;
            ctx.globalAlpha = this.alpha;
            ctx.fill();
        }
    }

    function syncParticles() {
        const targetCount = Math.floor((width * height) / 15000) * (particleSettings.density / 50);
        if (particles.length < targetCount) {
            for (let i = particles.length; i < targetCount; i++) {
                particles.push(new Particle());
            }
        } else if (particles.length > targetCount) {
            particles.length = Math.floor(targetCount);
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        syncParticles();
        
        // Draw grid backdrop faintly
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.012)';
        ctx.lineWidth = 1;
        const gridSize = 80;
        for (let x = 0; x < width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let y = 0; y < height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // Connection lines between nearby particles
        ctx.strokeStyle = particleSettings.color;
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 100) {
                    ctx.globalAlpha = (100 - dist) / 100 * 0.06;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        ctx.globalAlpha = 1.0;

        requestAnimationFrame(animate);
    }
    animate();
}

/* ==========================================================================
   2. Multi-Layer 3D Parallax Scene
   ========================================================================== */
let tiltSensitivityMax = 12;

function init3DParallaxScene() {
    const scene = document.getElementById('interactive-scene');
    const container = document.querySelector('.hero-visual');
    
    // Parallax layers
    const logoLayer = document.getElementById('parallax-logo');
    const sculptureLayer = document.getElementById('parallax-sculpture');
    const portalRE = document.getElementById('portal-re');
    const portalCO = document.getElementById('portal-co');
    const portalArt = document.getElementById('portal-art');

    if (!scene || !container) return;

    let request = null;

    container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        // Convert to percentage values (-0.5 to 0.5)
        const xPercent = (mouseX / rect.width - 0.5);
        const yPercent = (mouseY / rect.height - 0.5);
        
        // Calculate tilt angles based on sensitivity
        const rx = -yPercent * tiltSensitivityMax;
        const ry = xPercent * tiltSensitivityMax;

        if (request) cancelAnimationFrame(request);
        
        request = requestAnimationFrame(() => {
            // Apply scene container rotation
            scene.style.setProperty('--card-rx', `${rx}deg`);
            scene.style.setProperty('--card-ry', `${ry}deg`);

            // Apply distinct translation offsets to layers for 3D parallax depth
            if (logoLayer) {
                // Glow logo floats in deep background, moves slightly opposite
                logoLayer.style.transform = `translate3d(${xPercent * -15}px, ${yPercent * -15}px, 15px)`;
            }
            if (sculptureLayer) {
                // Sculpture sits in middle-ground, moves slightly with cursor
                sculptureLayer.style.transform = `translate3d(${xPercent * 10}px, ${yPercent * 10}px, 40px)`;
            }
            if (portalRE) {
                // Real estate portal moves faster forward
                portalRE.style.transform = `translate3d(${xPercent * 35}px, ${yPercent * 35}px, 80px)`;
            }
            if (portalCO) {
                // Commodities portal pop-out maximum depth
                portalCO.style.transform = `translate3d(${xPercent * 45}px, ${yPercent * 45}px, 95px)`;
            }
            if (portalArt) {
                // Art portal moves slightly slower than commodities
                portalArt.style.transform = `translate3d(${xPercent * 40}px, ${yPercent * 40}px, 85px)`;
            }
        });
        
        // Audio synthesis pitch/resonance shifts
        updateAudioSynth(xPercent, yPercent);
    });

    container.addEventListener('mouseenter', () => {
        // Reset transitions for instant responsive tracking
        scene.style.transition = 'none';
        if (logoLayer) logoLayer.style.transition = 'none';
        if (sculptureLayer) sculptureLayer.style.transition = 'none';
        if (portalRE) portalRE.style.transition = 'none';
        if (portalCO) portalCO.style.transition = 'none';
        if (portalArt) portalArt.style.transition = 'none';

        playClickSound(800, 0.05);
        playSynthHum();
    });

    container.addEventListener('mouseleave', () => {
        if (request) cancelAnimationFrame(request);
        
        // Smooth return transitions on leave
        const releaseTransition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
        scene.style.transition = releaseTransition;
        if (logoLayer) logoLayer.style.transition = releaseTransition;
        if (sculptureLayer) sculptureLayer.style.transition = releaseTransition;
        if (portalRE) portalRE.style.transition = releaseTransition;
        if (portalCO) portalCO.style.transition = releaseTransition;
        if (portalArt) portalArt.style.transition = releaseTransition;

        // Reset positions
        scene.style.setProperty('--card-rx', '0deg');
        scene.style.setProperty('--card-ry', '0deg');
        
        if (logoLayer) logoLayer.style.transform = 'translate3d(0px, 0px, 15px)';
        if (sculptureLayer) sculptureLayer.style.transform = 'translate3d(0px, 0px, 40px)';
        if (portalRE) portalRE.style.transform = 'translate3d(0px, 0px, 80px)';
        if (portalCO) portalCO.style.transform = 'translate3d(0px, 0px, 95px)';
        if (portalArt) portalArt.style.transform = 'translate3d(0px, 0px, 85px)';

        stopSynthHum();
        playClickSound(400, 0.05);
    });
}

/* ==========================================================================
   3. Customizer Config Panel Logic
   ========================================================================== */
function initCustomizer() {
    const themeBtns = document.querySelectorAll('.theme-btn');
    const themeLabel = document.getElementById('theme-value');
    
    const themes = {
        gold: {
            name: 'Liquid Gold',
            gradient: 'var(--gradient-gold)',
            glow: 'rgba(212, 175, 55, 0.5)',
            particleColor: '#d4af37'
        },
        cyberpunk: {
            name: 'Cyberpunk Neon',
            gradient: 'var(--gradient-cyberpunk)',
            glow: 'rgba(255, 0, 127, 0.5)',
            particleColor: '#ff007f'
        },
        emerald: {
            name: 'Emerald Mint',
            gradient: 'var(--gradient-emerald)',
            glow: 'rgba(16, 185, 129, 0.5)',
            particleColor: '#10b981'
        },
        sapphire: {
            name: 'Sapphire Blue',
            gradient: 'var(--gradient-sapphire)',
            glow: 'rgba(59, 130, 246, 0.5)',
            particleColor: '#3b82f6'
        }
    };

    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            themeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const themeKey = btn.dataset.theme;
            const theme = themes[themeKey];
            
            // Update root variables
            document.documentElement.style.setProperty('--theme-gradient', theme.gradient);
            document.documentElement.style.setProperty('--theme-glow-color', theme.glow);
            themeLabel.textContent = theme.name;
            
            // Update particles color
            particleSettings.color = theme.particleColor;
            
            // Subtle sound click
            playClickSound(600, 0.08);
        });
    });

    // Glow Intensity slider
    const glowSlider = document.getElementById('glow-slider');
    const glowLabel = document.getElementById('glow-val');
    glowSlider.addEventListener('input', (e) => {
        const val = e.target.value;
        document.documentElement.style.setProperty('--glow-intensity', `${val}px`);
        
        let labelText = 'Medium';
        if (val <= 3) labelText = 'Subtle';
        else if (val >= 8) labelText = 'Hyper Glow';
        glowLabel.textContent = labelText;
    });

    // Particle Density Slider
    const particleSlider = document.getElementById('particle-slider');
    const particleLabel = document.getElementById('particle-val');
    particleSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        particleSettings.density = val;
        
        let labelText = 'Active';
        if (val === 0) labelText = 'Frozen';
        else if (val <= 25) labelText = 'Liquid Flow';
        else if (val >= 75) labelText = 'Hyper Liquidity';
        particleLabel.textContent = labelText;
        
        // Speed adjusts with density slightly
        particleSettings.speed = val === 0 ? 0 : 0.4 + (val / 100) * 0.8;
    });

    // Card Tilt Slider
    const tiltSlider = document.getElementById('tilt-slider');
    const tiltLabel = document.getElementById('tilt-val');
    tiltSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        tiltSensitivityMax = val;
        
        let labelText = 'Standard';
        if (val === 0) labelText = 'Locked 2D';
        else if (val <= 6) labelText = 'Dampened';
        else if (val >= 16) labelText = 'Extreme 3D';
        tiltLabel.textContent = labelText;
    });

    // Animation Style Selector
    const animationSelect = document.getElementById('animation-select');
    const animationLabel = document.getElementById('animation-val');
    const heroLogoSvg = document.getElementById('hero-svg');

    animationSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        
        // Remove all anim classes
        heroLogoSvg.classList.remove('anim-pulse', 'anim-spin', 'anim-draw');
        
        let labelText = 'Ambient Pulse';
        if (val === 'pulse') {
            heroLogoSvg.classList.add('anim-pulse');
            labelText = 'Ambient Pulse';
        } else if (val === 'spin') {
            heroLogoSvg.classList.add('anim-spin');
            labelText = 'Continuous Rotate';
        } else if (val === 'draw') {
            heroLogoSvg.classList.add('anim-draw');
            labelText = 'Draw Stroke';
        } else if (val === 'static') {
            labelText = 'Static Precision';
        }
        animationLabel.textContent = labelText;
        playClickSound(500, 0.05);
    });

    // Apply default classes
    heroLogoSvg.classList.add('anim-pulse');
}

/* ==========================================================================
   4. Stats Bar Counter Animation
   ========================================================================== */
function initStatsCounter() {
    const stats = document.querySelectorAll('.stat-value');
    
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px'
    };

    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                const targetText = element.textContent;
                const targetVal = parseFloat(element.dataset.target);
                
                if (!isNaN(targetVal)) {
                    animateCount(element, targetVal, targetText);
                }
                observer.unobserve(element);
            }
        });
    }, observerOptions);

    stats.forEach(stat => statsObserver.observe(stat));
}

function animateCount(element, target, originalText) {
    let start = 0;
    const duration = 1500; // ms
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease out quadratic
        const easeProgress = progress * (2 - progress);
        const currentCount = start + easeProgress * (target - start);
        
        if (target < 100) {
            element.textContent = `$${currentCount.toFixed(1)}B+`;
        } else if (target === 120) {
            element.textContent = `${Math.floor(currentCount)}+`;
        } else {
            element.textContent = `${Math.floor(currentCount).toLocaleString()}+`;
        }
        
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = originalText;
        }
    }
    
    requestAnimationFrame(update);
}

/* ==========================================================================
   5. Interactive Audio Feedback (Web Audio API Haptic Synth)
   ========================================================================== */
let audioCtx = null;
let humOscillator = null;
let humFilter = null;
let humGainNode = null;
const audioToggle = document.getElementById('audio-toggle');
const audioLabel = document.getElementById('audio-val');

function initWebAudio() {
    audioToggle.addEventListener('change', () => {
        if (audioToggle.checked) {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            audioLabel.textContent = 'Active';
            playClickSound(900, 0.1);
        } else {
            audioLabel.textContent = 'Muted';
            stopSynthHum();
        }
    });

    const buttons = document.querySelectorAll('.btn, .theme-btn, .connect-wallet-btn, .market-card, .scene-portal');
    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            playClickSound(700, 0.02);
        });
    });
}

function playClickSound(freq = 600, duration = 0.05) {
    if (!audioCtx || !audioToggle.checked) return;

    try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
        console.warn('Audio click failed to play', e);
    }
}

function playSynthHum() {
    if (!audioCtx || !audioToggle.checked) return;

    try {
        if (humOscillator) return;

        humOscillator = audioCtx.createOscillator();
        humFilter = audioCtx.createBiquadFilter();
        humGainNode = audioCtx.createGain();
        
        humOscillator.connect(humFilter);
        humFilter.connect(humGainNode);
        humGainNode.connect(audioCtx.destination);
        
        humOscillator.type = 'sawtooth';
        humOscillator.frequency.setValueAtTime(55, audioCtx.currentTime);
        
        humFilter.type = 'bandpass';
        humFilter.frequency.setValueAtTime(300, audioCtx.currentTime);
        humFilter.Q.setValueAtTime(10, audioCtx.currentTime);
        
        humGainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        humGainNode.gain.linearRampToValueAtTime(0.12, audioCtx.currentTime + 0.1);
        
        humOscillator.start();
    } catch (e) {
        console.warn('Synth hum failed to play', e);
    }
}

function updateAudioSynth(xPercent, yPercent) {
    if (!audioCtx || !audioToggle.checked || !humOscillator) return;

    try {
        const filterCutoff = 200 + (xPercent + 0.5) * 800;
        humFilter.frequency.setValueAtTime(filterCutoff, audioCtx.currentTime);
        
        const pitchFreq = 55 + (yPercent + 0.5) * 20;
        humOscillator.frequency.setValueAtTime(pitchFreq, audioCtx.currentTime);
    } catch (e) {
        console.error('Audio update failed', e);
    }
}

function stopSynthHum() {
    if (humOscillator) {
        try {
            const tempOsc = humOscillator;
            const tempGain = humGainNode;
            
            tempGain.gain.setValueAtTime(tempGain.gain.value, audioCtx.currentTime);
            tempGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
            
            setTimeout(() => {
                tempOsc.stop();
                tempOsc.disconnect();
            }, 250);
        } catch (e) {
            console.warn('Synth hum stop failed', e);
        }
        humOscillator = null;
        humFilter = null;
        humGainNode = null;
    }
}

/* ==========================================================================
   6. 3D Wireframe Globe Visualizer (Global RWA Rails)
   ========================================================================== */
function initGlobe() {
    const canvas = document.getElementById('globe-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let width = (canvas.width = canvas.parentElement.clientWidth);
    let height = (canvas.height = canvas.parentElement.clientWidth);
    
    const points = [];
    const numLat = 10;
    const numLong = 10;
    const radius = width * 0.38;
    
    for (let i = 0; i <= numLat; i++) {
        const lat = (Math.PI * i) / numLat;
        const sinLat = Math.sin(lat);
        const cosLat = Math.cos(lat);
        
        for (let j = 0; j < numLong; j++) {
            const long = (2 * Math.PI * j) / numLong;
            const sinLong = Math.sin(long);
            const cosLong = Math.cos(long);
            
            points.push({
                x: radius * sinLat * cosLong,
                y: radius * sinLat * sinLong,
                z: radius * cosLat,
                px: radius * sinLat * cosLong,
                py: radius * sinLat * sinLong,
                pz: radius * cosLat
            });
        }
    }
    
    let angleX = 0.005;
    let angleY = 0.008;
    
    canvas.addEventListener('mouseenter', () => {
        angleX = 0.015;
        angleY = 0.02;
    });
    
    canvas.addEventListener('mouseleave', () => {
        angleX = 0.005;
        angleY = 0.008;
    });

    function rotateX(p, angle) {
        const rad = angle;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const y = p.y * cos - p.z * sin;
        const z = p.y * sin + p.z * cos;
        p.y = y;
        p.z = z;
    }

    function rotateY(p, angle) {
        const rad = angle;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const x = p.x * cos - p.z * sin;
        const z = p.x * sin + p.z * cos;
        p.x = x;
        p.z = z;
    }

    function project(p) {
        const fov = radius * 2.5;
        const scale = fov / (fov + p.z);
        return {
            x: width / 2 + p.x * scale,
            y: height / 2 + p.y * scale,
            scale: scale,
            depth: p.z
        };
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);
        
        points.forEach(p => {
            rotateX(p, angleX);
            rotateY(p, angleY);
        });
        
        const projected = points.map(p => project(p));
        
        ctx.lineWidth = 0.5;
        
        for (let i = 0; i < points.length; i++) {
            const p1 = projected[i];
            const nextLongIdx = i - (i % numLong) + ((i + 1) % numLong);
            const p2 = projected[nextLongIdx];
            const nextLatIdx = i + numLong;
            
            const drawConnection = (pA, pB) => {
                if (!pA || !pB) return;
                const avgDepth = (points[i].z + (points[nextLongIdx] ? points[nextLongIdx].z : 0)) / 2;
                const normDepth = (avgDepth + radius) / (2 * radius);
                
                ctx.beginPath();
                ctx.moveTo(pA.x, pA.y);
                ctx.lineTo(pB.x, pB.y);
                
                ctx.strokeStyle = particleSettings.color;
                ctx.globalAlpha = (1 - normDepth) * 0.15 + 0.02;
                ctx.stroke();
            };
            
            drawConnection(p1, p2);
            if (nextLatIdx < points.length) {
                drawConnection(p1, projected[nextLatIdx]);
            }
        }
        
        points.forEach((p, idx) => {
            const proj = projected[idx];
            const normDepth = (p.z + radius) / (2 * radius);
            
            if (normDepth < 0.6) {
                ctx.beginPath();
                ctx.arc(proj.x, proj.y, Math.max(1, 2.5 * proj.scale), 0, Math.PI * 2);
                ctx.fillStyle = particleSettings.color;
                ctx.globalAlpha = (1 - normDepth) * 0.7;
                ctx.fill();
                
                if (normDepth < 0.25) {
                    ctx.beginPath();
                    ctx.arc(proj.x, proj.y, 6 * proj.scale, 0, Math.PI * 2);
                    ctx.fillStyle = particleSettings.color;
                    ctx.globalAlpha = (1 - normDepth) * 0.12;
                    ctx.fill();
                }
            }
        });
        
        ctx.globalAlpha = 1.0;
        requestAnimationFrame(draw);
    }
    
    const resizeObserver = new ResizeObserver(entries => {
        for (let entry of entries) {
            width = canvas.width = entry.contentRect.width;
            height = canvas.height = entry.contentRect.width;
        }
    });
    resizeObserver.observe(canvas.parentElement);
    
    draw();
}
