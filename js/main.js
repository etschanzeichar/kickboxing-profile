/**
 * Eva Tschanz Portfolio - Main JavaScript
 * Organized into namespaces using IIFE pattern
 */
(function() {
    'use strict';

    // ============================================
    // Modal Utilities
    // ============================================
    const Modal = {
        /**
         * Close a modal by removing 'active' class and restoring body scroll
         * @param {HTMLElement} modalElement - The modal element to close
         */
        close(modalElement) {
            if (modalElement) {
                modalElement.classList.remove('active');
                document.body.style.overflow = '';
            }
        },

        /**
         * Open a modal by adding 'active' class and preventing body scroll
         * @param {HTMLElement} modalElement - The modal element to open
         */
        open(modalElement) {
            if (modalElement) {
                modalElement.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        },

        /**
         * Set up standard modal behavior (close on backdrop click, close button)
         * @param {HTMLElement} modalElement - The modal element
         * @param {Object} options - Configuration options
         * @param {HTMLElement} options.closeButton - Optional close button element
         * @param {HTMLElement} options.contentElement - Optional content element (clicks won't close modal)
         */
        setup(modalElement, options = {}) {
            if (!modalElement) return;

            // Close on backdrop click
            modalElement.addEventListener('click', (e) => {
                if (e.target === modalElement) {
                    Modal.close(modalElement);
                }
            });

            // Close button
            if (options.closeButton) {
                options.closeButton.addEventListener('click', (e) => {
                    e.stopPropagation();
                    Modal.close(modalElement);
                });
            }

            // Prevent clicks on content from closing modal
            if (options.contentElement) {
                options.contentElement.addEventListener('click', (e) => {
                    e.stopPropagation();
                });
            }
        }
    };

    // ============================================
    // Navigation Module
    // ============================================
    const Navigation = {
        navbar: document.getElementById('navbar'),
        menuToggle: document.getElementById('menuToggle'),
        sidebarNav: document.getElementById('sidebarNav'),
        sidebarOverlay: document.getElementById('sidebarOverlay'),
        lastScrolled: false,

        init() {
            this.initNavbarScroll();
            this.initSidebar();
            this.initSmoothScroll();
        },

        initNavbarScroll() {
            window.addEventListener('scroll', () => {
                const isScrolled = window.scrollY > 100;
                if (isScrolled !== this.lastScrolled) {
                    this.navbar.classList.toggle('scrolled', isScrolled);
                    this.lastScrolled = isScrolled;
                }
            });
        },

        initSidebar() {
            this.menuToggle.addEventListener('click', () => {
                if (this.sidebarNav.classList.contains('active')) {
                    this.closeSidebar();
                } else {
                    this.openSidebar();
                }
            });

            // Close sidebar when clicking overlay
            this.sidebarOverlay.addEventListener('click', () => this.closeSidebar());

            // Close sidebar when clicking a link
            this.sidebarNav.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => this.closeSidebar());
            });
        },

        openSidebar() {
            this.menuToggle.classList.add('active');
            this.sidebarNav.classList.add('active');
            this.sidebarOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        },

        closeSidebar() {
            this.menuToggle.classList.remove('active');
            this.sidebarNav.classList.remove('active');
            this.sidebarOverlay.classList.remove('active');
            document.body.style.overflow = '';
        },

        initSmoothScroll() {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', (e) => {
                    e.preventDefault();
                    const href = anchor.getAttribute('href');
                    const target = document.querySelector(href);
                    if (target) {
                        const navbarHeight = this.navbar.offsetHeight;
                        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset;
                        window.scrollTo({
                            top: targetPosition - navbarHeight,
                            behavior: 'smooth'
                        });
                        history.pushState(null, null, href);
                    }
                });
            });
        },

        isSidebarActive() {
            return this.sidebarNav && this.sidebarNav.classList.contains('active');
        }
    };

    // ============================================
    // Scroll Effects Module
    // ============================================
    const ScrollEffects = {
        init() {
            const reveals = document.querySelectorAll('.reveal');

            const revealObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('active');
                        // Stop observing once revealed (one-time animation)
                        revealObserver.unobserve(entry.target);
                    }
                });
            }, {
                // Trigger when element is 100px from bottom of viewport
                rootMargin: '0px 0px -100px 0px',
                threshold: 0
            });

            reveals.forEach(element => revealObserver.observe(element));
        }
    };

    // ============================================
    // Timeline Module
    // ============================================
    const Timeline = {
        container: null,
        currentSection: 1,
        totalSections: 3,

        init() {
            // SVG is now embedded in HTML, just setup interactions
            this.setupInteractions();
            TimelinePointModal.init();
        },

        setupInteractions() {
            this.container = document.getElementById('timelineContainer');
            const zoomOutBtn = document.getElementById('timelineZoomOut');
            const navPrev = document.getElementById('timelineNavPrev');
            const navNext = document.getElementById('timelineNavNext');

            // Initialize zoom state for mobile
            if (this.isMobile()) {
                this.zoomToSection(1);
                this.container.classList.add('mobile-mode');
            }

            // Handle resize
            window.addEventListener('resize', () => {
                if (this.isMobile()) {
                    // On mobile, always stay zoomed
                    if (!this.container.classList.contains('zoomed')) {
                        this.zoomToSection(1);
                    }
                    this.container.classList.add('mobile-mode');
                } else {
                    // On desktop, zoom out if in mobile mode
                    if (this.container.classList.contains('mobile-mode')) {
                        this.zoomOut();
                        this.container.classList.remove('mobile-mode');
                    }
                }
            });

            // Zoom controls
            zoomOutBtn.addEventListener('click', () => this.zoomOut());

            navPrev.addEventListener('click', () => {
                if (this.currentSection > 1) {
                    this.zoomToSection(this.currentSection - 1);
                }
            });

            navNext.addEventListener('click', () => {
                if (this.currentSection < this.totalSections) {
                    this.zoomToSection(this.currentSection + 1);
                }
            });


            // Keyboard navigation
            document.addEventListener('keydown', (e) => {
                // On mobile, always allow arrow navigation
                // On desktop, only when zoomed
                if (!this.isMobile() && !this.container.classList.contains('zoomed')) return;

                if (e.key === 'ArrowLeft' && this.currentSection > 1) {
                    this.zoomToSection(this.currentSection - 1);
                } else if (e.key === 'ArrowRight' && this.currentSection < this.totalSections) {
                    this.zoomToSection(this.currentSection + 1);
                }
            });
        },

        isMobile() {
            return window.innerWidth <= 768;
        },

        zoomToSection(sectionNum) {
            this.currentSection = parseInt(sectionNum, 10);
            this.container.classList.remove('zoom-section-1', 'zoom-section-2', 'zoom-section-3');
            this.container.classList.add('zoomed', `zoom-section-${sectionNum}`);
            this.updateNavButtons();
        },

        zoomOut() {
            if (this.isMobile()) return;
            this.container.classList.remove('zoomed', 'zoom-section-1', 'zoom-section-2', 'zoom-section-3');
            this.updateNavButtons();
        },

        updateNavButtons() {
            const navPrev = document.getElementById('timelineNavPrev');
            const navNext = document.getElementById('timelineNavNext');
            navPrev.disabled = this.currentSection <= 1;
            navNext.disabled = this.currentSection >= this.totalSections;
        },

        isZoomed() {
            return this.container && this.container.classList.contains('zoomed');
        }
    };

    // ============================================
    // Timeline Point Modal Module
    // ============================================
    const TimelinePointModal = {
        modal: null,
        translations: {
            de: {
                'timeline.point.started.title': 'Trainingsbeginn',
                'timeline.point.started.description': 'Begann meine Kickbox-Reise und entdeckte eine Leidenschaft, die meine Zukunft prägen sollte.',
                'timeline.point.first.title': 'Erster Wettkampf',
                'timeline.point.first.description': 'Mein erster offizieller Wettkampf - eine wertvolle Erfahrung.',
                'timeline.point.swiss.title': 'Schweizer Meisterin',
                'timeline.point.swiss.description': 'Gewann die Schweizer Meisterschaften in WAKO und SCOS und wurde doppelte Nationalmeisterin.',
                'timeline.point.national.title': 'Nationalmannschaft',
                'timeline.point.national.description': 'Ausgewählt, um die Schweiz in der nationalen Kickbox-Mannschaft zu vertreten.',
                'timeline.point.euro.title': 'Europameisterin',
                'timeline.point.euro.description': 'Gewann die U18-Europameisterschaft in Jesolo, Italien. 3 Kämpfe, 3 Siege - jeden Kampf dominiert und die Goldmedaille geholt.',
                'timeline.point.pro.title': 'Erster Profikampf',
                'timeline.point.pro.description': 'Ziel: Übergang zum Profi-Kampfsport und erster Profikampf.',
                'timeline.point.juniorwc.title': 'U18-WM-Silbermedaille',
                'timeline.point.juniorwc.description': 'Silbermedaille an der U18-Weltmeisterschaft in Jesolo, Italien. Als Rang 2 der Weltrangliste gesetzt, die ersten beiden Kämpfe klar gewonnen und das Finale gegen eine ungeschlagene Gegnerin sehr knapp verloren.',
                'timeline.point.seniorec.title': 'Elite-Europameisterschaft',
                'timeline.point.seniorec.description': 'Den Schritt auf die Elite-Stufe gewagt und an der Elite-Europameisterschaft gegen die besten erwachsenen Kämpferinnen Europas angetreten.',
                'timeline.point.one.title': 'ONE Championship',
                'timeline.point.one.description': 'Langfristiger Traum: Bei ONE Championship kämpfen, einer der weltweit führenden Kampfsportorganisationen.',
                'timeline.point.olympics.title': 'Olympische Spiele',
                'timeline.point.olympics.description': 'Ultimativer Traum: Die Schweiz bei den Olympischen Spielen vertreten, wenn Kickboxen olympisch wird.'
            }
        },

        init() {
            this.modal = document.getElementById('timelinePointModal');
            if (!this.modal) return;

            const closeBtn = document.getElementById('timelinePointModalClose');
            const hitareas = document.querySelectorAll('.timeline-point-hitarea');

            // Setup modal close behavior
            Modal.setup(this.modal, {
                closeButton: closeBtn,
                contentElement: document.querySelector('.timeline-point-modal-content')
            });

            // Add click handlers to hitarea rectangles (not the g elements)
            hitareas.forEach(hitarea => {
                hitarea.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const point = hitarea.parentElement;
                    this.openPoint(point);
                });
            });

            // Add click handlers for vertical timeline items (mobile)
            document.querySelectorAll('.timeline-vertical-item.achieved').forEach(item => {
                item.addEventListener('click', () => this.openPoint(item));
            });

        },

        getTranslatedContent(point) {
            const pointId = point.dataset.point;
            const lang = LanguageSwitcher.currentLang;

            if (lang === 'de' && pointId) {
                return {
                    title: this.translations.de[`timeline.point.${pointId}.title`] || point.dataset.title,
                    description: this.translations.de[`timeline.point.${pointId}.description`] || point.dataset.description
                };
            }

            return {
                title: point.dataset.title,
                description: point.dataset.description
            };
        },

        openPoint(point) {
            const content = this.getTranslatedContent(point);
            const image = point.dataset.image;
            const year = point.dataset.year;

            document.getElementById('timelinePointModalTitle').textContent = content.title;
            document.getElementById('timelinePointModalDescription').textContent = content.description;
            document.getElementById('timelinePointModalYear').textContent = year || '';

            const imageContainer = document.getElementById('timelinePointModalImage');
            const img = document.getElementById('timelinePointModalImg');

            if (image) {
                img.src = image;
                img.alt = content.title;
                img.style.objectPosition = point.dataset.imagePosition || '';
                imageContainer.classList.remove('no-image');
                img.style.display = 'block';
            } else {
                img.style.display = 'none';
                imageContainer.classList.add('no-image');
            }

            Modal.open(this.modal);
        },

        isActive() {
            return this.modal && this.modal.classList.contains('active');
        }
    };

    // ============================================
    // Achievement Modal Module
    // ============================================
    const AchievementModal = {
        modal: document.getElementById('achievementModal'),

        getTranslatedContent(card) {
            const achievementId = card.dataset.achievement;
            const lang = LanguageSwitcher.currentLang;
            const translations = LanguageSwitcher.translations.de;

            if (lang === 'de' && achievementId) {
                return {
                    category: translations[`achievements.${achievementId}.category`] || card.dataset.category,
                    title: translations[`achievements.${achievementId}.title`] || card.dataset.title,
                    location: translations[`achievements.${achievementId}.location`] || card.dataset.location,
                    result: translations[`achievements.${achievementId}.result`] || card.dataset.result,
                    description: translations[`achievements.${achievementId}.description`] || card.dataset.description,
                    quote: translations[`achievements.${achievementId}.quote`] || card.dataset.quote
                };
            }

            return {
                category: card.dataset.category,
                title: card.dataset.title,
                location: card.dataset.location,
                result: card.dataset.result,
                description: card.dataset.description,
                quote: card.dataset.quote
            };
        },

        init() {
            const closeBtn = document.getElementById('modalClose');
            const carousel = document.querySelector('.achievements-carousel');

            Modal.setup(this.modal, { closeButton: closeBtn });

            // Event delegation for card clicks
            if (carousel) {
                carousel.addEventListener('click', (e) => {
                    const card = e.target.closest('.achievement-card');
                    if (!card) return;

                    const content = this.getTranslatedContent(card);

                    document.getElementById('modalCategory').textContent = content.category;
                    document.getElementById('modalTitle').textContent = content.title;
                    document.getElementById('modalLocation').textContent = content.location;
                    document.getElementById('modalResult').textContent = content.result;
                    // Paragraphs starting with a quotation mark are styled as quotes;
                    // a short "Event name:" prefix is rendered bold as a section heading
                    const descEl = document.getElementById('modalDescription');
                    descEl.replaceChildren(...content.description.split('\n\n').map(text => {
                        const para = document.createElement('p');
                        if (/^["„]/.test(text)) {
                            para.className = 'modal-quote';
                            para.textContent = text;
                            return para;
                        }
                        const colon = text.indexOf(':');
                        if (colon > 0 && colon <= 70) {
                            const heading = document.createElement('strong');
                            heading.textContent = text.slice(0, colon + 1);
                            para.append(heading, text.slice(colon + 1));
                        } else {
                            para.textContent = text;
                        }
                        return para;
                    }));

                    const quoteEl = document.getElementById('modalQuote');
                    if (content.quote) {
                        quoteEl.textContent = '"' + content.quote + '"';
                        quoteEl.style.display = 'block';
                    } else {
                        quoteEl.style.display = 'none';
                    }

                    Modal.open(this.modal);
                });
            }
        },

        isActive() {
            return this.modal && this.modal.classList.contains('active');
        }
    };

    // ============================================
    // Partner Modal Module
    // ============================================
    const PartnerModal = {
        modal: document.getElementById('partnerModal'),
        content: document.getElementById('partnerModalContent'),

        init() {
            const closeBtn = document.querySelector('.partner-modal-close');
            const grid = document.querySelector('.partners-grid');

            Modal.setup(this.modal, {
                closeButton: closeBtn,
                contentElement: this.content
            });

            // Event delegation for card clicks
            if (grid) {
                grid.addEventListener('click', (e) => {
                    const card = e.target.closest('.partner-card');
                    if (!card) return;

                    const cardClone = card.cloneNode(true);
                    this.content.innerHTML = '';
                    this.content.appendChild(cardClone);
                    Modal.open(this.modal);
                });
            }
        },

        isActive() {
            return this.modal && this.modal.classList.contains('active');
        }
    };

    // ============================================
    // Gallery Carousel Module
    // ============================================
    const GalleryCarousel = {
        track: null,
        scrollAmount: 400,

        init() {
            this.track = document.querySelector('.gallery-track');
            if (!this.track) return;

            const prevBtn = document.getElementById('galleryPrev');
            const nextBtn = document.getElementById('galleryNext');

            if (prevBtn) {
                prevBtn.addEventListener('click', () => this.scroll('left'));
            }
            if (nextBtn) {
                nextBtn.addEventListener('click', () => this.scroll('right'));
            }
        },

        scroll(direction) {
            const amount = direction === 'left' ? -this.scrollAmount : this.scrollAmount;
            this.track.scrollBy({
                left: amount,
                behavior: 'smooth'
            });
        }
    };

    // ============================================
    // Video Carousel Module
    // ============================================
    const VideoCarousel = {
        track: null,
        scrollAmount: 400,

        init() {
            this.track = document.querySelector('.video-track');
            if (!this.track) return;

            const prevBtn = document.getElementById('videoPrev');
            const nextBtn = document.getElementById('videoNext');

            if (prevBtn) {
                prevBtn.addEventListener('click', () => this.scroll('left'));
            }
            if (nextBtn) {
                nextBtn.addEventListener('click', () => this.scroll('right'));
            }

            // Handle video thumbnail clicks
            this.track.addEventListener('click', (e) => {
                const videoItem = e.target.closest('.video-item[data-video-id]');
                if (!videoItem || videoItem.classList.contains('playing')) return;

                const videoId = videoItem.dataset.videoId;
                const iframe = document.createElement('iframe');
                iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0&showinfo=0&iv_load_policy=3`;
                iframe.title = 'Video';
                iframe.frameBorder = '0';
                iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
                iframe.allowFullscreen = true;

                videoItem.appendChild(iframe);
                videoItem.classList.add('playing');
            });
        },

        scroll(direction) {
            const amount = direction === 'left' ? -this.scrollAmount : this.scrollAmount;
            this.track.scrollBy({
                left: amount,
                behavior: 'smooth'
            });
        }
    };

    // ============================================
    // Gallery Lightbox Module
    // ============================================
    const GalleryLightbox = {
        lightbox: null,
        lightboxImage: null,
        images: [],
        currentIndex: 0,

        init() {
            this.lightbox = document.getElementById('galleryLightbox');
            this.lightboxImage = document.getElementById('lightboxImage');
            if (!this.lightbox) return;

            // Get all gallery images
            this.images = Array.from(document.querySelectorAll('.gallery-item img'));

            // Add click handlers to gallery images
            this.images.forEach((img, index) => {
                img.addEventListener('click', () => {
                    this.open(index);
                });
            });

            // Close button
            const closeBtn = document.getElementById('lightboxClose');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => this.close());
            }

            // Navigation buttons
            const prevBtn = document.getElementById('lightboxPrev');
            const nextBtn = document.getElementById('lightboxNext');
            if (prevBtn) {
                prevBtn.addEventListener('click', () => this.prev());
            }
            if (nextBtn) {
                nextBtn.addEventListener('click', () => this.next());
            }

            // Close on background click
            this.lightbox.addEventListener('click', (e) => {
                if (e.target === this.lightbox) {
                    this.close();
                }
            });

            // Keyboard navigation
            document.addEventListener('keydown', (e) => {
                if (!this.isActive()) return;
                if (e.key === 'ArrowLeft') this.prev();
                if (e.key === 'ArrowRight') this.next();
                if (e.key === 'Escape') this.close();
            });
        },

        open(index) {
            this.currentIndex = index;
            this.updateImage();
            this.lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        },

        close() {
            this.lightbox.classList.remove('active');
            document.body.style.overflow = '';
        },

        prev() {
            this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
            this.updateImage();
        },

        next() {
            this.currentIndex = (this.currentIndex + 1) % this.images.length;
            this.updateImage();
        },

        updateImage() {
            const img = this.images[this.currentIndex];
            this.lightboxImage.src = img.dataset.full || img.src;
            this.lightboxImage.alt = img.alt;
        },

        isActive() {
            return this.lightbox && this.lightbox.classList.contains('active');
        }
    };

    // ============================================
    // Keyboard Handler Module
    // ============================================
    const KeyboardHandler = {
        init() {
            document.addEventListener('keydown', (e) => {
                if (e.key !== 'Escape') return;

                // Check modals in order of priority
                if (GalleryLightbox.isActive()) {
                    GalleryLightbox.close();
                } else if (TimelinePointModal.isActive()) {
                    Modal.close(TimelinePointModal.modal);
                } else if (AchievementModal.isActive()) {
                    Modal.close(AchievementModal.modal);
                } else if (PartnerModal.isActive()) {
                    Modal.close(PartnerModal.modal);
                } else if (Navigation.isSidebarActive()) {
                    Navigation.closeSidebar();
                } else if (Timeline.isZoomed()) {
                    Timeline.zoomOut();
                }
            });
        }
    };

    // ============================================
    // Language Switcher Module
    // ============================================
    const LanguageSwitcher = {
        currentLang: 'en',
        toggle: null,
        translations: {
            de: {
                // Navigation
                'nav.about': 'Über mich',
                'nav.gallery': 'Galerie',
                'nav.achievements': 'Erfolge',
                'nav.journey': 'Mein Weg',
                'nav.sponsorship': 'Partner werden',
                'nav.contacts': 'Kontakt',
                'nav.partner': 'Partner werden',

                // Hero
                'hero.tagline': 'Junge, aufstrebende Kickboxerin aus der Schweiz mit internationalen Erfolgen – ein Symbol für Talent, Disziplin und Ambition auf internationaler Ebene.',
                'hero.badge.european': 'Europameisterin',
                'hero.badge.swiss': '2x<br>Schweizer Meisterin',
                'hero.badge.national': 'Nationalmannschaft',
                'hero.cta': 'Sponsor werden',

                // About
                'about.title': 'Über Eva Tschanz-Eichar',
                'about.text': 'Beständigkeit, persönliches Wachstum, Lebensfreude sowie Respekt und Freundlichkeit gegenüber anderen stehen für mich an erster Stelle.',
                'about.age': 'Alter',
                'about.age.value': '17 Jahre',
                'about.nationality': 'Nationalität',
                'about.nationality.value': 'Schweiz & Kanada',
                'about.location': 'Standort',
                'about.location.value': 'Bern, Schweiz',
                'about.discipline': 'Disziplin',
                'about.gym': 'Gym',
                'about.competing': 'Teilnahme an Wettkämpfen seit',
                'about.cta': '→ Kontakt aufnehmen',

                // Achievements
                'achievements.title': 'Erfolge',
                'achievements.euro.category': 'Europa- & Weltmeisterschaft',
                'achievements.euro.result': 'U18-EM-Gold, U18-WM-Silber & Elite-Debüt',
                'achievements.euro.preview': '<strong>U18-EM 2025:</strong> 3 Kämpfe, 3 Siege – Goldmedaille nach intensiver Sommervorbereitung<br><strong>U18-WM 2026:</strong> Als Rang 2 der Weltrangliste gesetzt – Silbermedaille nach einem sehr knappen Finale<br><strong>Elite-EM 2026:</strong> Erster Elite-Wettkampf – knappe Niederlage in der ersten Runde, wertvolle Erfahrung',
                'achievements.cups.category': 'Internationale Wettkämpfe',
                'achievements.cups.result': 'Mehrere Goldmedaillen & Wachstum',
                'achievements.cups.preview': '<strong>Jesolo:</strong> Lernerfahrung – Motivation zur Verbesserung<br><strong>Sarajevo:</strong> Erste internationale Goldmedaille<br><strong>Antalya:</strong> TKO-Sieg, Kampf gegen Weltmeisterin<br><strong>Budapest:</strong> Dominanter Sieg<br><strong>Ungarn 2026:</strong> 2 dominante Siege – Top-Anwärterin bei den Juniorinnen<br><strong>Zagreb:</strong> 2 Siege – wertvolle Erfahrung und Wachstum',
                'achievements.swiss.category': 'Schweizer Meisterschaften',
                'achievements.swiss.result': 'Nationale Meisterin (WAKO & SCOS)',
                'achievements.swiss.location': 'Schweiz',
                'achievements.swiss.preview': '<strong>WAKO:</strong> Dominanter Sieg auf nationaler Ebene<br><strong>SCOS:</strong> Nach einem Jahr Qualifikationen fast alle gewonnen und einen klaren Sieg im Finale errungen',
                'achievements.pro.category': 'Profikämpfe',
                'achievements.pro.location': 'Darmstadt & Essen, Deutschland',
                'achievements.pro.result': '2 Kämpfe, 2 Siege',
                'achievements.pro.preview': 'Hatte meine ersten Profikämpfe bei International Fight Promotion (IFP) - einer in Darmstadt, einer in Essen. Beide gewonnen.',
                'achievements.expand': 'Klicken für mehr →',

                // Achievement modal content

                'achievements.euro.title': 'Europa- & Weltmeisterschaften 2025–2026',
                'achievements.euro.location': 'Jesolo, Italien',
                'achievements.euro.description': 'U18-Europameisterschaft 2025 – Goldmedaille: 9 Athletinnen in meiner Kategorie. Ich musste drei Kämpfe gewinnen, um den Titel zu holen, und konnte jeden einzelnen davon klar dominieren.\n\n"Ich habe den ganzen Sommer für diesen Wettkampf trainiert. Ich bin nicht in die Ferien gefahren, sondern zu Hause geblieben und habe mehrmals am Tag trainiert. Ich habe mich stark auf meine Ernährung und Gesundheit konzentriert, alles gegeben und am Ende gewonnen."\n\nU18-Weltmeisterschaft 2026 – Silbermedaille: 11 Athletinnen in meiner Kategorie. Als Rang 2 der Weltrangliste gesetzt, konnte ich die ersten beiden Kämpfe ganz klar dominieren. Das Finale gegen eine ungeschlagene Gegnerin war sehr knapp, hat am Ende aber nicht für den Sieg gereicht.\n\n"Ich bin enttäuscht über das Resultat, aber ich bin trotzdem auch sehr stolz auf meine Leistung, da ich in der schwersten Disziplin eine Silbermedaille gewonnen habe."\n\nElite-Europameisterschaft 2026 – Elite-Debüt: Mein erster Wettkampf in der Elite-Kategorie (Erwachsene), wo das Niveau deutlich höher ist. Ich habe in der ersten Runde einen sehr knappen Kampf verloren. Es war eine wertvolle Lernerfahrung – ich habe viel darüber gelernt, mit einer Niederlage umzugehen, und weiss jetzt genau, woran ich arbeiten muss, um mit den Besten Europas mitzuhalten.',

                'achievements.cups.title': 'Internationale Wettkämpfe 2025–2026',
                'achievements.cups.location': 'Italien, Sarajevo, Türkei, Ungarn, Kroatien',
                'achievements.cups.description': 'International Open (Jesolo): Meinen ersten internationalen Kampf nach Punkten verloren. Eine harte Lernerfahrung, die zur Motivation für Verbesserungen wurde.\n\nEuropean Cup Grand Prix (Sarajevo): Zwei harte Kämpfe im Turnier, gewann meine erste Goldmedaille in einem internationalen Wettkampf.\n\nWeltcup Türkei (Antalya): Ersten Kampf durch TKO gewonnen. Zweiten Kampf gegen dieselbe Gegnerin aus Italien verloren - eine Weltmeisterin und Europameisterin, die selten verliert. Diese Niederlage hat noch mehr Feuer entfacht, härter zu arbeiten. Ziel: 2026 gegen sie gewinnen.\n\nWeltcup Ungarn 2025 (Budapest): Dominanter Sieg gegen eine erfahrene Gegnerin, technische Überlegenheit und Kampfintelligenz gezeigt.\n\nUngarn 2026: Zurück in Ungarn und beide Kämpfe überzeugend gewonnen – zwei dominante Siege, die meinen Platz als eine der stärksten Anwärterinnen in der Junioren-Kategorie bestätigt haben.\n\nEuropean Cup Zagreb (Kroatien): Zwei Siege beim European Cup 2026 – ein starkes Feld, das wertvolle Lektionen gebracht hat. Jeder Kampf auf diesem Niveau schärft den Fokus für das, was noch kommt.',

                'achievements.swiss.title': 'Schweizer Meisterschaften 2024',
                'achievements.swiss.description': 'WAKO Meisterschaften: Die Konkurrenz bei den Schweizer WAKO Meisterschaften dominiert, gute Technik und Kondition gezeigt.\n\nSCOS Meisterschaften: Nach einem ganzen Jahr Qualifikationen, die meisten davon gewonnen, qualifizierte ich mich fürs Finale. Erziehlte einen klaren Sieg in den Meisterschaftsfinals.',

                'achievements.pro.title': 'Profikämpfe 2026',
                'achievements.pro.description': 'Hatte meine ersten Profikämpfe bei International Fight Promotion (IFP) - der erste in Darmstadt, der zweite in Essen. Beide Kämpfe gewonnen.',

                // Timeline
                'timeline.title': 'Der Weg nach vorne',
                'timeline.section1': 'Die bisherige Reise',
                'timeline.section1.sub': '2021 - 2026',
                'timeline.section2': '2027 Ziele',
                'timeline.section2.sub': 'Nächstes Kapitel',
                'timeline.section3': 'Langfristige Vision',
                'timeline.section3.sub': 'Der Traum',
                'timeline.hint': 'Klicke auf einen Abschnitt zum Vergrössern',
                'timeline.started': 'Trainingsbeginn',
                'timeline.first': 'Erster Wettkampf',
                'timeline.swiss': 'Schweizer Meisterin',
                'timeline.national': 'Nationalmannschaft',
                'timeline.euro': 'Europameisterin',
                'timeline.pro': 'Erster Profikampf',
                'timeline.juniorwc': 'U18-WM-Silbermedaille',
                'timeline.seniorec': 'Elite-Europameisterschaft',
                'timeline.ranking': 'Aufstieg in der Elite-Rangliste',
                'timeline.eliteworlds': 'Elite-Weltmeisterschaft',
                'timeline.one': 'ONE Championships',
                'timeline.olympics': 'Olympische Spiele',
                'timeline.nearFuture': 'Nahe Zukunft',

                // Budget
                'budget.title': 'Investitionsübersicht',
                'budget.subtitle': 'Ein transparenter Einblick in das, was es braucht, um auf höchstem Niveau im Kickboxen zu konkurrieren',
                'budget.training': 'Training & Coaching',
                'budget.training.desc': 'Mitgliedschaften, professionelles Athletiktraining',
                'budget.competition': 'Wettkampf & Reisen',
                'budget.competition.desc': 'Startgebühren, Flüge, Unterkunft für internationale Events',
                'budget.equipment': 'Ausrüstung',
                'budget.equipment.desc': 'Handschuhe, Schutzausrüstung, Trainingskleidung, Wettkampfkleidung',
                'budget.nutrition': 'Ernährung',
                'budget.nutrition.desc': 'Spezialisierter Ernährungsplan, Nahrungsergänzungsmittel',
                'budget.total': 'Jährliche Investition',
                'budget.summary.title': 'Wohin deine Unterstützung geht',
                'budget.summary.text1': 'Jeder Franken wird direkt in Training, Wettkampf und Entwicklung investiert. Als Amateursportlerin balanciere ich meine sportliche Karriere mit meinem Studium und widme jede verfügbare Ressource dem Ziel, die Spitze meines Sports zu erreichen.',
                'budget.summary.text2': 'Dein Sponsoring hilft, diese wesentlichen Kosten zu decken, damit ich mich auf das Wichtigste konzentrieren kann: die beste Kickboxerin zu werden, die ich sein kann, und die Schweiz auf der Weltbühne zu vertreten.',
                'budget.cta': '→ Sponsoring besprechen',

                // Education
                'education.title': 'Ausbildung & Ziele',
                'education.text1': 'Ausserhalb des Rings besuche ich das Sportgymnasium Neufeld in Bern und verfolge das Ziel, professionelle Kickboxerin zu werden. Langfristig strebe ich eine Teilnahme an den Olympischen Spielen sowie eine Karriere in der Weltklasse-Kampforganisation ONE Championship an.',
                'education.text2': 'Neben meinen sportlichen Ambitionen interessiere ich mich für ein Studium in Informatik oder Ingenieurwesen.',
                'education.text3': 'Ich habe den Schweizer J+S Leiterkurs abgeschlossen und helfe mit den Kindertrainings in meinem Gym.',
                'education.text4': 'Als Vorbild für junge Mädchen im Kampfsport möchte ich sie inspirieren, ihren eigenen Weg zu gehen und durch Disziplin und harte Arbeit Selbstvertrauen zu gewinnen.',

                // Kickboxing
                'kickboxing.title': 'K1 Kickboxen',
                'kickboxing.text1': 'K1 Kickboxen ist eine der intensivsten Kampfsportarten der Welt. Es hat Techniken aus Muay Thai, Karate und westlichem Boxen zu einem schnellen, explosiven Kampfsport kombiniert.',
                'kickboxing.text2': 'Kämpfer nutzen Schläge, Tritte und Kniestösse, um Punkte zu sammeln oder Knockouts zu erzielen. Anders als bei Muay Thai sind Ellbogen nicht erlaubt und Clinchen ist begrenzt, was den Fokus auf dynamische Schlagaustausche legt.',
                'kickboxing.text3': 'Kämpfe bestehen aus drei 3-Minuten-Runden für Profis oder drei 2-Minuten-Runden für Amateure. Der Sieg kann durch Knockout, technischen Knockout (3 Niederschläge in einer Runde) oder Punktrichterentscheidung basierend auf effektiven Treffern, Schaden und Aggressivität erreicht werden.',
                'kickboxing.text4': 'K1 ist zu einem globalen Phänomen gewachsen mit grossen internationalen Wettkämpfen wie Europameisterschaften, Weltcups und Weltmeisterschaften, organisiert von Verbänden wie WAKO (World Association of Kickboxing Organizations).',

                // Values
                'values.title': 'Wofür ich stehe',
                'values.text': 'Diese Grundwerte leiten alles, was ich tue - von frühmorgendlichen Trainingseinheiten bis hin zu Wettkämpfen auf internationaler Bühne. Sie prägen, wer ich als Sportlerin und als Mensch bin.',
                'values.consistency': 'Beständigkeit',
                'values.consistency.desc': 'Jeden Tag erscheinen, die Arbeit investieren und dem Prozess vertrauen',
                'values.growth': 'Wachstum',
                'values.growth.desc': 'Die beste Version meiner selbst werden, Tag für Tag',
                'values.respect': 'Respekt',
                'values.respect.desc': 'Jeden mit Freundlichkeit behandeln, im Ring und ausserhalb',
                'values.inspiration': 'Inspiration',
                'values.inspiration.desc': 'Ein Vorbild für junge Sportler sein, besonders für Mädchen im Kampfsport',

                // Sponsorship
                'sponsorship.title': 'Partner einer Meisterin werden',
                'sponsorship.intro': 'Eine Investition in Eva verbindet deine Marke mit Beständigkeit, Wachstum, Respekt und Inspiration — die Grundlage wahrer Exzellenz.',
                'sponsorship.offer': 'Was ich anbiete:',
                'sponsorship.content': 'Authentischer Content',
                'sponsorship.content.desc': 'Wirkungsvoller Content aus Training, Wettkampf und dem täglichen Kampfleben',
                'sponsorship.visibility': 'Markensichtbarkeit',
                'sponsorship.visibility.desc': 'Starke Markenpräsenz bei nationalen und internationalen K1- und Kickbox-Events',
                'sponsorship.representation': 'Konstante Repräsentation',
                'sponsorship.representation.desc': 'Vertretung deiner Marke in Training, Medien und auf sozialen Plattformen',
                'sponsorship.ambassador': 'Inspirierende Botschafterin',
                'sponsorship.ambassador.desc': 'Eine motivierte junge Athletin, die andere durch Kampfsport inspiriert',
                'sponsorship.cta': '→ Sponsor werden',

                // Partners
                'partners.title': 'Aktuelle Partner',
                'partners.fightershop.desc': 'Fightershop.ch stattet mich mit Trainings- und Wettkampfausrüstung aus. Im Gegenzug erstelle ich Social-Media-Content, der ihre Produkte im Training und im Ring zeigt.',
                'partners.fightershop.role': 'Ausrüstungspartner & Content Creator',
                'partners.mcdonalds.desc': 'Stolze, durch Sprothilfe erzeugte, Partnerschaft. Sie unterstützen meine sportliche Reise und ich halte während der Saison engen Kontakt mit meiner Patin.',
                'partners.mcdonalds.role': 'Athletenpartnerschaft via Sporthilfe',
                'partners.drivesafe.desc': 'Drive Safe unterstützt mich finanziell und hilft mir, die Kosten für Training, Wettkämpfe und Reisen auf meinem Weg an die Spitze zu decken.',
                'partners.drivesafe.role': 'Sponsor',

                // Contact
                'contact.title': 'Lass uns verbinden',
                'contact.text': 'Interesse an Sponsoring-Möglichkeiten, Medienanfragen oder Zusammenarbeit? Melde dich und lass uns besprechen, wie wir zusammenarbeiten können.',
                'contact.email': 'E-Mail',

                // Footer
                'footer.subtitle': 'Europäische Kickbox-Meisterin',
                'footer.timeline': 'Zeitachse',
                'footer.budget': 'Budget',
                'footer.education': 'Ausbildung',
                'footer.values': 'Werte',
                'footer.sponsorship': 'Sponsoring',
                'footer.partners': 'Partner',
                'footer.contact': 'Kontakt'
            }
        },
        originalTexts: {},

        init() {
            this.toggle = document.getElementById('langToggle');
            if (!this.toggle) return;

            // Store original English texts
            this.storeOriginalTexts();

            // Check for saved preference
            const savedLang = localStorage.getItem('preferredLanguage');
            if (savedLang === 'de') {
                this.toggle.checked = true;
                this.switchLanguage('de');
            }

            // Listen for toggle changes
            this.toggle.addEventListener('change', () => {
                const newLang = this.toggle.checked ? 'de' : 'en';
                this.switchLanguage(newLang);
                localStorage.setItem('preferredLanguage', newLang);
            });
        },

        storeOriginalTexts() {
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.dataset.i18n;
                this.originalTexts[key] = el.textContent;
            });
        },

        switchLanguage(lang) {
            this.currentLang = lang;

            // Update label styling
            document.querySelector('.lang-en').classList.toggle('active', lang === 'en');
            document.querySelector('.lang-de').classList.toggle('active', lang === 'de');

            // Keys that contain HTML (like <br> tags)
            const htmlKeys = ['hero.badge.swiss', 'achievements.euro.preview', 'achievements.cups.preview', 'achievements.swiss.preview'];

            // Update all translatable elements
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.dataset.i18n;
                const useHTML = htmlKeys.includes(key);
                if (lang === 'de' && this.translations.de[key]) {
                    if (useHTML) {
                        el.innerHTML = this.translations.de[key];
                    } else {
                        el.textContent = this.translations.de[key];
                    }
                } else if (lang === 'en' && this.originalTexts[key]) {
                    if (useHTML) {
                        el.innerHTML = this.originalTexts[key];
                    } else {
                        el.textContent = this.originalTexts[key];
                    }
                }
            });

            // Update HTML lang attribute
            document.documentElement.lang = lang;
        }
    };

    // ============================================
    // Initialize All Modules
    // ============================================
    function init() {
        Navigation.init();
        ScrollEffects.init();
        Timeline.init();
        AchievementModal.init();
        PartnerModal.init();
        GalleryCarousel.init();
        VideoCarousel.init();
        GalleryLightbox.init();
        KeyboardHandler.init();
        LanguageSwitcher.init();
    }

    // Run initialization
    init();

    // ============================================
    // Public API (exposed to global scope)
    // ============================================
    window.printPortfolio = () => window.print();

})();
