/**
 * Abhilash Sharma A - E-Portfolio Interactive Script
 */

document.addEventListener('DOMContentLoaded', () => {
  initParticleCanvas();
  initTypewriter();
  initTerminal();
  initScrollReveal();
  initContactForm();
  initMobileMenu();
});

/* ==========================================================================
   1. NEURAL CANVAS BACKGROUND (PARTICLE SYSTEM)
   ========================================================================== */
function initParticleCanvas() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  const connectionDistance = 120;
  const mouse = { x: null, y: null, radius: 150 };

  // Set canvas size
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
  }

  // Particle Constructor
  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.6; // Soft speed
      this.vy = (Math.random() - 0.5) * 0.6;
      this.radius = Math.random() * 2 + 1;
      this.color = Math.random() > 0.5 ? '#06b6d4' : '#8b5cf6'; // Cyan or Violet
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 4;
      ctx.shadowColor = this.color;
      ctx.fill();
      ctx.shadowBlur = 0; // Reset shadow
    }

    update() {
      // Bounce boundaries
      if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
      if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

      this.x += this.vx;
      this.y += this.vy;

      // Mouse interactive draw attraction (gentle pull)
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x -= (dx / dist) * force * 0.3;
          this.y -= (dy / dist) * force * 0.3;
        }
      }
    }
  }

  // Populate particles list based on viewport size
  function initParticles() {
    particles = [];
    const density = Math.floor((canvas.width * canvas.height) / 9000);
    const numParticles = Math.min(density, 120); // Cap particles for performance
    for (let i = 0; i < numParticles; i++) {
      particles.push(new Particle());
    }
  }

  // Animation loop
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Update and draw particles
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    // Draw neural synapses connection lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
        
        if (dist < connectionDistance) {
          // Opacity decreases as distance increases
          const opacity = (1 - dist / connectionDistance) * 0.18;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          
          // Gradient line between connected points
          const grad = ctx.createLinearGradient(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
          grad.addColorStop(0, particles[i].color);
          grad.addColorStop(1, particles[j].color);
          
          ctx.strokeStyle = grad;
          ctx.globalAlpha = opacity;
          ctx.lineWidth = 0.8;
          ctx.stroke();
          ctx.globalAlpha = 1.0;
        }
      }
    }

    // Draw connections to mouse
    if (mouse.x !== null && mouse.y !== null) {
      particles.forEach(p => {
        const dist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dist < mouse.radius) {
          const opacity = (1 - dist / mouse.radius) * 0.22;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = '#06b6d4';
          ctx.globalAlpha = opacity;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.globalAlpha = 1.0;
        }
      });
    }

    requestAnimationFrame(animate);
  }

  // Setup Event Listeners
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Init canvas size and run loop
  resizeCanvas();
  animate();
}

/* ==========================================================================
   2. TYPEWRITER EFFECT
   ========================================================================== */
function initTypewriter() {
  const words = ["Artificial Intelligence Student", "BTech Student @ REVA", "C & Python Developer", "Tech Enthusiast"];
  let wordIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  const element = document.getElementById('typewriter');
  
  if (!element) return;

  function type() {
    const currentWord = words[wordIdx];
    
    if (isDeleting) {
      // Remove characters
      element.textContent = currentWord.substring(0, charIdx - 1);
      charIdx--;
    } else {
      // Add characters
      element.textContent = currentWord.substring(0, charIdx + 1);
      charIdx++;
    }

    let speed = isDeleting ? 40 : 80;

    if (!isDeleting && charIdx === currentWord.length) {
      // Finished spelling: Wait before starting delete
      speed = 2200;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      // Finished deleting: Switch words
      isDeleting = false;
      wordIdx = (wordIdx + 1) % words.length;
      speed = 400;
    }

    setTimeout(type, speed);
  }

  type();
}

/* ==========================================================================
   3. INTERACTIVE TERMINAL / CHATBOT
   ========================================================================== */
