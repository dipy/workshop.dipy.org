function setupScrollBehavior() {
    const navbar = document.querySelector(".custom-navbar");
    if (!navbar) return;

    let lastScrollTop = 0;
    let ticking = false;

    function updateNavbarVisibility() {
        const scrollTop =
            window.pageYOffset || document.documentElement.scrollTop;

        // Show navbar when scrolling down past 150px
        if (scrollTop > 150) {
            navbar.classList.add("visible", "sticky");
        } else {
            navbar.classList.remove("visible", "sticky");
        }

        lastScrollTop = scrollTop;
        ticking = false;
    }

    function requestTick() {
        if (!ticking) {
            requestAnimationFrame(updateNavbarVisibility);
            ticking = true;
        }
    }

    // Use passive event listener for better performance
    window.addEventListener("scroll", requestTick, { passive: true });
}

function createCustomNavbar() {
    // Find all H1 elements in the main content area
    const h1Elements = document.querySelectorAll(
        ".bd-main h1, .bd-content h1, main h1, .document h1"
    );

    if (h1Elements.length === 0) {
        // Try alternative selectors
        const altH1 = document.querySelectorAll("h1");
        if (altH1.length > 0) {
            createNavbarFromElements(altH1);
        }
        return;
    }

    createNavbarFromElements(h1Elements);
}

