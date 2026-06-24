// ── CLÍNICA DENTAL CHAGÜITES — script PRO v5 ──

document.addEventListener('DOMContentLoaded', () => {

    // ════════════════════════════════════════
    // PAGE TRANSITION SYSTEM
    // ════════════════════════════════════════
    const pt = document.getElementById('page-transition');

    if (pt) {
        pt.classList.add('entering');
        setTimeout(() => {
            pt.classList.remove('entering');
            pt.classList.add('leaving');
            setTimeout(() => { pt.style.display = 'none'; }, 800);
        }, 400);
    }

    document.querySelectorAll('a[href]').forEach(link => {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('http') ||
            href.startsWith('mailto') || href.startsWith('tel') ||
            href.startsWith('https://wa.me') || link.target === '_blank') return;

        link.addEventListener('click', function(e) {
            e.preventDefault();
            const destination = this.getAttribute('href');
            if (pt) {
                pt.style.display = 'flex';
                pt.classList.remove('leaving');
                pt.classList.add('entering');
            }
            setTimeout(() => { window.location.href = destination; }, 600);
        });
    });

    // ════════════════════════════════════════
    // FLOATING TEETH — HERO CANVAS
    // ════════════════════════════════════════
    const canvas = document.getElementById('teethCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');

        function resizeCanvas() {
            const hero = canvas.parentElement;
            canvas.width  = hero.offsetWidth;
            canvas.height = hero.offsetHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        function drawTooth(ctx, x, y, size, rotation, alpha) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rotation);
            ctx.globalAlpha = alpha;
            const w = size * 0.6, h = size;
            ctx.beginPath();
            ctx.moveTo(-w/2, -h*0.1);
            ctx.bezierCurveTo(-w/2, -h*0.5, -w*0.1, -h*0.55, 0, -h*0.5);
            ctx.bezierCurveTo(w*0.1, -h*0.55, w/2, -h*0.5, w/2, -h*0.1);
            ctx.bezierCurveTo(w*0.55, h*0.2, w*0.4, h*0.5, w*0.15, h*0.5);
            ctx.bezierCurveTo(0, h*0.5, 0, h*0.3, 0, h*0.3);
            ctx.bezierCurveTo(0, h*0.3, 0, h*0.5, -w*0.15, h*0.5);
            ctx.bezierCurveTo(-w*0.4, h*0.5, -w*0.55, h*0.2, -w/2, -h*0.1);
            ctx.closePath();
            ctx.fillStyle = 'rgba(255,255,255,0.9)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(111,195,234,0.6)';
            ctx.lineWidth = 0.8;
            ctx.stroke();
            ctx.restore();
        }

        const particles = [];
        const count = window.innerWidth > 768 ? 18 : 8;
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: 8 + Math.random() * 22,
                vx: (Math.random() - 0.5) * 0.3,
                vy: -0.2 - Math.random() * 0.4,
                rotation: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.008,
                alpha: 0.04 + Math.random() * 0.1,
                pulse: Math.random() * Math.PI * 2,
                pulseSpeed: 0.01 + Math.random() * 0.02,
            });
        }

        let heroFrame;
        function animateHero() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.x += p.vx; p.y += p.vy;
                p.rotation += p.rotSpeed; p.pulse += p.pulseSpeed;
                const alphaMod = p.alpha + Math.sin(p.pulse) * 0.03;
                if (p.y < -p.size*2) p.y = canvas.height + p.size;
                if (p.x < -p.size*2) p.x = canvas.width + p.size;
                if (p.x > canvas.width + p.size*2) p.x = -p.size;
                drawTooth(ctx, p.x, p.y, p.size, p.rotation, Math.max(0, alphaMod));
            });
            heroFrame = requestAnimationFrame(animateHero);
        }
        animateHero();

        const heroObs = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (!e.isIntersecting) cancelAnimationFrame(heroFrame);
                else animateHero();
            });
        });
        heroObs.observe(canvas.parentElement);
    }

    // ════════════════════════════════════════
    // BACKGROUND TEETH — LIGHT SECTIONS
    // ════════════════════════════════════════
    function createBgTeeth(section) {
        const wrapper = document.createElement('div');
        wrapper.className = 'bg-teeth-layer';
        wrapper.setAttribute('aria-hidden', 'true');
        const count = window.innerWidth > 768 ? 12 : 6;
        for (let i = 0; i < count; i++) {
            const size = 28 + Math.random() * 52;
            const tooth = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            tooth.setAttribute('viewBox', '0 0 60 90');
            tooth.style.cssText = `
                position:absolute;left:${2+Math.random()*96}%;top:${2+Math.random()*92}%;
                width:${size}px;height:${size*1.5}px;opacity:${0.035+Math.random()*0.055};
                transform:rotate(${Math.random()*360}deg);
                animation:bgToothFloat ${14+Math.random()*18}s ease-in-out ${Math.random()*-20}s infinite;
                pointer-events:none;will-change:transform,opacity;
            `;
            tooth.innerHTML = `<path d="M30 8 C18 8,8 16,8 28 C8 38,12 50,16 62 C18 70,22 78,26 78 C28 78,30 72,30 65 C30 72,32 78,34 78 C38 78,42 70,44 62 C48 50,52 38,52 28 C52 16,42 8,30 8 Z" fill="#3a9fd5" stroke="#6fc3ea" stroke-width="1.5"/>`;
            wrapper.appendChild(tooth);
        }
        section.style.position = 'relative';
        section.insertBefore(wrapper, section.firstChild);
    }

    document.querySelectorAll(
        '.section:not(.section-dark):not(.section-navy), .payments-section, .stats-bar'
    ).forEach(s => createBgTeeth(s));

    // ════════════════════════════════════════
    // NAVBAR SCROLL
    // ════════════════════════════════════════
    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 60);
        }, { passive: true });
    }

    // ════════════════════════════════════════
    // HAMBURGER MENU — MOBILE
    // ════════════════════════════════════════
    const hamburger = document.querySelector('.hamburger');
    const navLinks  = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('open');
            navLinks.classList.toggle('open');
            document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
        });
        navLinks.querySelectorAll('a:not(.has-dropdown > a)').forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 768) {
                    hamburger.classList.remove('open');
                    navLinks.classList.remove('open');
                    document.body.style.overflow = '';
                }
            });
        });
        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('open') &&
                !navLinks.contains(e.target) && !hamburger.contains(e.target)) {
                hamburger.classList.remove('open');
                navLinks.classList.remove('open');
                document.body.style.overflow = '';
            }
        });
    }

    // ════════════════════════════════════════
    // MOBILE DROPDOWN TOGGLE
    // ════════════════════════════════════════
    if (window.innerWidth <= 768) {
        document.querySelectorAll('.has-dropdown > a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const parent = link.parentElement;
                const wasOpen = parent.classList.contains('open');
                document.querySelectorAll('.has-dropdown.open').forEach(el => el.classList.remove('open'));
                if (!wasOpen) parent.classList.add('open');
            });
        });
    }

    // ════════════════════════════════════════
    // DROPDOWN HOVER PERSISTENTE (desktop)
    // ════════════════════════════════════════
    if (window.innerWidth > 768) {
        document.querySelectorAll('.has-dropdown').forEach(item => {
            let closeTimer;
            item.addEventListener('mouseenter', () => {
                clearTimeout(closeTimer);
                const menu = item.querySelector('.dropdown-menu');
                if (menu) { menu.style.display = 'block'; menu.style.opacity = '1'; menu.style.pointerEvents = 'all'; menu.style.transform = 'translateX(-50%) translateY(0)'; }
            });
            item.addEventListener('mouseleave', () => {
                closeTimer = setTimeout(() => {
                    const menu = item.querySelector('.dropdown-menu');
                    if (menu) { menu.style.display = ''; menu.style.opacity = ''; menu.style.pointerEvents = ''; menu.style.transform = ''; }
                }, 120);
            });
        });
    }

    // ════════════════════════════════════════
    // ORTODONCIA INTERACTIVE IMAGE
    // ════════════════════════════════════════
    const orthoOptions = document.querySelectorAll('.orto-list-side .benefit-item');
    const displayImg   = document.getElementById('dynamic-ortho-img');
    if (orthoOptions.length > 0 && displayImg) {
        orthoOptions.forEach(option => {
            option.addEventListener('mouseenter', () => {
                const newSrc = option.getAttribute('data-image');
                if (!newSrc || displayImg.src.endsWith(newSrc)) return;
                displayImg.style.opacity = '0'; displayImg.style.transform = 'scale(1.05)'; displayImg.style.transition = 'all 0.3s ease';
                setTimeout(() => {
                    displayImg.src = newSrc;
                    orthoOptions.forEach(opt => opt.classList.remove('active'));
                    option.classList.add('active');
                    displayImg.style.opacity = '1'; displayImg.style.transform = 'scale(1)';
                }, 300);
            });
        });
    }

    // ════════════════════════════════════════
    // COUNTER ANIMATION
    // ════════════════════════════════════════
    const counterObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = +el.dataset.target;
            const suffix = el.dataset.suffix || '';
            const prefix = el.dataset.prefix || '';
            let current = 0;
            const step = Math.ceil(target / 60);
            const timer = setInterval(() => {
                current += step;
                if (current >= target) { current = target; clearInterval(timer); }
                el.innerHTML = prefix + current + '<span>' + suffix + '</span>';
            }, 30);
            counterObs.unobserve(el);
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('.stat-number[data-target]').forEach(c => counterObs.observe(c));

    // ════════════════════════════════════════
    // FAQ ACCORDION
    // ════════════════════════════════════════
    document.querySelectorAll('.faq-question').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.faq-item');
            const isOpen = item.classList.contains('open');
            document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
            if (!isOpen) item.classList.add('open');
        });
    });

    // ════════════════════════════════════════
    // HIGHLIGHT TARGET ON HASH LINK (#doc1, etc.)
    // ════════════════════════════════════════
    if (location.hash) {
        const target = document.querySelector(location.hash);
        if (target) {
            target.classList.add('highlight');
            setTimeout(() => target.classList.remove('highlight'), 1900);
        }
    }

    // ════════════════════════════════════════
    // SPECIALTY INTRO SPLIT-PANEL REVEAL
    // ════════════════════════════════════════
    const specialtyObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                specialtyObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.25 });
    document.querySelectorAll('.specialty-intro').forEach(el => specialtyObs.observe(el));

    // ════════════════════════════════════════
    // HERO BACKGROUND SLIDER (clinic photos crossfade)
    // ════════════════════════════════════════
    const heroBgImgs = document.querySelectorAll('.hero-bg-img');
    if (heroBgImgs.length > 1) {
        let heroBgIndex = 0;
        setInterval(() => {
            heroBgImgs[heroBgIndex].classList.remove('active');
            heroBgIndex = (heroBgIndex + 1) % heroBgImgs.length;
            heroBgImgs[heroBgIndex].classList.add('active');
        }, 5000);
    }

    // ════════════════════════════════════════
    // HOVER SLIDER (services list + image swap)
    // ════════════════════════════════════════
    document.querySelectorAll('.hsi-text-DISABLED').forEach(el => {
        const text = el.getAttribute('data-text') || el.textContent;
        el.innerHTML = '';
        text.split('').forEach((ch, i) => {
            const wrap = document.createElement('span');
            wrap.className = 'hsi-char';
            const top = document.createElement('span');
            top.className = 'hsi-top';
            top.style.transitionDelay = (i * 14) + 'ms';
            top.textContent = ch === ' ' ? ' ' : ch;
            const bottom = document.createElement('span');
            bottom.className = 'hsi-bottom';
            bottom.style.transitionDelay = (i * 14) + 'ms';
            bottom.textContent = ch === ' ' ? ' ' : ch;
            wrap.appendChild(top);
            wrap.appendChild(bottom);
            el.appendChild(wrap);
        });
    });
    const hsItems = document.querySelectorAll('.hover-slider-item');
    const hsImgs = document.querySelectorAll('.hover-slider-img');
    hsItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            const idx = item.getAttribute('data-index');
            hsItems.forEach(i => i.classList.toggle('active', i === item));
            hsImgs.forEach(img => img.classList.toggle('active', img.getAttribute('data-index') === idx));
        });
    });

    // ════════════════════════════════════════
    // TAG LETTER CASCADE (hover wave on section labels)
    // ════════════════════════════════════════
    document.querySelectorAll('.tag').forEach(tag => {
        const text = tag.textContent.trim();
        if (!text) return;
        tag.setAttribute('aria-label', text);
        tag.innerHTML = '';
        const wrap = document.createElement('span');
        wrap.className = 'tag-letters';
        text.split('').forEach((ch, i) => {
            const s = document.createElement('span');
            s.textContent = ch === ' ' ? ' ' : ch;
            s.style.transitionDelay = (i * 22) + 'ms';
            wrap.appendChild(s);
        });
        tag.appendChild(wrap);
    });

    // ════════════════════════════════════════
    // AOS INIT
    // ════════════════════════════════════════
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 750, once: true, offset: 60,
            easing: 'ease-out-cubic', anchorPlacement: 'top-bottom',
        });
        window.addEventListener('load', () => AOS.refresh());
    }

    // ════════════════════════════════════════
    // SCROLL REVEAL PROPIO — tarjetas con stagger
    // ════════════════════════════════════════
    const gsRevealObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            setTimeout(() => el.classList.add('gs-visible'), +(el.dataset.revealDelay || 0));
            gsRevealObs.unobserve(el);
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.service-card, .team-card, .review-card').forEach((el, i) => {
        el.classList.add('gs-observe');
        el.dataset.revealDelay = (i % 4) * 80;
        gsRevealObs.observe(el);
    });

    // ════════════════════════════════════════
    // ACTIVE NAV LINK
    // ════════════════════════════════════════
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        const href = link.getAttribute('href');
        if (href && href.includes(currentPage) && currentPage !== '') {
            link.style.color = 'var(--sky-light)';
            link.style.fontWeight = '600';
        }
    });

    // ════════════════════════════════════════
    // PARALLAX HERO
    // ════════════════════════════════════════
    const hero = document.querySelector('.hero');
    if (hero) {
        window.addEventListener('scroll', () => {
            const y = window.scrollY;
            if (y < window.innerHeight) hero.style.backgroundPositionY = `${y * 0.3}px`;
        }, { passive: true });
    }

    // ════════════════════════════════════════
    // 3D TILT CARDS (solo desktop)
    // ════════════════════════════════════════
    if (window.innerWidth > 768) {
        document.querySelectorAll('.service-card, .team-card').forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const rx = ((e.clientY - rect.top  - rect.height/2) / rect.height) * 8;
                const ry = ((e.clientX - rect.left - rect.width /2) / rect.width)  * -8;
                card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
                card.style.transition = 'all 0.5s cubic-bezier(0.4,0,0.2,1)';
                setTimeout(() => card.style.transition = '', 500);
            });
        });
    }

    // ════════════════════════════════════════
    // SMOOTH ANCHOR SCROLL
    // ════════════════════════════════════════
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const id = this.getAttribute('href');
            if (id === '#') return;
            const target = document.querySelector(id);
            if (target) {
                window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
                if (hamburger && navLinks) {
                    hamburger.classList.remove('open');
                    navLinks.classList.remove('open');
                    document.body.style.overflow = '';
                }
            }
        });
    });

    // ════════════════════════════════════════
    // MOUSE CURSOR GLOW EN HERO (desktop)
    // ════════════════════════════════════════
    if (window.innerWidth > 768) {
        const heroEl = document.querySelector('.hero');
        if (heroEl) {
            heroEl.addEventListener('mousemove', (e) => {
                const rect = heroEl.getBoundingClientRect();
                heroEl.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width)  * 100}%`);
                heroEl.style.setProperty('--my', `${((e.clientY - rect.top)  / rect.height) * 100}%`);
            });
        }
    }

    // ════════════════════════════════════════
    // BULLET NAV — SCROLL SPY
    // ════════════════════════════════════════
    const bulletNav      = document.getElementById('bullet-nav');
    const bulletSections = ['inicio', 'nosotros', 'servicios', 'equipo', 'contacto'];
    const darkSections   = ['inicio', 'nosotros'];

    if (bulletNav) {
        function updateBullets() {
            let current = 'inicio';
            bulletSections.forEach(id => {
                const el = document.getElementById(id);
                if (el && window.scrollY >= el.offsetTop - 220) current = id;
            });
            bulletNav.querySelectorAll('.bullet').forEach(b => {
                b.classList.toggle('active', b.dataset.section === current);
            });
            bulletNav.classList.toggle('on-light', !darkSections.includes(current));
        }
        window.addEventListener('scroll', updateBullets, { passive: true });
        updateBullets();
    }

    // ════════════════════════════════════════
    // REVIEWS — CARRUSEL CON FLECHAS
    // ════════════════════════════════════════
    const reviewsTrack = document.getElementById('reviews-track');
    const reviewPrev   = document.getElementById('review-prev');
    const reviewNext   = document.getElementById('review-next');
    const reviewsDots  = document.getElementById('reviews-dots');

    if (reviewsTrack && reviewPrev && reviewNext && reviewsDots) {
        const allCards   = Array.from(reviewsTrack.querySelectorAll('.review-card'));
        const perPage    = 2;
        const totalPages = Math.ceil(allCards.length / perPage);
        let currentPage  = 0;

        // Crear dots
        for (let i = 0; i < totalPages; i++) {
            const dot = document.createElement('button');
            dot.className = 'reviews-dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', `Página ${i + 1}`);
            dot.addEventListener('click', () => goToPage(i));
            reviewsDots.appendChild(dot);
        }

        function goToPage(page) {
            currentPage = page;

            allCards.forEach((card, i) => {
                const inPage = i >= page * perPage && i < (page + 1) * perPage;
                card.classList.toggle('hidden-card', !inPage);

                if (inPage) {
                    // Resetear estilos que puedan haber quedado del highlight
                    card.style.borderColor = '';
                    card.style.background  = '';
                    card.style.transform   = '';
                    card.style.boxShadow   = '';
                    // Animación de entrada
                    card.style.opacity   = '0';
                    card.style.transform = 'translateY(12px)';
                    setTimeout(() => {
                        card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                        card.style.opacity    = '1';
                        card.style.transform  = 'translateY(0)';
                    }, 30);
                }
            });

            // Dots
            reviewsDots.querySelectorAll('.reviews-dot').forEach((dot, i) => {
                dot.classList.toggle('active', i === page);
            });

            // Botones
            reviewPrev.disabled = page === 0;
            reviewNext.disabled = page === totalPages - 1;
        }

        reviewPrev.addEventListener('click', () => { if (currentPage > 0) goToPage(currentPage - 1); });
        reviewNext.addEventListener('click', () => { if (currentPage < totalPages - 1) goToPage(currentPage + 1); });

        // Estado inicial
        goToPage(0);
    }

});