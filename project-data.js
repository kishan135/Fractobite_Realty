'use strict';

const SHOW_DEMO_PROJECT_DETAILS = true;

const projectImageWidths = {
  'assets/hero/villa-1.webp': [480, 860, 1200, 1420],
  'assets/locations/dholera-industrial-concept.webp': [480, 860, 1200, 1600],
  'assets/projects/gated-entrance.webp': [640, 1000, 1400],
  'assets/projects/garden.webp': [600, 836],
  'assets/projects/gazebo.webp': [600, 836],
};

function setProjectPhotoSource(img, src, sizes, deferred = false) {
  const widths = src.startsWith('assets/projects/balaji-upvan/') ? [480, 860, 2400]
    : src.endsWith('balaji-dream-city-13-elevated-garden-view.webp') ? [480, 853]
    : src.endsWith('balaji-dream-city-03-open-plots.webp') ? [480, 860, 1152]
    : src.startsWith('assets/projects/balaji-dream-city/') || src.startsWith('assets/projects/balaji-5-star-villa/') ? [480, 860, 1280] : projectImageWidths[src];
  const attributes = deferred ? img.dataset : img;
  if (widths) {
    attributes.sizes = sizes;
    attributes.srcset = widths.map((width, index) => {
      const suffix = width === 1200 && src === 'assets/hero/villa-1.webp' ? '-1200-optimized' : `-${width}`;
      const path = index === widths.length - 1 ? src : src.replace(/\.webp$/, `${suffix}.webp`);
      return `${path} ${width}w`;
    }).join(', ');
  }
  attributes.src = src;
}

const projectDemoDetails = {};