function initTerminal() {
  const input = document.getElementById('terminal-input');
  const screen = document.getElementById('terminal-screen');
  const quickBtns = document.querySelectorAll('.t-quick-btn');

  if (!input || !screen) return;

  // DB of responses
  const responses = {
    help: `
Available commands:
  • <span class="t-user">about</span>       - Bio and career goals
  • <span class="t-user">skills</span>      - Technical skill metrics
  • <span class="t-user">education</span>   - University and degree details
  • <span class="t-user">projects</span>    - Showcase of active builds
  • <span class="t-user">contact</span>     - How to get in touch
  • <span class="t-user">clear</span>       - Clear the screen buffer`,
    
    about: `
<span class="t-success">[BIO DETECTED]</span>
Name: Abhilash Sharma A
Role: BTech Student in Artificial Intelligence (2025 - 2029)
Org: REVA University, Bengaluru, Karnataka, India
Objective: To explore mathematical and systems structures under the AI envelope, developing smart algorithms and visual modules.`,

    skills: `
<span class="t-success">[SKILLS METRICS DETECTED]</span>
  • <span class="t-user">Languages</span>    : Python, C, C++, English
  • <span class="t-user">Core Topics</span>  : AI Concepts, Neural Architectures, Software Engineering, OOP
  • <span class="t-user">Tools</span>        : Git, GitHub, Linux Command Line`,

    education: `
<span class="t-success">[ACADEMIC CREDENTIALS DETECTED]</span>
Institution : REVA University
Location    : Bengaluru, Karnataka, India
Degree      : Bachelor of Technology (BTech)
Major       : Artificial Intelligence
Timeline    : 2025 - 2029
Status      : Active Student`,

    projects: `
<span class="t-success">[REPOSITORY PROJECTS LOADED]</span>
  1. <span class="t-user">SynapseNet Visualizer</span>
     - Description: Neural Network simulator visualising connection nodes.
     - Tech: JavaScript, HTML Canvas, CSS Transitions.
  2. <span class="t-user">C Graphics Engine</span>
     - Description: Low-level terminal matrices and geometric renderer in C.
     - Tech: C Programming, Graphics header configs.`,

    contact: `
<span class="t-success">[COMMUNICATION PORTS OPEN]</span>
  • Email    : <a href="mailto:abhilashsharma515@gmail.com" class="t-user">abhilashsharma515@gmail.com</a>
  • LinkedIn : <a href="https://www.linkedin.com/in/abhilash-sharma-a-936598384" target="_blank" class="t-user">in/abhilash-sharma-a</a>`
  };

  // Run command handler
  function runCmd(cmdStr) {
    const sanitized = cmdStr.trim().toLowerCase();
    
    // Add user prompt to screen
    const userLine = document.createElement('div');
    userLine.className = 't-line';
    userLine.innerHTML = `<span class="t-prompt-symbol">AIFI&gt;</span> <span class="t-response">${cmdStr}</span>`;
    
    // Insert before prompt input
    screen.insertBefore(userLine, input.parentElement);

    if (sanitized === 'clear') {
      // Clear lines except prompt
      const lines = screen.querySelectorAll('.t-line');
      lines.forEach(l => l.remove());
    } else if (responses[sanitized]) {
      const respLine = document.createElement('div');
      respLine.className = 't-line';
      respLine.innerHTML = responses[sanitized].replace(/\n/g, '<br>');
      screen.insertBefore(respLine, input.parentElement);
    } else if (sanitized !== '') {
      const errorLine = document.createElement('div');
      errorLine.className = 't-line t-warn';
      errorLine.innerHTML = `Command not recognized: '${cmdStr}'. Type 'help' to list commands.`;
      screen.insertBefore(errorLine, input.parentElement);
    }

    // Scroll to bottom
    screen.scrollTop = screen.scrollHeight;
  }

  // Listen for Enter key
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = input.value;
      runCmd(val);
      input.value = '';
    }
  });

  // Handle Quick command shortcuts
  quickBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cmd = btn.getAttribute('data-cmd');
      runCmd(cmd);
    });
  });
}

/* ==========================================================================
   4. SCROLL REVEAL & NAV SCROLL
   ========================================================================== */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  const nav = document.getElementById('site-header');
  const skillBars = document.querySelectorAll('.skill-bar-inner');

  function checkReveal() {
    const triggerBottom = window.innerHeight * 0.82;

    reveals.forEach(reveal => {
      const top = reveal.getBoundingClientRect().top;
      if (top < triggerBottom) {
        reveal.classList.add('active');

        // If it's the skills section, animate skill meters
        if (reveal.id === 'skills') {
          skillBars.forEach(bar => {
            const targetWidth = bar.getAttribute('data-percent');
            bar.style.width = targetWidth;
          });
        }
      }
    });

    // Check navbar shadow scroll trigger
    if (window.scrollY > 40) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', checkReveal);
  checkReveal(); // Run once in case user loads page scrolled down
}

/* ==========================================================================
   5. CONTACT FORM & FEEDBACK
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-me-form');
  const status = document.getElementById('form-status-msg');

  if (!form || !status) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Simulate submission
    const submitBtn = form.querySelector('button[type="submit"]');
    const origText = submitBtn.textContent;
    submitBtn.textContent = 'Transmitting Message...';
    submitBtn.disabled = true;

    setTimeout(() => {
      // Mock Success status
      status.style.display = 'block';
      status.style.color = '#10b981'; // Green accent
      status.textContent = 'Transmission Success: Message received by Abhilash! Thank you.';
      
      submitBtn.textContent = origText;
      submitBtn.disabled = false;
      form.reset();

      // Hide status after 6 seconds
      setTimeout(() => {
        status.style.display = 'none';
      }, 6000);
    }, 1500);
  });
}

/* ==========================================================================
   6. MOBILE NAVIGATION MENU
   ========================================================================== */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const navLinksList = document.querySelector('.nav-links');

  if (!toggleBtn || !navLinksList) return;

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', !isExpanded);
    
    // Quick responsive toggle
    if (isExpanded) {
      navLinksList.style.display = 'none';
    } else {
      navLinksList.style.display = 'flex';
      navLinksList.style.flexDirection = 'column';
      navLinksList.style.position = 'absolute';
      navLinksList.style.top = '80px';
      navLinksList.style.left = '0';
      navLinksList.style.width = '100%';
      navLinksList.style.backgroundColor = 'rgba(7, 10, 19, 0.95)';
      navLinksList.style.padding = '20px';
      navLinksList.style.borderBottom = '1px solid var(--border-color)';
    }
  });

  // Hide mobile menu on link click
  const navLinks = navLinksList.querySelectorAll('a');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        navLinksList.style.display = 'none';
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // Close mobile menu on resize to desktop view
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      navLinksList.removeAttribute('style');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  });
}
