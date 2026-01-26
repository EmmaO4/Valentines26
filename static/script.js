const messages = ["No", "You sure?", "fr sure?", "Nope", "Nuh uh", "Nah Try Again"];
let messageIndex = 0;
let particles = [];
let animationActive = false;
let yesClickCount = 0;
let slideshowActive = false;
let noClickCount = 0;

// Generate background "I Love You" pattern in pyramid style
function generateBackgroundLoves() {
    const container = document.getElementById('background-loves');
    const maxCols = 7;
    const rows = 10;
    
    for (let row = 0; row < rows; row++) {
        // Create pyramid: start wide, get narrower
        const colsInRow = maxCols - Math.floor(row / 2);
        const offset = (maxCols - colsInRow) / 2;
        
        for (let col = 0; col < colsInRow; col++) {
            const div = document.createElement('div');
            div.className = 'background-love-text';
            div.textContent = 'I Love You';
            
            // Offset each row to center it
            div.style.marginLeft = (offset * 100 / maxCols) + '%';
            
            // Additional stagger for visual interest
            if (row % 2 === 1) {
                div.style.transform = 'translateX(10px)';
            }
            
            container.appendChild(div);
        }
    }
}

// Initialize background
window.addEventListener('DOMContentLoaded', generateBackgroundLoves);

document.getElementById("btn-yes").addEventListener("click", () => {
    yesClickCount++;
    createExplosion();
    addEmojiToBasket();
    
    if (yesClickCount >= 5) {
        setTimeout(startSlideshow, 1500);
    }
});

function addEmojiToBasket() {
    const basketEmojis = document.getElementById('basket-emojis');
    const emojis = ['🎆', '🎇', '🌸', '🌺', '🌼', '🌻', '💐', '💕', '❤️', '✨'];
    const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
    
    const emojiEl = document.createElement('div');
    emojiEl.className = 'basket-emoji';
    emojiEl.textContent = randomEmoji;
    basketEmojis.appendChild(emojiEl);
}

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
    
    // Get basket bounds for collision detection
    const basketEl = document.getElementById('basket');
    let basketBounds = null;
    if (basketEl) {
        basketBounds = basketEl.getBoundingClientRect();
    }
    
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
            
            // Basket collision detection
            if (basketBounds) {
                const particleLeft = p.x - particleRadius;
                const particleRight = p.x + particleRadius;
                const particleTop = p.y - particleRadius;
                const particleBottom = p.y + particleRadius;
                
                const isInBasket = 
                    particleRight > basketBounds.left &&
                    particleLeft < basketBounds.right &&
                    particleBottom > basketBounds.top &&
                    particleTop < basketBounds.bottom;
                
                if (isInBasket) {
                    // Particle collected in basket
                    p.element.remove();
                    addEmojiToBasket();
                    return false; // Remove from particles array
                }
            }
            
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
    
    // Make button jitter with increasing intensity
    noClickCount++;
    applyJitter(yesButton, noClickCount);
}

function applyJitter(button, intensity) {
    // Intensity ranges from 1 to 10, controlling jitter amount
    const jitterAmount = Math.min(intensity * 3, 30); // Max jitter of 30px
    
    // Create a quick jitter animation
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const randomX = (Math.random() - 0.5) * jitterAmount;
            const randomY = (Math.random() - 0.5) * jitterAmount;
            button.style.transform = `translate(${randomX}px, ${randomY}px)`;
        }, i * 50);
    }
    
    // Return to normal position
    setTimeout(() => {
        button.style.transform = 'translate(0, 0)';
    }, 250);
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
    overlay.style.flexDirection = 'row';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    overlay.style.gap = '40px';
    
    // Create main content wrapper
    const contentWrapper = document.createElement('div');
    contentWrapper.style.display = 'flex';
    contentWrapper.style.flexDirection = 'column';
    contentWrapper.style.justifyContent = 'center';
    contentWrapper.style.alignItems = 'center';
    contentWrapper.style.flex = '1';
    
    // Create slideshow image element
    const slideshowImg = document.createElement('img');
    slideshowImg.id = 'slideshow-img';
    slideshowImg.style.maxWidth = '70vw';
    slideshowImg.style.maxHeight = '80vh';
    slideshowImg.style.objectFit = 'contain';
    slideshowImg.style.animation = 'fadeInOut 4s ease-in-out infinite, float 4s ease-in-out infinite';
    contentWrapper.appendChild(slideshowImg);
    
    // Create emoji button on the right
    const emojiBtn = document.createElement('button');
    emojiBtn.id = 'slideshow-emoji-btn';
    emojiBtn.textContent = '❤️';
    emojiBtn.style.padding = '30px 40px';
    emojiBtn.style.fontSize = '2rem';
    emojiBtn.style.borderRadius = '50%';
    emojiBtn.style.border = 'none';
    emojiBtn.style.backgroundColor = '#ff69b4';
    emojiBtn.style.color = 'white';
    emojiBtn.style.cursor = 'pointer';
    emojiBtn.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.3)';
    emojiBtn.style.transition = 'transform 0.2s ease';
    emojiBtn.style.width = '120px';
    emojiBtn.style.height = '120px';
    emojiBtn.style.display = 'flex';
    emojiBtn.style.alignItems = 'center';
    emojiBtn.style.justifyContent = 'center';
    
    emojiBtn.addEventListener('click', createExplosion);
    emojiBtn.addEventListener('mouseover', () => {
        emojiBtn.style.transform = 'scale(1.1)';
    });
    emojiBtn.addEventListener('mouseout', () => {
        emojiBtn.style.transform = 'scale(1)';
    });
    
    overlay.appendChild(contentWrapper);
    overlay.appendChild(emojiBtn);
    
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
            let previousImageWidth = 0;
            let previousImageHeight = 0;
            
            slideshowImg.src = images[currentImageIndex];
            
            // Store initial image dimensions
            slideshowImg.onload = () => {
                previousImageWidth = slideshowImg.offsetWidth;
                previousImageHeight = slideshowImg.offsetHeight;
            };
            
            // Change image every 4 seconds
            setInterval(() => {
                const prevWidth = previousImageWidth;
                const prevHeight = previousImageHeight;
                
                currentImageIndex = (currentImageIndex + 1) % images.length;
                slideshowImg.src = images[currentImageIndex];
                
                // After image loads, check if it's smaller and bump particles
                slideshowImg.onload = () => {
                    const newWidth = slideshowImg.offsetWidth;
                    const newHeight = slideshowImg.offsetHeight;
                    
                    // If previous image was bigger, bump particles away
                    if (prevWidth > newWidth || prevHeight > newHeight) {
                        const imageBounds = slideshowImg.getBoundingClientRect();
                        const imageCenterX = (imageBounds.left + imageBounds.right) / 2;
                        const imageCenterY = (imageBounds.top + imageBounds.bottom) / 2;
                        
                        particles.forEach(p => {
                            if (!p.resting) {
                                const dx = p.x - imageCenterX;
                                const dy = p.y - imageCenterY;
                                const distance = Math.sqrt(dx * dx + dy * dy);
                                
                                if (distance > 0) {
                                    const bumpStrength = 60;
                                    const angle = Math.atan2(dy, dx);
                                    p.vx += Math.cos(angle) * bumpStrength;
                                    p.vy += Math.sin(angle) * bumpStrength;
                                }
                            }
                        });
                    }
                    
                    previousImageWidth = newWidth;
                    previousImageHeight = newHeight;
                };
            }, 4000);
        })
        .catch(error => {
            console.error('Error loading images:', error);
            slideshowImg.textContent = 'Error loading images.';
        });
}