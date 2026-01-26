const messages = ["No", "You sure?", "fr sure?", "Nope.", "Nuh uh", "Nah Try Again"];
let messageIndex = 0;
let particles = [];
let animationActive = false;
let yesClickCount = 0;
let slideshowActive = false;

document.getElementById("btn-yes").addEventListener("click", () => {
    yesClickCount++;
    createExplosion();
    
    if (yesClickCount >= 5) {
        setTimeout(startSlideshow, 1500);
    }
});

function createExplosion() {
    const emojis = ['🎆', '🎇', '🌸', '🌺', '🌼', '🌻', '💐', '💕', '❤️', '✨'];
    const yesBtn = document.getElementById("btn-yes");
    const rect = yesBtn.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        
        const angle = (Math.PI * 2 * i) / 30;
        const speed = 3 + Math.random() * 4;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed - 5;
        
        const particleData = {
            element: particle,
            x: centerX,
            y: centerY,
            vx: vx,
            vy: vy,
            resting: false
        };
        
        particle.style.left = centerX + 'px';
        particle.style.top = centerY + 'px';
        document.body.appendChild(particle);
        particles.push(particleData);
    }
    
    if (!animationActive) {
        animationActive = true;
        animate();
    }
}

function animate() {
    const gravity = 0.5;
    const friction = 0.98;
    const wallBounce = 0.5;
    const particleRadius = 15;
    const bottomThreshold = window.innerHeight - 30;
    const restVelocity = 0.05;
    
    // Get image boundaries if slideshow is active
    let imageBounds = null;
    if (slideshowActive) {
        const slideshowImg = document.getElementById('slideshow-img');
        if (slideshowImg) {
            imageBounds = slideshowImg.getBoundingClientRect();
        }
    }
    
    // Particle-to-particle collisions
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const p1 = particles[i];
            const p2 = particles[j];
            
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const minDistance = particleRadius * 2;
            
            if (distance < minDistance) {
                const angle = Math.atan2(dy, dx);
                const overlap = minDistance - distance;
                const moveX = (overlap / 2) * Math.cos(angle);
                const moveY = (overlap / 2) * Math.sin(angle);
                
                p1.x -= moveX;
                p1.y -= moveY;
                p2.x += moveX;
                p2.y += moveY;
                
                // Exchange velocities with small bounce
                const tempVx = p1.vx;
                const tempVy = p1.vy;
                p1.vx = p2.vx * 0.3;
                p1.vy = p2.vy * 0.3;
                p2.vx = tempVx * 0.3;
                p2.vy = tempVy * 0.3;
            }
        }
    }
    
    particles = particles.filter(p => {
        if (!p.resting) {
            // Apply gravity if slideshow not active
            if (!imageBounds) {
                p.vy += gravity;
            }
            
            p.vx *= friction;
            p.vy *= friction;
            
            // Apply gravitational attraction to image center when slideshow is active
            if (imageBounds) {
                const imageCenterX = (imageBounds.left + imageBounds.right) / 2;
                const imageCenterY = (imageBounds.top + imageBounds.bottom) / 2;
                
                const dx = imageCenterX - p.x;
                const dy = imageCenterY - p.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > 0) {
                    const attractionStrength = 0.15;
                    const angle = Math.atan2(dy, dx);
                    p.vx += Math.cos(angle) * attractionStrength;
                    p.vy += Math.sin(angle) * attractionStrength;
                }
            }
            
            p.x += p.vx;
            p.y += p.vy;
            
            // Image collisions when slideshow is active
            if (imageBounds) {
                // Check if particle is inside or touching the image
                const particleLeft = p.x - particleRadius;
                const particleRight = p.x + particleRadius;
                const particleTop = p.y - particleRadius;
                const particleBottom = p.y + particleRadius;
                
                // Check if particle is inside the image bounds
                const isInsideImage = 
                    particleRight > imageBounds.left &&
                    particleLeft < imageBounds.right &&
                    particleBottom > imageBounds.top &&
                    particleTop < imageBounds.bottom;
                
                if (isInsideImage) {
                    // Calculate distances to each edge
                    const distToLeft = p.x - imageBounds.left;
                    const distToRight = imageBounds.right - p.x;
                    const distToTop = p.y - imageBounds.top;
                    const distToBottom = imageBounds.bottom - p.y;
                    
                    // Find the closest edge and push particle out
                    const minDist = Math.min(distToLeft, distToRight, distToTop, distToBottom);
                    
                    if (minDist === distToLeft) {
                        // Push out from left
                        p.x = imageBounds.left - particleRadius;
                        p.vx = -Math.abs(p.vx) * wallBounce;
                    } else if (minDist === distToRight) {
                        // Push out from right
                        p.x = imageBounds.right + particleRadius;
                        p.vx = Math.abs(p.vx) * wallBounce;
                    } else if (minDist === distToTop) {
                        // Push out from top
                        p.y = imageBounds.top - particleRadius;
                        p.vy = -Math.abs(p.vy) * wallBounce;
                    } else {
                        // Push out from bottom
                        p.y = imageBounds.bottom + particleRadius;
                        p.vy = Math.abs(p.vy) * wallBounce;
                    }
                }
            } else {
                // Wall collisions (when slideshow not active)
                if (p.x < 0) {
                    p.x = 0;
                    p.vx = Math.abs(p.vx) * wallBounce;
                } else if (p.x > window.innerWidth) {
                    p.x = window.innerWidth;
                    p.vx = -Math.abs(p.vx) * wallBounce;
                }
                
                // Floor collision - rest when velocity is very low
                if (p.y >= bottomThreshold) {
                    p.y = bottomThreshold;
                    if (Math.abs(p.vy) < restVelocity) {
                        p.vy = 0;
                        p.vx = 0;
                        p.resting = true;
                    } else {
                        p.vy = -Math.abs(p.vy) * 0.2;
                    }
                }
            }
        }
        
        p.element.style.left = p.x + 'px';
        p.element.style.top = p.y + 'px';
        return true;
    });
    
    if (particles.length > 0) {
        requestAnimationFrame(animate);
    } else {
        animationActive = false;
    }
}

