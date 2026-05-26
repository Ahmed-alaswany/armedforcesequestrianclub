document.addEventListener('DOMContentLoaded', () => {
    console.log('Equestrian Club Website Loaded');

    // Mobile Navigation Toggle
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav-links');
    const navLinks = document.querySelectorAll('.nav-links li');

    burger.addEventListener('click', () => {
        // Toggle Nav
        nav.classList.toggle('nav-active');

        // Burger Animation
        burger.classList.toggle('toggle');
    });

    // Scroll Animations
    const faders = document.querySelectorAll('.fade-in');

    const appearOptions = {
        threshold: 0.2,
        rootMargin: "0px 0px -50px 0px"
    };

    const appearOnScroll = new IntersectionObserver(function (entries, appearOnScroll) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('appear');
                appearOnScroll.unobserve(entry.target);
            }
        });
    }, appearOptions);

    faders.forEach(fader => {
        appearOnScroll.observe(fader);
    });

    // Toggle Schedules
    const ridingCard = document.getElementById('riding-education-card');
    const schedulesWrapper = document.querySelector('.schedules-wrapper');

    // Initially hide schedules
    if (schedulesWrapper) {
        schedulesWrapper.classList.add('hidden');
    }

    if (ridingCard && schedulesWrapper) {
        const toggleText = document.getElementById('toggle-text');

        ridingCard.addEventListener('click', () => {
            schedulesWrapper.classList.toggle('hidden');

            if (!schedulesWrapper.classList.contains('hidden')) {
                schedulesWrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
                schedulesWrapper.style.display = 'grid'; // Ensure grid display when shown
                if (toggleText) toggleText.textContent = '(اضغط لإخفاء التفاصيل)';
            } else {
                if (toggleText) toggleText.textContent = '(اضغط للتفاصيل)';
                // Short timeout to allow animation if needed, but display:none kills it instantly usually
                setTimeout(() => {
                    schedulesWrapper.style.display = 'none';
                }, 500);
            }
        });
    }
});
