(() => {
  'use strict';

  // Reference contact placeholders. Replace these with verified details before publication.
  const contact = {
    phone: '+91 7572955757',
    email: 'fractobiterealty@gmail.com',
  };

  const slides = [
    'Contemporary glass-front villa with a reflecting pool at dusk',
    'White two-story villa beside a pool at sunset',
    'Contemporary villa with golden interior lighting at twilight',
    'Dark stone villa and a swimming pool at dusk',
  ];

  const nav = document.querySelector('.site-nav');
  const menu = document.querySelector('.menu-button');
  const mobileNav = window.matchMedia('(max-width: 900px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(window.location.search);

  function initializeContactLinks() {
    document.querySelectorAll('[data-phone]').forEach((link) => {
      link.href = `tel:${contact.phone.replace(/\s/g, '')}`;
      if (link.hasAttribute('data-contact-text')) {
        const value = link.querySelector('[data-contact-value]') ?? link.querySelector('span');
        value.textContent = contact.phone;
      }
    });
    document.querySelectorAll('[data-email]').forEach((link) => {
      link.href = `mailto:${contact.email}`;
      const value = link.querySelector('[data-contact-value]') ?? link.querySelector('span');
      value.textContent = contact.email;
    });
  }

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    nav.inert = mobileNav.matches && !open;
  }

  function initializeMobileNavigation() {
    const header = menu.closest('.site-header');
    const isOpen = () => menu.getAttribute('aria-expanded') === 'true';
    header.classList.add('has-nav-controller');
    header.classList.toggle('is-scrolled', window.scrollY > 0);
    if ('IntersectionObserver' in window) {
      const marker = document.createElement('div');
      marker.className = 'header-scroll-marker';
      marker.setAttribute('aria-hidden', 'true');
      header.before(marker);
      new IntersectionObserver(([entry]) => {
        header.classList.toggle('is-scrolled', entry.intersectionRatio < 1);
      }, { threshold: 1 }).observe(marker);
    }
    setMenu(false);
    menu.addEventListener('click', (event) => {
      const open = !isOpen();
      setMenu(open);
      if (open && mobileNav.matches && event.detail === 0) {
        nav.querySelector('a')?.focus({ preventScroll: true });
      }
    });
    nav.addEventListener('click', (event) => {
      if (!mobileNav.matches || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('pointerdown', (event) => {
      if (mobileNav.matches && isOpen() && !nav.contains(event.target) && !menu.contains(event.target)) {
        setMenu(false);
      }
    });
    document.addEventListener('focusin', (event) => {
      if (mobileNav.matches && isOpen() && !header.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        setMenu(false);
        menu.focus();
      }
    });
    mobileNav.addEventListener('change', () => setMenu(false));
    window.addEventListener('pagehide', () => setMenu(false));
  }

  function prefetchNavigationOnIntent() {
    const connection = navigator.connection;
    if (!HTMLScriptElement.supports?.('speculationrules') || connection?.saveData ||
        ['slow-2g', '2g', '3g'].includes(connection?.effectiveType)) return;
    const rules = document.createElement('script');
    rules.type = 'speculationrules';
    rules.textContent = JSON.stringify({
      prefetch: [{
        source: 'document',
        where: { selector_matches: '.site-nav a:not([aria-current="page"])' },
        eagerness: 'moderate',
      }],
    });
    document.head.append(rules);
  }

  function observeCarouselVisibility(element, onChange, threshold = .15) {
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(([entry]) => {
      onChange(entry.isIntersecting && entry.intersectionRatio >= threshold);
    }, { threshold }).observe(element);
  }

  function initializeHeroSlider() {
    const image = document.querySelector('.hero-image');
    if (!image) return;
    const initialPhoto = { src: image.getAttribute('src'), srcset: image.srcset, sizes: image.sizes };
    const indicators = [...document.querySelectorAll('.hero-dots [aria-pressed]')];
    const autoplay = document.querySelector('.hero-autoplay');
    const slideInterval = 2500;
    let activeSlide = 0;
    let requestedSlide = 0;
    let requestId = 0;
    let timer;
    let paused = false;
    let visible = false;
    let outgoing;

    const canAutoplay = () => visible && !paused && !reducedMotion.matches && !document.hidden;

    function scheduleSlide() {
      clearTimeout(timer);
      if (!canAutoplay()) return;

      timer = setTimeout(() => {
        const next = (requestedSlide + 1) % indicators.length;
        showSlide(next, true);
      }, slideInterval);
    }

    async function showSlide(index, automatic = false) {
      clearTimeout(timer);
      const currentRequest = ++requestId;
      requestedSlide = index;
      try {
        if (index === activeSlide) return;

        const incoming = new Image();
        incoming.fetchPriority = automatic ? 'low' : 'auto';
        if (index === 0) {
          incoming.sizes = initialPhoto.sizes;
          incoming.srcset = initialPhoto.srcset;
        }
        incoming.src = index === 0 ? initialPhoto.src : `assets/hero/villa-${index + 1}.webp`;
        await incoming.decode();
        if (currentRequest !== requestId) return;
        if (automatic && !canAutoplay()) {
          requestedSlide = activeSlide;
          return;
        }

        outgoing?.remove();
        if (!reducedMotion.matches) {
          const previous = image.cloneNode();
          previous.classList.add('hero-image--outgoing');
          previous.removeAttribute('fetchpriority');
          previous.alt = '';
          previous.setAttribute('aria-hidden', 'true');
          image.after(previous);
          outgoing = previous;
          previous.addEventListener('animationend', () => previous.remove(), { once: true });
        }

        if (index === 0) {
          image.srcset = incoming.srcset;
          image.sizes = incoming.sizes;
          image.src = incoming.src;
        } else {
          image.removeAttribute('srcset');
          image.removeAttribute('sizes');
          image.src = incoming.src;
        }
        image.alt = slides[index];
        activeSlide = index;
        indicators.forEach((item, position) => item.setAttribute('aria-pressed', String(position === index)));
      } catch {
        // Keep the current slide if an image fails to load.
      } finally {
        if (currentRequest === requestId) scheduleSlide();
      }
    }

    function updateAutoplay() {
      autoplay.hidden = reducedMotion.matches;
      autoplay.textContent = paused ? '▶' : 'Ⅱ';
      autoplay.setAttribute('aria-label', paused ? 'Play automatic villa photos' : 'Pause automatic villa photos');
      if (reducedMotion.matches) outgoing?.remove();
      scheduleSlide();
    }

    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', () => showSlide(index));
    });
    autoplay.addEventListener('click', () => {
      paused = !paused;
      updateAutoplay();
    });
    reducedMotion.addEventListener('change', updateAutoplay);
    document.addEventListener('visibilitychange', scheduleSlide);
    window.addEventListener('pagehide', () => clearTimeout(timer));
    window.addEventListener('pageshow', scheduleSlide);
    observeCarouselVisibility(image.parentElement, (inView) => {
      visible = inView;
      scheduleSlide();
    });
    updateAutoplay();
  }

  function initializeCatalogCarousel() {
    const carousel = document.querySelector('.catalog-hero, .project-carousel');
    if (!carousel) return;

    const projectHero = carousel.classList.contains('project-carousel');
    const projectMobile = projectHero ? window.matchMedia('(max-width: 767px)') : null;
    const photos = [...carousel.querySelectorAll('.catalog-slide')];
    if (photos.length < 2) return;
    const indicators = [...carousel.querySelectorAll('[data-slide]')];
    const autoplay = carousel.querySelector('.catalog-autoplay');
    let current = 0;
    let requestId = 0;
    let target = 0;
    let timer;
    let paused = false;
    let hovering = false;
    let visible = false;
    let touchStart;
    let pageActive = true;

    function prepare(index, automatic) {
      const photo = photos[index];
      if (!photo.hasAttribute('src')) {
        photo.fetchPriority = automatic ? 'low' : 'auto';
        if (photo.dataset.sizes) photo.sizes = photo.dataset.sizes;
        if (photo.dataset.srcset) photo.srcset = photo.dataset.srcset;
        photo.src = photo.dataset.src;
      }
      return photo.decode();
    }

    function nextIndex(index, step = 1) {
      return (index + step + photos.length) % photos.length;
    }

    const canAutoplay = () => pageActive && visible && !paused && !hovering && !touchStart &&
      !carousel.matches(':focus-within') && !document.hidden && !reducedMotion.matches;

    function schedule() {
      clearTimeout(timer);
      const interval = !projectHero || projectMobile.matches ? 2500 : 2000;
      if (canAutoplay()) timer = setTimeout(() => show(nextIndex(target), true), interval);
    }

    async function show(index, automatic = false) {
      clearTimeout(timer);
      const request = ++requestId;
      target = index;
      try {
        await prepare(index, automatic);
        if (request !== requestId) return;
        if (automatic && !canAutoplay()) {
          target = current;
          return;
        }

        if (index !== current) {
          carousel.querySelector('.catalog-slide.is-previous')?.classList.remove('is-previous');
          photos[current].classList.remove('is-current', 'is-entering');
          if (!reducedMotion.matches) {
            photos[current].classList.add('is-previous');
            photos[index].classList.add('is-entering');
          }
        }
        indicators[current]?.setAttribute('aria-pressed', 'false');
        photos[current].setAttribute('aria-hidden', 'true');
        photos[index].classList.add('is-current');
        photos[index].removeAttribute('aria-hidden');
        indicators[index]?.setAttribute('aria-pressed', 'true');
        current = index;
      } catch {
        // Keep the current photo visible if the requested photo fails.
      } finally {
        if (request === requestId) schedule();
      }
    }

    function updateAutoplay() {
      if (autoplay) {
        autoplay.hidden = reducedMotion.matches;
        autoplay.textContent = paused ? '▶' : 'Ⅱ';
        autoplay.setAttribute('aria-label', paused ? 'Play automatic property photos' : 'Pause automatic property photos');
      }
      if (reducedMotion.matches) {
        carousel.querySelector('.catalog-slide.is-previous')?.classList.remove('is-previous');
        photos[current].classList.remove('is-entering');
      }
      schedule();
    }

    photos.forEach((photo) => {
      photo.addEventListener('animationend', (event) => {
        if (event.animationName !== 'motion-fade' || !photo.classList.contains('is-current')) return;
        photo.classList.remove('is-entering');
        carousel.querySelector('.catalog-slide.is-previous')?.classList.remove('is-previous');
      });
    });

    indicators.forEach((button, index) => button.addEventListener('click', () => show(index)));
    autoplay?.addEventListener('click', () => {
      paused = !paused;
      updateAutoplay();
    });

    carousel.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') hovering = true;
      schedule();
    });
    carousel.addEventListener('pointerleave', () => {
      hovering = false;
      schedule();
    });
    carousel.addEventListener('focusin', schedule);
    carousel.addEventListener('focusout', () => queueMicrotask(schedule));
    carousel.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch' || !event.isPrimary || event.target.closest('button')) return;
      touchStart = { x: event.clientX, y: event.clientY };
      schedule();
    });
    carousel.addEventListener('pointerup', (event) => {
      if (!touchStart || !event.isPrimary) return;
      const dx = event.clientX - touchStart.x;
      const dy = event.clientY - touchStart.y;
      touchStart = undefined;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) show(nextIndex(target, dx < 0 ? 1 : -1));
      else schedule();
    });
    carousel.addEventListener('pointercancel', () => {
      touchStart = undefined;
      schedule();
    });

    reducedMotion.addEventListener('change', updateAutoplay);
    projectMobile?.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    window.addEventListener('pagehide', () => {
      if (projectMobile?.matches) {
        pageActive = false;
        requestId += 1;
        target = current;
        touchStart = undefined;
      }
      clearTimeout(timer);
    });
    window.addEventListener('pageshow', () => {
      pageActive = true;
      schedule();
    });
    observeCarouselVisibility(carousel.querySelector('.catalog-hero-images'), (inView) => {
      visible = inView;
      schedule();
    });
    const controls = carousel.querySelector('.catalog-carousel-controls');
    if (controls) controls.hidden = false;
    updateAutoplay();
  }

  function initializePropertySearch() {
    const search = document.querySelector('#property-search');
    if (!search) return;

    const tabs = [...search.querySelectorAll('[data-type]')];
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        search.elements.type.value = tab.dataset.type;
        tabs.forEach((item) => item.setAttribute('aria-pressed', String(item === tab)));
      });
    });
  }

  function initializeHomepageProjects() {
    const track = document.querySelector('#property-cards');
    if (!track) return;
    const dots = document.querySelector('.property-dots');
    const ids = ['balaji-upvan', 'balaji-upvan-5-star-villa', 'aakruti-green'];
    const originals = ids.map((id) => {
      const project = propertyProjects[id];
      const url = projectDetailUrl(id);
      const card = document.createElement('article');
      card.className = 'property-card property-premium-card';
      const imageLink = document.createElement('a');
      imageLink.className = 'property-card-image-link property-premium-card__media';
      imageLink.href = url;
      imageLink.setAttribute('aria-label', `View Project: ${project.name}`);
      const image = document.createElement('img');
      image.className = 'property-image';
      image.alt = project.cardImage?.alt || '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.width = 836;
      image.height = 470;
      if (project.cardImage) {
        setProjectPhotoSource(image, project.cardImage.src, '(max-width: 767px) 600px, 33vw');
        imageLink.append(image);
      } else {
        imageLink.classList.add('catalog-image-pending');
        imageLink.textContent = 'Project image pending';
      }
      const body = document.createElement('div');
      body.className = 'property-card-content property-premium-card__content';
      const title = document.createElement('h3');
      const titleLink = document.createElement('a');
      titleLink.href = url;
      titleLink.textContent = project.name;
      title.append(titleLink);
      const location = document.createElement('p');
      location.className = 'property-card-location';
      location.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#icon-pin"/></svg>';
      location.append(document.createTextNode(project.location || 'Location to be confirmed'));
      const note = document.createElement('p');
      note.className = 'property-card-note property-premium-card__badge';
      note.textContent = project.cardImage ? 'Illustrative image' : 'Project image pending';
      const action = document.createElement('a');
      action.className = 'button property-premium-card__action';
      action.href = url;
      action.textContent = 'View Project';
      body.append(title, location, note, action);
      card.append(imageLink, body);
      return card;
    });
    track.replaceChildren(...originals);

    initializeSnapCarousel(track, dots, originals, 2000, 'h3');
  }

  function selectFromUrl(select, name) {
    const value = params.get(name);
    if ([...select.options].some((option) => option.value === value)) select.value = value;
    return select.value;
  }

  function catalogCard(template, id, project, sizes = '(max-width: 767px) 660px, (max-width: 1023px) 50vw, 33vw') {
    const card = template.content.firstElementChild.cloneNode(true);
    const link = card.querySelector('a');
    link.href = projectDetailUrl(id);
    link.setAttribute('aria-label', `View Project: ${project.name}`);
    card.querySelector('h2, h3, h4').textContent = project.name;
    card.querySelector('[data-card-location]').textContent = project.cardLocation || project.location
      || (project.isDemo ? 'Location unspecified' : 'Location to be confirmed');
    card.querySelector('[data-card-type]').textContent = project.cardSummary || project.propertyType || 'Property type to be confirmed';

    const preferredImage = project.cardImage ?? project.heroImages?.[0];
    const image = !SHOW_DEMO_PROJECT_DETAILS && preferredImage?.illustrative ? undefined : preferredImage;
    const photo = card.querySelector('img');
    const note = card.querySelector('[data-card-image-note]');
    note.hidden = Boolean(!project.isDemo && image && !image.illustrative);
    note.textContent = project.isDemo ? 'Demo Project' : image ? 'Illustrative image' : 'Project image pending';
    if (image) {
      setProjectPhotoSource(photo, image.src, sizes);
      photo.alt = image.alt;
    } else {
      photo.parentElement.classList.add('catalog-image-pending');
      photo.remove();
    }
    return card;
  }

  function initializeDholeraListings() {
    const template = document.querySelector('#dholera-project-card');
    if (!template) return;
    const ids = ['dholera-greenfield-plots', 'dholera-industrial-park', 'dholera-premium-villa-plots'];
    const cards = ids.map((id) => {
      const project = propertyProjects[id];
      const card = template.content.firstElementChild.cloneNode(true);
      const url = projectDetailUrl(id);
      const imageLink = card.querySelector('.dholera-project-image-link');
      imageLink.href = url;
      imageLink.setAttribute('aria-label', `View Project: ${project.name}`);
      const image = card.querySelector('img');
      setProjectPhotoSource(image, project.cardImage.src, '(max-width: 767px) 660px, 33vw');
      image.alt = project.cardImage.alt;
      card.querySelector('.dholera-project-type').textContent = project.propertyType;
      const titleLink = card.querySelector('.dholera-project-title-link');
      titleLink.href = url;
      titleLink.textContent = project.name;
      card.querySelector('.dholera-project-location span').textContent = project.location;
      card.querySelector('.dholera-project-description').textContent = project.description;
      card.querySelector('.dholera-project-action').href = url;
      return card;
    });
    document.querySelector('#dholera-listings').replaceChildren(...cards);
  }

  function initializeCatalog() {
    const form = document.querySelector('#catalog-filters');
    if (!form) return;

    form.querySelector('.filter-clear').addEventListener('click', () => {
      window.location.assign(form.action);
    });

    const type = selectFromUrl(form.elements.type, 'type');
    const location = selectFromUrl(form.elements.location, 'location');
    const market = location && location !== 'Across Gujarat' ? location : '';
    const categories = { Plot: 'plots', Villa: 'villas', Studio: 'studios' };
    const projects = Object.entries(propertyProjects).filter(([, project]) =>
      project.name && project.category !== 'residential' && (SHOW_DEMO_PROJECT_DETAILS || !project.isDemo));
    const featured = document.querySelector('#featured-projects');
    const featuredTemplate = document.querySelector('#featured-card-template');
    const offerTemplate = document.querySelector('#offer-card-template');
    const highlights = type || market ? [] : projects.filter(([, project]) => project.featured);
    featured.hidden = !highlights.length;
    featured.querySelector('.property-directory').append(...highlights.map(([id, project]) => (
      catalogCard(featuredTemplate, id, project)
    )));

    let count = 0;
    document.querySelectorAll('[data-offer-type]').forEach((section) => {
      const offerType = section.dataset.offerType;
      section.hidden = Boolean(type && offerType !== type);
      if (section.hidden) return;

      const matches = projects.filter(([, project]) => project.category === categories[offerType]
        && (!market || project.location === market));
      const grid = section.querySelector('.offer-grid');
      count += matches.length;
      if (matches.length) {
        grid.append(...matches.map(([id, project]) => catalogCard(offerTemplate, id, project)));
      } else {
        const empty = document.createElement('p');
        const label = section.querySelector('.eyebrow').textContent.trim();
        empty.className = 'page-panel catalog-category-empty';
        empty.textContent = `No verified projects in ${label}${market ? ` for ${market}` : ''} are currently listed.`;
        grid.hidden = true;
        grid.after(empty);
      }

      if (location) {
        const viewAll = section.querySelector('.offer-view-all');
        const url = new URL(viewAll.href);
        url.searchParams.set('location', location);
        viewAll.href = url.href;
      }
    });

    if (type || location) {
      document.querySelector('#catalog-status').textContent =
        `${count} ${count === 1 ? 'project' : 'projects'}${location ? ` for ${location}` : ''}`;
    }
    const enquiry = document.querySelector('[data-catalog-enquiry]');
    const url = new URL(enquiry.href);
    if (type) url.searchParams.set('type', type);
    if (location) url.searchParams.set('location', location);
    enquiry.href = url.href;
  }

  function initializePropertyCollection() {
    const collection = document.querySelector('[data-property-collection]');
    if (!collection) return;

    const categories = {
      plots: ['plot', 'plots', 'land', 'plots and land'],
      villas: ['villa', 'villas', 'luxury villa', 'luxury villas'],
      studios: ['studio', 'studios', 'studio apartment', 'studio apartments'],
    };
    const normalize = (value) => String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
    const categoryNames = categories[collection.dataset.propertyCollection];
    const projects = Object.entries(propertyProjects).filter(([, project]) =>
      project.name && (SHOW_DEMO_PROJECT_DETAILS || !project.isDemo) &&
      categoryNames.includes(normalize(project.category).replaceAll('&', 'and')));
    const collator = new Intl.Collator('en-IN', { sensitivity: 'base', numeric: true });
    const form = collection.querySelector('form');
    const { q: search, location: locationField, sort: sortField } = form.elements;
    const locations = [...new Set(projects.map(([, project]) => project.location?.trim()).filter(Boolean))];
    locations.sort(collator.compare).forEach((location) => locationField.add(new Option(location)));
    search.value = params.get('q')?.trim().slice(0, search.maxLength) ?? '';
    const location = selectFromUrl(locationField, 'location');
    const sort = selectFromUrl(sortField, 'sort');
    const terms = normalize(search.value).split(' ').filter(Boolean);
    const filtersActive = Boolean(terms.length || location || sort !== 'latest');

    const matches = projects.filter(([, project]) => {
      if (location && project.location?.trim() !== location) return false;
      const searchable = normalize([project.name, project.location, project.propertyType, project.description, project.developer].join(' '));
      return terms.every((term) => searchable.includes(term));
    });
    const date = (project) => Date.parse(project.publishedAt) || Date.parse(project.createdAt) || 0;
    matches.sort(([, a], [, b]) => {
      if (sort === 'name-asc') return collator.compare(a.name, b.name);
      if (sort === 'name-desc') return collator.compare(b.name, a.name);
      return date(b) - date(a);
    });

    const template = document.createElement('template');
    template.innerHTML = `
      <article class="property-premium-card">
        <a class="catalog-project-link">
          <div class="property-premium-card__media">
            <img alt="" loading="lazy" decoding="async">
            <span data-card-image-note hidden></span>
          </div>
          <div class="property-premium-card__content">
            <h2></h2>
            <p class="collection-project-details">
              <span data-collection-location><svg class="icon" aria-hidden="true"><use href="#icon-pin"/></svg> <span data-card-location></span></span>
              <span data-card-type></span>
            </p>
            <span class="button property-premium-card__action">View Project</span>
          </div>
        </a>
      </article>`;
    const grid = collection.querySelector('.collection-grid');
    const pagination = collection.querySelector('.collection-pagination');
    const empty = collection.querySelector('.collection-empty');
    const status = collection.querySelector('.collection-status');
    collection.querySelector('.collection-reset').hidden = !filtersActive;
    empty.hidden = matches.length > 0;
    if (!projects.length) empty.textContent = 'No projects are currently listed in this collection.';
    status.hidden = !filtersActive || matches.length === 0;
    status.textContent = `${matches.length} ${matches.length === 1 ? 'project' : 'projects'} found`;

    const mobile = window.matchMedia('(max-width: 767px)');
    const requestedPage = Math.max(1, Number(params.get('page')) || 1);
    function renderPage() {
      const pageSize = mobile.matches ? 6 : 9;
      const pageCount = Math.ceil(matches.length / pageSize);
      const page = Math.min(Math.floor(requestedPage), Math.max(1, pageCount));
      const start = (page - 1) * pageSize;
      grid.replaceChildren(...matches.slice(start, start + pageSize).map(([id, project], index) => {
        const card = catalogCard(template, id, project, '(max-width: 767px) 560px, (max-width: 1023px) 50vw, 33vw');
        card.querySelector('[data-collection-location]').hidden = !project.location?.trim();
        card.querySelector('[data-card-type]').hidden = !project.cardSummary && !project.propertyType;
        if (index < (mobile.matches ? 1 : 3)) card.querySelector('img')?.removeAttribute('loading');
        return card;
      }));

      pagination.hidden = pageCount <= 1;
      pagination.replaceChildren();
      if (pageCount <= 1) return;

      const filters = new URLSearchParams();
      if (search.value) filters.set('q', search.value);
      if (location) filters.set('location', location);
      if (sort !== 'latest') filters.set('sort', sort);
      const addLink = (target, text, label, direction = false) => {
        const link = document.createElement('a');
        const query = new URLSearchParams(filters);
        if (target > 1) query.set('page', target);
        link.href = `${query.size ? `?${query}` : form.getAttribute('action')}#collection-results`;
        link.textContent = text;
        link.setAttribute('aria-label', label);
        if (direction) link.className = 'collection-page-direction';
        else if (target === page) link.setAttribute('aria-current', 'page');
        pagination.append(link);
      };
      if (page > 1) addLink(page - 1, '← Previous', 'Previous page', true);
      for (let target = 1; target <= pageCount; target += 1) addLink(target, target, `Page ${target}`);
      if (page < pageCount) addLink(page + 1, 'Next →', 'Next page', true);
    }

    renderPage();
    if (matches.length > 6) mobile.addEventListener('change', renderPage);
  }

  function initializeMobilePropertySliders() {
    const tracks = document.querySelectorAll('.property-page :is(.property-directory, .offer-grid), .dholera-page #dholera-listings, .project-similar #project-related');
    if (!tracks.length || !('IntersectionObserver' in window)) return;

    const mobile = window.matchMedia('(max-width: 767px)');

    tracks.forEach((track, index) => {
      if (track.id === 'project-related' && track.childElementCount < 2) return;
      const isDholera = Boolean(track.closest('.dholera-page'));
      const config = { interval: isDholera ? 1000 : 3000, transitionDuration: isDholera ? 400 : 450 };
      const slider = document.createElement('div');
      const viewport = document.createElement('div');
      const dots = document.createElement('div');
      const heading = track.closest('section').getAttribute('aria-labelledby');
      slider.className = isDholera ? `property-slider dholera-slider${track.id === 'dholera-listings' ? ' investment-slider' : ''}` : 'property-slider';
      viewport.className = 'property-slider-viewport';
      dots.className = 'property-slider-dots';
      dots.setAttribute('role', 'group');
      dots.setAttribute('aria-label', 'Choose a property card');
      track.id ||= `property-slides-${index + 1}`;
      dots.hidden = true;
      slider.style.setProperty('--slide-duration', `${config.transitionDuration}ms`);
      track.before(slider);
      viewport.append(track);
      slider.append(viewport, dots);

      let cards = [];
      let active = 0;
      let position = 0;
      let inView = false;
      let timer;
      let transitionTimer;
      let gesture;
      let dragged = false;
      let hovered = false;
      let swipeFrame;

      function schedule() {
        clearTimeout(timer);
        if (!mobile.matches || cards.length < 2 || !inView || hovered
          || gesture || slider.matches(':has(:focus-visible)') || document.hidden || reducedMotion.matches) return;
        timer = setTimeout(() => move(position + 1), config.interval);
      }

      function show(positionToShow) {
        position = positionToShow;
        track.style.setProperty('--slide-position', position);
      }

      function settle() {
        clearTimeout(transitionTimer);
        cancelAnimationFrame(swipeFrame);
        swipeFrame = undefined;
        track.classList.remove('is-sliding');
        track.style.removeProperty('--swipe-offset');
        // Rebase a wraparound on the matching real card before the next move.
        if (cards.length > 1) show(active + 1);
      }

      function markActive() {
        cards.forEach((card, i) => { card.inert = i !== active; });
        [...dots.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
      }

      function move(next) {
        if (cards.length < 2) return;
        clearTimeout(transitionTimer);
        active = (next + cards.length - 1) % cards.length;
        markActive();
        if (reducedMotion.matches) {
          settle();
        } else {
          track.classList.add('is-sliding');
          track.style.removeProperty('--swipe-offset');
          show(next);
          transitionTimer = setTimeout(settle, config.transitionDuration + 75);
        }
        schedule();
      }

      function copyCard(card) {
        const copy = card.cloneNode(true);
        copy.dataset.slideCopy = '';
        copy.removeAttribute('id');
        copy.querySelectorAll('[id]').forEach((child) => child.removeAttribute('id'));
        copy.inert = true;
        copy.setAttribute('aria-hidden', 'true');
        copy.classList.remove('motion-reveal');
        return copy;
      }

      function refresh() {
        const previous = cards[active];
        cards.forEach((card) => { card.inert = false; });
        track.querySelectorAll(':scope > [data-slide-copy]').forEach((copy) => copy.remove());
        cards = [...track.children].filter((card) => !card.hidden);
        active = Math.max(0, cards.indexOf(previous));
        gesture = undefined;
        dragged = false;
        cancelAnimationFrame(swipeFrame);
        swipeFrame = undefined;
        track.style.removeProperty('--swipe-offset');
        track.classList.remove('is-sliding');
        clearTimeout(transitionTimer);

        const enabled = mobile.matches && cards.length > 1;
        slider.classList.toggle('is-mobile-slider', enabled);
        dots.hidden = !enabled;
        if (!enabled) {
          slider.removeAttribute('role');
          slider.removeAttribute('aria-roledescription');
          slider.removeAttribute('aria-labelledby');
          schedule();
          return;
        }

        slider.setAttribute('role', 'group');
        slider.setAttribute('aria-roledescription', 'carousel');
        if (heading) slider.setAttribute('aria-labelledby', heading);
        // Inert copies let the first and last cards slide straight into one another.
        track.prepend(copyCard(cards.at(-1)));
        track.append(copyCard(cards[0]));
        dots.replaceChildren(...cards.map((card, i) => {
          const button = document.createElement('button');
          const title = card.querySelector('h2, h3, h4')?.textContent.trim();
          button.type = 'button';
          button.setAttribute('aria-controls', track.id);
          button.setAttribute('aria-label', title ? `Show ${title}` : `Show card ${i + 1}`);
          button.addEventListener('click', () => move(i + 1));
          return button;
        }));
        show(active + 1);
        markActive();
        schedule();
      }

      track.addEventListener('transitionend', (event) => {
        if (event.target === track && event.propertyName === 'transform') settle();
      });
      dots.addEventListener('pointerdown', () => clearTimeout(timer));
      dots.addEventListener('pointerup', schedule);
      dots.addEventListener('pointercancel', schedule);
      slider.addEventListener('focusin', schedule);
      slider.addEventListener('focusout', () => queueMicrotask(schedule));
      slider.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        hovered = true;
        schedule();
      });
      slider.addEventListener('pointerleave', (event) => {
        if (event.pointerType !== 'mouse') return;
        hovered = false;
        schedule();
      });

      viewport.addEventListener('pointerdown', (event) => {
        dragged = false;
        if (!mobile.matches || cards.length < 2 || !event.isPrimary || event.pointerType === 'mouse') return;
        gesture = { x: event.clientX, y: event.clientY, width: viewport.clientWidth };
        schedule();
      }, { passive: true });
      viewport.addEventListener('pointermove', (event) => {
        if (!gesture || !event.isPrimary) return;
        const dx = event.clientX - gesture.x;
        const dy = event.clientY - gesture.y;
        if (!dragged && (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(dy))) return;
        if (!dragged) settle();
        dragged = true;
        if (!reducedMotion.matches) {
          gesture.offset = Math.max(-gesture.width, Math.min(dx, gesture.width));
          swipeFrame ??= requestAnimationFrame(() => {
            swipeFrame = undefined;
            if (gesture) track.style.setProperty('--swipe-offset', `${gesture.offset}px`);
          });
        }
      }, { passive: true });
      function finishGesture(event) {
        if (!gesture || !event.isPrimary) return;
        const dx = event.clientX - gesture.x;
        gesture = undefined;
        cancelAnimationFrame(swipeFrame);
        swipeFrame = undefined;
        if (dragged) {
          const step = event.type === 'pointerup' && Math.abs(dx) >= 42 ? Math.sign(-dx) : 0;
          move(position + step);
        } else schedule();
      }
      viewport.addEventListener('pointerup', finishGesture);
      viewport.addEventListener('pointercancel', finishGesture);
      viewport.addEventListener('click', (event) => {
        if (!dragged || event.detail === 0) return;
        dragged = false;
        event.preventDefault();
        event.stopPropagation();
      }, true);

      observeCarouselVisibility(viewport, (visible) => {
        inView = visible;
        schedule();
      }, .4);
      new MutationObserver((changes) => {
        if (changes.some(({ target, type, addedNodes, removedNodes }) => {
          if (type === 'attributes') return target.parentElement === track && !target.hasAttribute('data-slide-copy');
          return target === track && [...addedNodes, ...removedNodes].some((node) =>
            node instanceof Element && !node.hasAttribute('data-slide-copy'));
        })) refresh();
      }).observe(track, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
      mobile.addEventListener('change', refresh);
      reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches && slider.classList.contains('is-mobile-slider')) settle();
        schedule();
      });
      document.addEventListener('visibilitychange', schedule);
      window.addEventListener('pagehide', () => {
        clearTimeout(timer);
        gesture = undefined;
        if (slider.classList.contains('is-mobile-slider')) settle();
      });
      window.addEventListener('pageshow', schedule);
      refresh();
    });
  }

  function initializeLocations() {
    const directory = document.querySelector('.market-directory');
    if (!directory) return;
    const entries = [...directory.querySelectorAll('[data-market]')];

    function openLinkedMarket() {
      const hash = window.location.hash;
      const market = entries.find((entry) => hash
        ? `#${entry.id}` === hash
        : entry.dataset.market === params.get('location'));
      if (market) market.open = true;
    }

    openLinkedMarket();
    window.addEventListener('hashchange', openLinkedMarket);
    document.querySelector('.market-highlight-grid').addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (link?.hash === window.location.hash) openLinkedMarket();
    });
  }

  function initializeInsights() {
    const filters = document.querySelector('#guide-filters');
    if (!filters) return;
    const search = filters.querySelector('[name="query"]');
    const topic = filters.querySelector('[name="topic"]');
    const guides = [...document.querySelectorAll('[data-topic]')].map((card) => ({
      card,
      text: [card.dataset.topic, card.querySelector('h3').textContent, card.querySelector('details p').textContent].join(' ').toLowerCase(),
    }));
    const status = document.querySelector('#guide-status');

    function filterGuides() {
      const query = search.value.trim().toLowerCase();
      const terms = query ? query.split(/\s+/) : [];
      let matches = 0;
      guides.forEach(({ card, text }) => {
        const matchesTopic = !topic.value || card.dataset.topic === topic.value;
        card.hidden = !matchesTopic || !terms.every((term) => text.includes(term));
        if (!card.hidden) matches += 1;
      });
      if (!query && !topic.value) status.textContent = '';
      else if (matches) status.textContent = `${matches} ${matches === 1 ? 'guide' : 'guides'}`;
      else status.textContent = 'No guides found. Try another search or topic.';
    }

    search.addEventListener('input', filterGuides);
    topic.addEventListener('change', filterGuides);
    filterGuides();
  }

  function initializeEnquiry() {
    const form = document.querySelector('#enquiry-form');
    if (!form || form.parentElement.closest('[hidden]')) return;

    const projectName = form.dataset.projectName;
    if (!projectName) {
      selectFromUrl(form.elements.type, 'type');
      selectFromUrl(form.elements.location, 'location');
      if (form.elements.location.value === 'Dholera' && params.get('intent') === 'site-visit') {
        form.elements.requirements.value = 'I would like to request a Dholera site visit.';
      }
    }
    const project = params.get('project');
    if (project && Object.values(propertyProjects).some((record) =>
      !record.isDemo && (record.name || record.developer) === project)) {
      form.elements.requirements.value = `I would like to enquire about ${project}.`;
    }
    const result = document.querySelector('#enquiry-result');
    const status = document.querySelector('#enquiry-status');
    const draft = document.querySelector('#enquiry-draft');

    const phone = form.elements.phone;
    phone.addEventListener('input', () => phone.setCustomValidity(''));
    form.addEventListener('input', () => { result.hidden = true; });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const formattedPhone = phone.value.trim();
      const phoneShape = formattedPhone.replace(/[ .-]/g, '');
      const digits = phoneShape.replace(/[^0-9]/g, '');
      if (!/^\+?(?:[0-9]|\([0-9]{1,5}\))+$/.test(phoneShape) || digits.length < 7 || digits.length > 15) {
        phone.setCustomValidity('Enter a valid phone number with 7 to 15 digits.');
        phone.reportValidity();
        return;
      }
      const fields = form.elements;
      const body = [
        `Name: ${fields.name.value.trim()}`,
        `Phone: ${formattedPhone}`,
        `Email: ${fields.email.value.trim()}`,
      ];
      if (projectName) {
        body.unshift(`Project: ${projectName}`);
        if ('demoProject' in form.dataset) body.push('Context: Illustrative project preview');
        if (fields.requirement.value) body.push(`Requirement: ${fields.requirement.value}`);
        if (fields.type?.value) body.push(`Property type: ${fields.type.selectedOptions[0].textContent.trim()}`);
        if (fields.location?.value) body.push(`Preferred location: ${fields.location.value}`);
      } else {
        body.push(
          `Property type: ${fields.type.selectedOptions[0].textContent.trim()}`,
          `Preferred location: ${fields.location.selectedOptions[0].textContent.trim()}`,
        );
      }
      const requirements = fields.requirements.value.trim();
      if (requirements) body.push('', requirements);
      const draftBody = body.join('\r\n');
      const subject = encodeURIComponent(projectName ? `Project enquiry: ${projectName}` : 'Property enquiry for Fractobite Realty');
      document.querySelector('#enquiry-email').href = `mailto:${contact.email}?subject=${subject}&body=${encodeURIComponent(draftBody)}`;
      draft.value = draftBody;
      result.hidden = false;
      status.textContent = 'Your draft is ready. Open your email app or copy the draft.';
      draft.focus();
    });

    form.hidden = false;
  }

  function initializeDropdowns() {
    if (typeof HTMLElement.prototype.showPopover !== 'function') return;
    const fields = [...document.querySelectorAll('.dropdown > select')];
    if (!fields.length) return;

    const list = document.createElement('div');
    list.className = 'dropdown-menu';
    list.id = 'dropdown-options';
    list.popover = 'manual';
    list.setAttribute('role', 'listbox');
    document.body.append(list);

    const dropdowns = [];
    let openField;
    let positioningListeners;
    let positionFrame;
    let activeIndex = -1;
    let typed = '';
    let lastTyped = 0;

    function sync(field) {
      field.trigger.textContent = field.select.selectedOptions[0]?.textContent || '';
      if (field.select.validity.valid) field.trigger.removeAttribute('aria-invalid');
    }

    function close() {
      if (!openField) return;
      positioningListeners.abort();
      cancelAnimationFrame(positionFrame);
      positionFrame = undefined;
      list.hidePopover();
      openField.wrapper.removeAttribute('data-open');
      openField.trigger.setAttribute('aria-expanded', 'false');
      openField.trigger.removeAttribute('aria-activedescendant');
      openField = undefined;
    }

    function positionList() {
      if (!openField) return;
      const rect = openField.trigger.getBoundingClientRect();
      const viewport = window.visualViewport;
      const left = viewport?.offsetLeft ?? 0;
      const top = viewport?.offsetTop ?? 0;
      const right = left + (viewport?.width ?? document.documentElement.clientWidth);
      const bottom = top + (viewport?.height ?? document.documentElement.clientHeight);
      if (rect.bottom <= top || rect.top >= bottom) {
        close();
        return;
      }

      const gap = 5;
      const inset = 8;
      const width = Math.min(rect.width, right - left - inset * 2);
      const preferred = Math.min(282, list.children.length * 44 + 12);
      const below = bottom - rect.bottom - gap - inset;
      const above = rect.top - top - gap - inset;
      const flip = below < preferred && above > below;
      list.classList.toggle('dropdown-menu--above', flip);
      list.style.width = `${width}px`;
      list.style.left = `${Math.max(left + inset, Math.min(rect.left, right - inset - width))}px`;
      list.style.maxHeight = `${Math.max(0, Math.min(preferred, flip ? above : below))}px`;
      list.style.top = `${flip ? rect.top - gap : rect.bottom + gap}px`;
    }

    function schedulePosition(event) {
      if (positionFrame !== undefined || (event.target instanceof Node && list.contains(event.target))) return;
      positionFrame = requestAnimationFrame(() => {
        positionFrame = undefined;
        positionList();
      });
    }

    function activate(index) {
      if (index < 0 || index >= list.children.length) return;
      const option = list.children[index];
      list.children[activeIndex]?.classList.remove('is-active');
      activeIndex = index;
      option.classList.add('is-active');
      openField.trigger.setAttribute('aria-activedescendant', option.id);
      const rect = option.getBoundingClientRect();
      const menuRect = list.getBoundingClientRect();
      if (rect.top < menuRect.top) list.scrollTop -= menuRect.top - rect.top;
      else if (rect.bottom > menuRect.bottom) list.scrollTop += rect.bottom - menuRect.bottom;
    }

    function open(field) {
      if (field.select.disabled) return;
      close();
      const listParent = field.select.closest('.project-enquiry-sheet[open]') || document.body;
      if (list.parentElement !== listParent) listParent.append(list);
      sync(field);
      openField = field;
      activeIndex = -1;
      typed = '';
      list.setAttribute('aria-label', field.trigger.getAttribute('aria-label'));
      list.replaceChildren(...[...field.select.options].map((option, index) => {
        const item = document.createElement('div');
        item.className = 'dropdown-option';
        item.id = `dropdown-option-${index}`;
        item.dataset.index = index;
        item.textContent = option.textContent;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', String(option.selected));
        if (option.disabled) item.setAttribute('aria-disabled', 'true');
        return item;
      }));
      field.wrapper.setAttribute('data-open', '');
      field.trigger.setAttribute('aria-expanded', 'true');
      positioningListeners = new AbortController();
      const options = { passive: true, signal: positioningListeners.signal };
      document.addEventListener('scroll', schedulePosition, { ...options, capture: true });
      window.addEventListener('resize', schedulePosition, options);
      window.visualViewport?.addEventListener('resize', schedulePosition, options);
      window.visualViewport?.addEventListener('scroll', schedulePosition, options);
      list.showPopover();
      positionList();
      if (openField) activate(field.select.selectedIndex);
    }

    function selectOption(index) {
      if (!openField) return;
      const field = openField;
      const { select, trigger } = field;
      const option = select.options[index];
      if (!option || option.disabled) return;
      const changed = select.selectedIndex !== index;
      select.selectedIndex = index;
      sync(field);
      close();
      trigger.focus({ preventScroll: true });
      if (changed) {
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    function onKeyDown(event, field) {
      const { key } = event;
      if (key === 'Tab') {
        if (openField === field) {
          selectOption(activeIndex);
          close();
        }
        return;
      }
      if (key === 'Escape' && openField === field) {
        event.preventDefault();
        event.stopPropagation();
        close();
        return;
      }
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        if (openField === field) selectOption(activeIndex);
        else open(field);
        return;
      }

      const navigation = ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key);
      const character = key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
      if (!navigation && !character) return;
      event.preventDefault();
      const wasOpen = openField === field;
      if (!wasOpen) open(field);
      if (openField !== field) return;

      const available = [...field.select.options].flatMap((option, index) => option.disabled ? [] : [index]);
      if (key === 'Home') activate(available[0]);
      else if (key === 'End') activate(available.at(-1));
      else if (navigation && wasOpen) {
        const step = key === 'ArrowDown' ? 1 : -1;
        const position = available.indexOf(activeIndex);
        activate(available[Math.min(available.length - 1, Math.max(0, position + step))]);
      } else if (character) {
        const now = performance.now();
        const letter = key.toLowerCase();
        typed = now - lastTyped > 600 || typed === letter ? letter : typed + letter;
        lastTyped = now;
        const start = available.indexOf(activeIndex);
        const ordered = [...available.slice(start + 1), ...available.slice(0, start + 1)];
        const match = ordered.find((index) => field.select.options[index].textContent.trim().toLowerCase().startsWith(typed));
        if (match !== undefined) activate(match);
      }
    }

    fields.forEach((select) => {
      if (select.multiple || select.size > 1 || select.disabled) return;
      const trigger = document.createElement('span');
      trigger.className = 'dropdown-control';
      trigger.tabIndex = 0;
      trigger.setAttribute('role', 'combobox');
      trigger.setAttribute('aria-label', select.getAttribute('aria-label'));
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', list.id);
      if (select.required) trigger.setAttribute('aria-required', 'true');
      const field = { select, trigger, wrapper: select.parentElement };

      trigger.addEventListener('click', (event) => {
        event.preventDefault();
        trigger.focus({ preventScroll: true });
        if (openField === field) close();
        else open(field);
      });
      trigger.addEventListener('keydown', (event) => onKeyDown(event, field));
      select.addEventListener('change', () => sync(field));
      select.addEventListener('invalid', (event) => {
        event.preventDefault();
        trigger.setAttribute('aria-invalid', 'true');
        trigger.focus();
        open(field);
      });
      select.labels[0]?.addEventListener('click', (event) => {
        if (field.wrapper.contains(event.target)) return;
        event.preventDefault();
        trigger.focus();
      });
      select.after(trigger);
      select.hidden = true;
      sync(field);
      dropdowns.push(field);
    });

    list.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.target.closest('.dropdown-option')) event.preventDefault();
    });
    list.addEventListener('click', (event) => {
      const option = event.target.closest('.dropdown-option');
      if (option) selectOption(Number(option.dataset.index));
    });
    document.addEventListener('pointerdown', (event) => {
      if (openField && !list.contains(event.target) && !openField.wrapper.contains(event.target)) close();
    });
    document.addEventListener('focusin', (event) => {
      if (openField && event.target !== openField.trigger && !list.contains(event.target)) close();
    });
    window.addEventListener('pageshow', () => dropdowns.forEach(sync));
    window.addEventListener('pagehide', close);
    document.addEventListener('reset', () => requestAnimationFrame(() => dropdowns.forEach(sync)));
  }

  function initializeFooter() {
    const footer = document.querySelector('.site-footer');
    if (!footer) return;
    footer.innerHTML = `
  <div class="container footer-grid">
    <div class="footer-brand">
      <a class="brand brand--footer" href="index.html" aria-label="Fractobite Realty home"><img src="assets/logo/fractobite-official-660.webp" alt="Fractobite Realty" width="660" height="660" loading="lazy" decoding="async"></a>
    </div>
    <div><h2>Quick Links</h2><a href="index.html">Home</a><a href="properties.html">Properties</a><a href="about.html">About Us</a></div>
    <div class="footer-services"><h2>Our Services</h2><a class="footer-detail-row" href="properties.html?type=Plot"><svg class="icon" aria-hidden="true"><use href="#icon-layers"/></svg><span>Plots &amp; Land</span></a><a class="footer-detail-row" href="properties.html?type=Villa"><svg class="icon" aria-hidden="true"><use href="#icon-building"/></svg><span>Villas &amp; Luxury Homes</span></a><a class="footer-detail-row" href="properties.html?type=Studio"><svg class="icon" aria-hidden="true"><use href="#icon-building"/></svg><span>Studios</span></a><a class="footer-detail-row" href="about.html#about-services-title"><svg class="icon" aria-hidden="true"><use href="#icon-hand"/></svg><span>Real Estate Advisory</span></a></div>
    <div class="footer-contact"><h2>Get in Touch</h2>
      <a data-phone data-contact-text href="tel:+917572955757"><svg class="icon" aria-hidden="true"><use href="#icon-phone"/></svg> <span>+91 7572955757</span></a>
      <a data-email href="mailto:fractobiterealty@gmail.com"><svg class="icon" aria-hidden="true"><use href="#icon-mail"/></svg> <span>fractobiterealty@gmail.com</span></a>
      <p><svg class="icon" aria-hidden="true"><use href="#icon-pin"/></svg> <span>Bodakdev, Ahmedabad</span></p>
    </div>
    <div><h2>Follow Us</h2><div class="social-links">
      <a href="https://www.instagram.com/fractobiterealty/" aria-label="Instagram"><svg class="icon" aria-hidden="true"><use href="#icon-instagram"/></svg></a>
      <button type="button" data-demo="LinkedIn" aria-label="LinkedIn"><svg class="icon" aria-hidden="true"><use href="#icon-linkedin"/></svg></button>
          <button type="button" data-demo="YouTube" aria-label="YouTube"><svg class="icon" aria-hidden="true"><use href="#icon-youtube"/></svg></button>
          <button type="button" data-demo="Facebook" aria-label="Facebook"><svg class="icon" aria-hidden="true"><use href="#icon-facebook"/></svg></button>
    </div></div>
  </div>
  <div class="container footer-bottom"><p>© 2026 Fractobite Realty. All rights reserved.</p></div>
    `;
  }

  function initializeDemoLinks() {
    const dialog = document.querySelector('.demo-dialog');
    document.querySelectorAll('[data-demo]').forEach((button) => {
      button.addEventListener('click', () => {
        dialog.querySelector('h2').textContent = button.dataset.demo;
        dialog.showModal();
      });
    });
  }

  function initializeContentMotion() {
    const main = document.querySelector('main');
    if (!main || !('IntersectionObserver' in window)) return;
    const items = main.querySelectorAll('h2, p:not(.eyebrow), .property-premium-card, figure > img, .property-slider, #property-cards');
    const mobile = window.matchMedia('(max-width: 767px)');
    const observed = new WeakSet();
    const seen = new WeakSet();

    const observer = new IntersectionObserver((entries) => {
      const groupPositions = new Map();
      for (const { target, isIntersecting } of entries) {
        const firstSample = !observed.has(target);
        observed.add(target);
        if (!isIntersecting) continue;
        observer.unobserve(target);
        // Content in the initial viewport paints normally, including restored scroll positions.
        if (firstSample || reducedMotion.matches || target.matches(':focus-within')) {
          seen.add(target);
          continue;
        }

        if (target instanceof HTMLImageElement && !target.complete) {
          target.addEventListener('load', () => {
            if (!reducedMotion.matches) observer.observe(target);
          }, { once: true });
          continue;
        }
        seen.add(target);
        if (target.matches('.property-premium-card')) {
          const group = target.parentElement;
          const position = groupPositions.get(group) ?? 0;
          groupPositions.set(group, position + 1);
          target.style.setProperty('--reveal-delay', `${Math.min(position * 70, 210)}ms`);
        }
        target.classList.add('motion-reveal');
      }
    }, { threshold: .05 });

    function observeItems() {
      for (const item of items) {
        if (seen.has(item) || item.closest('.motion-intro, form, [aria-hidden="true"]')) continue;
        if (item.matches('.property-slider') && !item.classList.contains('is-mobile-slider')) continue;
        if (item.id === 'property-cards' && !mobile.matches) continue;
        if (item.matches('.property-premium-card') &&
            (item.closest('.is-mobile-slider') || (mobile.matches && item.closest('#property-cards')))) continue;
        if (!item.matches('.property-premium-card') && item.closest('article')) continue;
        observer.observe(item);
      }
    }

    reducedMotion.addEventListener('change', ({ matches }) => {
      if (matches) observer.disconnect();
      else observeItems();
    });
    const finish = ({ target, animationName }) => {
      if (animationName === 'content-reveal' || (animationName === 'motion-fade' && target instanceof HTMLImageElement)) {
        target.classList.remove('motion-reveal');
      }
    };
    main.addEventListener('animationend', finish);
    main.addEventListener('animationcancel', finish);
    if (!reducedMotion.matches) observeItems();
  }

  function initializeSnapCarousel(track, dots, cards, interval, titleSelector) {
    const mobile = window.matchMedia('(max-width: 767px)');
    let timer, resumeTimer, clones = [], stops = [], buttons = [];
    let visible = false, interacting = false, index = 0;

    function markActive(position) {
      index = position;
      buttons.forEach((button, i) => {
        const selected = String(i === index);
        if (button.getAttribute('aria-current') !== selected) button.setAttribute('aria-current', selected);
      });
    }

    function measure() {
      const width = track.clientWidth;
      stops = [clones[0], ...cards, clones[1]].map((card) => card.offsetLeft - (width - card.offsetWidth) / 2);
    }

    function move(position, smooth = true) {
      if (!mobile.matches || !stops.length) return;
      track.scrollTo({ left: stops[position], behavior: smooth && !reducedMotion.matches ? 'smooth' : 'instant' });
    }

    function schedule() {
      clearTimeout(timer);
      if (!mobile.matches || reducedMotion.matches || !visible || interacting || document.hidden) return;
      timer = setTimeout(() => {
        move(index + 2);
        schedule();
      }, interval);
    }

    function settle() {
      if (!mobile.matches || !stops.length) return;
      const left = track.scrollLeft;
      const stop = stops.reduce((nearest, value, position) =>
        Math.abs(value - left) < Math.abs(stops[nearest] - left) ? position : nearest, 0);

      if (stop === stops.length - 1) {
        markActive(0);
        move(1, false);
      } else if (stop === 0) {
        markActive(cards.length - 1);
        move(cards.length, false);
      } else {
        markActive(stop - 1);
      }
    }

    function reset() {
      clones.forEach((clone) => clone.remove());
      clones = [];
      stops = [];
      dots.hidden = !mobile.matches;
      if (mobile.matches) {
        clones = [cards.at(-1), cards[0]].map((card) => {
          const clone = card.cloneNode(true);
          clone.setAttribute('aria-hidden', 'true');
          clone.inert = true;
          clone.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
          clone.querySelectorAll('[aria-labelledby], [aria-describedby]').forEach((node) => {
            node.removeAttribute('aria-labelledby');
            node.removeAttribute('aria-describedby');
          });
          return clone;
        });
        track.prepend(clones[0]);
        track.append(clones[1]);
        measure();
        markActive(0);
        move(1, false);
      } else {
        track.scrollLeft = 0;
      }
      schedule();
    }

    function pause() {
      interacting = true;
      clearTimeout(timer);
      clearTimeout(resumeTimer);
    }

    function resume() {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        interacting = false;
        settle();
        schedule();
      }, 2500);
    }

    buttons = cards.map((card, position) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', `Show ${card.querySelector(titleSelector).textContent}`);
      button.addEventListener('click', () => {
        pause();
        markActive(position);
        move(position + 1);
        resume();
      });
      return button;
    });
    dots.replaceChildren(...buttons);

    if ('onscrollend' in track) track.addEventListener('scrollend', settle);
    else {
      let settleTimer;
      track.addEventListener('scroll', () => {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(settle, 120);
      }, { passive: true });
    }
    track.addEventListener('pointerdown', pause, { passive: true });
    track.addEventListener('pointerup', resume, { passive: true });
    track.addEventListener('pointercancel', resume, { passive: true });
    track.addEventListener('focusin', pause);
    track.addEventListener('focusout', resume);
    const resize = () => {
      if (!mobile.matches) return;
      const left = stops[index + 1];
      measure();
      if (left !== stops[index + 1]) move(index + 1, false);
    };
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(track);
    else window.addEventListener('resize', resize);
    observeCarouselVisibility(track, (inView) => {
      visible = inView;
      schedule();
    });
    mobile.addEventListener('change', reset);
    reducedMotion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    window.addEventListener('pagehide', () => {
      clearTimeout(timer);
      clearTimeout(resumeTimer);
      interacting = false;
    });
    window.addEventListener('pageshow', schedule);
    reset();
  }

  function initializePrimeLocationsCarousel() {
    const track = document.querySelector('.location-options');
    if (track) initializeSnapCarousel(track, document.querySelector('.location-dots'), [...track.children], 1500, 'strong');
  }

  initializeFooter();
  initializePrimeLocationsCarousel();
  initializeContactLinks();
  initializeMobileNavigation();
  prefetchNavigationOnIntent();
  initializeHeroSlider();
  initializeCatalogCarousel();
  initializePropertySearch();
  initializeHomepageProjects();
  initializeCatalog();
  initializePropertyCollection();
  initializeDholeraListings();
  initializeMobilePropertySliders();
  initializeLocations();
  initializeInsights();
  initializeEnquiry();
  initializeDemoLinks();
  initializeDropdowns();
  initializeContentMotion();
})();
