const header = document.querySelector('.about-header');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

if (menuToggle && nav) {
  const setMenuOpen = open => {
    menuToggle.classList.toggle('active', open);
    nav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  menuToggle.addEventListener('click', () => {
    setMenuOpen(!nav.classList.contains('open'));
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
}

window.addEventListener('scroll', () => {
  header?.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: .12 });

document.querySelectorAll(
  'main section :is([class*="grid"], [class*="list"], [class*="cards"], [class*="row"]) > :is(article, button)'
).forEach(element => element.classList.add('reveal'));
document.querySelectorAll('main section').forEach(section => {
  if (!section.querySelector('.reveal')) section.classList.add('reveal');
});
document.querySelectorAll('.reveal').forEach(element => {
  const parent = element.parentElement;
  if (parent && parent.tagName !== 'MAIN') {
    const siblings = [...parent.children].filter(sibling => sibling.classList.contains('reveal'));
    const index = siblings.indexOf(element);
    element.style.setProperty('--reveal-delay', `${Math.min(index * 80, 320)}ms`);
  }
  revealObserver.observe(element);
});

const servicesSection = document.querySelector('.business-services');
if (servicesSection) {
  const serviceList = servicesSection.querySelector('.business-services-list');
  const serviceRows = [...serviceList.querySelectorAll('.business-service')];
  const preview = servicesSection.querySelector('.business-services-preview');
  const previewImages = [...preview.querySelectorAll('img')];
  let activeService = null;

  const hideServicePreview = () => {
    activeService = null;
    preview.classList.remove('is-visible');
    previewImages.forEach(image => image.classList.remove('is-visible'));
    serviceRows.forEach(row => {
      row.classList.remove('is-active');
      row.setAttribute('aria-pressed', 'false');
    });
  };

  const activateService = row => {
    if (activeService === row) return;

    activeService = row;
    serviceRows.forEach(serviceRow => {
      const isActive = serviceRow === row;
      serviceRow.classList.toggle('is-active', isActive);
      serviceRow.setAttribute('aria-pressed', String(isActive));
    });

    const rowBounds = row.getBoundingClientRect();
    const listBounds = serviceList.getBoundingClientRect();
    serviceList.style.setProperty(
      '--business-service-preview-y',
      `${rowBounds.top - listBounds.top + rowBounds.height / 2}px`
    );

    const visibleImageIndex = previewImages.findIndex(image => image.classList.contains('is-visible'));
    const nextImageIndex = visibleImageIndex === 0 ? 1 : 0;
    const nextImage = previewImages[nextImageIndex];
    const imageSource = row.dataset.previewImage;
    if (nextImage.getAttribute('src') !== imageSource) {
      nextImage.setAttribute('src', imageSource);
    }

    nextImage.classList.add('is-visible');
    if (visibleImageIndex !== -1) {
      previewImages[visibleImageIndex].classList.remove('is-visible');
    }
    preview.classList.add('is-visible');
  };

  serviceRows.forEach(row => {
    row.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') activateService(row);
    });
    row.addEventListener('focus', () => activateService(row));
    row.addEventListener('click', () => activateService(row));
  });

  serviceList.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !serviceList.querySelector(':focus-visible')) {
      hideServicePreview();
    }
  });

  serviceList.addEventListener('focusout', event => {
    if (!serviceList.contains(event.relatedTarget) && !serviceList.matches(':hover')) {
      hideServicePreview();
    }
  });

  servicesSection.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && !serviceList.contains(event.target)) {
      hideServicePreview();
    }
  });
}

const projectsListing = document.querySelector('.projects-listing');
if (projectsListing) {
  const filterForm = projectsListing.querySelector('.projects-filters');
  const projectGrid = projectsListing.querySelector('.projects-grid');
  const projectCards = [...projectGrid.querySelectorAll('.project-card')];
  const emptyState = projectsListing.querySelector('.projects-empty');
  const pagination = projectsListing.querySelector('.projects-pagination');
  const pageSize = 6;
  let currentPage = 1;
  let appliedFilters = { type: '', location: '', area: '' };

  const renderProjects = () => {
    const matchingProjects = projectCards.filter(project => (
      (!appliedFilters.type || project.dataset.type === appliedFilters.type)
      && (!appliedFilters.location || project.dataset.location === appliedFilters.location)
      && (!appliedFilters.area || project.dataset.area === appliedFilters.area)
    ));
    const pageCount = Math.ceil(matchingProjects.length / pageSize);
    currentPage = pageCount ? Math.min(currentPage, pageCount) : 0;
    const firstVisible = (currentPage - 1) * pageSize;
    const visibleProjects = new Set(matchingProjects.slice(firstVisible, firstVisible + pageSize));

    projectCards.forEach(project => {
      project.hidden = !visibleProjects.has(project);
    });
    emptyState.hidden = matchingProjects.length > 0;
    pagination.replaceChildren();

    for (let page = 1; page <= pageCount; page += 1) {
      const pageButton = document.createElement('button');
      pageButton.className = 'projects-page-button button-secondary';
      pageButton.type = 'button';
      pageButton.dataset.page = String(page);
      pageButton.textContent = String(page);
      if (page === currentPage) pageButton.setAttribute('aria-current', 'page');
      pageButton.setAttribute('aria-label', `Page ${page}`);
      pagination.append(pageButton);
    }

    if (pageCount) {
      const nextButton = document.createElement('button');
      nextButton.className = 'projects-page-button projects-page-next button-secondary';
      nextButton.type = 'button';
      nextButton.dataset.action = 'next';
      nextButton.innerHTML = '<i data-lucide="chevron-right" aria-hidden="true"></i>';
      nextButton.setAttribute('aria-label', 'Next page');
      nextButton.disabled = currentPage === pageCount;
      pagination.append(nextButton);
      if (window.lucide) window.lucide.createIcons();
    }
  };

  filterForm.addEventListener('submit', event => {
    event.preventDefault();
    const filters = new FormData(filterForm);
    appliedFilters = {
      type: filters.get('type') || '',
      location: filters.get('location') || '',
      area: filters.get('area') || ''
    };
    currentPage = 1;
    renderProjects();
  });

  pagination.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;

    if (button.dataset.page) {
      currentPage = Number(button.dataset.page);
    } else if (button.dataset.action === 'next') {
      currentPage += 1;
    }

    renderProjects();
    projectGrid.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start'
    });
  });

  renderProjects();
}