const propertyProjects = (() => {
  const photo = (src, alt) => ({ src: `assets/${src}.webp`, alt, illustrative: true });
  const dreamCityPhoto = (number, name, alt) => ({
    src: `assets/projects/balaji-dream-city/balaji-dream-city-${number}-${name}.webp`,
    alt: `Balaji Dream City ${alt}`,
  });
  const villaPhoto = (number, name, alt) => ({
    src: `assets/projects/balaji-5-star-villa/balaji-5-star-villa-${number}-${name}.webp`,
    alt: `Balaji 5 Star Villa ${alt}`,
  });
  const upvanPhoto = (number, name, alt) => ({
    src: `assets/projects/balaji-upvan/balaji-upvan-${number}-${name}.webp`,
    alt: `Balaji Upvan ${alt}`,
  });
  const keithImage = (folder, name) => ({
    src: `assets/projects/keith-club-resorts/${folder}/${name}.webp`,
    alt: `Keith Club & Resorts ${name.replace(/^\d+-/, '').replaceAll('-', ' ')} architectural render`,
    render: true,
  });

  return {
    'balaji-upvan': {
      name: 'Balaji Upvan',
      category: 'plots',
      propertyType: 'Residential Plots',
      developer: 'J.D. Infrastructure',
      location: 'Memar, Bagodara, Gujarat',
      address: 'Balaji Upvan Phase-2, Memar, Bagodara–Tarapur Six Lane Highway, Bagodara, Gujarat',
      subtitle: 'Residential Plots | Bagodara, Gujarat',
      price: 'Starting from ₹7 Lakh',
      description: 'Discover thoughtfully planned residential plots surrounded by open spaces and lifestyle possibilities. A place to envision your future, starting from ₹7 lakh.',
      overview: "Explore a residential plotting development with spaces for everyday living and recreation. Balaji Upvan brings together flexible plot sizes and a range of proposed lifestyle amenities. Balaji Upvan is an under-development residential plotting project by J.D. Infrastructure, located at Memar along the Bagodara–Tarapur Six Lane Highway near Bagodara, Gujarat. The project comprises 2,883 plots, with plot areas ranging from 100 to 600 square yards and prices starting from ₹7 lakh. The project information includes a range of lifestyle and recreational amenities, including gardens, a swimming pool, children's play area, sports facilities, restaurant, and community spaces.",
      highlights: [['layers', 'Residential Plots'], ['size', '100–600 Sq. Yds.'], ['building', '2,883 Plots'], ['pin', 'Bagodara, Gujarat']],
      amenities: [
        ['leaf', 'Garden'], ['building', 'Mini Theatre'], ['building', 'Library Area'],
        ['run', "Children's Play Area"], ['drop', 'Swimming Pool'], ['building', 'Restaurant'],
        ['run', 'Golf Course'], ['run', 'Basketball Court'], ['building', 'Temple'],
        ['building', 'Indoor Games'], ['run', 'Cricket Ground'], ['building', 'Amphitheatre'],
        ['run', 'Tennis Court'], ['leaf', 'Senior Citizen Park'],
      ],
      specifications: { sizeLabel: 'Plot Area', sizes: '100–600 Sq. Yds.', status: 'Under Development' },
      specificationItems: [
        ['building', 'Developer', 'J.D. Infrastructure'],
        ['layers', 'Category', 'Plots & Land'],
        ['layers', 'Starting Price', '₹7 Lakh'],
        ['building', 'Total Plots', '2,883'],
        ['pin', 'Location', 'Balaji Upvan Phase-2, Memar, Bagodara–Tarapur Six Lane Highway, Bagodara, Gujarat'],
      ],
      connectivity: [
        ...['Ahmedabad', 'Bagodara', 'Dholka', 'Bavla', 'Tarapur'].map((label) => ({ label, detail: 'Regional connectivity', glyph: 'road' })),
        ...['Dholera Special Investment Region (SIR)', 'Dholera International Airport', 'Ganpatpura Ganpati Temple', 'Lothal', 'Nalsarovar'].map((label) => ({ label, detail: 'Regional landmark', glyph: 'pin' })),
      ],
      featured: true,
      cardImage: upvanPhoto('02', 'main-entrance', 'main entrance'),
      heroImages: [
        upvanPhoto('02', 'main-entrance', 'main entrance'),
        upvanPhoto('04', 'internal-road', 'internal road'),
        upvanPhoto('05', 'garden-and-play-area', 'garden and play area'),
        upvanPhoto('16', 'swimming-pool', 'swimming pool'),
      ],
      galleryPreview: upvanPhoto('07', 'landscaped-lawn', 'landscaped lawn'),
      gallery: [
        upvanPhoto('02', 'main-entrance', 'main entrance'),
        upvanPhoto('01', 'highway-access', 'highway access'),
        upvanPhoto('04', 'internal-road', 'internal road'),
        upvanPhoto('03', 'green-lawn', 'green lawn'),
        upvanPhoto('05', 'garden-and-play-area', 'garden and play area'),
        upvanPhoto('06', 'open-lawn', 'open lawn'),
        upvanPhoto('07', 'landscaped-lawn', 'landscaped lawn'),
        upvanPhoto('16', 'swimming-pool', 'swimming pool'),
        upvanPhoto('08', 'reception-area', 'reception area'),
        upvanPhoto('09', 'library', 'library area'),
        upvanPhoto('10', 'indoor-table-games', 'indoor table games'),
        upvanPhoto('11', 'indoor-sports', 'indoor sports area'),
        upvanPhoto('12', 'dining-area', 'dining area'),
        upvanPhoto('13', 'swing-seating', 'swing seating'),
        upvanPhoto('14', 'event-hall', 'event hall'),
        upvanPhoto('15', 'mini-theatre', 'mini theatre'),
        upvanPhoto('17', 'guest-room', 'guest room'),
      ],
      relatedProjectIds: ['aakruti-green', 'balaji-dream-city'],
    },
    'balaji-5-star-villa': {
      name: 'Balaji 5 Star Villa',
      category: 'villas',
      propertyType: 'Luxury Villas',
      developer: 'J.D. Infrastructure',
      location: 'Bagodara, Gujarat',
      address: 'Memar Village, Bagodara–Tarapur Six Lane Highway, Bagodara, Gujarat',
      subtitle: '2 BHK Luxury Villas | Bagodara, Gujarat',
      price: '₹35 Lakh (Fixed)',
      description: '2 BHK Luxury Villa · 196–374 Sq. Yds. · ₹35 Lakh',
      cardImage: villaPhoto('02', 'side-elevation', 'side elevation'),
      heroImages: [
        villaPhoto('02', 'side-elevation', 'side elevation'),
        villaPhoto('01', 'front-elevation', 'front elevation'),
        villaPhoto('03', 'living-area', 'living area'),
        villaPhoto('10', 'bedroom', 'bedroom'),
        villaPhoto('11', 'balcony-view', 'balcony view'),
      ],
      galleryPreview: villaPhoto('01', 'front-elevation', 'front elevation'),
      gallery: [
        villaPhoto('01', 'front-elevation', 'front elevation'),
        villaPhoto('02', 'side-elevation', 'side elevation'),
        villaPhoto('03', 'living-area', 'living area'),
        villaPhoto('04', 'ground-floor-interior', 'ground floor interior'),
        villaPhoto('05', 'bedroom-entrance', 'bedroom entrance'),
        villaPhoto('06', 'kitchen', 'kitchen'),
        villaPhoto('07', 'staircase', 'staircase'),
        villaPhoto('08', 'staircase-landing', 'staircase landing'),
        villaPhoto('09', 'upper-floor-hallway', 'upper floor hallway'),
        villaPhoto('10', 'bedroom', 'bedroom'),
        villaPhoto('11', 'balcony-view', 'balcony view'),
        villaPhoto('12', 'bathroom', 'bathroom'),
      ],
      overview: 'Balaji 5 Star Villa is an under-construction residential villa development by J.D. Infrastructure, located at Memar Village along the Bagodara–Tarapur Six Lane Highway near Bagodara, Gujarat. The project comprises 132 luxurious 2 BHK villas, with plot areas ranging from 196 to 374 square yards and a stated fixed price of ₹35 lakh.',
      highlights: [['home', '2 BHK Luxury Villas'], ['size', '196–374 Sq. Yds.'], ['building', '132 Villas'], ['pin', 'Bagodara, Gujarat']],
      amenities: [
        ['shield', 'Attractive Main Entrance Gate'], ['leaf', 'Developed Garden'],
        ['run', "Children's Play Area"], ['building', 'Banquet Hall'],
        ['run', 'Jogging Track'], ['building', 'Temple'], ['building', 'Clubhouse'],
        ['drop', 'Swimming Pool'], ['leaf', 'Party Plot'], ['leaf', 'Gazebo Seating'],
        ['building', 'Indoor Games'], ['run', 'Cricket Ground'], ['run', 'Mini Golf Area'],
        ['building', 'Restaurant'], ['building', 'Mini Multiplex'],
      ],
      specifications: { sizeLabel: 'Plot Area', sizes: '196–374 Sq. Yds.', status: 'Under Construction' },
      specificationItems: [
        ['building', 'Developer', 'J.D. Infrastructure'], ['home', 'Configuration', '2 BHK'],
        ['layers', 'Price', '₹35 Lakh (Fixed)'], ['building', 'Total Villas', '132'],
        ['pin', 'Location', 'Memar Village, Bagodara–Tarapur Six Lane Highway'],
      ],
      connectivity: [
        ...['Ahmedabad', 'Bagodara', 'Dholka', 'Bavla', 'Tarapur'].map((label) => ({ label, detail: 'Regional connectivity', glyph: 'road' })),
        ...['Dholera Special Investment Region (SIR)', 'Dholera International Airport', 'Ganpatpura Ganpati Temple', 'Lothal', 'Nalsarovar'].map((label) => ({ label, detail: 'Regional landmark', glyph: 'pin' })),
      ],
    },
    'aakruti-green': {
      name: 'Aakruti Greens',
      category: 'plots',
      propertyType: 'Residential Plots',
      developer: 'J.D. Infraspace',
      location: 'Dholka–Vataman Road, Near Dholera SIR, Vataman Chokdi, Ahmedabad, Gujarat',
      cardLocation: 'Vataman Chokdi, Ahmedabad',
      cardSummary: 'Price on Enquiry · 157–468+ Sq. Yds.',
      address: 'Dholka–Vataman Road, Near Dholera SIR, Vataman Chokdi, Dist. Ahmedabad, Gujarat',
      price: 'Price on Enquiry',
      description: 'Discover a residential plotting development that brings together flexible plot sizes, green spaces and proposed lifestyle amenities. Explore the possibilities of building your future near Dholera SIR.',
      overview: 'Aakruti Greens is an under-development residential plotting project by J.D. Infraspace, located along Dholka–Vataman Road at Vataman Chokdi, Ahmedabad district, Gujarat. The project offers plot sizes ranging from 157 to 468+ square yards, along with proposed lifestyle, sports and recreational facilities. With amenities including a clubhouse, gardens, sports courts, jogging track and dedicated recreational spaces, Aakruti Greens is planned around a community-oriented lifestyle.',
      highlights: [['layers', 'Residential Plots'], ['size', '157–468+ Sq. Yds.'], ['pin', 'Vataman Chokdi, Ahmedabad']],
      amenities: [['building', 'Clubhouse'], ['leaf', 'Common Plot'], ['run', 'Volleyball Court'], ['run', 'Basketball Court'], ['run', 'Multipurpose Court'], ['run', "Children's Play Area"], ['run', 'Skating Rink'], ['leaf', 'Party Lawn'], ['leaf', "Senior Citizen's Park"], ['leaf', 'Garden'], ['run', 'Jogging Track'], ['building', 'Amphitheatre']],
      specifications: { sizeLabel: 'Plot Area', sizes: '157–468+ Sq. Yds.', status: 'Under Development' },
      specificationItems: [['building', 'Project Name', 'Aakruti Greens'], ['building', 'Developer', 'J.D. Infraspace'], ['layers', 'Category', 'Plots & Land'], ['layers', 'Price', 'Price on Enquiry']],
      connectivity: ['Dholka', 'Bakrol Chokadi', 'Vataman Chokdi', 'Pipali', 'Bagodara Chokdi', 'Lothal'].map((label) => ({ label })),
      relatedProjectIds: ['balaji-upvan'],
    },
    'balaji-dream-city': {
      name: 'Balaji Dream City',
      category: 'plots',
      propertyType: 'Residential Plots',
      developer: 'J.D. Infrastructure',
      location: 'Gundi, Bagodara, Gujarat',
      address: 'Balaji Dream City, Gundi–Bagodara Four Lane Highway, Gujarat',
      price: 'Price on Enquiry',
      cardSummary: 'Residential Plots · Price on Enquiry',
      description: 'Discover a space where nature, leisure and lifestyle possibilities come together. Explore residential plotting opportunities along the Gundi–Bagodara Four Lane Highway.',
      overview: 'Balaji Dream City is an under-development residential plotting project by J.D. Infrastructure, located along the Gundi–Bagodara Four Lane Highway in Gujarat.\n\nThe project concept brings together residential plots and a range of proposed lifestyle, recreational and social facilities. With amenities such as a lake, theme garden, clubhouse, swimming pool and dedicated spaces for indoor and outdoor activities, Balaji Dream City is planned around a community-oriented lifestyle.',
      fullOverview: true,
      specifications: { status: 'Under Development' },
      specificationItems: [
        ['building', 'Developer', 'J.D. Infrastructure'],
        ['layers', 'Category', 'Plots & Land'],
        ['layers', 'Price', 'Price on Enquiry'],
        ['pin', 'Location', 'Balaji Dream City, Gundi–Bagodara Four Lane Highway, Gujarat'],
      ],
      amenities: [
        ['leaf', 'Party Plot'], ['building', 'Guest Room'], ['run', 'Gym'], ['drop', 'Lake'],
        ['building', 'Clubhouse'], ['drop', 'Swimming Pool'], ['leaf', 'Theme Garden'], ['run', 'Jogging Track'],
        ['building', 'Temple'], ['building', 'Theatre'], ['run', 'Indoor Games'], ['building', 'Restaurant'],
        ['building', 'Gazebo'], ['building', 'Tent House'], ['run', "Children's Play Area"], ['run', 'Outdoor Games'],
      ],
      connectivity: ['Ahmedabad', 'Bagodara', 'Dholka', 'Bavla', 'Tarapur', 'Dholera Special Investment Region (SIR)', 'Dholera International Airport', 'Ganpatpura Ganpati Temple', 'Lothal', 'Nalsarovar'].map((label) => ({ label })),
      cardImage: dreamCityPhoto('07', 'building-and-lawn', 'building and lawn'),
      heroImages: [
        dreamCityPhoto('07', 'building-and-lawn', 'building and lawn'),
        dreamCityPhoto('01', 'highway-entrance', 'highway entrance'),
        dreamCityPhoto('05', 'internal-road', 'internal road'),
        dreamCityPhoto('11', 'lakeside-building-and-lawn', 'lakeside building and lawn'),
      ],
      galleryPreview: dreamCityPhoto('12', 'garden-water-feature', 'garden water feature'),
      gallery: [
        dreamCityPhoto('07', 'building-and-lawn', 'building and lawn'),
        dreamCityPhoto('01', 'highway-entrance', 'highway entrance'),
        dreamCityPhoto('02', 'entrance-driveway', 'entrance driveway'),
        dreamCityPhoto('03', 'open-plots', 'open plots'),
        dreamCityPhoto('04', 'plot-markers', 'plot number markers'),
        dreamCityPhoto('05', 'internal-road', 'internal road'),
        dreamCityPhoto('06', 'green-lawn', 'green lawn'),
        dreamCityPhoto('08', 'building-exterior', 'building exterior'),
        dreamCityPhoto('09', 'covered-pool', 'covered pool area'),
        dreamCityPhoto('10', 'interior-corridor', 'interior corridor'),
        dreamCityPhoto('11', 'lakeside-building-and-lawn', 'lakeside building and lawn'),
        dreamCityPhoto('12', 'garden-water-feature', 'garden water feature'),
        dreamCityPhoto('13', 'elevated-garden-view', 'elevated garden view'),
      ],
      relatedProjectIds: ['balaji-upvan', 'aakruti-green'],
      relatedCategoryOnly: true,
      seoTitle: 'Balaji Dream City | Residential Plots in Bagodara | FractoBite Realty',
      seoDescription: 'Explore Balaji Dream City by J.D. Infrastructure along the Gundi–Bagodara Four Lane Highway, Gujarat. Discover residential plotting opportunities and proposed lifestyle amenities.',
    },
    'keith-club-resorts': {
      name: 'Keith Club & Resorts',
      category: 'studios',
      developer: 'HM Architects',
      location: 'Sughad, Ahmedabad, Gujarat',
      cardLocation: 'Sughad, Ahmedabad',
      cardSummary: 'Price on Enquiry',
      address: 'Sughad, Ahmedabad, Gujarat',
      price: 'Price on Enquiry',
      cardImage: keithImage('showcase', '01-resort-exterior'),
      heroImages: ['01-resort-exterior', '02-signature-suite-interior', '03-celebration-lawn', '04-arrival-lobby', '05-rooftop-pool'].map((name) => keithImage('showcase', name)),
      galleryPreview: keithImage('showcase', '02-signature-suite-interior'),
      gallery: [
        '01-resort-exterior', '02-architecture-and-height', '03-grand-arrival-and-lobby',
        '04-masterplan-and-arrival', '05-studios-and-signature-suites', '06-amenities-and-wellness',
        '07-rooftop-pool-and-cafe', '08-dining-and-cafe', '09-banquet-and-lawn-celebrations',
        '10-podcast-and-content-studio', '11-indoor-golf-simulator', '12-indoor-cricket-simulator',
        '13-indoor-badminton-hall', '14-stargazing-terrace', '15-art-and-pottery-studio',
        '16-indoor-sports-lounge', '17-pickleball-court', '18-squash-court',
        '19-music-and-karaoke-studio', '20-private-mini-theatre',
        '21-open-air-amphitheatre-and-cultural-plaza', '22-kids-play-world-and-creche',
        '23-luxury-spa-and-therapy-suites', '24-steam-sauna-and-hydro-lounge',
        '25-salon-and-grooming-studio', '26-private-poolside-cabanas',
        '27-artisan-bakery-and-dessert-atelier', '28-library-and-reading-lounge',
        '29-waterfront-jogging-and-meditation-garden', '30-reflexology-garden-and-wellness-park',
        '31-mobility-hub-and-ev-charging', '32-location-and-connectivity',
      ].map((name) => keithImage('brochure', name)),
      description: 'Discover a destination where creativity, recreation and lifestyle experiences come together. Explore spaces for sports, artistic expression, entertainment and social gatherings.',
      overview: 'Keith Club & Resorts, located in Sughad, Ahmedabad, brings together a diverse range of lifestyle, recreational and creative experiences. The project concept combines indoor sports, content creation studios, artistic spaces and social gathering facilities. From indoor cricket and golf simulators to pottery studios, stargazing terraces and celebration spaces, Keith Club & Resorts presents a distinctive lifestyle concept. Its location in Sughad provides regional connectivity references to Ahmedabad, Gandhinagar, GIFT City and several prominent destinations.',
      amenities: [['run', 'Indoor Cricket Simulation'], ['building', 'Podcast & Content Studio'], ['run', 'Indoor Golf Simulator'], ['run', 'Indoor Badminton Court'], ['lamp', 'Stargazing Terrace'], ['run', 'Dance & Movement Studio'], ['building', 'Art & Pottery Studio'], ['building', 'Banquet & Lawn Celebrations'], ['drop', 'Pool & Café']],
      specificationItems: [['building', 'Project Name', 'Keith Club & Resorts'], ['layers', 'Category', 'Studios'], ['building', 'Developer', 'HM Architects'], ['pin', 'Location', 'Sughad, Ahmedabad, Gujarat'], ['layers', 'Price', 'Price on Enquiry']],
      connectivity: [
        ['Sardar Vallabhbhai Patel International Airport', 'Approx. 25 minutes'], ['Narendra Modi Stadium', 'Approx. 20 minutes'],
        ['GIFT City', 'Approx. 30 minutes'], ['Mahatma Mandir', 'Approx. 25 minutes'],
        ['Metro Connectivity', 'Approx. 10 minutes'], ['Apollo / Bhat Area', 'Approx. 15 minutes'],
        ['Sabarmati Riverfront & Canal'],
      ].map(([label, detail]) => ({ label, detail })),
    },
  };
})();

function projectDetailUrl(id) {
  return `project.html?project=${encodeURIComponent(id)}`;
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
  note.hidden = Boolean(!project.isDemo && image && !image.illustrative && !image.render);
  note.textContent = project.isDemo ? 'Demo Project' : image?.render ? 'Architectural render' : image ? 'Illustrative image' : 'Project image pending';
  if (image) {
    setProjectPhotoSource(photo, image.src, sizes);
    photo.alt = image.alt;
  } else {
    photo.parentElement.classList.add('catalog-image-pending');
    photo.remove();
  }
  return card;
}
