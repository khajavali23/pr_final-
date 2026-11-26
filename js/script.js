const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

menuToggle.addEventListener('click', () => {
  const open = menuToggle.classList.toggle('active');
  nav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
});

nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  menuToggle.classList.remove('active');
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 40), { passive:true });

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold:.12 });
document.querySelectorAll(
  'main section:not(.hero) :is([class*="grid"], [class*="list"], [class*="cards"], [class*="row"]) > :is(article, button)'
).forEach(element => element.classList.add('reveal'));
document.querySelectorAll('main section:not(.hero)').forEach(section => {
  if (!section.querySelector('.reveal')) section.classList.add('reveal');
});
document.querySelectorAll('.reveal').forEach(element => {
  const parent = element.parentElement;
  if (parent && parent.tagName !== 'MAIN') {
    const siblings = [...parent.children].filter(sibling => sibling.classList.contains('reveal'));
    const index = siblings.indexOf(element);
    element.style.setProperty('--reveal-delay', `${Math.min(index * 80, 320)}ms`);
  }
  observer.observe(element);
});

document.querySelectorAll('.project-toggle').forEach(button => {
  button.addEventListener('click', () => {
    const item = button.closest('.project-feature');
    const wasOpen = item.classList.contains('is-open');
    document.querySelectorAll('.project-feature').forEach(feature => {
      feature.classList.remove('is-open');
      const toggle = feature.querySelector('.project-toggle');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.querySelector('i').textContent = '+';
    });
    if (!wasOpen) {
      item.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      button.querySelector('i').textContent = '−';
    }
  });
});

const testimonials = [
  {
    quote: 'The team was incredibly professional and supportive, making my home-buying journey smooth, enjoyable, and completely stress-free from start to finish.',
    name: 'Alex Becher',
    role: 'Art Director',
    image: 'assets/images/person-3.jpg'
  },
  {
    quote: 'Every detail was handled with care and clarity. Their local knowledge and thoughtful guidance helped us find a home we love.',
    name: 'Emma Wilson',
    role: 'Property Buyer',
    image: 'assets/images/person-1.jpg'
  }
];
let testimonialIndex = 0;
function renderTestimonial() {
  const testimonial = testimonials[testimonialIndex];
  const slide = document.querySelector('.testimonial-slide blockquote');
  const author = document.querySelector('.testimonial-author');
  if (!slide || !author) return;
  slide.textContent = testimonial.quote;
  author.querySelector('img').src = testimonial.image;
  author.querySelector('strong').textContent = testimonial.name;
  author.querySelector('span').textContent = testimonial.role;
}
document.querySelector('.testimonial-prev')?.addEventListener('click', () => {
  testimonialIndex = (testimonialIndex - 1 + testimonials.length) % testimonials.length;
  renderTestimonial();
});
document.querySelector('.testimonial-next')?.addEventListener('click', () => {
  testimonialIndex = (testimonialIndex + 1) % testimonials.length;
  renderTestimonial();
});

document.querySelectorAll('.valuation-tabs button').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.valuation-tabs button').forEach(tab => tab.classList.remove('active'));
    button.classList.add('active');
    const feature = document.querySelector('.valuation-feature');
    feature.querySelector(':scope > img').src = button.dataset.image;
    feature.querySelector('.valuation-panel h3').textContent = button.dataset.title;
    feature.querySelector('.valuation-panel p').textContent = button.dataset.description;
  });
});

document.querySelectorAll('.faq-item button').forEach(button => {
  button.addEventListener('click', () => {
    const item = button.closest('.faq-item');
    const open = item.classList.toggle('is-open');
    button.setAttribute('aria-expanded', String(open));
    button.querySelector('i').textContent = open ? '−' : '+';
  });
});

const countObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.count);
    const start = performance.now();
    const duration = 900;
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor(target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    countObserver.unobserve(el);
  });
}, { threshold:.5 });
document.querySelectorAll('.count').forEach(el => countObserver.observe(el));

