(() => {
  'use strict';

  const pending = 'To be confirmed';
  const pendingLocation = 'Location to be confirmed';
  const selectedId = new URLSearchParams(window.location.search).get('project');
  const record = Object.hasOwn(propertyProjects, selectedId) ? propertyProjects[selectedId] : undefined;
  if (!record) return;
  const demo = SHOW_DEMO_PROJECT_DETAILS ? projectDemoDetails[selectedId] : undefined;
  if (!demo && (!record.name || record.isDemo)) {
    const title = record.name || record.developer;
    document.title = `${title} | Fractobite Realty`;
    const notice = document.querySelector('#project-unavailable');
    notice.querySelector('h1').textContent = `${title} project details pending`;
    notice.querySelector('p').textContent = record.isDemo
      ? 'This sample project is available in demo mode.'
      : record.description;
    return;
  }

  const project = {
    ...record,
    name: record.name || `${record.developer} — Sample Residential Concept`,
    description: (record.name && record.description) || demo?.description || 'Enquire for confirmed project details.',
    overview: record.overview ?? demo?.overview ?? 'Project information is being verified.',
    heroImages: record.heroImages?.filter((image) => !image.illustrative) ?? [],
    overviewImage: record.overviewImage?.illustrative ? undefined : record.overviewImage,
    gallery: record.gallery?.filter((image) => !image.illustrative) ?? [],
  };
  if (demo) {
    if (!project.heroImages.length) project.heroImages = demo.heroImages;
    project.overviewImage ??= demo.overviewImage;
    if (!project.gallery.length) project.gallery = demo.gallery;
  }

  const find = (selector) => document.querySelector(selector);
  if (selectedId === 'keith-club-resorts') find('.project-detail').classList.add('project-detail--brochure');
  const mobile = window.matchMedia('(max-width: 767px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const preview = find('#project-image-dialog');
  let previewTrigger;
  const previewImages = project.gallery ?? [];
  let previewIndex = 0;
  const previewArrows = [...preview.querySelectorAll('.project-image-nav')];
  previewArrows.forEach((button) => { button.hidden = previewImages.length < 2; });
  function showPreview(index) {
    if (!previewImages.length) return;
    previewIndex = (index + previewImages.length) % previewImages.length;
    const image = previewImages[previewIndex];
    find('#project-image-title').textContent = `${project.name} · Photo ${previewIndex + 1} of ${previewImages.length}`;
    const note = find('#project-image-note');
    note.hidden = !image.illustrative && !image.render;
    note.textContent = image.render ? 'Architectural render' : 'Illustrative image';
    setImage(preview.querySelector('img'), image);
  }
  previewArrows[0].addEventListener('click', () => showPreview(previewIndex - 1));
  previewArrows[1].addEventListener('click', () => showPreview(previewIndex + 1));
  function previewKeys(event) {
    if (event.key === 'ArrowLeft') { event.preventDefault(); showPreview(previewIndex - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showPreview(previewIndex + 1); }
  }
  preview.addEventListener('close', () => document.removeEventListener('keydown', previewKeys));
  let touchStart;
  preview.querySelector('img').addEventListener('touchstart', (event) => {
    if (event.touches.length === 1 && !preview.classList.contains('is-zoomed'))
      touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }, { passive: true });
  preview.querySelector('img').addEventListener('touchend', (event) => {
    if (!touchStart || !event.changedTouches.length || preview.classList.contains('is-zoomed')) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    touchStart = undefined;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5)
      showPreview(previewIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });
  preview.addEventListener('close', () => {
    preview.classList.remove('is-zoomed');
    previewTrigger?.focus({ preventScroll: true });
    previewTrigger = undefined;
  });
  preview.addEventListener('click', (event) => {
    if (event.target === preview) preview.close();
  });
  preview.querySelector('img').addEventListener('click', () => {
    if (mobile.matches) preview.classList.toggle('is-zoomed');
  });

  function element(tag, className = '', text = '') {
    const item = document.createElement(tag);
    if (className) item.className = className;
    item.textContent = text;
    return item;
  }

  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS(svg.namespaceURI, 'use');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', `#icon-${name}`);
    svg.append(use);
    return svg;
  }

  function setImage(img, image, sizes) {
    if (!image) return;
    img.alt = image.alt;
    img.decoding = 'async';
    if (sizes) setProjectPhotoSource(img, image.src, sizes);
    else img.src = image.src;
  }

  function imagePreviewButton(className, img, image, title, label, sizes) {
    const trigger = element('button', className);
    trigger.type = 'button';
    trigger.setAttribute('aria-label', label);
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', preview.id);
    trigger.addEventListener('click', () => {
      previewTrigger = trigger;
      showPreview(Math.max(0, previewImages.findIndex((item) => item.src === image.src)));
      preview.showModal();
      document.addEventListener('keydown', previewKeys);
    });
    setImage(img, image, sizes);
    const zoom = icon('search');
    zoom.classList.add('project-preview-icon');
    trigger.append(img, zoom);
    return trigger;
  }

  function renderImageSet() {
    const carousel = find('.project-carousel');
    const images = carousel.querySelector('.catalog-hero-images');
    const dots = carousel.querySelector('.catalog-dots');
    const heroImages = project.heroImages ?? [];
    const sizes = '(max-width: 767px) max(92vw, 480px), 55vw';
    heroImages.forEach((image, index) => {
      const img = element('img', 'catalog-slide');
      img.alt = image.alt;
      img.decoding = 'async';
      if (!index) {
        img.fetchPriority = 'high';
        img.classList.add('is-current');
        setProjectPhotoSource(img, image.src, sizes);
      } else {
        setProjectPhotoSource(img, image.src, sizes, true);
        img.setAttribute('aria-hidden', 'true');
      }
      images.append(img);

      const dot = element('button');
      dot.type = 'button';
      dot.dataset.slide = index;
      dot.setAttribute('aria-label', `Show project photo ${index + 1}`);
      dot.setAttribute('aria-pressed', String(index === 0));
      dots.append(dot);
    });
    if (heroImages.length > 1) {
      const autoplay = element('button', 'catalog-autoplay', 'Ⅱ');
      autoplay.type = 'button';
      autoplay.setAttribute('aria-label', 'Pause automatic project photos');
      dots.append(autoplay);
    }
    const caption = find('#project-hero-caption');
    caption.textContent = heroImages.some((image) => image.render) ? 'Architectural render'
      : heroImages.length ? 'Illustrative imagery' : 'Project photos coming soon';
    caption.hidden = heroImages.length > 0 && !heroImages.some((image) => image.illustrative || image.render);

    const gallery = project.gallery ?? [];
    if (gallery.length) {
      const previewImage = find('.project-gallery-preview img');
      previewImage.loading = 'lazy';
      setImage(previewImage, project.galleryPreview ?? gallery[0], '(min-width: 1024px) 28vw, 48vw');
      previewImage.hidden = false;
    }
    const galleryNote = find('#project-gallery-note');
    galleryNote.textContent = gallery.some((image) => image.illustrative)
      ? 'Illustrative images for the client demo.'
      : selectedId === 'balaji-upvan' ? 'Actual project photographs of Balaji Upvan.'
      : selectedId === 'balaji-dream-city' ? 'Project photographs of Balaji Dream City.'
      : selectedId === 'balaji-5-star-villa' ? 'Exterior and interior photographs of Balaji 5 Star Villa.'
      : selectedId === 'keith-club-resorts' ? 'Explore project brochure visuals and proposed lifestyle experiences at Keith Club & Resorts.' : '';
    if (!gallery.length) {
      galleryNote.textContent = 'Project photos are to be confirmed.';
      find('.project-gallery-layout').hidden = true;
      find('.project-gallery-dots').hidden = true;
    }
    if (!heroImages.length) {
      carousel.setAttribute('aria-label', 'Project photos coming soon');
      carousel.removeAttribute('aria-roledescription');
    }
    const track = find('#project-gallery-track');
    gallery.forEach((image, index) => {
      const img = element('img');
      img.loading = 'lazy';
      img.width = 640;
      img.height = 300;
      track.append(imagePreviewButton('project-gallery-image', img, image,
        `${project.name} · Photo ${index + 1}`, `Preview gallery photo ${index + 1}: ${image.alt}`,
        '(max-width: 767px) max(92vw, 530px), 530px'));
    });
  }

  function renderSpecifications() {
    const amenities = project.amenities ?? demo?.amenities ?? [];
    find('#project-amenities').append(...amenities.map(([, label]) => element('li', '', label)));
    find('#project-amenities-note').textContent = demo && !project.amenities
      ? 'Illustrative amenities.'
      : amenities.length ? '' : 'Amenities for this project are to be confirmed.';

    const sample = demo?.specifications;
    const actual = project.specifications;
    const specs = [
      ['layers', 'Property Type', project.isDemo ? undefined : project.propertyType, demo?.propertyType],
      ['size', actual?.sizeLabel ?? sample?.sizeLabel ?? 'Plot Sizes', actual?.sizes, sample?.sizes],
      ['building', 'Project Status', actual?.status, sample?.status],
      ['calendar', 'Possession', actual?.possession, sample?.possession],
    ];
    specs.filter(([,, value, example]) => value || (!project.specificationItems && example))
      .concat((project.specificationItems ?? []).map(([glyph, label, value]) => [glyph, label, value]))
      .forEach(([glyph, label, value, example]) => {
      const item = element('div');
      const term = element('dt');
      term.textContent = label;
      item.append(term, element('dd', '', value || `Sample · ${example}`));
      find('#project-specifications').append(item);
      });
  }

  function renderConnectivity() {
    const map = project.map;
    const mapPanel = find('#project-map');
    if (map?.verified && Number.isFinite(map.latitude) && Number.isFinite(map.longitude)
      && Math.abs(map.latitude) <= 90 && Math.abs(map.longitude) <= 180) {
      const { latitude, longitude } = map;
      const query = new URLSearchParams({
        bbox: [longitude - .01, latitude - .01, longitude + .01, latitude + .01].join(','),
        marker: `${latitude},${longitude}`,
        layer: 'mapnik',
      });
      const frame = element('iframe');
      frame.src = `https://www.openstreetmap.org/export/embed.html?${query}`;
      frame.title = `Map for ${project.name}`;
      frame.loading = 'lazy';
      const link = mapPanel.querySelector('.project-map-link');
      link.href = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`;
      link.hidden = false;
      mapPanel.replaceChildren(frame, link);
    } else if (project.address) {
      mapPanel.querySelector('strong').textContent = project.address;
      mapPanel.append(element('small', '', 'Exact map location pending verification'));
    } else if (demo) {
      mapPanel.querySelector('strong').textContent = 'Conceptual map';
      mapPanel.append(
        element('span', '', demo.location),
        element('small', '', 'Sample location — not verified'),
      );
    }
    const connections = project.connectivity ?? demo?.connectivity ?? [];
    if (!connections.length) return;
    const items = find('#project-connectivity-items');
    const regionalGroups = new Map();
    Object.values(propertyProjects).forEach((record) => record.connectivity?.forEach(({ label, detail }) => {
      if (detail === 'Regional connectivity' || detail === 'Regional landmark') regionalGroups.set(label, detail);
    }));
    const grouped = connections.every(({ label, detail }) => regionalGroups.has(label)
      || detail === 'Regional connectivity' || detail === 'Regional landmark');
    const groups = grouped
      ? ['Regional connectivity', 'Regional landmark'].map((type) => ({
        title: type === 'Regional connectivity' ? 'Regional Connectivity' : 'Regional Landmarks',
        entries: connections.filter(({ label, detail }) => (detail || regionalGroups.get(label)) === type),
      })).filter(({ entries }) => entries.length)
      : [{ entries: connections }];
    groups.forEach(({ title, entries }) => {
      const group = element('div', 'project-connectivity-group');
      if (title) group.append(element('h3', '', title));
      const list = element('ul', 'project-connectivity-list');
      entries.forEach(({ label, detail }) => {
        const entry = element('li');
        const copy = element('span', 'project-connectivity-copy');
        copy.append(element('span', '', label));
        if (detail && detail !== 'Regional connectivity' && detail !== 'Regional landmark') {
          copy.append(element('strong', '', detail));
        }
        entry.append(copy);
        list.append(entry);
      });
      group.append(list);
      items.append(group);
    });
    const note = find('#project-connectivity-note');
    note.hidden = Boolean(project.connectivity);
    note.textContent = 'Sample Connectivity — Not Verified';
  }

  function renderRelated() {
    const grid = find('#project-related');
    const category = project.category ?? demo?.category;
    const candidates = Object.entries(propertyProjects).filter(([id, other]) =>
      id !== selectedId && other.name && other.category && !other.isDemo
      && (!project.relatedCategoryOnly || other.category === category));
    candidates.sort(([, a], [, b]) => Number(b.category === category) - Number(a.category === category));
    candidates.slice(0, 3).forEach(([id, other]) => {
      const card = catalogCard(find('#similar-card-template'), id, other);
      card.querySelector('[data-card-type]').textContent = { plots: 'Plots & Land', villas: 'Luxury Villas', studios: 'Studios' }[other.category] || other.propertyType;
      grid.append(card);
    });
    grid.closest('section').hidden = !grid.childElementCount;
  }
  function initializeGalleryPopup() {
    const popup = find('#project-gallery-dialog');
    const content = popup.querySelector('.project-popup-images');
    const images = [...new Map([...(selectedId === 'keith-club-resorts' ? [] : project.heroImages ?? []), ...(project.gallery ?? [])]
      .map((image) => [image.src, image])).values()];
    let trigger;
    images.forEach((image, index) => {
      const figure = element('figure');
      const title = image.title || image.caption || image.alt || `Project Image ${index + 1}`;
      const img = element('img');
      img.loading = 'lazy';
      figure.append(imagePreviewButton('project-gallery-image', img, image, title,
        `View full-size image: ${title}`, '(max-width: 767px) 92vw, 600px'));
      const caption = element('figcaption', '', title);
      if (image.illustrative || image.render) caption.append(element('small', '', image.render ? 'Architectural render' : 'Illustrative image'));
      figure.append(caption);
      content.append(figure);
    });
    if (!images.length) content.append(element('p', '', find('#project-gallery-note').textContent));
    popup.querySelector('button').addEventListener('click', () => popup.close());
    popup.addEventListener('click', (event) => {
      if (event.target === popup) popup.close();
    });
    popup.addEventListener('close', () => trigger?.focus({ preventScroll: true }));
    find('.project-mobile-gallery-link').addEventListener('click', (event) => {
      if (!mobile.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = event.currentTarget;
      popup.showModal();
      popup.scrollTop = 0;
    });
    mobile.addEventListener('change', () => {
      if (!mobile.matches && popup.open) {
        if (preview.open) preview.close();
        popup.close();
      }
    });
  }

  function initializeGallery() {
    const track = find('#project-gallery-track');
    const slides = [...track.children];
    if (!slides.length) return;
    const prev = find('.project-gallery-prev');
    const next = find('.project-gallery-next');
    const dots = find('.project-gallery-dots');
    let stops = [0];
    let active = -1;
    let visible = 0;
    let width = 0;
    let syncFrame;

    function currentStop() {
      const left = track.scrollLeft;
      return stops.reduce((best, stop, index) => (
        Math.abs(stop - left) < Math.abs(stops[best] - left) ? index : best
      ), 0);
    }

    function navigate(index) {
      const target = Math.min(stops.length - 1, Math.max(0, index));
      track.scrollTo({ left: stops[target], behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }

    function sync(force = false) {
      const current = currentStop();
      if (active === current && !force) return;
      active = current;
      prev.disabled = active === 0;
      next.disabled = active === stops.length - 1;
      [...dots.children].forEach((dot, index) => dot.setAttribute('aria-pressed', String(index === active)));
    }

    function measure() {
      const perView = Number(getComputedStyle(track).getPropertyValue('--gallery-cards'));
      const count = Math.min(perView, slides.length);
      const nextWidth = track.clientWidth;
      if (nextWidth === width && count === visible) return;
      width = nextWidth;
      visible = count;
      track.style.setProperty('--gallery-visible', visible);

      // Stop at the last starting slide that can still fill the viewport.
      const start = slides[0].getBoundingClientRect().left;
      stops = slides.slice(0, slides.length - visible + 1).map((slide) =>
        slide.getBoundingClientRect().left - start);
      if (dots.children.length !== stops.length) {
        dots.replaceChildren(...stops.map((_, index) => {
          const dot = element('button');
          dot.type = 'button';
          dot.addEventListener('click', () => navigate(index));
          return dot;
        }));
      }
      [...dots.children].forEach((dot, index) => {
        dot.setAttribute('aria-label', visible === 1 ? `Show gallery photo ${index + 1}`
          : `Show gallery photos ${index + 1}–${index + visible}`);
      });
      dots.hidden = stops.length === 1;
      track.scrollTo({ left: stops[Math.max(0, Math.min(active, stops.length - 1))], behavior: 'instant' });
      sync(true);
    }

    prev.addEventListener('click', () => navigate(currentStop() - 1));
    next.addEventListener('click', () => navigate(currentStop() + 1));
    track.addEventListener('scroll', () => {
      if (syncFrame !== undefined) return;
      syncFrame = requestAnimationFrame(() => {
        syncFrame = undefined;
        sync();
      });
    }, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(track);
    else window.addEventListener('resize', measure);
    measure();
  }

  function initializeMobileProject(desktopOverview) {
    const overview = find('[data-project-text="overview"]');
    const accordions = [...document.querySelectorAll('.project-accordion')].map((section) => {
      const heading = section.querySelector('h2');
      const body = section.querySelector('.project-accordion-body');
      const title = heading.textContent;
      const button = element('button', '', title);
      button.type = 'button';
      button.dataset.accordionToggle = '';
      button.setAttribute('aria-controls', body.id);
      button.append(icon('chevron-right'));
      return { section, heading, body, title, button };
    });

    function setExpanded({ section, body, button }, expanded) {
      section.classList.toggle('is-expanded', expanded);
      button.setAttribute('aria-expanded', String(expanded));
      body.inert = mobile.matches && !expanded;
    }

    accordions.forEach((accordion) => accordion.button.addEventListener('click', () => {
      const opening = accordion.button.getAttribute('aria-expanded') === 'false';
      accordions.forEach((entry) => setExpanded(entry, entry === accordion && opening));
    }));

    const map = find('#project-map');
    const mapLink = map.querySelector('.project-map-link');
    const locationButton = find('.project-location-toggle');
    const locationLink = find('.project-mobile-map-link');
    const locationMessage = find('#project-location-message');
    if (mapLink.href && !mapLink.hidden) {
      locationLink.href = mapLink.href;
      locationLink.hidden = false;
      locationButton.hidden = true;
    } else {
      const address = project.address && project.address !== copy.location ? project.address : '';
      const message = (map.querySelector('small') || map.querySelector('strong')).textContent;
      locationMessage.textContent = [address, message].filter(Boolean).join(' · ');
      locationButton.addEventListener('click', () => {
        const opening = locationMessage.hidden;
        locationMessage.hidden = !opening;
        locationButton.setAttribute('aria-expanded', String(opening));
      });
    }

    const sheet = find('#project-enquiry-sheet');
    const enquiry = find('#project-enquiry');
    const enquiryHome = enquiry.parentElement;
    const opener = find('.project-mobile-enquire');
    const close = find('.project-enquiry-close');
    const viewport = window.visualViewport;
    const form = find('#enquiry-form');
    const result = find('#enquiry-result');

    function fitSheet() {
      if (!viewport || !sheet.open) return;
      const bottom = window.innerHeight - viewport.offsetTop - viewport.height;
      sheet.style.setProperty('--enquiry-sheet-bottom', `${Math.max(0, bottom)}px`);
      sheet.style.setProperty('--enquiry-viewport-height', `${viewport.height}px`);
    }

    opener.addEventListener('click', () => {
      if (!mobile.matches || sheet.open) return;
      sheet.append(enquiry);
      sheet.showModal();
      sheet.scrollTop = 0;
      fitSheet();
      close.focus({ preventScroll: true });
    });
    close.addEventListener('click', () => sheet.close());
    sheet.addEventListener('click', (event) => {
      if (event.target === sheet) sheet.close();
    });
    sheet.addEventListener('close', () => {
      if (sheet.open) return;
      enquiryHome.append(enquiry);
      if (mobile.matches) opener.focus({ preventScroll: true });
    });
    viewport?.addEventListener('resize', fitSheet);
    viewport?.addEventListener('scroll', fitSheet);
    form.addEventListener('submit', (event) => {
      // The existing form already prepared this draft. Editing a field allows a new one.
      if (!sheet.open || result.hidden) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      find('#enquiry-draft').focus();
    }, { capture: true });

    function applyLayout() {
      overview.textContent = mobile.matches ? project.overview : desktopOverview;
      for (const accordion of accordions) {
        const { heading, button, title } = accordion;
        heading.replaceChildren(mobile.matches ? button : title);
        setExpanded(accordion, false);
      }
      if (!mobile.matches && sheet.open) {
        sheet.close();
        enquiryHome.append(enquiry);
      }
    }

    mobile.addEventListener('change', applyLayout);
    applyLayout();
  }

  const name = project.name;
  const copy = {
    ...project,
    label: project.isDemo ? 'Demo Project' : demo && !project.specificationItems ? 'Illustrative Project Preview' : 'Featured Project',
    location: project.location || (demo ? `Sample locality · ${demo.location}` : pendingLocation),
  };
  // Keep the introduction compact while leaving the full description in the project data.
  if (!project.fullOverview && typeof Intl.Segmenter === 'function') {
    const sentences = new Intl.Segmenter('en', { granularity: 'sentence' }).segment(copy.overview);
    let introduction = '';
    for (const { segment } of sentences) {
      const next = introduction + segment;
      if (introduction && next.trim().split(/\s+/).length > 60) break;
      introduction = next;
      if (introduction.trim().split(/\s+/).length >= 40) break;
    }
    copy.overview = introduction.trim() || copy.overview;
  }
  document.title = `${name} | Fractobite Realty`;
  if (project.seoTitle) document.title = project.seoTitle;
  if (project.seoDescription) find('meta[name="description"]').content = project.seoDescription;
  if (selectedId === 'balaji-5-star-villa') {
    document.title = 'Balaji 5 Star Villa | 2 BHK Luxury Villas in Bagodara | FractoBite Realty';
    find('meta[name="description"]').content = 'Explore Balaji 5 Star Villa by J.D. Infrastructure in Bagodara, Gujarat. Discover 2 BHK luxury villas, plot areas of 196–374 sq. yds., project amenities and enquiry details.';
  }
  if (selectedId === 'balaji-upvan') {
    document.title = 'Balaji Upvan | Residential Plots in Bagodara | FractoBite Realty';
    find('meta[name="description"]').content = 'Explore Balaji Upvan by J.D. Infrastructure in Bagodara, Gujarat. Residential plots ranging from 100 to 600 sq. yds., starting at ₹7 lakh.';
  }
  if (selectedId === 'keith-club-resorts') {
    document.title = 'Keith Club & Resorts | Studios in Sughad, Ahmedabad | FractoBite Realty';
    find('meta[name="description"]').content = 'Explore Keith Club & Resorts in Sughad, Ahmedabad, featuring a lifestyle concept with creative studios, indoor sports, recreation and social spaces. Enquire with FractoBite Realty.';
  }
  if (selectedId === 'aakruti-green') {
    document.title = 'Aakruti Greens | Residential Plots Near Dholera SIR | FractoBite Realty';
    find('meta[name="description"]').content = 'Explore Aakruti Greens by J.D. Infraspace at Vataman Chokdi, Ahmedabad. Discover residential plots ranging from 157 to 468+ sq. yds. and proposed lifestyle amenities.';
  }
  document.querySelectorAll('[data-project-text]').forEach((node) => {
    node.textContent = copy[node.dataset.projectText] || pending;
  });
  renderImageSet();
  find('#project-unavailable').hidden = true;
  find('.project-detail').hidden = false;
  if (demo) {
    find('#project-demo-enquiry-note').hidden = false;
    if (project.specificationItems) {
      find('#project-demo-enquiry-note').textContent = 'Existing project imagery is illustrative.';
    } else {
      find('#enquiry-form').dataset.demoProject = '';
    }
  }

  find('#enquiry-form').dataset.projectName = name;
  renderSpecifications();
  renderConnectivity();
  renderRelated();
  initializeGallery();
  initializeMobileProject(copy.overview);
  initializeGalleryPopup();

  document.querySelectorAll('.project-gallery-link').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (window.location.hash !== '#project-gallery') history.pushState(null, '', '#project-gallery');
      find('#project-gallery').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      find('#project-gallery-title').focus({ preventScroll: true });
    });
  });

  find('.project-hero-enquire').addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const hash = event.currentTarget.hash;
    if (window.location.hash !== hash) history.pushState(null, '', hash);
    find('#project-enquiry').scrollIntoView({ block: 'start' });
    find('#enquiry-form input').focus({ preventScroll: true });
  });
})();
