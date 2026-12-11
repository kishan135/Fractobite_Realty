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
  const widths = projectImageWidths[src];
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

const projectDemoDetails = (() => {
  const photos = {
    plots: [
      ['properties/plots', 'Aerial view of planted land parcels'],
      ['projects/planned-grounds', 'Plotted grounds and internal roads'],
      ['projects/gated-entrance', 'Landscaped development entrance'],
      ['locations/dholera-planning', 'Aerial concept for a planned district'],
      ['projects/boulevard', 'Tree-lined community avenue'],
      ['projects/garden', 'Landscaped pedestrian path'],
      ['projects/gazebo', 'Garden pavilion and seating'],
    ],
    villas: [
      ['hero/villa-1', 'Glass-fronted villa and reflecting pool'],
      ['hero/villa-2', 'White villa with a pool terrace'],
      ['hero/villa-3', 'Contemporary villa exterior at twilight'],
      ['hero/villa-4', 'Dark stone villa and swimming pool'],
      ['projects/villa-courtyard', 'Private villa courtyard'],
      ['projects/garden', 'Landscaped garden path'],
      ['projects/gazebo', 'Outdoor garden pavilion'],
    ],
    residential: [
      ['properties/residential', 'Apartment buildings at sunset'],
      ['about/skyline-1', 'Contemporary residential towers'],
      ['locations/growth-corridors', 'Residential buildings beside landscaped grounds'],
      ['properties/residential-hero', 'High-rise residential community'],
      ['about/skyline-2', 'Modern tower exterior'],
      ['about/skyline-3', 'Contemporary apartment architecture'],
      ['projects/garden', 'Community garden and walking path'],
    ],
    studios: [
      ['about/skyline-3', 'Contemporary apartment architecture'],
      ['properties/residential', 'Modern apartment buildings at sunset'],
      ['about/skyline-2', 'Modern urban apartment towers'],
      ['properties/residential-hero', 'Apartment community exterior'],
      ['about/skyline-1', 'Contemporary apartment towers'],
      ['projects/garden', 'Landscaped community garden'],
      ['locations/growth-corridors', 'Urban buildings beside landscaped grounds'],
    ],
  };

  const features = {
    plots: {
      highlights: [['building', 'Planned Development'], ['leaf', 'Green Open Spaces'],
        ['road', 'Internal Road Network'], ['layers', 'Community Infrastructure']],
      amenities: [['leaf', 'Landscaped Gardens'], ['shield', 'Gated Entrance'], ['road', 'Internal Roads'],
        ['lamp', 'Street Lighting'], ['drop', 'Water Infrastructure'], ['run', 'Open Recreation Lawn']],
      sizeLabel: 'Plot Sizes',
    },
    villas: {
      highlights: [['home', 'Independent Villa Design'], ['leaf', 'Private Outdoor Space'],
        ['building', 'Contemporary Architecture'], ['layers', 'Shared Lifestyle Spaces']],
      amenities: [['leaf', 'Private Garden'], ['drop', 'Swimming Pool'], ['building', 'Clubhouse'],
        ['run', 'Fitness Room'], ['shield', 'Gated Entry'], ['lamp', 'Landscaped Promenade']],
      sizeLabel: 'Built-up Area',
    },
    residential: {
      highlights: [['building', 'Modern Apartments'], ['home', 'Family-friendly Design'],
        ['road', 'Separate Pedestrian Access'], ['layers', 'Shared Lifestyle Spaces']],
      amenities: [['run', 'Children’s Play Area'], ['chart', 'Gymnasium'], ['building', 'Community Hall'],
        ['leaf', 'Landscaped Gardens'], ['road', 'Parking Facilities'], ['shield', 'Controlled Entry']],
      sizeLabel: 'Unit Area',
    },
    studios: {
      highlights: [['building', 'Studio Living Concept'], ['home', 'Flexible Interior Layout'],
        ['road', 'Urban Access Concept'], ['layers', 'Shared Spaces Concept']],
      amenities: [['building', 'Studio Layout'], ['leaf', 'Shared Open Space'], ['road', 'Pedestrian Access'],
        ['lamp', 'Common Lighting'], ['shield', 'Entry Concept'], ['home', 'Flexible Living']],
      sizeLabel: 'Studio Size',
    },
  };

  function sample({ category, photoStart, location, description, overview, propertyType, sizes, status, possession, distances }) {
    const pool = photos[category];
    const images = pool.map((_, index) => {
      const [path, alt] = pool[(photoStart + index) % pool.length];
      return { src: `assets/${path}.webp`, alt: `Illustrative image of ${alt.toLowerCase()}`, illustrative: true };
    });
    const { sizeLabel, ...items } = features[category];
    return {
      ...items,
      isDemo: true,
      category,
      location,
      description,
      overview,
      propertyType,
      heroImages: images.slice(0, 3),
      overviewImage: images[3],
      gallery: images.slice(1),
      specifications: { sizeLabel, sizes, status, possession },
      connectivity: distances ? ['Major road', 'Railway station', 'Airport', 'Town centre'].map((label, index) => ({
        label, detail: `Approx. ${distances[index]} km`, glyph: ['road', 'building', 'arrow', 'pin'][index],
      })) : [],
    };
  }

  return {
    'balaji-upvan': sample({
      category: 'plots', photoStart: 2, location: 'Upvan Grove',
      description: 'A garden-led land development concept with pocket parks and a shaded avenue.',
      overview: 'The Upvan Grove concept uses a landscaped avenue to connect small groups of homesites, each with access to a pocket park or seating area. The sample layout separates wider frontage parcels near the avenue from quieter inward-facing lots. An entry pavilion shows how arrivals, visitor access, and maintenance could be organised without sending traffic through every lane. Garden paths curve around planted areas rather than following the road throughout. The plan demonstrates the balance between privately held land and shared space that buyers might evaluate for a long-term home.',
      propertyType: 'Residential plots', sizes: '180–360 sq. yd.', status: 'Site planning', possession: 'Q2 2028', distances: [6, 14, 31, 9],
    }),
    'balaji-upvan-5-star-villa': sample({
      category: 'villas', photoStart: 0, location: 'Upvan Heritage Quarter',
      description: 'A courtyard villa concept with flexible family rooms and private outdoor space.',
      overview: 'This villa concept places the living and dining rooms around a private courtyard, giving the main floor daylight while keeping the street-facing rooms more secluded. A flexible ground-floor guest suite can serve as a study, and the example upper floor groups family bedrooms away from the entertaining areas. Covered patios extend the dining space towards the garden in cooler months. A small shared clubhouse and landscaped walking route illustrate how independent homes might sit within a quieter community. The example configurations provide a starting point for discussing family layouts during the demo.',
      propertyType: '4 & 5 BHK villas', sizes: '2,700–4,400 sq. ft.', status: 'Under construction', possession: 'Q3 2028', distances: [5, 15, 28, 7],
    }),
    'mirrikh-project': sample({
      category: 'residential', photoStart: 3, location: 'Eastmere District',
      description: 'A fictional apartment concept used to demonstrate the project page for a developer listing.',
      overview: 'This illustrative apartment scheme uses a shared courtyard to organise several buildings and separate pedestrian arrivals from vehicles. The conceptual homes vary between compact plans for smaller households and wider family layouts with a separate study nook. A multipurpose ground-floor room could be shared between meetings, exercise, and community events. Planting at the perimeter illustrates how a walkway might buffer the buildings from the street. The gallery and connectivity panel demonstrate how imagery and locality information could be presented once a specific development has been identified for the developer.',
      propertyType: '2 & 3 BHK apartments', sizes: '1,080–1,760 sq. ft.', status: 'Concept planning', possession: 'Q4 2028', distances: [3, 9, 23, 6],
    }),
    'greenfield-plots': sample({
      category: 'plots', photoStart: 0, location: 'Meadowgate',
      description: 'A sample plotted community built around a continuous green walking loop.',
      overview: 'Greenfield illustrates a straightforward grid of homesites with a continuous green loop around the quieter lanes. Most parcels face a shared street rather than a boundary wall, making examples of frontage, access, and setbacks easy to compare during a walkthrough. The concept leaves the centre open for a lawn and pavilion and reserves a short service route away from that space. Several lot widths demonstrate the trade-off between additional garden space and a narrower house footprint. Shared lighting and landscape zones illustrate infrastructure planning without suggesting any works are currently underway.',
      propertyType: 'Residential plots', sizes: '125–270 sq. yd.', status: 'Infrastructure planning', possession: 'Q1 2028', distances: [3, 10, 24, 6],
    }),
    'sunrise-land-estate': sample({
      category: 'plots', photoStart: 3, location: 'Sunrise Meadow',
      description: 'A low-density plotting concept with larger homesites and landscaped edges.',
      overview: 'Sunrise Land Estate illustrates a lower-density neighbourhood with broader parcels and a landscaped edge separating the homesites from the main approach. The first cluster offers shorter walks to the entrance, while the rear cluster is arranged around a quieter recreation lawn. The plan shows how larger frontages could accommodate a courtyard, a small home office, or outdoor seating without prescribing a house design. A secondary loop illustrates maintenance access, while paths connect shaded seating near the central lawn. The fictional concept helps compare plot sizes, street hierarchy, and open-space arrangements.',
      propertyType: 'Plotted development', sizes: '220–420 sq. yd.', status: 'Early site works', possession: 'Q3 2028', distances: [8, 18, 33, 13],
    }),
    'royal-palm-villas': sample({
      category: 'villas', photoStart: 1, location: 'Palmhaven Quarter',
      description: 'A villa neighbourhood concept with deep gardens and shaded pool terraces.',
      overview: 'Royal Palm demonstrates villa layouts with deep rear gardens and shaded terraces for outdoor meals. A double-height living room faces the garden, while service spaces and parking sit closer to the street for practical everyday use. The sample larger villa adds a family lounge upstairs, while the smaller plan emphasises a broad ground-floor living area. Narrow residential lanes branch from a common avenue with planting at each entrance. The concept also illustrates a shared pool and gathering room for occasions that need more space than a private garden can offer.',
      propertyType: '4 BHK villas', sizes: '2,600–3,500 sq. ft.', status: 'Under construction', possession: 'Q2 2028', distances: [4, 13, 26, 8],
    }),
    'elite-luxury-villas': sample({
      category: 'villas', photoStart: 2, location: 'Cedar Lantern',
      description: 'A contemporary villa concept with sheltered courtyards and flexible work areas.',
      overview: 'The Elite villa concept uses sheltered courtyards to bring daylight into the centre of each home. The ground-floor study has access near the entrance, keeping work and guest visits away from the quieter upstairs bedrooms. Wider example layouts make room for a secondary family lounge, while smaller configurations retain the same private outdoor area. The landscaped entry and shared fitness spaces illustrate a compact common zone that leaves more space between homes. The sample is designed to compare daylight, privacy, and the relationship between everyday rooms and outdoor living.',
      propertyType: '3 & 4 BHK villas', sizes: '2,350–3,650 sq. ft.', status: 'Structural works', possession: 'Q4 2028', distances: [6, 16, 30, 11],
    }),
    'grand-villa-estate': sample({
      category: 'villas', photoStart: 3, location: 'Crescent Estate',
      description: 'An estate-home concept with adaptable suites and an avenue of garden plots.',
      overview: 'The Grand Villa Estate preview shows larger family homes arranged along a planted avenue with deeper front setbacks. The sample floor plan separates formal entertaining areas from a more casual kitchen and garden dining area. A ground-floor suite illustrates options for multi-generational households, and the larger configuration introduces an independent work or hobby room. Garden setbacks allow the example houses to open to different sides of the plot without facing directly into neighbours’ living areas. A shared pavilion provides a place for gatherings while leaving the residential lanes relatively quiet.',
      propertyType: '4 & 5 BHK estate villas', sizes: '3,150–4,700 sq. ft.', status: 'Design development', possession: 'Q2 2029', distances: [7, 17, 34, 12],
    }),
    'urban-heights-residency': sample({
      category: 'residential', photoStart: 0, location: 'Alder Cross',
      description: 'An apartment concept with an active courtyard and family-friendly floor plans.',
      overview: 'Urban Heights groups its example apartment towers around a central courtyard, with car access placed at the perimeter. Compact two-bedroom plans show efficient living and dining layouts, while wider three-bedroom apartments provide more room for family visits and everyday storage. A shaded seating area near the play space gives caregivers a place to sit without blocking the main pedestrian route. The sample ground floor combines shared services and a multipurpose room near the entry. The concept demonstrates how unit choice, access, and shared facilities might fit a range of household needs.',
      propertyType: '2 & 3 BHK apartments', sizes: '980–1,640 sq. ft.', status: 'Foundation works', possession: 'Q3 2028', distances: [2, 8, 19, 5],
    }),
    'skyline-residency': sample({
      category: 'residential', photoStart: 1, location: 'Highcrest Quarter',
      description: 'A residential tower concept with corner layouts and shared indoor amenities.',
      overview: 'Skyline Residency illustrates compact towers that leave room for a pedestrian spine between the entrances. Sample corner units use glazing on two sides to bring more daylight into the living area, while interior plans offer a simpler layout with fewer corridors. A shared ground-floor lounge faces the landscaped walk, and resident parking is approached from a separate edge. The example upper floors highlight how balcony placement can influence privacy, orientation, and outdoor use. The concept provides material for comparing more compact homes with larger units intended for growing families.',
      propertyType: '2 & 3 BHK apartments', sizes: '1,120–1,870 sq. ft.', status: 'Under construction', possession: 'Q1 2029', distances: [4, 7, 20, 6],
    }),
    'greenview-apartments': sample({
      category: 'residential', photoStart: 2, location: 'Greenbank Commons',
      description: 'A garden-facing apartment concept with shorter walking routes and flexible plans.',
      overview: 'Greenview arranges sample apartment buildings so living rooms and balconies can look towards planted courtyards rather than the service approach. A continuous path links the entrances, play space, and community room without requiring residents to cross the main parking aisle. The example two-bedroom homes make practical use of smaller footprints, while selected three-bedroom layouts add a flexible room for work or visiting family. Landscape edges create places to sit as well as a buffer around pedestrian routes. The concept helps demonstrate how shared greenery and accessible circulation can shape everyday apartment living.',
      propertyType: '2 & 3 BHK apartments', sizes: '1,040–1,730 sq. ft.', status: 'Site development', possession: 'Q4 2028', distances: [5, 11, 25, 9],
    }),
    'urban-nest-studios': sample({
      category: 'studios', photoStart: 0, location: 'Location to be confirmed',
      description: 'Illustrative compact studio living concept with flexible open-plan space.',
      overview: 'Urban Nest Studios is a demo concept illustrating an open-plan studio layout. Images and features are illustrative; the project location, availability, and specifications have not been verified.',
      propertyType: 'Studio apartment concept', sizes: 'To be confirmed', status: 'Demo concept', possession: 'To be confirmed', distances: null,
    }),
    'metro-loft-studios': sample({
      category: 'studios', photoStart: 1, location: 'Location to be confirmed',
      description: 'Illustrative modern studio concept for streamlined urban living.',
      overview: 'Metro Loft Studios is a demo concept showing a compact apartment approach. Images and features are illustrative; no location, availability, or project specifications are confirmed.',
      propertyType: 'Studio apartment concept', sizes: 'To be confirmed', status: 'Demo concept', possession: 'To be confirmed', distances: null,
    }),
    'skyline-studio-collection': sample({
      category: 'studios', photoStart: 2, location: 'Location to be confirmed',
      description: 'Illustrative studio apartment concept with a contemporary city setting.',
      overview: 'Skyline Studio Collection is a demo concept for modern studio apartments. Images and features are illustrative; the project location, availability, and specifications await confirmation.',
      propertyType: 'Studio apartment concept', sizes: 'To be confirmed', status: 'Demo concept', possession: 'To be confirmed', distances: null,
    }),
    ...Object.fromEntries([
      ['dholera-greenfield-plots', 'properties/plots', 'Illustrative aerial view of plotted land'],
      ['dholera-industrial-park', 'locations/dholera-industrial-concept', 'Illustrative industrial district concept'],
      ['dholera-premium-villa-plots', 'properties/villas', 'Illustrative villa and landscaped grounds'],
    ].map(([id, path, alt]) => [id, {
      category: 'dholera',
      location: 'Dholera, Gujarat',
      heroImages: [{ src: `assets/${path}.webp`, alt, illustrative: true }],
    }])),
  };
})();