const form = document.querySelector('.contact-form');
const status = form.querySelector('.form-status');
form.addEventListener('submit', event => {
  event.preventDefault();
  const required = [...form.querySelectorAll('[required]')];
  let valid = true;
  required.forEach(field => {
    const isValid = field.checkValidity();
    field.classList.toggle('invalid', !isValid);
    if (!isValid) valid = false;
  });
  if (!valid) {
    status.textContent = 'Please complete the required fields.';
    return;
  }
  status.textContent = 'Thank you. Your inquiry has been received.';
  form.reset();
});

const teamGrid = document.querySelector('.team-grid');
if (teamGrid) {
  if (window.matchMedia('(hover: none)').matches) {
    teamGrid.addEventListener('click', event => {
      const card = event.target.closest('.team-card');
      if (!card || event.target.closest('.team-socials a')) return;

      const wasActive = card.classList.contains('is-active');
      teamGrid.querySelectorAll('.team-card.is-active').forEach(item => {
        item.classList.remove('is-active');
      });
      if (!wasActive) card.classList.add('is-active');
    });
  }

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const autoplayDelay = 3500;
    let autoplayTimer;
    let interactionTimer;
    let interactionActive = false;
    let isHovered = false;
    let autoScrollTimer;
    let autoScrollInProgress = false;

    function stopAutoplay() {
      clearTimeout(autoplayTimer);
      if (!autoScrollInProgress) return;
      clearTimeout(autoScrollTimer);
      teamGrid.scrollTo({ left: teamGrid.scrollLeft, behavior: 'instant' });
      autoScrollInProgress = false;
    }

    function scheduleAutoplay() {
      clearTimeout(autoplayTimer);
      if (isHovered || interactionActive) return;
      autoplayTimer = setTimeout(advanceTeamCarousel, autoplayDelay);
    }

    function advanceTeamCarousel() {
      const cards = teamGrid.querySelectorAll('.team-card');
      const maxScroll = teamGrid.scrollWidth - teamGrid.clientWidth;
      if (cards.length < 2 || maxScroll <= 1) {
        scheduleAutoplay();
        return;
      }

      const gap = parseFloat(getComputedStyle(teamGrid).columnGap) || 0;
      const step = cards[0].getBoundingClientRect().width + gap;
      const atEnd = teamGrid.scrollLeft >= maxScroll - 2;
      const nextPosition = atEnd
        ? 0
        : Math.min(teamGrid.scrollLeft + step, maxScroll);

      autoScrollInProgress = true;
      teamGrid.scrollTo({ left: nextPosition, behavior: 'smooth' });
      clearTimeout(autoScrollTimer);
      autoScrollTimer = setTimeout(() => {
        autoScrollInProgress = false;
      }, 1000);
      scheduleAutoplay();
    }

    function pauseForInteraction() {
      interactionActive = true;
      clearTimeout(interactionTimer);
      stopAutoplay();
    }

    function resumeAfterInteraction() {
      if (!interactionActive) return;
      clearTimeout(interactionTimer);
      interactionTimer = setTimeout(() => {
        interactionActive = false;
        scheduleAutoplay();
      }, autoplayDelay);
    }

    teamGrid.addEventListener('mouseenter', () => {
      isHovered = true;
      stopAutoplay();
    });
    teamGrid.addEventListener('mouseleave', () => {
      isHovered = false;
      scheduleAutoplay();
    });
    teamGrid.addEventListener('pointerdown', pauseForInteraction);
    window.addEventListener('pointerup', resumeAfterInteraction);
    window.addEventListener('pointercancel', resumeAfterInteraction);
    teamGrid.addEventListener('wheel', () => {
      pauseForInteraction();
      resumeAfterInteraction();
    }, { passive: true });
    teamGrid.addEventListener('keydown', event => {
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', ' '].includes(event.key)) {
        pauseForInteraction();
        resumeAfterInteraction();
      }
    });

    scheduleAutoplay();
  }
}
