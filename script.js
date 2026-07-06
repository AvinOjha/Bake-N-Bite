/* ==========================================================================
   BAKE N BITE BAKERY - COMPREHENSIVE INTERACTIVE JAVASCRIPT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. PRELOADER & LOADING BAR
    const preloader = document.getElementById('preloader');
    const loaderBar = document.getElementById('loader-bar');
    const loaderPercentage = document.getElementById('loader-percentage');
    
    let loadProgress = 0;
    const progressInterval = setInterval(() => {
        // Simulate progress increment
        loadProgress += Math.floor(Math.random() * 15) + 5;
        if (loadProgress >= 100) {
            loadProgress = 100;
            clearInterval(progressInterval);
            
            // Fade out preloader when loading reaches 100%
            setTimeout(() => {
                preloader.classList.add('fade-out');
                // Trigger reveal animations on first load
                revealSections();
            }, 600);
        }
        loaderBar.style.width = `${loadProgress}%`;
        loaderPercentage.textContent = `${loadProgress}%`;
    }, 100);

    // 1b. HERO BACKGROUND VIDEO AUTOPLAY FALLBACK
    const bgVideo = document.querySelector('.hero-bg-video');
    if (bgVideo) {
        const playPromise = bgVideo.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
                const playOnInteraction = () => {
                    bgVideo.play();
                    document.removeEventListener('click', playOnInteraction);
                    document.removeEventListener('touchstart', playOnInteraction);
                };
                document.addEventListener('click', playOnInteraction);
                document.addEventListener('touchstart', playOnInteraction);
            });
        }
    }

    // 2. THREE.JS 3D HERO SCENE SETUP
    const canvasContainer = document.getElementById('canvas-container');
    
    if (canvasContainer) {
        // Scene, Camera, Renderer
        const scene = new THREE.Scene();
        
        const camera = new THREE.PerspectiveCamera(
            45, 
            canvasContainer.clientWidth / canvasContainer.clientHeight, 
            0.1, 
            1000
        );
        camera.position.set(0, 2, 9); // Positioned to look slightly down and centered
        
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit to 2 for performance
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        canvasContainer.appendChild(renderer.domElement);

        // Lighting System
        const ambientLight = new THREE.AmbientLight(0xfff7e6, 0.7); // Warm ambient light
        scene.add(ambientLight);

        // Warm Golden Key Light (Top-Right-Front)
        const dirLight = new THREE.DirectionalLight(0xffecd1, 1.3);
        dirLight.position.set(5, 8, 5);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 1024;
        dirLight.shadow.mapSize.height = 1024;
        dirLight.shadow.bias = -0.001;
        scene.add(dirLight);

        // Blush Pink Rim Light (Back-Left-Top)
        const pinkLight = new THREE.PointLight(0xffd1dc, 1.8, 15);
        pinkLight.position.set(-6, 4, -4);
        scene.add(pinkLight);

        // Warm Yellow Fill Light (Bottom-Front)
        const fillLight = new THREE.DirectionalLight(0xfff5e6, 0.5);
        fillLight.position.set(0, -5, 5);
        scene.add(fillLight);

        // --- 3D BAKERY ITEMS CAROUSEL ---
        // Instead of a single static cake, we build 3 distinct detailed floating 3D sweets:
        // A Glazed Sprinkled Donut (center), a Chocolate Chip Cookie (left), and a Cream Cupcake (right)
        
        // Main Group
        const carouselGroup = new THREE.Group();
        carouselGroup.position.set(0, -0.2, 0); // slightly lower
        scene.add(carouselGroup);








        // --- FLOATING FLOUR/SUGAR DUST PARTICLES ---
        let particleCount = window.innerWidth < 768 ? 100 : 350;
        const particleGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];

        for (let i = 0; i < particleCount; i++) {
            // Position particles in a cylindrical column around the cake
            const angle = Math.random() * Math.PI * 2;
            const radius = Math.random() * 5 + 1.5;
            
            positions[i * 3] = Math.cos(angle) * radius; // x
            positions[i * 3 + 1] = Math.random() * 8 - 4; // y
            positions[i * 3 + 2] = Math.sin(angle) * radius; // z

            velocities.push({
                y: -(Math.random() * 0.01 + 0.005), // downward speed
                angleSpeed: Math.random() * 0.005 - 0.0025, // orbital speed
                radius: radius,
                angle: angle
            });
        }

        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        // Create glowing particle material
        const particleMaterial = new THREE.PointsMaterial({
            color: 0xfff3d6, // Warm sugar cream color
            size: 0.06,
            transparent: true,
            opacity: 0.7,
            blending: THREE.NormalBlending
        });

        const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
        scene.add(particleSystem);


        // --- INTERACTIONS & MOUSE PARALLAX ---
        let mouseX = 0;
        let mouseY = 0;
        let targetX = 0;
        let targetY = 0;

        document.addEventListener('mousemove', (event) => {
            // Normalized values between -1 and 1
            mouseX = (event.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
        });

        // Touch support for mobile tilt
        document.addEventListener('touchmove', (event) => {
            if (event.touches.length > 0) {
                mouseX = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
                mouseY = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
            }
        });


        // --- ANIMATION LOOP ---
        const clock = new THREE.Clock();

        function animate() {
            requestAnimationFrame(animate);

            const elapsedTime = clock.getElapsedTime();





            // 2. Parallax mouse interpolation (lerping)
            targetX += (mouseX - targetX) * 0.06;
            targetY += (mouseY - targetY) * 0.06;

            // Apply slight mouse parallax rotation to the whole carousel group
            carouselGroup.rotation.y = targetX * 0.25;
            carouselGroup.rotation.x = targetY * 0.18;

            // Move camera slightly as well to add deep parallax feel
            camera.position.x += (targetX * 0.9 - camera.position.x) * 0.05;
            camera.position.y += ((2 + targetY * 0.6) - camera.position.y) * 0.05;
            camera.lookAt(new THREE.Vector3(0, 0.2, 0)); // Keep camera locked on center area

            // 3. Update sugar dust particles
            const positionsArr = particleGeometry.attributes.position.array;
            
            for (let i = 0; i < particleCount; i++) {
                const vel = velocities[i];
                
                // Slowly cycle orbital movement
                vel.angle += vel.angleSpeed;
                
                // Drift downward
                positionsArr[i * 3 + 1] += vel.y;
                
                // Calculate new X & Z based on orbit
                positionsArr[i * 3] = Math.cos(vel.angle) * vel.radius;
                positionsArr[i * 3 + 2] = Math.sin(vel.angle) * vel.radius;

                // Reset position if it falls below screen view
                if (positionsArr[i * 3 + 1] < -4) {
                    positionsArr[i * 3 + 1] = 4;
                    vel.angle = Math.random() * Math.PI * 2;
                }
            }
            particleGeometry.attributes.position.needsUpdate = true;

            // Render
            renderer.render(scene, camera);
        }

        animate();

        // Responsive Resize Handler
        window.addEventListener('resize', () => {
            const width = canvasContainer.clientWidth;
            const height = canvasContainer.clientHeight;
            
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            
            renderer.setSize(width, height);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

            // Reduce particle counts on narrow screens
            if (window.innerWidth < 768) {
                particleCount = 100;
            } else {
                particleCount = 350;
            }
        });
    }


    // 3. STICKY NAVBAR & NAVIGATION HIGHLIGHTS
    const navbar = document.getElementById('navbar');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        // Toggle sticky class
        if (window.scrollY > 50) {
            navbar.classList.add('sticky');
        } else {
            navbar.classList.remove('sticky');
        }

        // Section activation tracking
        let currentSection = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - varOffset())) {
                currentSection = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').slice(1) === currentSection) {
                link.classList.add('active');
            }
        });
    });

    // Offset function to account for navbar height on scroll highlights
    function varOffset() {
        return window.innerWidth < 992 ? 90 : 110;
    }


    // 4. MOBILE NAVIGATION TOGGLE
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu drawer when any link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }


    // 5. SCROLL-TRIGGERED FADE-UP ANIMATIONS (IntersectionObserver)
    const revealElements = document.querySelectorAll('.reveal');

    function revealSections() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Once animated, we don't need to observe it anymore
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1, // trigger when 10% of element is in view
            rootMargin: '0px 0px -50px 0px' // offset to reveal slightly late
        });

        revealElements.forEach(element => {
            observer.observe(element);
        });
    }

    // Call fallback just in case browser doesn't support IntersectionObserver
    if (!('IntersectionObserver' in window)) {
        revealElements.forEach(el => el.classList.add('active'));
    }


    // 6. CARD 3D TILT EFFECT
    bindTiltCards();


    // 7. PRODUCT DYNAMIC FILTERING SYSTEM
    const filterButtons = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active from buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            productCards.forEach(card => {
                // Get product category
                const cardCategory = card.getAttribute('data-category');
                
                if (filterValue === 'all' || cardCategory === filterValue) {
                    card.style.display = 'block';
                    // Re-trigger scale-up transition
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 400); // match fade duration
                }
            });
        });
    });


    // 8. GALLERY LIGHTBOX & MASONRY INTERACTIONS
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');
    
    let activeGalleryIndex = 0;

    // Collect all gallery image paths and alt attributes
    const galleryData = Array.from(galleryItems).map(item => {
        const img = item.querySelector('img');
        return {
            src: img.getAttribute('src'),
            alt: img.getAttribute('alt')
        };
    });

    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.getAttribute('data-index'));
            openLightbox(index);
        });
    });

    function openLightbox(index) {
        activeGalleryIndex = index;
        updateLightboxContent();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // prevent page scroll
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto'; // restore scroll
    }

    function updateLightboxContent() {
        const item = galleryData[activeGalleryIndex];
        lightboxImg.style.opacity = '0';
        
        setTimeout(() => {
            lightboxImg.setAttribute('src', item.src);
            lightboxImg.setAttribute('alt', item.alt);
            lightboxCaption.textContent = item.alt;
            lightboxImg.style.opacity = '1';
            lightboxImg.style.transition = 'opacity 0.3s ease';
        }, 150);
    }

    function nextImage() {
        activeGalleryIndex = (activeGalleryIndex + 1) % galleryData.length;
        updateLightboxContent();
    }

    function prevImage() {
        activeGalleryIndex = (activeGalleryIndex - 1 + galleryData.length) % galleryData.length;
        updateLightboxContent();
    }

    // Lightbox triggers
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxNext) lightboxNext.addEventListener('click', nextImage);
    if (lightboxPrev) lightboxPrev.addEventListener('click', prevImage);

    // Close lightbox on click outside the image content
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Keyboard navigation for accessibility
    document.addEventListener('keydown', (e) => {
        if (lightbox.classList.contains('active')) {
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') nextImage();
            if (e.key === 'ArrowLeft') prevImage();
        }
    });


    // 9. TESTIMONIALS SLIDER / CAROUSEL
    const slider = document.getElementById('testimonials-slider');
    const slides = document.querySelectorAll('.testimonial-slide');
    const dots = document.querySelectorAll('.dot');
    const btnPrev = document.getElementById('slider-prev');
    const btnNext = document.getElementById('slider-next');
    
    let activeSlideIndex = 0;
    let slideTimer;

    function initSlider() {
        resetSlideTimer();
    }

    function showSlide(index) {
        // Boundary check
        if (index >= slides.length) activeSlideIndex = 0;
        else if (index < 0) activeSlideIndex = slides.length - 1;
        else activeSlideIndex = index;

        // Slide animation
        slider.style.transform = `translateX(-${activeSlideIndex * 100}%)`;

        // Update active slide class for smooth fade transitions
        slides.forEach((slide, i) => {
            slide.classList.remove('active');
            if (i === activeSlideIndex) {
                slide.classList.add('active');
            }
        });

        // Update Dots
        dots.forEach((dot, i) => {
            dot.classList.remove('active');
            if (i === activeSlideIndex) {
                dot.classList.add('active');
            }
        });
    }

    function nextSlide() {
        showSlide(activeSlideIndex + 1);
        resetSlideTimer();
    }

    function prevSlide() {
        showSlide(activeSlideIndex - 1);
        resetSlideTimer();
    }

    function resetSlideTimer() {
        clearInterval(slideTimer);
        slideTimer = setInterval(() => {
            showSlide(activeSlideIndex + 1);
        }, 6000); // auto slide every 6 seconds
    }

    // Attach slider listeners
    if (btnNext) btnNext.addEventListener('click', nextSlide);
    if (btnPrev) btnPrev.addEventListener('click', prevSlide);

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const index = parseInt(dot.getAttribute('data-index'));
            showSlide(index);
            resetSlideTimer();
        });
    });

    initSlider();


    // 10. CONTACT / ORDER FORM VALIDATION
    const contactForm = document.getElementById('contact-form');
    const nameInput = document.getElementById('form-name');
    const phoneInput = document.getElementById('form-phone');
    const messageInput = document.getElementById('form-message');
    const formSuccessAlert = document.getElementById('form-success');
    const submitBtn = document.getElementById('form-submit');
    const submitBtnText = submitBtn ? submitBtn.querySelector('.btn-text') : null;
    const submitBtnSpinner = submitBtn ? submitBtn.querySelector('.btn-spinner') : null;

    if (contactForm) {
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault(); // prevent default form submission
            
            let isNameValid = validateField(nameInput, document.getElementById('name-error'), nameInput.value.trim() !== '');
            
            // Validate phone number: must be numbers only and exactly 10 digits
            const phonePattern = /^[6-9]\d{9}$/; // Standard Indian mobile phone format (starts with 6-9, followed by 9 digits)
            let isPhoneValid = validateField(phoneInput, document.getElementById('phone-error'), phonePattern.test(phoneInput.value.trim()));
            
            let isMessageValid = validateField(messageInput, document.getElementById('message-error'), messageInput.value.trim() !== '');

            // Check if all fields are validated successfully
            if (isNameValid && isPhoneValid && isMessageValid) {
                // Show loading spinner on submission button
                submitBtn.disabled = true;
                submitBtnText.classList.add('hidden');
                submitBtnSpinner.classList.remove('hidden');

                // Capture Inquiry Data
                const inqName = nameInput.value.trim();
                const inqPhone = phoneInput.value.trim();
                const inqSub = document.getElementById('form-subject').value;
                const inqMsg = messageInput.value.trim();

                // Simulate asynchronous network request
                setTimeout(() => {
                    // Reset spinner
                    submitBtn.disabled = false;
                    submitBtnText.classList.remove('hidden');
                    submitBtnSpinner.classList.add('hidden');

                    // Save inquiry to localStorage
                    const newInquiry = {
                        id: 'inq-' + Date.now(),
                        type: 'Message',
                        name: inqName,
                        contact: inqPhone,
                        subject: inqSub.replace(/-/g, ' ').toUpperCase(),
                        details: `<strong>Subject:</strong> ${inqSub.replace(/-/g, ' ').toUpperCase()}<br><strong>Message:</strong> ${inqMsg}`,
                        date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                        status: 'Pending'
                    };
                    const inquiries = JSON.parse(localStorage.getItem('inquiries') || '[]');
                    inquiries.unshift(newInquiry);
                    localStorage.setItem('inquiries', JSON.stringify(inquiries));

                    if (typeof renderAdminDashboard === 'function' && sessionStorage.getItem('admin_auth') === 'true') {
                        renderAdminDashboard();
                    }

                    // Show success block and clear form inputs
                    formSuccessAlert.classList.remove('hidden');
                    contactForm.reset();

                    // Hide success banner after 8 seconds
                    setTimeout(() => {
                        formSuccessAlert.classList.add('hidden');
                    }, 8000);
                }, 2000);
            }
        });

        // Helper to validate and toggle error classes
        function validateField(inputElement, errorElement, condition) {
            const parent = inputElement.parentElement;
            if (condition) {
                parent.classList.remove('error');
                return true;
            } else {
                parent.classList.add('error');
                return false;
            }
        }

        // Live validation on focus loss/blur
        nameInput.addEventListener('blur', () => {
            validateField(nameInput, document.getElementById('name-error'), nameInput.value.trim() !== '');
        });

        phoneInput.addEventListener('blur', () => {
            const phonePattern = /^[6-9]\d{9}$/;
            validateField(phoneInput, document.getElementById('phone-error'), phonePattern.test(phoneInput.value.trim()));
        });

        messageInput.addEventListener('blur', () => {
            validateField(messageInput, document.getElementById('message-error'), messageInput.value.trim() !== '');
        });
    }

    // 12. LIGHT & DARK MODE TOGGLE
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        const themeIcon = themeToggleBtn.querySelector('i');
        
        const applyTheme = (theme) => {
            if (theme === 'dark') {
                document.body.classList.add('dark-theme');
                themeIcon.className = 'fa-solid fa-sun';
            } else {
                document.body.classList.remove('dark-theme');
                themeIcon.className = 'fa-solid fa-moon';
            }
        };

        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            applyTheme(savedTheme);
        } else {
            const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            applyTheme(systemPrefersDark ? 'dark' : 'light');
        }

        themeToggleBtn.addEventListener('click', () => {
            const isDark = document.body.classList.contains('dark-theme');
            const newTheme = isDark ? 'light' : 'dark';
            
            localStorage.setItem('theme', newTheme);
            
            // Add visual transition classes dynamically for a smooth fade
            document.body.style.transition = 'background-color 0.5s ease, color 0.5s ease';
            applyTheme(newTheme);
            
            setTimeout(() => {
                document.body.style.transition = '';
            }, 500);
        });
    }

    // ==========================================================================
    // 13. SHOPPING CART & WHATSAPP CHECKOUT SYSTEM
    // ==========================================================================
    let cart = [];
    const cartDrawer = document.getElementById('cart-drawer');
    const floatingCartBtn = document.getElementById('floating-cart-btn');
    const cartCloseBtn = document.getElementById('cart-close-btn');
    const cartOverlay = document.getElementById('cart-drawer-overlay');
    
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartSummaryBlock = document.getElementById('cart-summary-block');
    const checkoutForm = document.getElementById('checkout-form');
    
    const cartNameInput = document.getElementById('cart-name');
    const cartPhoneInput = document.getElementById('cart-phone');
    const cartAddressInput = document.getElementById('cart-address');

    // Toggle Drawer visibility
    if (floatingCartBtn && cartDrawer) {
        floatingCartBtn.addEventListener('click', () => {
            cartDrawer.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    const closeCartDrawer = () => {
        if (cartDrawer) {
            cartDrawer.classList.remove('active');
            document.body.style.overflow = '';
        }
    };

    if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCartDrawer);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCartDrawer);

    // Sync Product Card Quantity Selectors
    function updateCardControls(name, qty) {
        const cards = document.querySelectorAll('.product-card');
        cards.forEach(card => {
            const nameEl = card.querySelector('.product-name');
            if (nameEl && nameEl.textContent.trim() === name) {
                const footer = card.querySelector('.product-footer');
                const btn = footer.querySelector('.btn-order');
                
                if (qty > 0) {
                    if (btn) btn.style.display = 'none';
                    let controls = footer.querySelector('.quantity-controls');
                    if (!controls) {
                        controls = document.createElement('div');
                        controls.className = 'quantity-controls';
                        controls.setAttribute('data-name', name);
                        controls.innerHTML = `
                            <button type="button" class="qty-btn qty-minus" aria-label="Decrease quantity">-</button>
                            <span class="qty-count">${qty}</span>
                            <button type="button" class="qty-btn qty-plus" aria-label="Increase quantity">+</button>
                        `;
                        footer.appendChild(controls);
                        
                        controls.querySelector('.qty-minus').addEventListener('click', (e) => {
                            e.stopPropagation();
                            updateCartItemQuantity(name, -1);
                        });
                        controls.querySelector('.qty-plus').addEventListener('click', (e) => {
                            e.stopPropagation();
                            updateCartItemQuantity(name, 1);
                        });
                    } else {
                        controls.querySelector('.qty-count').textContent = qty;
                    }
                } else {
                    const controls = footer.querySelector('.quantity-controls');
                    if (controls) controls.remove();
                    if (btn) btn.style.display = 'inline-flex';
                }
            }
        });
    }

    // Update Quantity State
    function updateCartItemQuantity(name, change) {
        const itemIndex = cart.findIndex(item => item.name === name);
        if (itemIndex > -1) {
            cart[itemIndex].quantity += change;
            if (cart[itemIndex].quantity <= 0) {
                cart.splice(itemIndex, 1);
                updateCardControls(name, 0);
            } else {
                updateCardControls(name, cart[itemIndex].quantity);
            }
        } else if (change > 0) {
            const cards = document.querySelectorAll('.product-card');
            let newItem = null;
            cards.forEach(card => {
                const nameEl = card.querySelector('.product-name');
                if (nameEl && nameEl.textContent.trim() === name) {
                    const price = parseFloat(card.querySelector('.product-price').textContent.replace(/[^\d]/g, ''));
                    const img = card.querySelector('.product-img').getAttribute('src');
                    newItem = { name, price, img, quantity: 1 };
                }
            });
            if (newItem) {
                cart.push(newItem);
                updateCardControls(name, 1);
            }
        }
        updateCartUI();
    }

    // Expose to window for inline HTML listeners
    window.updateCartItemQuantity = updateCartItemQuantity;

    // Render Cart items list and updates summary totals
    function updateCartUI() {
        const badge = document.getElementById('cart-badge');
        const badgeCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        const oldBadgeCount = parseInt(badge.textContent) || 0;
        badge.textContent = badgeCount;
        
        // Pulse badge on change
        if (badgeCount > oldBadgeCount && floatingCartBtn) {
            floatingCartBtn.classList.add('pulse');
            setTimeout(() => floatingCartBtn.classList.remove('pulse'), 400);
        }

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart-message">
                    <i class="fa-solid fa-cookie-bite"></i>
                    <p>Your basket is empty.<br>Add some sweet treats!</p>
                </div>
            `;
            cartSummaryBlock.classList.add('hidden');
        } else {
            cartSummaryBlock.classList.remove('hidden');
            cartItemsContainer.innerHTML = cart.map(item => {
                // Escape single quotes in product name for inline onclick
                const escapedName = item.name.replace(/'/g, "\\'");
                return `
                    <div class="cart-item">
                        <img src="${item.img}" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80';" alt="${item.name}" class="cart-item-img">
                        <div class="cart-item-info">
                            <h4 class="cart-item-name">${item.name}</h4>
                            <span class="cart-item-price">₹${item.price}</span>
                        </div>
                        <div class="cart-item-actions">
                            <div class="quantity-controls">
                                <button type="button" class="qty-btn qty-minus" onclick="updateCartItemQuantity('${escapedName}', -1)">-</button>
                                <span class="qty-count">${item.quantity}</span>
                                <button type="button" class="qty-btn qty-plus" onclick="updateCartItemQuantity('${escapedName}', 1)">+</button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // Subtotals
        let subtotal = 0;
        cart.forEach(item => {
            subtotal += item.price * item.quantity;
        });
        document.getElementById('summary-subtotal').textContent = `₹${subtotal}`;
        document.getElementById('summary-total').textContent = `₹${subtotal}`;
    }

    // Set Up Add to Cart Button clicks
    bindOrderButtons();

    // Form Field Validation Helper
    function validateCartField(inputElement, errorElement, condition) {
        const parent = inputElement.parentElement;
        if (condition) {
            parent.classList.remove('error');
            return true;
        } else {
            parent.classList.add('error');
            return false;
        }
    }

    // Live validation
    if (cartNameInput) {
        cartNameInput.addEventListener('blur', () => {
            validateCartField(cartNameInput, document.getElementById('cart-name-error'), cartNameInput.value.trim() !== '');
        });
    }
    if (cartPhoneInput) {
        cartPhoneInput.addEventListener('blur', () => {
            const phonePattern = /^[6-9]\d{9}$/;
            validateCartField(cartPhoneInput, document.getElementById('cart-phone-error'), phonePattern.test(cartPhoneInput.value.trim()));
        });
    }
    if (cartAddressInput) {
        cartAddressInput.addEventListener('blur', () => {
            validateCartField(cartAddressInput, document.getElementById('cart-address-error'), cartAddressInput.value.trim() !== '');
        });
    }

    // Handle Form Checkout & Whatsapp Forwarding
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const isNameValid = validateCartField(cartNameInput, document.getElementById('cart-name-error'), cartNameInput.value.trim() !== '');
            const phonePattern = /^[6-9]\d{9}$/;
            const isPhoneValid = validateCartField(cartPhoneInput, document.getElementById('cart-phone-error'), phonePattern.test(cartPhoneInput.value.trim()));
            const isAddressValid = validateCartField(cartAddressInput, document.getElementById('cart-address-error'), cartAddressInput.value.trim() !== '');
            
            if (isNameValid && isPhoneValid && isAddressValid) {
                // Generate Whatsapp message body
                const nameVal = cartNameInput.value.trim();
                const phoneVal = cartPhoneInput.value.trim();
                const addressVal = cartAddressInput.value.trim();
                
                let orderItemsText = "";
                let grandTotal = 0;
                cart.forEach((item, idx) => {
                    const itemTotal = item.price * item.quantity;
                    grandTotal += itemTotal;
                    orderItemsText += `*${idx + 1}.* ${item.name} x ${item.quantity} (₹${item.price}) -> *₹${itemTotal}*\n`;
                });
                
                const whatsappMsg = 
`🍰 *NEW WEB ORDER - BAKE N BITE* 🍰
----------------------------------------------
👤 *CUSTOMER DETAILS:*
• *Name:* ${nameVal}
• *Phone:* ${phoneVal}
• *Address:* ${addressVal}

🛒 *ITEMS ORDERED:*
${orderItemsText}
----------------------------------------------
💰 *GRAND TOTAL:* *₹${grandTotal}*
----------------------------------------------
Sent from Bake N Bite Web App.`;

                // Capture Order Data
                let orderItemsHtml = "";
                cart.forEach((item) => {
                    orderItemsHtml += `${item.name} x ${item.quantity} (₹${item.price}) = ₹${item.price * item.quantity}<br>`;
                });
                
                const newOrder = {
                    id: 'ord-' + Date.now(),
                    type: 'Order',
                    name: nameVal,
                    contact: phoneVal,
                    subject: `Order Total: ₹${grandTotal}`,
                    details: `<strong>Items:</strong><br>${orderItemsHtml}<strong>Address:</strong> ${addressVal}`,
                    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                    status: 'Pending',
                    revenue: grandTotal
                };
                const inquiries = JSON.parse(localStorage.getItem('inquiries') || '[]');
                inquiries.unshift(newOrder);
                localStorage.setItem('inquiries', JSON.stringify(inquiries));
                
                if (typeof renderAdminDashboard === 'function' && sessionStorage.getItem('admin_auth') === 'true') {
                    renderAdminDashboard();
                }

                // Redirect to WhatsApp chat URL
                const whatsappUrl = `https://wa.me/919214749996?text=${encodeURIComponent(whatsappMsg)}`;
                window.open(whatsappUrl, '_blank');
                
                // Clear cart state
                cart = [];
                // Reset all product card buttons back to "Order Now"
                const cards = document.querySelectorAll('.product-card');
                cards.forEach(card => {
                    const btn = card.querySelector('.btn-order');
                    const controls = card.querySelector('.quantity-controls');
                    if (controls) controls.remove();
                    if (btn) btn.style.display = 'inline-flex';
                });
                
                // Reset UI & form
                updateCartUI();
                checkoutForm.reset();
                closeCartDrawer();
            }
        });
    }

    // ==========================================================================
    // 14. ADMIN PORTAL CONTROLLER & CRUD
    // ==========================================================================
    const adminLoginBtn = document.getElementById('admin-login-btn');
    const adminLoginModal = document.getElementById('admin-login-modal');
    const adminLoginClose = document.getElementById('admin-login-close');
    const adminLoginForm = document.getElementById('admin-login-form');
    const adminPasscodeInput = document.getElementById('admin-passcode');
    const adminLoginError = document.getElementById('admin-login-error');
    
    const adminDashboard = document.getElementById('admin-dashboard-container');
    const adminLogoutBtn = document.getElementById('admin-logout-btn');
    const mainContent = document.querySelector('main');
    const footerSite = document.querySelector('.footer-site');
    const floatCart = document.getElementById('floating-cart-btn');
    
    // Toggle Login Modal
    if (adminLoginBtn && adminLoginModal) {
        adminLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            adminLoginModal.classList.add('active');
            adminPasscodeInput.value = '';
            adminLoginError.style.display = 'none';
        });
    }
    
    if (adminLoginClose) {
        adminLoginClose.addEventListener('click', () => {
            adminLoginModal.classList.remove('active');
        });
    }
    
    // Admin Session Handling
    const isAdminLoggedIn = () => sessionStorage.getItem('admin_auth') === 'true';
    
    const setAdminState = (loggedIn) => {
        if (loggedIn) {
            sessionStorage.setItem('admin_auth', 'true');
            if (adminDashboard) adminDashboard.classList.remove('hidden');
            if (mainContent) mainContent.classList.add('hidden');
            if (footerSite) footerSite.classList.add('hidden');
            if (floatCart) floatCart.classList.add('hidden');
            if (adminLoginModal) adminLoginModal.classList.remove('active');
            
            // Render admin panels
            renderAdminDashboard();
        } else {
            sessionStorage.removeItem('admin_auth');
            if (adminDashboard) adminDashboard.classList.add('hidden');
            if (mainContent) mainContent.classList.remove('hidden');
            if (footerSite) footerSite.classList.remove('hidden');
            if (floatCart) floatCart.classList.remove('hidden');
        }
    };
    
    // Handle Passcode Submit
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const pass = adminPasscodeInput.value.trim();
            if (pass === 'admin123') {
                setAdminState(true);
            } else {
                adminLoginError.style.display = 'block';
            }
        });
    }
    
    // Logout
    if (adminLogoutBtn) {
        adminLogoutBtn.addEventListener('click', () => {
            setAdminState(false);
        });
    }
    
    // Check session on load
    if (isAdminLoggedIn()) {
        setAdminState(true);
    }
    
    // Admin Tabs Switching
    const tabBtns = document.querySelectorAll('.admin-tab-btn');
    const tabContents = document.querySelectorAll('.admin-tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            tabBtns.forEach(b => {
                b.classList.remove('active');
            });
            btn.classList.add('active');
            
            tabContents.forEach(content => {
                if (content.id === `admin-tab-${targetTab}`) {
                    content.classList.remove('hidden');
                } else {
                    content.classList.add('hidden');
                }
            });
        });
    });

    // Render Stats and Data in Dashboard
    function renderAdminDashboard() {
        const products = loadProducts();
        const inquiries = JSON.parse(localStorage.getItem('inquiries') || '[]');
        
        // Compute Stats
        const statProductsCount = document.getElementById('stat-products-count');
        const statInquiriesCount = document.getElementById('stat-inquiries-count');
        const statRevenue = document.getElementById('stat-revenue');
        
        if (statProductsCount) statProductsCount.textContent = products.length;
        if (statInquiriesCount) statInquiriesCount.textContent = inquiries.length;
        
        let totalRev = 0;
        inquiries.forEach(inq => {
            if (inq.type === 'Order' && inq.revenue) {
                totalRev += parseFloat(inq.revenue);
            }
        });
        if (statRevenue) statRevenue.textContent = `₹${totalRev.toLocaleString('en-IN')}`;
        
        // Render Tables
        renderRecentInquiriesTable(inquiries);
        renderProductsTable(products);
        renderFullInquiriesTable(inquiries);
    }
    
    // Render Recent Inquiries (Dashboard tab)
    function renderRecentInquiriesTable(inquiries) {
        const tbody = document.getElementById('recent-inquiries-table-body');
        if (!tbody) return;
        
        const recent = inquiries.slice(0, 5);
        if (recent.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 40px; color: var(--color-chocolate-light); font-style: italic;">No customer interactions logged yet.</td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = recent.map(inq => {
            const typeBadge = inq.type === 'Order' ? 
                `<span style="background-color: var(--color-blush-pink-light); color: var(--color-blush-pink); font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight:600;">ORDER</span>` :
                `<span style="background-color: rgba(200,162,97,0.15); color: var(--color-gold-dark); font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight:600;">MESSAGE</span>`;
                
            const statusClass = inq.status.toLowerCase() === 'completed' ? 'completed' : 'pending';
            
            return `
                <tr>
                    <td style="font-weight: 600;">${inq.name}</td>
                    <td>${inq.contact}</td>
                    <td>${typeBadge} ${inq.subject || ''}</td>
                    <td>${inq.date}</td>
                    <td><span class="status-badge ${statusClass}">${inq.status}</span></td>
                </tr>
            `;
        }).join('');
    }
    
    // Render Inquiries & Orders tab
    function renderFullInquiriesTable(inquiries) {
        const tbody = document.getElementById('admin-inquiries-table-body');
        if (!tbody) return;
        
        if (inquiries.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; padding: 40px; color: var(--color-chocolate-light); font-style: italic;">No customer logs found.</td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = inquiries.map((inq, idx) => {
            const typeBadge = inq.type === 'Order' ? 
                `<span style="background-color: var(--color-blush-pink-light); color: var(--color-blush-pink); font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight:600;">ORDER</span>` :
                `<span style="background-color: rgba(200,162,97,0.15); color: var(--color-gold-dark); font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight:600;">MESSAGE</span>`;
                
            const statusClass = inq.status.toLowerCase() === 'completed' ? 'completed' : 'pending';
            
            return `
                <tr style="border-bottom: 1px solid rgba(62,39,35,0.05);">
                    <td>${typeBadge}</td>
                    <td style="font-weight: 600;">${inq.name}</td>
                    <td>${inq.contact}</td>
                    <td><div style="max-height: 80px; overflow-y: auto; font-size: 13px; line-height: 1.4;">${inq.details}</div></td>
                    <td>${inq.date}</td>
                    <td><span class="status-badge ${statusClass}">${inq.status}</span></td>
                    <td style="text-align: right;">
                        <button class="admin-action-btn status" onclick="toggleInquiryStatus('${inq.id}')" title="Toggle Status">
                            <i class="fa-solid fa-square-check"></i>
                        </button>
                        <button class="admin-action-btn delete" onclick="deleteInquiry('${inq.id}')" title="Delete Log">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Toggle Inquiry Status
    window.toggleInquiryStatus = function(id) {
        const inquiries = JSON.parse(localStorage.getItem('inquiries') || '[]');
        const idx = inquiries.findIndex(inq => inq.id === id);
        if (idx > -1) {
            inquiries[idx].status = inquiries[idx].status === 'Pending' ? 'Completed' : 'Pending';
            localStorage.setItem('inquiries', JSON.stringify(inquiries));
            renderAdminDashboard();
        }
    };

    // Delete Inquiry
    window.deleteInquiry = function(id) {
        if (confirm("Are you sure you want to delete this log?")) {
            const inquiries = JSON.parse(localStorage.getItem('inquiries') || '[]');
            const filtered = inquiries.filter(inq => inq.id !== id);
            localStorage.setItem('inquiries', JSON.stringify(filtered));
            renderAdminDashboard();
        }
    };

    // Render Products Table
    function renderProductsTable(products) {
        const tbody = document.getElementById('admin-products-table-body');
        if (!tbody) return;
        
        tbody.innerHTML = products.map(product => {
            return `
                <tr style="border-bottom: 1px solid rgba(62,39,35,0.05);">
                    <td><img src="${product.img}" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80';" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;"></td>
                    <td style="font-weight: 600;">${product.name}</td>
                    <td style="text-transform: capitalize;">${product.category}</td>
                    <td style="font-weight: 600;">₹${product.price}</td>
                    <td>${product.size}</td>
                    <td>${product.badge ? `<span style="font-size: 11px; background-color: var(--color-blush-pink-light); color: var(--color-blush-pink); padding: 3px 8px; border-radius: 4px; font-weight:600;">${product.badge}</span>` : '-'}</td>
                    <td style="text-align: right;">
                        <button class="admin-action-btn edit" onclick="openEditProductModal('${product.id}')" title="Edit Product">
                            <i class="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button class="admin-action-btn delete" onclick="deleteProduct('${product.id}')" title="Delete Product">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Modal elements
    const productModal = document.getElementById('product-modal');
    const productModalClose = document.getElementById('product-modal-close');
    const productModalForm = document.getElementById('product-modal-form');
    const productModalTitle = document.getElementById('product-modal-title');
    const addProductBtn = document.getElementById('admin-add-product-btn');
    
    // Form Inputs
    const inputFormId = document.getElementById('edit-product-id');
    const inputFormName = document.getElementById('product-form-name');
    const inputFormCategory = document.getElementById('product-form-category');
    const inputFormPrice = document.getElementById('product-form-price');
    const inputFormSize = document.getElementById('product-form-size');
    const inputFormBadge = document.getElementById('product-form-badge');
    const inputFormImage = document.getElementById('product-form-image');
    const inputFormDesc = document.getElementById('product-form-desc');

    if (addProductBtn && productModal) {
        addProductBtn.addEventListener('click', () => {
            // Setup for Add
            productModalTitle.textContent = "Add Menu Item";
            inputFormId.value = "";
            productModalForm.reset();
            productModal.classList.add('active');
        });
    }

    if (productModalClose) {
        productModalClose.addEventListener('click', () => {
            productModal.classList.remove('active');
        });
    }

    // Open Edit Product Modal
    window.openEditProductModal = function(id) {
        const products = loadProducts();
        const p = products.find(prod => prod.id === id);
        if (p) {
            productModalTitle.textContent = "Edit Menu Item";
            inputFormId.value = p.id;
            inputFormName.value = p.name;
            inputFormCategory.value = p.category;
            inputFormPrice.value = p.price;
            inputFormSize.value = p.size;
            inputFormBadge.value = p.badge || "";
            inputFormImage.value = p.img;
            inputFormDesc.value = p.desc;
            
            productModal.classList.add('active');
        }
    };

    // Delete Product
    window.deleteProduct = function(id) {
        if (confirm("Are you sure you want to delete this product from the menu?")) {
            const products = loadProducts();
            const filtered = products.filter(prod => prod.id !== id);
            localStorage.setItem('products', JSON.stringify(filtered));
            
            // Re-render homepage & dashboard
            renderProducts();
            renderAdminDashboard();
        }
    };

    // Save Product (Submit Form)
    if (productModalForm) {
        productModalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const products = loadProducts();
            const id = inputFormId.value;
            
            // Check for Unsplash Page links and convert to direct image links
            let imgUrl = inputFormImage.value.trim();
            if (imgUrl.includes('unsplash.com') && !imgUrl.includes('images.unsplash.com')) {
                const parts = imgUrl.split('/');
                const photoIdx = parts.indexOf('photos');
                if (photoIdx > -1 && parts[photoIdx + 1]) {
                    let photoId = parts[photoIdx + 1].split('?')[0];
                    if (photoId.includes('-')) {
                        const subParts = photoId.split('-');
                        photoId = subParts[subParts.length - 1];
                    }
                    imgUrl = `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=600&q=80`;
                }
            }

            const productData = {
                id: id || 'prod-' + Date.now(),
                name: inputFormName.value.trim(),
                category: inputFormCategory.value,
                price: parseFloat(inputFormPrice.value),
                size: inputFormSize.value.trim(),
                badge: inputFormBadge.value.trim(),
                img: imgUrl,
                desc: inputFormDesc.value.trim(),
                rating: id ? (products.find(prod => prod.id === id)?.rating || '4.7') : '4.7'
            };
            
            if (id) {
                // Update
                const idx = products.findIndex(prod => prod.id === id);
                if (idx > -1) {
                    products[idx] = productData;
                }
            } else {
                // Add
                products.push(productData);
            }
            
            localStorage.setItem('products', JSON.stringify(products));
            
            // Re-render
            renderProducts();
            renderAdminDashboard();
            
            // Close Modal
            productModal.classList.remove('active');
        });
    }

    // ==========================================================================
    // 15. DYNAMIC PRODUCTS DATABASE & BINDINGS
    // ==========================================================================
    const defaultProducts = [
        {
            id: "prod-1",
            name: "Floral Designer Pineapple Cake",
            category: "cakes",
            price: 800,
            size: "Weight: 1 Kg",
            rating: "4.8",
            badge: "Bestseller",
            img: "assets/floral_pineapple_cake.png",
            desc: "Delicate pineapple layers frosted with cream and adorned with edible sugar flowers."
        },
        {
            id: "prod-2",
            name: "Cake Flower Vanilla",
            category: "cakes",
            price: 650,
            size: "Weight: 1 Kg",
            rating: "4.7",
            badge: "",
            img: "assets/vanilla_rose_cake.png",
            desc: "Rich vanilla sponge base covered in fresh buttercream flowers."
        },
        {
            id: "prod-3",
            name: "Spectacular Combo",
            category: "combos",
            price: 450,
            size: "Assorted Pack",
            rating: "4.6",
            badge: "Value Combo",
            img: "https://images.unsplash.com/photo-1550617931-e17a7b70dce2?auto=format&fit=crop&w=600&q=80",
            desc: "A perfect selection of mini cupcakes, donuts, and fresh pastry slices."
        },
        {
            id: "prod-4",
            name: "Red Velvet Cake",
            category: "cakes",
            price: 600,
            size: "Weight: 1 Kg",
            rating: "4.9",
            badge: "Popular",
            img: "assets/red_velvet_cake.png",
            desc: "Classic crimson velvet crumbs layered with rich cream cheese frosting."
        },
        {
            id: "prod-5",
            name: "Pink & White Roses & Choco Cream Cake",
             category: "cakes",
             price: 900,
             size: "Weight: 1.2 Kg",
             rating: "4.8",
             badge: "",
             img: "https://images.unsplash.com/photo-1558961309-dbdf71798af9?auto=format&fit=crop&w=600&q=80",
             desc: "Decadent chocolate fudge topped with realistic pink and white chocolate roses."
         },
         {
             id: "prod-6",
             name: "Vanilla Pista Rasmalai Cake",
             category: "cakes",
             price: 700,
             size: "Weight: Half Kg",
             rating: "4.9",
             badge: "Special Fusion",
             img: "https://images.unsplash.com/photo-1542826438-bd32f43d626f?auto=format&fit=crop&w=600&q=80",
             desc: "Fusion cake soaked in saffron milk, cardamoms, and real pistachios."
         },
         {
             id: "prod-7",
             name: "Floral Purse Chocolate Cake",
             category: "cakes",
             price: 1500,
             size: "Weight: 1.5 Kg",
             rating: "4.9",
             badge: "Artistry",
             img: "assets/chocolate_purse_cake.png",
             desc: "Masterpiece chocolate cake sculpted like a high-fashion purse with sugar flowers."
         },
         {
             id: "prod-8",
             name: "Cadbury Dairy Milk Bouquet",
             category: "hampers",
             price: 400,
             size: "10 Pcs Bouquet",
             rating: "4.7",
             badge: "",
             img: "assets/chocolate_bouquet.png",
             desc: "Chocolates beautifully hand-wrapped in floral papers, ideal for gifting."
         },
         {
             id: "prod-9",
             name: "Black Forest Cake with Roses & Teddy",
             category: "combos",
             price: 1100,
             size: "Combo Pack (0.5 Kg Cake)",
             rating: "4.8",
             badge: "",
             img: "https://images.unsplash.com/photo-1605807646983-377bc5a76493?auto=format&fit=crop&w=600&q=80",
             desc: "Decadent chocolate cherries, accompanied by a bunch of red roses and a teddy bear."
         },
         {
             id: "prod-10",
             name: "Floral Rose Cake",
             category: "cakes",
             price: 550,
             size: "Weight: 1 Kg",
             rating: "4.6",
             badge: "",
             img: "https://images.unsplash.com/photo-1562266563-fa44c2ece79b?auto=format&fit=crop&w=600&q=80",
             desc: "Light vanilla layers, frosted with soft pink rose petals designs."
         }
     ];

     function loadProducts() {
         let products = localStorage.getItem('products');
         if (!products) {
             localStorage.setItem('products', JSON.stringify(defaultProducts));
             products = defaultProducts;
         } else {
             products = JSON.parse(products);
         }
         return products;
     }

     function renderProducts() {
         const productGrid = document.getElementById('product-grid');
         if (!productGrid) return;
         
         const products = loadProducts();
         productGrid.innerHTML = products.map(product => {
             const badgeHTML = product.badge ? `<span class="product-badge">${product.badge}</span>` : '';
             return `
                 <div class="product-card tilt-card" data-category="${product.category}">
                     <div class="product-image-container">
                         <img src="${product.img}" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80';" alt="${product.name}" class="product-img" loading="lazy">
                         ${badgeHTML}
                     </div>
                     <div class="product-info">
                         <div class="product-rating">
                             <i class="fa-solid fa-star"></i> ${product.rating || '4.5'} | ${product.category.toUpperCase()}
                         </div>
                         <h3 class="product-name">${product.name}</h3>
                         <p class="product-size">${product.size}</p>
                         <p class="product-desc">${product.desc}</p>
                         <div class="product-footer">
                             <span class="product-price">₹${product.price}</span>
                             <button class="btn btn-sm btn-order" data-name="${product.name}">Order Now</button>
                         </div>
                     </div>
                 </div>
             `;
         }).join('');
         
         bindOrderButtons();
         bindTiltCards();
     }

     function bindOrderButtons() {
         const orderButtons = document.querySelectorAll('.product-footer .btn-order');
         orderButtons.forEach(btn => {
             // Clone node to drop old listeners
             const newBtn = btn.cloneNode(true);
             btn.parentNode.replaceChild(newBtn, btn);
             
             newBtn.addEventListener('click', (e) => {
                 e.preventDefault();
                 const productName = newBtn.getAttribute('data-name');
                 updateCartItemQuantity(productName, 1);
                 
                 // Auto open drawer to show selection
                 if (cartDrawer) {
                     cartDrawer.classList.add('active');
                     document.body.style.overflow = 'hidden';
                 }
             });
         });
     }

     function bindTiltCards() {
         const tiltCards = document.querySelectorAll('.tilt-card');
         if (window.matchMedia('(hover: hover)').matches) {
             tiltCards.forEach(card => {
                 card.addEventListener('mousemove', (e) => {
                     const rect = card.getBoundingClientRect();
                     const x = e.clientX - rect.left;
                     const y = e.clientY - rect.top;
                     
                     const centerX = rect.width / 2;
                     const centerY = rect.height / 2;
                     
                     const maxRotation = 12; 
                     const rotateX = ((centerY - y) / centerY) * maxRotation;
                     const rotateY = ((x - centerX) / centerX) * maxRotation;

                     card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
                 });

                 card.addEventListener('mouseleave', () => {
                     card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
                     card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
                 });

                 card.addEventListener('mouseenter', () => {
                     card.style.transition = 'none';
                 });
             });
         }
     }

     // Initial Dynamic Render on load
     renderProducts();

 });