document.getElementById("btn-no").addEventListener("click", handleNoClick);

function handleNoClick() {
    const noButton = document.getElementById("btn-no");
    const yesButton = document.getElementById("btn-yes");
    noButton.textContent = messages[messageIndex];
    messageIndex = (messageIndex + 1) % messages.length;
    const currentSize = parseFloat(window.getComputedStyle(yesButton).fontSize);
    yesButton.style.fontSize = `${currentSize * 1.2}px`;
}

function startSlideshow() {
    if (slideshowActive) return;
    slideshowActive = true;
    
    // Fade out the screen
    const overlay = document.createElement('div');
    overlay.id = 'slideshow-overlay';
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.backgroundColor = 'black';
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity 1s ease-in-out';
    overlay.style.zIndex = '999';
    document.body.appendChild(overlay);
    
    // Trigger fade in
    setTimeout(() => {
        overlay.style.opacity = '1';
    }, 10);
    
    // Create slideshow container after fade completes
    setTimeout(() => {
        createSlideshowContainer();
    }, 1000);
}

function createSlideshowContainer() {
    const overlay = document.getElementById('slideshow-overlay');
    overlay.innerHTML = '';
    overlay.style.display = 'flex';
    overlay.style.flexDirection = 'column';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    
    // Create slideshow image element
    const slideshowImg = document.createElement('img');
    slideshowImg.id = 'slideshow-img';
    slideshowImg.style.maxWidth = '90%';
    slideshowImg.style.maxHeight = '80%';
    slideshowImg.style.objectFit = 'contain';
    slideshowImg.style.animation = 'fadeInOut 4s ease-in-out infinite';
    overlay.appendChild(slideshowImg);
    
    // Create audio element
    const audio = document.createElement('audio');
    audio.id = 'slideshow-audio';
    audio.src = '/static/placeholder.mp3';
    audio.autoplay = true;
    audio.loop = true;
    document.body.appendChild(audio);
    
    // Fetch images from the server
    fetch('/api/images')
        .then(response => response.json())
        .then(data => {
            const images = data.images;
            if (images.length === 0) {
                slideshowImg.textContent = 'No images found in the images folder.';
                return;
            }
            
            let currentImageIndex = 0;
            slideshowImg.src = images[currentImageIndex];
            
            // Change image every 4 seconds
            setInterval(() => {
                currentImageIndex = (currentImageIndex + 1) % images.length;
                slideshowImg.src = images[currentImageIndex];
            }, 4000);
        })
        .catch(error => {
            console.error('Error loading images:', error);
            slideshowImg.textContent = 'Error loading images.';
        });
}