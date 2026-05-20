import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from '@studio-freight/lenis';
import sayeePhoto from './assets/sayee.jpeg';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function App() {
  const appRef = useRef(null);
  const cursorPenRef = useRef(null);
  const [activeLink, setActiveLink] = useState('home');

  // Custom Pen Cursor logic
  useEffect(() => {
    const cursorPen = cursorPenRef.current;
    if (!cursorPen) return;

    let mouseX = 0;
    let mouseY = 0;
    let penX = 0;
    let penY = 0;
    let isMoving = false;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      isMoving = true;
    };

    window.addEventListener('mousemove', onMouseMove);

    // Smooth movement loop using rAF with a 0.12 lerp factor
    let rafId;
    const updatePenPosition = () => {
      if (isMoving) {
        // Offset by -16px to align tip of pen (positioned at x=16) with cursor position
        // Offset by -2px vertically to align the very tip (y=2)
        penX += (mouseX - 16 - penX) * 0.12;
        penY += (mouseY - 2 - penY) * 0.12;
        
        cursorPen.style.transform = `translate3d(${penX}px, ${penY}px, 0)`;
      }
      rafId = requestAnimationFrame(updatePenPosition);
    };
    rafId = requestAnimationFrame(updatePenPosition);

    const handleMouseDown = () => {
      cursorPen.classList.add('cursor-click');
    };
    const handleMouseUp = () => {
      cursorPen.classList.remove('cursor-click');
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      if (!target) return;

      const isTyping = target.closest('input, textarea, [contenteditable="true"]');
      const isInteractive = target.closest('a') || 
                            target.closest('button') || 
                            target.closest('.interactive') ||
                            target.classList.contains('skill-pill') ||
                            target.closest('.project-card') ||
                            target.classList.contains('label-interactive');

      if (isTyping) {
        cursorPen.classList.add('uncapped');
      }

      if (isInteractive) {
        cursorPen.classList.add('cursor-hover');
      }
    };

    const handleMouseOut = (e) => {
      const target = e.target;
      if (!target) return;

      const isTyping = target.closest('input, textarea, [contenteditable="true"]');
      const isInteractive = target.closest('a') || 
                            target.closest('button') || 
                            target.closest('.interactive') ||
                            target.classList.contains('skill-pill') ||
                            target.closest('.project-card') ||
                            target.classList.contains('label-interactive');

      if (isTyping) {
        cursorPen.classList.remove('uncapped');
      }

      if (isInteractive) {
        cursorPen.classList.remove('cursor-hover');
      }
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mouseover', handleMouseOver);
    window.addEventListener('mouseout', handleMouseOut);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('mouseout', handleMouseOut);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Initialize Lenis Smooth Scroll
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove((time) => lenis.raf(time * 1000));
    };
  }, []);

  // Scroll Reveal Observer
  useEffect(() => {
    const revealElements = document.querySelectorAll('[data-reveal]');
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Optionally stop observing once revealed for performance
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach((el) => observer.observe(el));

    // Nav active link tracking on scroll
    const sections = ['hero', 'about', 'projects'];
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    }, {
      threshold: 0.4
    });

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) navObserver.observe(el);
    });

    return () => {
      revealElements.forEach((el) => observer.unobserve(el));
      sections.forEach((id) => {
        const el = document.getElementById(id);
        if (el) navObserver.unobserve(el);
      });
    };
  }, []);

  // Hero staggered animations
  useGSAP(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    
    tl.to('.hero-name-line', {
      y: 0,
      opacity: 1,
      duration: 1.4,
      stagger: 0.15,
      delay: 0.2
    })
    .to('.hero-subtitle', {
      y: 0,
      opacity: 1,
      duration: 1.0
    }, '-=0.8')
    .fromTo('.hero-photo-container', 
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 1.4, ease: 'power3.out' },
      '-=1.2'
    );
  }, { scope: appRef });

  // 3D Card Tilt handlers
  const handleMouseMoveTilt = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * 8; // Max 8 degrees tilt
    const rotateY = ((centerX - x) / centerX) * 8; 
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  };

  const handleMouseLeaveTilt = (e) => {
    const card = e.currentTarget;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };

  // Magnetic Pull handlers
  const handleMouseMoveMagnetic = (e) => {
    const pill = e.currentTarget;
    const rect = pill.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    const pullX = x * 0.35;
    const pullY = y * 0.35;
    
    pill.style.transform = `translate3d(${pullX}px, ${pullY}px, 0)`;
  };

  const handleMouseLeaveMagnetic = (e) => {
    const pill = e.currentTarget;
    pill.style.transform = 'translate3d(0px, 0px, 0)';
  };

  return (
    <div ref={appRef} className="app-container">
      {/* Ambient background blob drift */}
      <div className="drifting-blob blob-1"></div>
      <div className="drifting-blob blob-2"></div>

      {/* Custom Pen Cursor */}
      <div className="custom-cursor-pen" ref={cursorPenRef}>
        <div className="pen-container">
          {/* Pen Body */}
          <div className="pen-body">
            <svg width="32" height="48" viewBox="0 0 32 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                {/* Glossy Black Resin Gradient */}
                <linearGradient id="resin-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0b0a09" />
                  <stop offset="25%" stopColor="#1e1a17" />
                  <stop offset="45%" stopColor="#554d45" />
                  <stop offset="55%" stopColor="#1e1a17" />
                  <stop offset="90%" stopColor="#0b0a09" />
                  <stop offset="100%" stopColor="#040303" />
                </linearGradient>
                {/* Polished Gold Trim Gradient */}
                <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#876527" />
                  <stop offset="20%" stopColor="#d4b267" />
                  <stop offset="40%" stopColor="#fbf0cd" />
                  <stop offset="65%" stopColor="#d4b267" />
                  <stop offset="90%" stopColor="#876527" />
                  <stop offset="100%" stopColor="#553f17" />
                </linearGradient>
                {/* Metallic Silver/Platinum Inlay Gradient */}
                <linearGradient id="silver-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#666" />
                  <stop offset="35%" stopColor="#dcdcdc" />
                  <stop offset="50%" stopColor="#ffffff" />
                  <stop offset="65%" stopColor="#dcdcdc" />
                  <stop offset="100%" stopColor="#555" />
                </linearGradient>
              </defs>

              {/* Gold Nib (base layer) */}
              <path d="M16 2C15.2 4, 13.2 8.5, 11 11C11 13, 11.5 15.5, 12 17H20C20.5 15.5, 21 13, 21 11C18.8 8.5, 16.8 4, 16 2Z" fill="url(#gold-grad)" stroke="#664f1d" strokeWidth="0.3"/>
              
              {/* Silver Inlay (adds premium dual-tone effect) */}
              <path d="M16 4.5C15.4 6, 14 9.5, 12.5 11.5C12.5 12.8, 12.8 14.5, 13 15.5H19C19.2 14.5, 19.5 12.8, 19.5 11.5C18 9.5, 16.6 6, 16 4.5Z" fill="url(#silver-grad)"/>

              {/* Nib Breather Hole, Slit, and Engraving Details */}
              <circle cx="16" cy="11.5" r="0.9" fill="#12100e"/>
              <line x1="16" y1="2" x2="16" y2="10.6" stroke="#12100e" strokeWidth="0.6"/>
              {/* Elegant curved engravings on the nib */}
              <path d="M13.5 15.5C13.5 14, 14.5 13, 16 13C17.5 13, 18.5 14, 18.5 15.5" stroke="#7e6128" strokeWidth="0.4" fill="none"/>
              <path d="M14.2 15.5C14.2 14.5, 15 13.8, 16 13.8C17 13.8, 17.8 14.5, 17.8 15.5" stroke="#7e6128" strokeWidth="0.3" fill="none"/>

              {/* Grip Section (Tapered resin with micro gold rings at borders) */}
              <path d="M12 17C11.7 20, 11.7 23, 12 26H20C20.3 23, 20.3 20, 20 17Z" fill="url(#resin-grad)"/>
              <path d="M12 17H20V18.2H12Z" fill="url(#gold-grad)"/>
              <path d="M11.9 24.8H20.1V26H11.9Z" fill="url(#gold-grad)"/>

              {/* Gold Accent Ring (Thick luxury band) */}
              <path d="M11.5 26H20.5V28H11.5Z" fill="url(#gold-grad)"/>

              {/* Barrel Body (Elegant tapered glossy resin) */}
              <path d="M11.5 28L12.8 44H19.2L20.5 28Z" fill="url(#resin-grad)"/>
              
              {/* Gold End Finial */}
              <path d="M12.8 44C12.8 46.5, 19.2 46.5, 19.2 44Z" fill="url(#gold-grad)"/>
            </svg>
          </div>

          {/* Pen Cap */}
          <div className="pen-cap">
            <svg width="32" height="48" viewBox="0 0 32 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="resin-grad-cap" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0b0a09" />
                  <stop offset="25%" stopColor="#1e1a17" />
                  <stop offset="45%" stopColor="#554d45" />
                  <stop offset="55%" stopColor="#1e1a17" />
                  <stop offset="90%" stopColor="#0b0a09" />
                  <stop offset="100%" stopColor="#040303" />
                </linearGradient>
                <linearGradient id="gold-grad-cap" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#876527" />
                  <stop offset="20%" stopColor="#d4b267" />
                  <stop offset="40%" stopColor="#fbf0cd" />
                  <stop offset="65%" stopColor="#d4b267" />
                  <stop offset="90%" stopColor="#876527" />
                  <stop offset="100%" stopColor="#553f17" />
                </linearGradient>
              </defs>

              {/* Cap Dome / Gold Crown Finial */}
              <path d="M13 3.5C13.5 1, 18.5 1, 19 3.5Z" fill="url(#gold-grad-cap)"/>
              
              {/* Cap Body (Slightly tapered glossy resin) */}
              <path d="M13 3.5L11.2 25H20.8L19 3.5Z" fill="url(#resin-grad-cap)"/>
              
              {/* Cap Bands (Double luxury bands at bottom opening) */}
              <path d="M11.2 25H20.8V27H11.2Z" fill="url(#gold-grad-cap)"/>
              <path d="M11.3 27.3H20.7V28H11.3Z" fill="url(#gold-grad-cap)"/>

              {/* Gold Clip with 3D drop shadow and ball end */}
              {/* Clip shadow */}
              <path d="M16.5 8.5L16.8 19H17.8L17.5 8.5Z" fill="#000" opacity="0.35"/>
              {/* Clip connector */}
              <path d="M14.5 5H17.5V7.5H14.5Z" fill="url(#gold-grad-cap)"/>
              {/* Clip arm */}
              <path d="M15.2 7.5L15.5 18H16.5L16.8 7.5Z" fill="url(#gold-grad-cap)"/>
              {/* Clip ball */}
              <circle cx="16" cy="19" r="1.5" fill="url(#gold-grad-cap)"/>
            </svg>
          </div>

          {/* Ink Droplet */}
          <div className="ink-droplet"></div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="nav scrolled">
        <a href="#hero" className="logo">Sayee Salokhe</a>
        <ul className="nav-links">
          <li>
            <a 
              href="#hero" 
              className={activeLink === 'hero' ? 'active' : ''}
              onClick={() => setActiveLink('hero')}
            >
              Home
            </a>
          </li>
          <li>
            <a 
              href="#about" 
              className={activeLink === 'about' ? 'active' : ''}
              onClick={() => setActiveLink('about')}
            >
              About
            </a>
          </li>
          <li>
            <a 
              href="#projects" 
              className={activeLink === 'projects' ? 'active' : ''}
              onClick={() => setActiveLink('projects')}
            >
              Projects
            </a>
          </li>
        </ul>
        <ul className="nav-links">
          <li><a href="mailto:salokhe.sayee27@gmail.com">Email</a></li>
          <li><a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">in</a></li>
          <li><a href="https://github.com" target="_blank" rel="noopener noreferrer">gh</a></li>
        </ul>
      </nav>

      {/* Hero Section */}
      <section className="hero" id="hero">
        <div className="hero-content">
          <div className="hero-text-wrap">
            <div className="hero-overflow">
              <h1 className="hero-name-line">
                <span>Sayee</span>
              </h1>
            </div>
            <div className="hero-overflow">
              <h1 className="hero-name-line italicized">
                <span>Salokhe</span>
              </h1>
            </div>
            <p className="hero-subtitle">
              Computer Science Engineering Student based in Ahmedabad. Making ideas 
              <span className="label-interactive"> click </span> and 
              <span className="label-interactive"> scroll </span> into digital reality.
            </p>
          </div>

          <div className="hero-photo-container">
            {/* SVG Rotating dotted outer border */}
            <div className="rotating-ring">
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="47" />
              </svg>
            </div>
            
            {/* Orbital floating dots */}
            <div className="orbital-dot orbital-dot-1"></div>
            <div className="orbital-dot orbital-dot-2"></div>
            
            {/* The profile photo */}
            <div className="photo-wrapper">
              <img src={sayeePhoto} alt="Sayee Salokhe" />
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about-section" id="about">
        <span className="section-label" data-reveal>About Me</span>
        <div className="grid-2">
          <h2 className="about-title" data-reveal>
            A highly motivated engineer who values details, structure, and learning.
          </h2>
          <div className="about-body" data-reveal>
            <p>
              I am a Bachelor of Technology student in <strong>Computer Science and Engineering</strong> at Silver Oak University. My approach balances technical rigor with leadership roles, notably managing events and coordinating groups.
            </p>
            <p>
              Whether structuring event curation workflows or refining digital user interactions, I aim to create work that feels deliberate, polished, and impactful.
            </p>
          </div>
        </div>
      </section>

      {/* Education Block (Dark themed) */}
      <section className="education-block">
        <div className="education-grid">
          <div>
            <span className="section-label">Education</span>
            <h2 className="font-serif" style={{ fontSize: 'clamp(32px, 4vw, 56px)' }}>academic background</h2>
          </div>
          <div className="education-card" data-reveal>
            <h3 className="education-school">Silver Oak University</h3>
            <p className="education-degree">B.Tech in Computer Science and Engineering</p>
            <span className="education-year">2024 — Present · Ahmedabad, Gujarat</span>
          </div>
        </div>
      </section>

      {/* Volunteer / Leadership Block (Light sand) */}
      <section className="volunteer-block">
        <div className="volunteer-grid">
          <div>
            <span className="section-label">Leadership</span>
            <h2 className="font-serif" style={{ fontSize: 'clamp(32px, 4vw, 56px)' }}>volunteer experiences</h2>
          </div>
          <div className="volunteer-list">
            <div className="volunteer-card" data-reveal>
              <h3 className="volunteer-role">Vice Chair — Curation Committee</h3>
              <p className="volunteer-org">IEEE SOU Student Branch</p>
              <span className="education-year">2025 — Present</span>
              <p style={{ marginTop: '10px', fontSize: '14px' }}>
                Leading the curation committee for events, selecting topics, coordinating with speakers, and managing details.
              </p>
            </div>
            <div className="volunteer-card" data-reveal>
              <h3 className="volunteer-role">Committee Coordinator</h3>
              <p className="volunteer-org">IEEE SOU Student Branch</p>
              <span className="education-year">2024 — 2025</span>
              <p style={{ marginTop: '10px', fontSize: '14px' }}>
                Assisted in planning, logistics, and coordinating guest relations for technical sessions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section className="skills-section">
        <span className="section-label" data-reveal>Skills & Capabilities</span>
        <div className="grid-2">
          <h2 className="font-serif" style={{ fontSize: 'clamp(28px, 3.5vw, 48px)', lineHeight: 1.2 }} data-reveal>
            balancing organizational leadership with engineering tools.
          </h2>
          <div>
            <p data-reveal style={{ marginBottom: '20px' }}>Hover to feel the magnetic effect:</p>
            <div className="skills-container" data-reveal>
              {[
                'React', 'JavaScript', 'GSAP', 'HTML & CSS', 'Three.js', 
                'Leadership', 'Event Planning', 'Teamwork', 
                'Problem Solving', 'Communication'
              ].map((skill, index) => (
                <div 
                  key={index} 
                  className="skill-pill"
                  onMouseMove={handleMouseMoveMagnetic}
                  onMouseLeave={handleMouseLeaveMagnetic}
                >
                  {skill}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Marquee Ticker */}
      <div className="marquee-container">
        <div className="marquee-row marquee-ltr">
          <div className="marquee-content">
            <span>Sayee Salokhe</span><span>·</span>
            <span>Computer Science Engineering</span><span>·</span>
            <span>IEEE Vice Chair</span><span>·</span>
            <span>Creative Technologist</span><span>·</span>
          </div>
          <div className="marquee-content" aria-hidden="true">
            <span>Sayee Salokhe</span><span>·</span>
            <span>Computer Science Engineering</span><span>·</span>
            <span>IEEE Vice Chair</span><span>·</span>
            <span>Creative Technologist</span><span>·</span>
          </div>
        </div>
        <div className="marquee-row marquee-rtl">
          <div className="marquee-content">
            <span>Leader</span><span>·</span>
            <span>Organizer</span><span>·</span>
            <span>Developer</span><span>·</span>
            <span>Curator</span><span>·</span>
          </div>
          <div className="marquee-content" aria-hidden="true">
            <span>Leader</span><span>·</span>
            <span>Organizer</span><span>·</span>
            <span>Developer</span><span>·</span>
            <span>Curator</span><span>·</span>
          </div>
        </div>
      </div>

      {/* Projects Section */}
      <section className="projects-section" id="projects">
        <span className="section-label" data-reveal>Selected Works</span>
        <h2 className="font-serif" style={{ fontSize: 'clamp(32px, 4vw, 56px)', marginBottom: '30px' }} data-reveal>
          academic & professional projects
        </h2>
        <div className="projects-grid">
          <div className="project-card-wrap" data-reveal>
            <div 
              className="project-card"
              onMouseMove={handleMouseMoveTilt}
              onMouseLeave={handleMouseLeaveTilt}
            >
              <div className="project-card-header">
                <span className="project-card-year">2026</span>
                <h3 className="project-card-title">Portfolio Website</h3>
              </div>
              <p className="project-card-desc">
                A premium personal portfolio website featuring custom cursor physics, smooth scrolling, and editorial layout design.
              </p>
              <div className="project-card-tech">
                <span>React</span><span>GSAP</span><span>CSS</span>
              </div>
            </div>
          </div>

          <div className="project-card-wrap" data-reveal>
            <div 
              className="project-card"
              onMouseMove={handleMouseMoveTilt}
              onMouseLeave={handleMouseLeaveTilt}
            >
              <div className="project-card-header">
                <span className="project-card-year">2025</span>
                <h3 className="project-card-title">IEEE Event Platform</h3>
              </div>
              <p className="project-card-desc">
                Designed event curation templates, guest speaker coordination schedules, and interactive registration feedback mechanisms.
              </p>
              <div className="project-card-tech">
                <span>Curation</span><span>Management</span><span>Planning</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact-section">
        <span className="section-label" data-reveal>Get In Touch</span>
        <h2 className="contact-title" data-reveal>Let's build something people remember.</h2>
        <a href="mailto:salokhe.sayee27@gmail.com" className="contact-email-link" data-reveal>
          salokhe.sayee27@gmail.com
        </a>

        {/* Premium Contact Form with input fields to showcase pen uncapping cursor */}
        <form className="contact-form" onSubmit={(e) => e.preventDefault()} data-reveal>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input type="text" id="name" placeholder="Your Name" required />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input type="email" id="email" placeholder="yourname@domain.com" required />
          </div>
          <div className="form-group">
            <label htmlFor="message">Message</label>
            <textarea id="message" placeholder="Let's collaborate on..." required></textarea>
          </div>
          <button type="submit" className="form-submit-btn">Send Message</button>
        </form>
      </section>

      {/* Footer */}
      <footer className="footer-block">
        <div className="footer-grid">
          <div className="footer-col">
            <h4 className="font-serif">Menu</h4>
            <ul>
              <li><a href="#hero">Home</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#projects">Projects</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4 className="font-serif">Contact</h4>
            <ul>
              <li><a href="mailto:salokhe.sayee27@gmail.com">Email</a></li>
              <li><a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
              <li><a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4 className="font-serif">Details</h4>
            <p style={{ color: 'rgba(245,240,234,0.6)', fontSize: '14px', maxWidth: '200px' }}>
              Designed with a warm editorial minimalism aesthetic and interactive transitions.
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <h2 className="footer-bottom-name">Sayee Salokhe</h2>
          <p className="footer-bottom-copy">© 2026 Sayee Salokhe. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}