const propertyProjects = (() => {
  const photo = (src, alt) => ({ src: `assets/${src}.webp`, alt, illustrative: true });

  const plots = photo('projects/planned-grounds', 'Illustrative aerial view of landscaped plots');
  const villa = photo('hero/villa-1', 'Illustrative glass-fronted villa and swimming pool at dusk');

  function demo(name, category, propertyType, image) {
    return {
      name: `${name} — Demo`,
      category,
      propertyType,
      isDemo: true,
      cardImage: image,
    };
  }

  const demoProjects = {
    'greenfield-plots': demo('Greenfield Plots', 'plots', 'Residential plots',
      photo('properties/plots', 'Illustrative view of landscaped land parcels')),
    'sunrise-land-estate': demo('Sunrise Land Estate', 'plots', 'Land development',
      photo('locations/dholera-planning', 'Illustrative aerial view of a planned land development')),
    'royal-palm-villas': demo('Royal Palm Villas', 'villas', 'Luxury villas',
      photo('properties/villas', 'Illustrative villa with a swimming pool')),
    'elite-luxury-villas': demo('Elite Luxury Villas', 'villas', 'Luxury villas',
      photo('hero/villa-3', 'Illustrative contemporary villa at dusk')),
    'grand-villa-estate': demo('The Grand Villa Estate', 'villas', 'Luxury villas',
      villa),
    'urban-heights-residency': demo('Urban Heights Residency', 'residential', 'Residential apartments',
      photo('properties/residential', 'Illustrative apartment towers')),
    'skyline-residency': demo('Skyline Residency', 'residential', 'Residential apartments',
      photo('about/skyline-1', 'Illustrative high-rise residential skyline')),
    'greenview-apartments': demo('Greenview Apartments', 'residential', 'Residential apartments',
      photo('locations/growth-corridors', 'Illustrative residential towers beside landscaped grounds')),
    'urban-nest-studios': demo('Urban Nest Studios', 'studios', 'Studio apartment concept',
      photo('about/skyline-3', 'Illustrative modern apartment architecture')),
    'metro-loft-studios': demo('Metro Loft Studios', 'studios', 'Studio apartment concept',
      photo('properties/residential', 'Illustrative contemporary apartment buildings')),
    'skyline-studio-collection': demo('Skyline Studio Collection', 'studios', 'Studio apartment concept',
      photo('about/skyline-2', 'Illustrative urban apartment towers')),
  };

  const dholeraDemoProjects = {
    'dholera-greenfield-plots': {
      name: 'Dholera Greenfield Plots', category: null, propertyType: 'Residential Plots',
      location: 'Dholera, Gujarat', isDemo: true,
      description: 'Planned residential plot opportunities in the Dholera region.',
      cardImage: photo('properties/plots', 'Illustrative aerial view of plotted land'),
    },
    'dholera-industrial-park': {
      name: 'Dholera Industrial Park', category: null, propertyType: 'Industrial Land',
      location: 'Dholera, Gujarat', isDemo: true,
      description: 'Illustrative industrial land opportunities near planned development corridors.',
      cardImage: photo('locations/dholera-industrial-concept', 'Illustrative industrial district concept'),
    },
    'dholera-premium-villa-plots': {
      name: 'Dholera Premium Villa Plots', category: null, propertyType: 'Villa Plots',
      location: 'Dholera, Gujarat', isDemo: true,
      description: 'Illustrative premium villa plot opportunities in the Dholera region.',
      cardImage: photo('properties/villas', 'Illustrative villa and landscaped grounds'),
    },
  };

  // Keep confirmed facts here. Illustrative detail fields belong in projectDemoDetails.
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
      cardImage: photo('properties/plots', 'Illustrative aerial view of plotted land'),
      relatedProjectIds: ['balaji-upvan-5-star-villa'],
    },
    'balaji-upvan-5-star-villa': {
      name: 'Balaji Upvan 5 Star Villa',
      category: null,
      featured: true,
      cardImage: photo('properties/villas', 'Illustrative villa and swimming pool'),
      relatedProjectIds: ['balaji-upvan'],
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
      heroImages: [],
      gallery: [],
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
    'mirrikh-project': {
      developer: 'Mirrikh Group',
      category: null,
      description: 'A specific Mirrikh Group project has yet to be identified. Project details will appear here once confirmed.',
    },
    ...demoProjects,
    ...dholeraDemoProjects,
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