const contactMessageForm = document.querySelector('.contact-message-form');
if (contactMessageForm) {
  const formStatus = contactMessageForm.querySelector('.contact-message-status');
  const submitButton = contactMessageForm.querySelector('.contact-message-submit');
  const formFields = [...contactMessageForm.querySelectorAll('input, textarea')];

  formFields.forEach(field => {
    field.addEventListener('input', () => {
      if (field.checkValidity()) field.removeAttribute('aria-invalid');
    });
  });

  contactMessageForm.addEventListener('submit', async event => {
    event.preventDefault();
    formStatus.classList.remove('is-error', 'is-success');

    const invalidFields = formFields.filter(field => field.required && !field.checkValidity());
    invalidFields.forEach(field => field.setAttribute('aria-invalid', 'true'));
    if (invalidFields.length) {
      formStatus.textContent = 'Please complete the required fields and enter a valid email address.';
      formStatus.classList.add('is-error');
      invalidFields[0].focus();
      return;
    }

    const endpoint = contactMessageForm.dataset.endpoint.trim();
    if (!endpoint) {
      const data = new FormData(contactMessageForm);
      const subject = data.get('subject') || 'Website enquiry';
      const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\nPhone: ${data.get('phone')}\n\n${data.get('message')}`;
      window.location.href = `mailto:direction@prconmix.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      formStatus.textContent = 'Your email app has opened with your enquiry. Press send to deliver it, or call +91 98445 57731.';
      formStatus.classList.add('is-success');
      return;
    }

    submitButton.disabled = true;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new FormData(contactMessageForm),
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error(`Contact form request failed with status ${response.status}.`);

      formStatus.textContent = 'Your message has been sent.';
      formStatus.classList.add('is-success');
      contactMessageForm.reset();
      formFields.forEach(field => field.removeAttribute('aria-invalid'));
    } catch (error) {
      console.error('Contact form submission failed:', error);
      formStatus.textContent = 'Your message could not be sent. Please try again or contact us using the details above.';
      formStatus.classList.add('is-error');
    } finally {
      submitButton.disabled = false;
    }
  });
}

const lakeviewGallery = document.querySelector('[data-lakeview-gallery]');
if (lakeviewGallery) {
  const tabs = [...lakeviewGallery.querySelectorAll('[data-gallery-tab]')];
  const panels = [...lakeviewGallery.querySelectorAll('[data-gallery-panel]')];
  const photoButtons = [...lakeviewGallery.querySelectorAll('[data-photo-index]')];
  const photoImages = photoButtons.map(button => button.querySelector('img'));
  const lightbox = document.querySelector('.lakeview-lightbox');
  const lightboxImage = lightbox.querySelector('.lakeview-lightbox-image');
  const lightboxCount = lightbox.querySelector('.lakeview-lightbox-count');
  let activePhotoIndex = 0;

  const activateTab = (tab, moveFocus = false) => {
    tabs.forEach(item => {
      const isActive = item === tab;
      item.classList.toggle('is-active', isActive);
      item.setAttribute('aria-selected', String(isActive));
      item.tabIndex = isActive ? 0 : -1;
    });
    panels.forEach(panel => {
      panel.hidden = panel.dataset.galleryPanel !== tab.dataset.galleryTab;
    });
    if (moveFocus) tab.focus();
  };

  const showPhoto = index => {
    activePhotoIndex = (index + photoImages.length) % photoImages.length;
    const image = photoImages[activePhotoIndex];
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightboxCount.textContent = `${activePhotoIndex + 1} / ${photoImages.length}`;
  };

  const openPhoto = index => {
    showPhoto(index);
    if (!lightbox.open) lightbox.showModal();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', event => {
      let nextIndex;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = tabs.length - 1;
      if (nextIndex === undefined) return;
      event.preventDefault();
      activateTab(tabs[nextIndex], true);
    });
  });

  photoButtons.forEach(button => {
    button.addEventListener('click', () => openPhoto(Number(button.dataset.photoIndex)));
  });

  lakeviewGallery.querySelector('[data-open-gallery]').addEventListener('click', () => openPhoto(0));
  lightbox.querySelector('.lakeview-lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.querySelector('.lakeview-lightbox-previous').addEventListener('click', () => {
    showPhoto(activePhotoIndex - 1);
  });
  lightbox.querySelector('.lakeview-lightbox-next').addEventListener('click', () => {
    showPhoto(activePhotoIndex + 1);
  });
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      lightbox.close();
      return;
    }
    if (event.key === 'ArrowLeft') showPhoto(activePhotoIndex - 1);
    if (event.key === 'ArrowRight') showPhoto(activePhotoIndex + 1);
  });
}

  const backToTop = document.getElementById("backToTop");

  window.addEventListener("scroll", () => {
    if (window.scrollY > 400) {
      backToTop.classList.add("show");
    } else {
      backToTop.classList.remove("show");
    }
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  });