function createNavbarFromElements(h1Elements) {
    const archivePage = document.querySelector(".workshop-archive") !== null;
    // Find the navbar or create one
    let navbarCenter = document.querySelector(
        ".navbar-header-items__center .navbar-item"
    );

    let sidebarCenter = document.querySelector(
        ".sidebar-header-items__center .navbar-item"
    );

    if (!navbarCenter) return;

    // Create navbar navigation list
    const navList = navbarCenter.querySelector(".navbar-nav");
    if (!navList) return;
    navList.innerHTML = ""; // Clear existing items
    const sidebarNavList = sidebarCenter ? sidebarCenter.querySelector(".navbar-nav") : null;
    if (archivePage && sidebarNavList) sidebarNavList.innerHTML = "";
    h1Elements.forEach((h1) => {
        // Create ID for the section if it doesn't exist
        if (!h1.id && !archivePage) {
            // Generate ID from text content
            const text = h1.textContent.trim().toLowerCase();
            h1.id = text
                .replace(/[^a-z0-9]/g, "-")
                .replace(/-+/g, "-")
                .replace(/^-|-$/g, "");
        }

        // Create navigation item
        const navItem = document.createElement("li");
        navItem.className = "nav-item";

        const navLink = document.createElement("a");
        navLink.className = "nav-link";
        // Archive headings use their section IDs without duplicating them on h1.
        const section = archivePage ? h1.closest("section[id]") : null;
        const targetId = section ? section.id : (h1.id.includes("dipy") ? "home" : h1.id);
        navLink.href = `#${targetId}`;
        // Remove leading/trailing # and whitespace
        let cleanText = h1.textContent
            .trim()
            .replace(/^#+\s*|\s*#+$/g, "")
            .trim();
        navLink.textContent = cleanText.includes("DIPY") ? "Home" : cleanText;
        navLink.setAttribute("data-target", targetId);

        navItem.appendChild(navLink);
        navList.appendChild(navItem);
        if (sidebarNavList) {
            sidebarNavList.appendChild(navItem.cloneNode(true));
        }
    });

    // Clear existing content and add our custom nav
    navbarCenter.innerHTML = "";
    navbarCenter.appendChild(navList);
    if (sidebarCenter && sidebarNavList) {
        sidebarCenter.innerHTML = "";
        sidebarCenter.appendChild(sidebarNavList);
    }
}

function createNavbarContainer() {
    // Create a navbar if one doesn't exist
    const body = document.body;
    const navbar = document.createElement("nav");
    navbar.className = "navbar custom-navbar";
    navbar.innerHTML = `
        <div class="navbar-brand">Navigation</div>
        <div class="navbar-center"></div>
    `;

    // Insert at the top of the body
    body.insertBefore(navbar, body.firstChild);
}

function addSmoothScrollHandlers() {
    const archivePage = document.querySelector(".workshop-archive") !== null;
    // Add click handlers to all navigation links
    const navLinks = document.querySelectorAll(".nav-link");

    navLinks.forEach((link) => {
        link.addEventListener("click", function (e) {
            const targetId = this.getAttribute("data-target");
            const targetElement = document.getElementById(targetId);

            if (targetElement && this.getAttribute("href") === `#${targetId}`) {
                e.preventDefault();
                if (archivePage) {
                    this.closest("dialog[open]")?.close();
                }
                // Calculate offset for fixed navbar
                const navbarHeight =
                    document.querySelector(".navbar").offsetHeight || 80;
                const targetTop = archivePage
                    ? targetElement.getBoundingClientRect().top + window.scrollY
                    : targetElement.offsetTop;
                const offsetTop = targetTop - navbarHeight - 20;

                window.scrollTo({
                    top: offsetTop,
                    behavior: "smooth",
                });

                // Update active state
                updateActiveNavLink(this);
            }
        });
    });
}

function addScrollSpy() {
    // Add scroll spy to highlight current section
    const archivePage = document.querySelector(".workshop-archive") !== null;
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll(
        archivePage ? ".bd-article > section[id]" : "section[id]"
    );

    if (sections.length === 0) return;

    let ticking = false;

    function updateActiveSection() {
        const scrollPos = window.scrollY + 60; // Offset for navbar
        const archiveOffset = archivePage
            ? (document.querySelector(".navbar")?.offsetHeight || 60) + 21
            : 0;
        let current = "";
        let prev = "";

        sections.forEach((section) => {
            if (archivePage) {
                // Use the same viewport coordinates as the archive links.
                if (section.getBoundingClientRect().top <= archiveOffset) {
                    current = section.id;
                }
                return;
            }
            const sectionTop = section.offsetTop;
            const nextSection = section.nextElementSibling;
            const sectionHeight = nextSection
                ? nextSection.offsetTop - sectionTop
                : document.body.scrollHeight - sectionTop;

            if (
                scrollPos >= sectionTop - 60 &&
                scrollPos < sectionTop + sectionHeight - 60
            ) {
                if (current) {
                    prev = current;
                }
                current = section.id;
            }
        });

        if (
            ![
                "home",
                "about",
                "speakers",
                "why",
                "highlights",
                "schedule",
                "registration",
                "contact",
            ].includes(current)
        ) {
            current = prev;
        }

        // The last section may be too short to reach the navbar.
        if (
            archivePage &&
            window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
        ) {
            current = sections[sections.length - 1].id;
        }

        // Update active nav link
        navLinks.forEach((link) => {
            link.classList.remove("active");
            if (link.getAttribute("data-target") === current) {
                link.classList.add("active");
            }
        });

        ticking = false;
    }

    function requestScrollTick() {
        if (!ticking) {
            requestAnimationFrame(updateActiveSection);
            ticking = true;
        }
    }

    window.addEventListener("scroll", requestScrollTick, { passive: true });
    if (archivePage) {
        requestScrollTick();
        // A late-loading image can move the section linked from a legacy URL.
        const target = document.querySelector(".bd-article > section:target");
        if (target) {
            window.addEventListener("load", () => {
                const top = target.getBoundingClientRect().top;
                if (top >= 0 && top < window.innerHeight) {
                    target.scrollIntoView({ behavior: "instant" });
                }
            }, { once: true });
        }
    }
}

function updateActiveNavLink(activeLink) {
    // Remove active class from all links
    const navLinks = document.querySelectorAll(".nav-link");
    navLinks.forEach((link) => link.classList.remove("active"));

    // Add active class to clicked link
    activeLink.classList.add("active");
}

document.addEventListener("DOMContentLoaded", function () {
    // Wait a bit for the page to fully load
    setTimeout(() => {
        createCustomNavbar();
        setupScrollBehavior();
        addScrollSpy();
        addSmoothScrollHandlers();
    }, 100);

    const header = document.querySelector(".bd-header");
    const scrollThreshold = 100;

    if (header) {
        function handleScroll() {
            const currentScroll =
                window.pageYOffset || document.documentElement.scrollTop;

            if (currentScroll > scrollThreshold) {
                header.classList.add("show");
            } else {
                header.classList.remove("show");
            }

            lastScrollTop = currentScroll;
        }

        window.addEventListener("scroll", handleScroll);
        handleScroll();
    }
});

// Helper functions for legacy carousel (v1 templates)
const fadeOut = (element, duration = 500) => {
    element.style.transition = `opacity ${duration}ms ease-in-out`;
    element.style.opacity = 0;

    setTimeout(() => {
        element.style.display = "none";
    }, duration);
};

const fadeIn = (element, duration = 500) => {
    element.style.display = "block";
    // Force reflow to ensure transition applies
    void element.offsetHeight;
    element.style.transition = `opacity ${duration}ms ease-in-out`;
    element.style.opacity = 1;
};

// Legacy carousel implementation for v1 templates (uses display/fade approach)
const setupHomeCarouselLegacy = (carousel_holder_class, carousel_item_class) => {
    var speed = 2000;
    var delay = 7000;

    const carousel_holders = document.querySelectorAll(carousel_holder_class);

    carousel_holders.forEach((holder) => {
        let itemSlides = holder.querySelectorAll(carousel_item_class);
        let currSlide = 0;

        // If only one slide, just show it and skip carousel logic
        if (itemSlides.length === 1) {
            itemSlides[0].style.display = "block";
            itemSlides[0].style.opacity = 1;
            return;
        }

        itemSlides.forEach((slide, index) => {
            slide.style.display = index === currSlide ? "block" : "none";
        });
        itemSlides[currSlide].style.opacity = 1; // Ensure current slide is visible

        currSlide = (currSlide + 1) % itemSlides.length;

        setInterval(() => {
            itemSlides.forEach((slide) => {
                if (slide.style.display === "block") {
                    fadeOut(slide, speed);
                }
            });
            fadeIn(itemSlides[currSlide], speed);

            currSlide = (currSlide + 1) % itemSlides.length;
        }, delay);
    });
};
