/* ==========================================
   $NOBULLSHIT Client-Side Interactivity & Canvas
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // --- CUSTOM DYNAMIC CURSOR ---
  const cursorDot = document.querySelector('.custom-cursor-dot');
  const cursorGlow = document.querySelector('.custom-cursor-glow');

  if (cursorDot && cursorGlow) {
    let mouseX = 0, mouseY = 0;
    let dotX = 0, dotY = 0;
    let glowX = 0, glowY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    // Animate custom cursor with lerp spacing for smooth tracking
    function animateCursor() {
      // Direct placement for cursor dot
      dotX += (mouseX - dotX) * 0.3;
      dotY += (mouseY - dotY) * 0.3;
      cursorDot.style.left = `${dotX}px`;
      cursorDot.style.top = `${dotY}px`;

      // Smooth lag placement for cursor glow (gives organic trail)
      glowX += (mouseX - glowX) * 0.15;
      glowY += (mouseY - glowY) * 0.15;
      cursorGlow.style.left = `${glowX}px`;
      cursorGlow.style.top = `${glowY}px`;

      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Trigger hover states
    const hoverElements = document.querySelectorAll('a, button, .copy-btn, .tok-card, .explorer-btn, .social-icon-btn, .hover-trigger');
    hoverElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorDot.classList.add('hovered');
        cursorGlow.classList.add('hovered');
      });
      el.addEventListener('mouseleave', () => {
        cursorDot.classList.remove('hovered');
        cursorGlow.classList.remove('hovered');
      });
    });
  }

  // --- INTERACTIVE EMBERS/SPARKS CANVAS BACKGROUND ---
  const canvas = document.getElementById('particles-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    let mouse = {
      x: null,
      y: null,
      radius: 150
    };

    window.addEventListener('mousemove', (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    });

    window.addEventListener('mouseout', () => {
      mouse.x = null;
      mouse.y = null;
    });

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    }
    window.addEventListener('resize', resizeCanvas);
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Spark Embers Class
    class Spark {
      constructor() {
        this.reset();
      }

      reset() {
        // Spawn along the bottom or randomly throughout canvas initially
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + Math.random() * 80;
        this.size = Math.random() * 3 + 1;
        this.directionY = -(Math.random() * 0.7 + 0.3); // Upward float
        this.directionX = (Math.random() * 0.6) - 0.3; // Drifting side to side
        this.color = Math.random() > 0.4 ? 'gold' : 'red';
        this.alpha = 1;
        this.decay = Math.random() * 0.005 + 0.002; // How fast sparks dissolve
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color === 'red' ? `rgba(209, 44, 44, ${this.alpha})` : `rgba(255, 184, 0, ${this.alpha})`;
        ctx.shadowColor = this.color === 'red' ? '#d12c2c' : '#ffb800';
        ctx.shadowBlur = this.size * 2; // Real glow factor!
        ctx.fill();
        ctx.shadowBlur = 0; // Reset shadow blur to preserve FPS
      }

      update() {
        // Floating motion
        this.x += this.directionX;
        this.y += this.directionY;
        
        // Dissolve alpha as spark rises
        this.alpha -= this.decay;

        // Interaction with mouse cursor (pushes sparks aside)
        if (mouse.x != null && mouse.y != null) {
          let dx = mouse.x - this.x;
          let dy = mouse.y - this.y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < mouse.radius) {
            // Push particle away from cursor
            let forceDirectionX = dx / distance;
            let forceDirectionY = dy / distance;
            let force = (mouse.radius - distance) / mouse.radius;
            this.x -= forceDirectionX * force * 3;
            this.y -= forceDirectionY * force * 3;
          }
        }

        // Recylce spark when it goes out of screen bounds or fully dissolves
        if (this.y < -20 || this.alpha <= 0 || this.x < -10 || this.x > canvas.width + 10) {
          this.reset();
        }

        this.draw();
      }
    }

    function initParticles() {
      particlesArray = [];
      let totalSparks = Math.min((canvas.width * canvas.height) / 15000, 110);
      for (let i = 0; i < totalSparks; i++) {
        let spark = new Spark();
        // Distribute y position initially so they don't all spawn at bottom together
        spark.y = Math.random() * canvas.height;
        particlesArray.push(spark);
      }
    }

    // Connect close sparks with glowing web connections
    function connect() {
      let maxDistance = 90;
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a + 1; b < particlesArray.length; b++) {
          let dx = particlesArray[a].x - particlesArray[b].x;
          let dy = particlesArray[a].y - particlesArray[b].y;
          let distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < maxDistance) {
            let opacity = (1 - (distance / maxDistance)) * particlesArray[a].alpha;
            ctx.strokeStyle = `rgba(209, 44, 44, ${opacity * 0.1})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
      }
      connect();
      requestAnimationFrame(animate);
    }

    initParticles();
    animate();
  }

  // --- STICKY NAVBAR ---
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // --- MOBILE MENU TOGGLE ---
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileMenuWrapper = document.querySelector('.mobile-menu-wrapper');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  function toggleMobileMenu() {
    mobileToggle.classList.toggle('active');
    mobileMenuWrapper.classList.toggle('open');
    
    const bars = mobileToggle.querySelectorAll('.bar');
    if (mobileToggle.classList.contains('active')) {
      bars[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      bars[1].style.opacity = '0';
      bars[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      document.body.style.overflow = 'hidden';
    } else {
      bars[0].style.transform = 'none';
      bars[1].style.opacity = '1';
      bars[2].style.transform = 'none';
      document.body.style.overflow = 'auto';
    }
  }

  mobileToggle.addEventListener('click', toggleMobileMenu);

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (mobileMenuWrapper.classList.contains('open')) {
        toggleMobileMenu();
      }
    });
  });

  // --- ACTIVE LINK SCROLL SPY & SMOOTH SCROLLING ---
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let currentSectionId = '';
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 140; 
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  });

  // --- SCROLL REVEAL OBSERVER ---
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-active');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.05,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });

  // --- STATS COUNTER ANIMATION ---
  const statsSection = document.getElementById('stats');
  const statValues = document.querySelectorAll('.stat-value');
  let animatedStats = false;

  const countUp = (element) => {
    const target = parseFloat(element.getAttribute('data-target'));
    const decimals = parseInt(element.getAttribute('data-decimals') || '0');
    const duration = 2200; 
    const startTime = performance.now();

    const updateCount = (currentTime) => {
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      const currentValue = easeProgress * target;

      if (decimals > 0) {
        element.textContent = currentValue.toFixed(decimals);
      } else {
        element.textContent = Math.floor(currentValue).toLocaleString();
      }

      if (progress < 1) {
        requestAnimationFrame(updateCount);
      } else {
        if (decimals > 0) {
          element.textContent = target.toFixed(decimals);
        } else {
          element.textContent = target.toLocaleString();
        }
      }
    };

    requestAnimationFrame(updateCount);
  };

  const statsObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animatedStats) {
        statValues.forEach(val => countUp(val));
        animatedStats = true;
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  if (statsSection) {
    statsObserver.observe(statsSection);
  }

  // --- INTERACTIVE ORB PARALLAX EFFECT ---
  const orbContainer = document.querySelector('.floating-orbs-container');
  document.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 70; 
    const y = (e.clientY / window.innerHeight - 0.5) * 70;
    if (orbContainer) {
      orbContainer.style.transform = `translate(${x}px, ${y}px)`;
      orbContainer.style.transition = 'transform 0.4s cubic-bezier(0.1, 0.9, 0.2, 1)';
    }
  });

  // --- DYNAMIC CARD 3D TILT EFFECT (STATS & LOGO WRAPPER ONLY) ---
  const statsCards = document.querySelectorAll('.stat-card, .logo-wrapper');
  statsCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = ((y - centerY) / centerY) * -12; 
      const rotateY = ((x - centerX) / centerX) * 12;
      
      // Keep scaling and dynamic borders active in sync
      if (card.classList.contains('logo-wrapper')) {
        card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
      } else {
        card.style.transform = `translateY(-6px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.025)`;
      }
      card.style.transition = 'transform 0.08s ease';
    });
    
    card.addEventListener('mouseleave', () => {
      if (card.classList.contains('logo-wrapper')) {
        card.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
      } else {
        card.style.transform = 'translateY(0px) rotateX(0deg) rotateY(0deg) scale(1)';
      }
      card.style.transition = 'transform 0.45s cubic-bezier(0.25, 0.8, 0.25, 1)';
    });
  });
});

// --- COPY CONTRACT ADDRESS TO CLIPBOARD ---
function copyContractAddress() {
  const caText = "BULLSh1t5555555555555555555555555555555555";
  
  navigator.clipboard.writeText(caText).then(() => {
    const copyIcons = document.querySelectorAll('.copy-icon');
    const checkIcons = document.querySelectorAll('.check-icon');
    
    copyIcons.forEach(icon => icon.classList.add('hidden'));
    checkIcons.forEach(icon => icon.classList.remove('hidden'));

    showToast('Contract Address Copied to Clipboard!');

    setTimeout(() => {
      copyIcons.forEach(icon => icon.classList.remove('hidden'));
      checkIcons.forEach(icon => icon.classList.add('hidden'));
    }, 2000);
  }).catch(err => {
    console.error('Could not copy contract address: ', err);
    showToast('Failed to copy. Please manually copy the CA.', true);
  });
}

// --- CUSTOM TOAST NOTIFICATION ---
function showToast(message, isError = false) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const existingToasts = container.querySelectorAll('.toast');
  existingToasts.forEach(t => t.remove());

  const toast = document.createElement('div');
  toast.className = 'toast';
  
  if (isError) {
    toast.style.borderColor = 'var(--red)';
    toast.style.boxShadow = '0 10px 40px rgba(209, 44, 44, 0.4)';
  } else {
    toast.style.borderColor = 'var(--gold)';
    toast.style.boxShadow = '0 10px 40px rgba(255, 184, 0, 0.3)';
  }

  // Use inline SVG for toast icons
  toast.innerHTML = `
    <span class="toast-icon">
      ${isError ? 
        `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>` : 
        `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`
      }
    </span>
    <span class="toast-message">${message}</span>
  `;

  container.appendChild(toast);
  
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 2800);
}
