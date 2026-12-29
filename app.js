(function () {
  "use strict";

  const config = Object.assign(
    {
      contactEmail: "ossettwholesale@gmail.com",
      phone: "07380439443",
      tyrescopeEmbedUrl: "",
      web3FormsAccessKey: "",
    },
    window.OSSETT_CONFIG || {},
  );
  const siteUtils = window.OssettSiteUtils;
  const phoneHref = siteUtils.telephoneHref(config.phone);
  const whatsappNumber = siteUtils.whatsappNumber(config.phone);

  const tyreApi = window.OssettTyreApi || null;
  const tyreEnquiryApi = window.OssettTyreEnquiry || null;
  const tyreScope = window.OssettTyreScope || null;
  let tyreClient = null;
  let tyreEnquiryClient = null;
  let tyreConfigError = null;
  let tyreEnquiryConfigError = null;
  let reviewTimer = null;
  if (tyreApi) {
    try {
      tyreClient = tyreApi.createClient();
    } catch (error) {
      tyreConfigError = error;
    }
  } else {
    tyreConfigError = new Error("The tyre API adapter did not load.");
  }
  if (tyreEnquiryApi) {
    try {
      tyreEnquiryClient = tyreEnquiryApi.createClient({ accessKey: config.web3FormsAccessKey });
    } catch (error) {
      tyreEnquiryConfigError = error;
    }
  } else {
    tyreEnquiryConfigError = new Error("The tyre enquiry adapter did not load.");
  }

  const navItems = [
    ["/", "Home"],
    ["/services", "Services"],
    ["/blog", "Advice"],
    ["/mot-check", "MOT check"],
    ["/contact-us", "Contact"],
    ["/order-your-tyres-online", "Find tyres"],
  ];

  const socialLinks = [
    {
      name: "Facebook",
      href: "https://www.facebook.com/ossetttyres",
      icon: '<path d="M13.3 22v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V4.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7V14h2.9v8h3.4Z"/>',
    },
    {
      name: "Instagram",
      href: "https://www.instagram.com/ossetttyres/",
      icon: '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.7" cy="6.4" r="1.15"/>',
    },
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/company/ossett-tyres/",
      icon: '<path d="M6.3 8.2H3.4V21h2.9V8.2ZM4.8 3A1.8 1.8 0 1 0 4.8 6.6 1.8 1.8 0 0 0 4.8 3Zm8.2 5.2h-2.8V21H13v-6.3c0-1.7.3-3.3 2.4-3.3 2 0 2.1 1.9 2.1 3.4V21h2.9v-7c0-3.4-.7-6-4.7-6a4.1 4.1 0 0 0-3.7 2h-.1V8.2Z"/>',
    },
    {
      name: "X",
      href: "https://x.com/ossetttyres",
      icon: '<path d="M5 4h4.3l3.6 5.1L17.2 4H19l-5.3 6.3L20 20h-4.3l-4-5.7L6.9 20H5l5.8-6.9L5 4Zm3.4 1.5H7.8l8.7 13h.7l-8.8-13Z"/>',
    },
  ];

  const brands = [
    ["Yokohama", "/assets/brands/yokohama.png"],
    ["West Lake Tires", "/assets/brands/west-lake.png"],
    ["Uniroyal", "/assets/brands/uniroyal.png"],
    ["Pirelli", "/assets/brands/pirelli.png"],
    ["Triangle", "/assets/brands/triangle.png"],
    ["Roadstone", "/assets/brands/roadstone.png"],
    ["Michelin", "/assets/brands/michelin.png"],
    ["Hankook", "/assets/brands/hankook.png"],
    ["Riken", "/assets/brands/riken.png"],
    ["Prestivo Performance Tyres", "/assets/brands/prestivo.png"],
    ["Nexen Tire", "/assets/brands/nexen.png"],
    ["Goodyear", "/assets/brands/goodyear.png"],
    ["Maxxis", "/assets/brands/maxxis.png"],
    ["Matador", "/assets/brands/matador.png"],
    ["Continental", "/assets/brands/continental.png"],
    ["Bridgestone", "/assets/brands/bridgestone.png"],
    ["Leao Tire", "/assets/brands/leao.png"],
    ["Dunlop", "/assets/brands/dunlop.png"],
    ["Giti", "/assets/brands/giti.png"],
    ["Avon Tyres", "/assets/brands/avon.png"],
  ];

  const enquiryBrandsByTier = Object.freeze({
    Premium: ["Bridgestone", "Continental", "Goodyear", "Michelin", "Pirelli", "Yokohama"],
    "Mid-range": ["Avon Tyres", "Dunlop", "Giti", "Hankook", "Matador", "Maxxis", "Nexen Tire", "Riken", "Roadstone", "Uniroyal"],
    Budget: ["Leao Tire", "Prestivo Performance Tyres", "Riken", "Roadstone", "Triangle", "West Lake Tires"],
  });

  const reviews = [
    {
      name: "C Crook",
      initial: "C",
      copy: "Got four tyres replaced, fast service, great price, friendly and helpful. Would definitely go there again.",
    },
    {
      name: "Pav L.",
      initial: "P",
      copy: "Quick turnaround, great pricing. Sourced some wheel nuts for me for the following day. Highly recommended.",
    },
    {
      name: "Jonjo Hancock Fell",
      initial: "J",
      copy: "Really great - had an emergency with a puncture, turned up and they sorted me a new tyre straightaway. Recommended!",
    },
  ];

  const articles = {
    "/blog-post1": {
      title: "The Most Reliable Cars for New Drivers in 2023",
      date: "2025-08-28",
      read: "5 min read",
      imageClass: "blog-car",
      alt: "a red car parked in a parking lot",
      sections: [
        [
          "Introduction to Car Reliability",
          "Reliability describes how likely a car is to keep working without repeated mechanical faults or unexpected breakdowns. It matters to every buyer, but especially to a new driver who needs safe, dependable transport while gaining experience on the road.",
          "Build quality is one of the foundations of reliability. Strong materials, careful assembly and components designed to last generally mean fewer problems as a vehicle gets older.",
          "A manufacturer’s reputation is useful evidence too. Carmakers known for dependable models tend to invest in engineering, testing and quality control, while sensible maintenance costs help owners keep the vehicle in good condition without creating financial strain.",
          "Safety technology also contributes to a dependable first car. Features that help prevent collisions, together with predictable handling and responsive controls, give an inexperienced driver more confidence and control.",
          "A reliable car can also be cost-effective through better fuel economy, manageable insurance and fewer repair bills. That peace of mind lets a new driver concentrate on improving their skills instead of worrying about the next breakdown.",
        ],
        [
          "Top Reliable Cars for New Drivers",
          "Several 2023 models stand out for combining affordability, safety and dependable ownership, making them practical choices for someone buying an early car.",
          "The Toyota Corolla has a long reputation for resilience and practicality. Its strong fuel economy, comfortable ride, automatic emergency braking and lane-support technology make it particularly approachable for a new driver.",
          "The Honda Civic pairs durable engineering with an enjoyable drive, a roomy interior and strong safety results. Its efficient fuel use also helps a novice motorist keep everyday running costs under control.",
          "The Hyundai Elantra combines modern styling with easy-to-use technology, good safety performance and a comprehensive warranty. Those qualities make it an attractive hatchback-style option for a first-time owner.",
          "For drivers who prefer a compact SUV, the Subaru Crosstrek offers standard all-wheel drive, extra ground clearance and driver-assistance features. Its dependable record makes it useful across a wider range of road and weather conditions.",
          "Reliability ratings and owner feedback support these choices. Selecting a car with a proven record gives a new driver a safer, more reassuring start to independent motoring.",
        ],
        [
          "Factors to Consider When Choosing a Reliable Car",
          "Fuel efficiency should be considered early because new drivers are often working within a tight budget. A car that travels farther on each litre reduces ongoing costs as well as its environmental impact.",
          "Vehicle size matters too. A compact car is usually easier to position, park and manoeuvre through busy or narrow streets while a novice is still developing spatial awareness.",
          "Insurance costs can vary greatly between models, so quotations should be checked before buying. Choosing a car in a more affordable insurance group can make a major difference to the total cost of ownership.",
          "Resale value is another useful measure. Models that depreciate more slowly leave an owner in a stronger position when it is time to change or upgrade the vehicle.",
          "Modern safety equipment such as stability control, lane-departure warnings and automatic emergency braking offers valuable extra protection for an inexperienced driver.",
          "Finally, research the individual vehicle’s history and reliability record, then take a proper test drive to assess comfort and handling. Understanding likely servicing costs, finance choices and the room available for negotiation helps ensure the final purchase suits both practical needs and budget.",
        ],
        [
          "Maintenance Tips for Ensuring Long-Term Reliability",
          "Regular servicing is essential to long-term reliability. New drivers should learn the schedule in the owner’s manual and follow the manufacturer’s intervals for engine oil, brakes, transmission and other major components.",
          "Keeping to that schedule allows small faults to be addressed before they develop into expensive repairs or leave the vehicle unusable.",
          "Tyres need regular attention as well. Correct pressure supports safe handling and fuel efficiency, while rotation and tread-depth checks promote even wear. Worn brake pads should also be dealt with promptly.",
          "Engine oil, coolant, brake fluid and transmission fluid should be inspected at suitable intervals. Low levels can cause serious damage, and dashboard warning lights should never be ignored because they often signal that a check or refill is required.",
          "A maintenance log recording service dates, replacement parts and fluid changes gives both the driver and mechanic a clear picture of the car’s condition. Building a relationship with a trusted garage also makes it easier to receive advice tailored to the vehicle.",
          "Combining these habits helps a new driver protect both the reliability and the useful life of their car.",
        ],
      ],
    },
    "/blog-post": {
      title: "10 Effective Ways to Increase Your Car's Longevity",
      date: "2025-08-28",
      read: "4 min read",
      imageClass: "blog-service",
      alt: "person in black jacket driving car",
      sections: [
        [
          "Regular Maintenance: The Key to Longevity",
          "A vehicle’s lifespan depends heavily on the maintenance it receives. Following the manufacturer’s service schedule preserves performance and efficiency through routine oil changes, tyre rotations, brake inspections and fluid checks.",
          "Fresh engine oil lubricates moving parts and limits friction, while rotating the tyres encourages even wear and dependable grip. Both jobs help important components last longer.",
          "Brake inspections protect safety and can reveal worn pads or low fluid before further damage occurs. The same preventive approach can catch a small oil leak or another minor fault before it becomes a costly repair.",
          "Staying proactive therefore improves reliability, controls repair costs and supports a safer, more efficient driving experience throughout the life of the car.",
        ],
        [
          "Driving Habits That Promote Longevity",
          "Driving style has a direct effect on wear. Gradual acceleration and deceleration reduce the strain placed on the engine, transmission and brakes compared with repeated aggressive starts and stops.",
          "Maintaining a smooth, steady pace gives mechanical components gentler transitions and helps prevent unnecessary wear over time.",
          "Keeping within speed limits reduces engine workload and fuel consumption. It can therefore benefit both the life of the engine and the cost of running the vehicle.",
          "Drivers should anticipate junctions and traffic so they can brake progressively. Hard braking, rapid lane changes and tailgating all increase wear and can shorten the service life of tyres and braking components.",
          "Long periods of idling waste fuel and place unnecessary demand on the engine. Turning the car off during a prolonged wait, where safe and appropriate, is another simple way to protect efficiency and longevity.",
        ],
        [
          "The Importance of Quality Fuel and Fluids",
          "Fuel and fluid quality influence both engine performance and long-term durability. Using the grade recommended for the vehicle supports efficient combustion, whereas unsuitable low-quality fuel can leave deposits and reduce efficiency.",
          "Impurities and incomplete combustion can create carbon build-up within important engine components, increasing wear as mileage accumulates.",
          "Engine oil, transmission fluid, brake fluid and coolant should all meet the manufacturer’s specification. Incorrect or substandard products can cause overheating, poor lubrication and, in severe cases, component failure.",
          "Engine oil is especially important because it lubricates and helps cool internal parts. A suitable, good-quality oil supports smoother operation and a longer engine life.",
          "Fluid levels and condition should be checked regularly, with replacements completed at the recommended intervals. These inspections can expose developing problems before they result in major repairs.",
        ],
        [
          "Protecting Your Vehicle from the Elements",
          "Weather exposure can shorten a vehicle’s life. Moisture from rain or snow encourages rust, particularly where stone chips or scratches have broken the paint surface, so damage should be inspected and protected promptly.",
          "Strong sunlight can fade paint and cause dashboard, seat and trim materials to crack. Sunshades, shaded parking, regular washing and a quality wax give the interior and exterior useful protection.",
          "Covered parking provides a barrier against harsh conditions. A garage or canopy is ideal, while a correctly fitted vehicle cover can help when permanent shelter is unavailable.",
          "These precautions limit environmental wear and help the bodywork, cabin and mechanical components remain in better condition.",
          "Making weather protection part of normal vehicle care can preserve the car’s appearance, integrity and useful life for years to come.",
        ],
      ],
    },
  };

  function normalisePath(pathname) {
    return pathname.replace(/\/+$/, "") || "/";
  }

  const dateFormatter = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

  function dateMeta(date, read) {
    const displayDate = dateFormatter.format(new Date(`${date}T12:00:00Z`));
    return `<time datetime="${date}">${displayDate}</time> · ${read}`;
  }

  function iconLink(item, className = "") {
    return `<a class="social-link ${className}" href="${item.href}" target="_blank" rel="noreferrer" aria-label="${item.name}"><svg viewBox="0 0 24 24" aria-hidden="true">${item.icon}</svg></a>`;
  }

  function tyreLogo() {
    return '<span class="wordmark-image-frame" aria-hidden="true"><img class="wordmark-image" src="assets/tyre-logo.png" alt="" width="375" height="377" decoding="async" /></span><span class="wordmark-text"><strong>Ossett</strong><span>Tyres</span></span><span class="sr-only">Ossett Tyres home</span>';
  }

  function header(path) {
    const links = navItems
      .map(([href, label]) => {
        const current = path === href || (href === "/blog" && path.startsWith("/blog-post"));
        return `<a href="${href}"${current ? ' class="is-active" aria-current="page"' : ""}>${label}</a>`;
      })
      .join("");
    return `
      <header class="site-header">
        <div class="header-utility"><div class="content-shell"><span>Independent Sheffield tyre &amp; service workshop</span><span>Open 7 days</span></div></div>
        <div class="header-inner">
          <a class="site-logo wordmark" href="/" aria-label="Ossett Tyres home">${tyreLogo()}</a>
          <nav class="primary-nav" id="primary-navigation" aria-label="Primary navigation">${links}</nav>
          <div class="header-actions">
            <a class="header-phone" href="tel:${phoneHref}"><span>Call the workshop</span><strong>${config.phone}</strong></a>
            <a class="button button-primary nav-find-tyres${path === "/order-your-tyres-online" ? " is-active" : ""}" href="/order-your-tyres-online"${path === "/order-your-tyres-online" ? ' aria-current="page"' : ""}>Find tyres</a>
          </div>
          <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation">
            <span></span><span></span><span></span><span class="sr-only">Open navigation</span>
          </button>
        </div>
      </header>`;
  }

  function footer() {
    return `
      <footer class="site-footer">
        <div class="footer-inner content-shell">
          <div class="footer-grid">
          <div class="footer-brand">
            <a class="wordmark wordmark-footer" href="/" aria-label="Ossett Tyres home">${tyreLogo()}</a>
            <p>Tyres, puncture repairs and dependable vehicle servicing from an independent Sheffield workshop.</p>
            <div class="footer-socials" aria-label="Social media">
              ${socialLinks.slice(0, 2).map((item) => iconLink(item)).join("")}
              ${iconLink(
                {
                  name: "TikTok",
                  href: "https://www.tiktok.com/@ossett.tyres.auto",
                  icon: '<path d="M15.4 3c.3 2.2 1.6 3.5 3.6 3.7v3.1a8.8 8.8 0 0 1-3.6-.9v6.5a6.4 6.4 0 1 1-5.5-6.3v3.2a3.3 3.3 0 1 0 2.3 3.1V3h3.2Z"/>',
                },
              )}
            </div>
          </div>
          <nav class="footer-nav" aria-label="Footer navigation"><h2>Explore</h2><a href="/services">Services</a><a href="/blog">Advice</a><a href="/mot-check">MOT &amp; tax check</a><a href="/contact-us">Contact</a><a href="/order-your-tyres-online">Find tyres</a></nav>
          <div class="footer-contact"><h2>Visit the workshop</h2><address>9 Farfield Road<br />Neepsend, Sheffield<br />S3 8AB</address><a href="tel:${phoneHref}">${config.phone}</a><a href="mailto:${config.contactEmail}">${config.contactEmail}</a></div>
          <div class="footer-hours"><h2>Opening hours</h2><p>Mon–Sat <strong>8:30–18:00</strong></p><p>Sunday <strong>9:00–17:00</strong></p><a class="button button-primary" href="/order-your-tyres-online">Check availability</a></div>
          </div>
          <div class="footer-utility"><p>© 2026 Ossett Tyres. All rights reserved.</p><p>Independent tyre and car service workshop in Sheffield.</p></div>
        </div>
      </footer>
      <nav class="mobile-action-dock" aria-label="Quick actions"><a href="tel:${phoneHref}"><span>Call</span></a><a class="dock-primary" href="/order-your-tyres-online"><span>Find tyres</span></a><a class="whatsapp-button" href="https://wa.me/${whatsappNumber}" target="_blank" rel="noreferrer" aria-label="Message Ossett Tyres on WhatsApp">
        <img src="assets/whatsapp-logo.png" alt="" width="1280" height="1067" decoding="async" />
        <span>WhatsApp</span></a></nav>`;
  }

  function cookieNotice() {
    return `
      <aside class="cookie-notice" aria-label="Cookie notice" data-cookie-notice>
        <p>This website uses cookies to provide necessary site functionality and to improve your experience. By using this website, you agree to our use of cookies.</p>
        <div class="cookie-actions">
          <button type="button" class="button button-dark button-small" data-cookie-accept>Accept</button>
          <button type="button" class="cookie-decline" data-cookie-decline>Decline</button>
        </div>
      </aside>`;
  }

  function sourceMedia(className, alt) {
    return `<div class="source-media ${className}" role="img" aria-label="${alt}"></div>`;
  }

  function pageFrame(path, main, options = {}) {
    const bodyClass = options.bodyClass || "";
    return `${header(path)}<main id="main-content" class="${bodyClass}" tabindex="-1">${main}</main>${footer()}${cookieNotice()}`;
  }

  function serviceCards({ dark = false } = {}) {
    const cards = [
      ["home-service-repair", "Punctures & damage", "Reliable Tyre Repair", "Our fast and efficient tyre repair services are designed to keep you safe on the road, ensuring that you can travel with peace of mind knowing that your vehicle is in excellent condition."],
      ["home-service-sales", "Replacement tyres", "Affordable Tyre Sales", "We offer a wide selection of quality tyres suitable for all types of vehicles, including cars, trucks, and SUVs, ensuring you find the perfect fit at competitive prices."],
      ["home-service-car", "Routine maintenance", "Expert Car Servicing", "Comprehensive car servicing to ensure your vehicle runs smoothly and efficiently. Regular maintenance not only helps to prolong the life of your vehicle but also enhances its performance and safety on the road."],
    ];
    return `<ul class="service-editorial-list ${dark ? "on-dark" : ""}">${cards
      .map(
        ([imageClass, label, title, copy]) => `<li class="service-editorial-item">
          <span class="service-number">${label}</span>
          <div class="service-editorial-copy"><h3>${title}</h3><p>${copy}</p><a href="/services">Explore this service <span aria-hidden="true">→</span></a></div>
          ${sourceMedia(imageClass, title)}
        </li>`,
      )
      .join("")}</ul>`;
  }

  function homePage(path) {
    const reviewCards = reviews
      .map(
        (review) => `<article class="review-card">
          <div class="review-meta"><span class="stars" aria-label="5 out of 5 stars">★★★★★</span><span>Customer review</span></div>
          <p>${review.copy}</p>
          <footer><span class="review-avatar">${review.initial}</span><strong>${review.name}</strong></footer>
        </article>`,
      )
      .join("");
    const main = `
      <section class="home-hero">
        <div class="hero-layout content-shell">
          <div class="hero-content">
            <p class="eyebrow">Tyres &amp; car servicing · Neepsend</p>
            <h1>Sheffield tyres,<br /><em>sorted properly.</em></h1>
            <p class="hero-lead">Straight-talking tyre fitting, puncture repairs and vehicle servicing from an independent workshop open seven days a week.</p>
            <div class="hero-actions"><a class="button button-primary" href="#home-tyre-finder">Check tyre availability</a><a class="button button-outline" href="tel:${phoneHref}">Call ${config.phone}</a></div>
            <ul class="hero-points" aria-label="Workshop benefits"><li>20 stocked tyre brands</li><li>Fast puncture help</li><li>All makes &amp; models</li></ul>
          </div>
          <div class="hero-side">
            <div class="hero-media">${sourceMedia("home-workshop", "Blue car being serviced outside Ossett Tyres")}<span class="hero-media-label">9 Farfield Road · Sheffield</span></div>
            <div class="hero-finder" id="home-tyre-finder">${tyreForm({ compact: true, heading: "Find tyres &amp; send us an enquiry" })}<a class="mot-check-link" href="/mot-check">Free MOT &amp; tax check →</a></div>
          </div>
        </div>
      </section>

      <section class="proof-rail" aria-label="Why motorists choose Ossett Tyres"><div class="content-shell"><div><strong>7 days</strong><span>Open every week</span></div><div><strong>20 brands</strong><span>Budget to premium</span></div><div><strong>5 stars</strong><span>From real customers</span></div><div><strong>S3 8AB</strong><span>Neepsend workshop</span></div></div>
      </section>

      <section class="services-editorial dark-section"><div class="content-shell">
        <header class="section-heading split-heading"><div><p class="eyebrow">Workshop services</p><h2>Practical help for the road ahead.</h2></div><p>From an urgent puncture to routine maintenance, our team keeps the process clear and gets you safely moving again.</p></header>
        ${serviceCards({ dark: true })}
      </div></section>

      <section class="workshop-story content-shell">
        <div class="workshop-story-copy"><p class="eyebrow">Local. Capable. Independent.</p><h2>Your trusted tyre experts in Sheffield.</h2><p>We provide quality tyre repair, sales and car servicing with a focus on honest advice, fair value and road safety.</p><a class="text-link" href="/services">See everything we do <span aria-hidden="true">→</span></a></div>
        <div class="workshop-story-media">${sourceMedia("gallery-two", "Technician fitting a wheel at Ossett Tyres")}<blockquote>“Fast service, great price, friendly and helpful.”</blockquote></div>
      </section>

      <section class="reviews-section reviews-editorial content-shell" aria-label="Customer reviews">
        <header class="section-heading split-heading"><div><p class="eyebrow">Customer feedback</p><h2>Good work travels by word of mouth.</h2></div><div class="review-summary"><span class="stars" aria-label="5 out of 5 stars">★★★★★</span><span>Three recent customer stories</span><a class="text-link" href="https://www.google.com/search?q=Ossett+Tyres+Sheffield+reviews" target="_blank" rel="noreferrer">View on Google</a></div></header>
        <div class="review-carousel">
          <button class="carousel-arrow previous" type="button" aria-label="Previous reviews" data-review-prev>‹</button>
          <div class="review-viewport"><div class="review-track" data-review-track>${reviewCards}</div></div>
          <button class="carousel-arrow next" type="button" aria-label="Next reviews" data-review-next>›</button>
        </div>
        <button class="review-pause" type="button" data-review-pause aria-label="Pause automatic review rotation">Ⅱ</button>
      </section>

      <section class="brands-section brands-support section-shell"><header class="section-heading split-heading"><div><p class="eyebrow">Tyres for every budget</p><h2>Brands we fit and trust.</h2></div><p>Choose from 20 recognised budget, mid-range and premium tyre brands. Call to confirm live stock and pricing.</p></header><ul class="brand-grid" aria-label="Tyre brands we stock">${brands.map(([name, image]) => `<li class="brand" translate="no"><img src="${image}" alt="${name} tyre logo" width="160" height="48" loading="lazy" decoding="async" /></li>`).join("")}</ul></section>
      ${locationSection("home")}`;
    return pageFrame(path, main, { bodyClass: "home-page" });
  }

  function servicesPage(path) {
    const topServices = [
      ["services-tyre-repair", "Punctures & damage", "Tyre Repair Services", "We offer professional tyre repair services to ensure your safety and vehicle performance on the road."],
      ["services-tyre-sales", "Replacement tyres", "Tyre Sales", "Explore our wide range of quality tyres for all makes and models, ensuring optimal performance."],
      ["services-car", "Routine maintenance", "Car Servicing", "Our car servicing includes comprehensive checks and maintenance to keep your vehicle running smoothly."],
    ];
    const main = `
      <section class="page-masthead services-masthead dark-section"><div class="content-shell"><p class="eyebrow">Workshop services · Sheffield</p><h1>Good work.<br />No runaround.</h1><p>Tyre repairs, replacement tyres and dependable car servicing for motorists across Sheffield.</p><div class="masthead-actions"><a class="button button-primary" href="/order-your-tyres-online">Find tyres</a><a class="button button-outline" href="tel:${phoneHref}">Call the workshop</a></div></div></section>
      <section class="services-ledger content-shell">
        <header class="section-heading split-heading"><div><p class="eyebrow">What we do</p><h2>Three essentials, handled properly.</h2></div><p>Clear advice, quality parts and practical solutions for the jobs that keep your vehicle safe and dependable.</p></header>
        <ul class="services-feature-grid">${topServices
          .map(
            ([imageClass, label, title, copy], index) => `<li class="feature-card service-ledger-item"><span class="service-number">${label}</span><div class="service-ledger-copy"><h3>${title}</h3><p>${copy}</p>${index === 0 ? `<a href="tel:${phoneHref}">Need urgent help? Call now</a>` : `<a href="/contact-us">Ask the workshop</a>`}</div>${sourceMedia(imageClass, title)}</li>`,
          )
          .join("")}</ul>
      </section>

      <section class="gallery-section gallery-editorial content-shell">
        <header class="section-heading split-heading">
          <div><p class="eyebrow">Inside the workshop</p><h2>Real work, every day.</h2></div>
          <p>A look at our Sheffield team fitting, repairing and preparing vehicles for the road.</p>
        </header>
        <div class="gallery-grid">
          ${[
            ["gallery-one", "Ossett Tyres workshop entrance and tyre stock"],
            ["gallery-two", "Technician fitting a wheel to a van"],
            ["gallery-three", "Technician repairing a van tyre"],
            ["gallery-four", "Team member arranging tyres"],
            ["gallery-five", "New tyre stock"],
            ["gallery-six", "Blue car at the Ossett Tyres workshop"],
          ]
            .map(([className, alt]) => sourceMedia(className, alt))
            .join("")}
        </div>
      </section>

      ${locationSection("services")}`;
    return pageFrame(path, main, { bodyClass: "services-page" });
  }

  function blogPage(path) {
    const cards = [
      ["/blog-post1", "blog-car", "The Most Reliable Cars for New Drivers in 2023", "", "2025-08-28", "5 min read"],
      ["/blog-post", "blog-service", "10 Effective Ways to Increase Your Car's Longevity", "", "2025-08-28", "4 min read"],
      [
        null,
        "blog-wheel",
        "Discover Quality Tyre Repair, Sales and Car Servicing at Ossett Tyres!",
        "At Ossett Tyres, we specialize in tyre repair, sales, and reliable car servicing. Our skilled team is dedicated to providing exceptional service and ensuring your vehicle is safe on the road. Visit us today at 9 Farfield Rd, Neepsend, Sheffield, for all your tyre needs and servicing!",
        "2024-05-08",
        "1 min read",
      ],
      [
        null,
        "blog-race",
        "Essential Tyre Repair, Sale, and Car Servicing Tips for Vehicle Owners",
        "At Ossett Tyres, we specialize in tyre repair, sales, and comprehensive car servicing. Discover essential tips for maintaining your vehicle's tyres, ensuring safety on the road, and maximizing performance. Visit us at 9 Farfield Rd, Sheffield, or call +44 7380 439443 for expert assistance and quality service.",
        "2024-05-08",
        "1 min read",
      ],
    ];
    const [featured, ...remainingCards] = cards;
    const featuredContent = `${sourceMedia(featured[1], featured[2])}<div class="blog-featured-copy"><p class="eyebrow">Featured advice</p><h2>${featured[2]}</h2><p>Practical guidance for choosing a dependable first car, from running costs and safety to everyday reliability.</p><span class="blog-meta">${dateMeta(featured[4], featured[5])}</span><span class="text-link">Read the article <span aria-hidden="true">→</span></span></div>`;
    const main = `<section class="blog-masthead content-shell page-top"><p class="eyebrow">Ossett Tyres advice</p><h1>Useful notes<br />for the road.</h1><p>Plain-spoken tyre, maintenance and vehicle guidance from your local Sheffield workshop.</p></section>
      <section class="blog-index content-shell"><article class="blog-featured"><a class="blog-card-link" href="${featured[0]}">${featuredContent}</a></article><div class="blog-list">${remainingCards
      .map(([href, imageClass, title, excerpt, date, read]) => {
        const content = `
          ${sourceMedia(imageClass, title)}
          <div class="blog-list-copy"><h2>${title}</h2>
          ${excerpt ? `<p>${excerpt}</p>` : ""}
          <span class="blog-meta">${dateMeta(date, read)}</span>${href ? '<span class="text-link">Read article <span aria-hidden="true">→</span></span>' : '<span class="availability-label">Archive article · not available online</span>'}</div>`;
        return `<article class="blog-card blog-list-card ${href ? "" : "is-unavailable"}">${href ? `<a class="blog-card-link" href="${href}">${content}</a>` : content}</article>`;
      })
      .join("")}</div></section>`;
    return pageFrame(path, main, { bodyClass: "blog-page" });
  }

  function tyreForm({ compact = false, heading = "Check tyre availability & pricing" } = {}) {
    return `<section class="tyre-check ${compact ? "tyre-check-compact" : ""}" aria-labelledby="tyre-check-title">
      <p class="eyebrow">Tyre enquiry · Registration lookup</p><h2 id="tyre-check-title">${heading}</h2>
      <form class="tyre-form" data-tyre-form aria-describedby="tyre-data-use" novalidate>
        <label>Name<input name="name" type="text" autocomplete="name" placeholder="Full name…" maxlength="80" required /></label>
        <label>Phone<input name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="07xxx xxxxxx…" maxlength="25" required /></label>
        <div class="registration-row">
          <label>Registration<input class="registration-input" name="registration" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" placeholder="AB12 CDE…" required /></label>
          <button class="button button-dark tyre-submit" type="submit"><span>Send enquiry</span></button>
        </div>
        <div class="form-status" aria-live="polite" data-tyre-status></div>
      </form>
      <p class="tyre-disclaimer" id="tyre-data-use">Don't know your tyre size? No problem — we'll work it out from your registration and contact you about stock and pricing.</p>
    </section>`;
  }

  function tyreScopeExperience() {
    return `<section class="tyrescope-panel" data-tyrescope-embed data-tyrescope-state="initial" aria-labelledby="tyrescope-title">
      <div class="tyrescope-panel-heading">
        <p class="eyebrow">Online tyre ordering</p>
        <h2 id="tyrescope-title">Find tyres for your vehicle</h2>
        <p>Enter your registration or tyre details to compare suitable options and arrange fitting with Ossett Tyres.</p>
      </div>
      <div class="tyrescope-stage">
        <p class="tyrescope-status" data-tyrescope-status role="status" aria-live="polite">Preparing tyre search…</p>
        <iframe
          class="tyrescope-frame"
          data-tyrescope-frame
          title="Search and order tyres from Ossett Tyres"
          loading="lazy"
          referrerpolicy="strict-origin-when-cross-origin"
          hidden
        ></iframe>
      </div>
      <div class="tyrescope-fallback" data-tyrescope-fallback hidden>
        ${tyreForm({ heading: "Check your vehicle and ask about stock" })}
      </div>
      <aside class="integration-warning" data-tyrescope-dev-warning hidden>
        <strong>Local setup note</strong>
        <p>Add the official account-specific <code>TYRESCOPE_EMBED_URL</code> to activate the ecommerce panel. No URL has been fabricated.</p>
      </aside>
    </section>`;
  }

  function enquiryBrandOptions(list = brands.map(([name]) => name)) {
    return `<option value="">Any / Best value</option>${[...list].sort().map((name) => `<option value="${name}">${name}</option>`).join("")}<option value="Other">Other brand</option>`;
  }

  function tyreEnquiryPage(path) {
    const main = `<section class="enquiry-masthead dark-section">
      <div class="content-shell enquiry-masthead-layout">
        <div><p class="eyebrow">Tyre availability enquiry</p><h1>Find your tyres.</h1></div>
        <div class="enquiry-masthead-copy"><p>Enter your registration and we’ll fill in your tyre size. Check it, send it, and we’ll call you with prices.</p></div>
      </div>
    </section>
    <section class="enquiry-workbench content-shell" aria-labelledby="enquiry-form-title">
      <form class="enquiry-form panel" data-enquiry-form novalidate>
        <input type="hidden" name="requestId" />
        <label class="enquiry-honeypot" aria-hidden="true">Website<input name="website" type="text" tabindex="-1" autocomplete="off" /></label>

        <fieldset class="enquiry-step" data-enquiry-step="1">
          <legend><span>Step 1 of 2</span></legend><h2 id="enquiry-form-title">Your vehicle</h2>
          <div class="enquiry-grid enquiry-grid-two">
            <label class="enquiry-registration">Registration<input class="registration-input" name="registration" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" placeholder="AB12 CDE" required /></label>
            <label>Name<input name="name" type="text" autocomplete="name" maxlength="80" required /></label>
            <label>Phone number<input name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="32" required /></label>
          </div>
          <button class="button button-dark enquiry-lookup" type="button" data-enquiry-lookup><span>Find my tyres</span></button>
          <p class="form-status enquiry-lookup-status" data-enquiry-lookup-status role="status" aria-live="polite"></p>
          <button class="enquiry-manual-link" type="button" data-enquiry-manual hidden>Continue without the lookup</button>
        </fieldset>

        <fieldset class="enquiry-step" data-enquiry-step="2" hidden disabled>
          <legend><span>Step 2 of 2</span></legend><h2>Check and send</h2>
          <div class="vehicle-confirmation" data-enquiry-vehicle-summary role="status"></div>
          <section class="size-card" aria-labelledby="size-card-title">
            <div class="size-card-head">
              <div><h3 id="size-card-title">Tyre size</h3><p class="size-card-value" data-size-value></p><p class="size-card-meta"><span class="size-badge" data-size-badge hidden></span><span data-size-extra></span></p></div>
              <button class="size-edit" type="button" data-size-edit aria-expanded="false" aria-controls="size-editor">Change size</button>
            </div>
            <p class="result-hint" data-size-note></p>
            <div class="size-editor" id="size-editor" data-size-editor hidden>
              <div class="size-chips" data-size-options role="group" aria-label="Other sizes for this vehicle"></div>
              <div class="enquiry-grid enquiry-grid-two">
                <label>Front size<input name="frontTyreSize" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="32" placeholder="e.g. 225/40 R18" /></label>
                <label>Rear size<input name="rearTyreSize" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="32" placeholder="e.g. 225/40 R18" /></label>
              </div>
            </div>
          </section>
          <fieldset class="quantity-choice"><legend>Which tyres do you need?</legend>
            <div class="quantity-options">${[["2,2", "All 4"], ["2,0", "2 front"], ["0,2", "2 rear"], ["1,0", "1 front"], ["0,1", "1 rear"], ["0,0", "Not sure"]].map(([value, label]) => `<label><input type="radio" name="quantity" value="${value}"${value === "0,0" ? " checked" : ""} /><span>${label}</span></label>`).join("")}</div>
          </fieldset>
          <details class="enquiry-extras"><summary>Add brand, budget or a note <span class="label-note">(optional)</span></summary>
            <div class="enquiry-grid enquiry-grid-two">
              <label>Budget<select name="budgetTier"><option value="">Any</option><option>Budget</option><option>Mid-range</option><option>Premium</option></select></label>
              <div class="brand-choice"><label>Brand<select name="preferredBrand" data-enquiry-brand>${enquiryBrandOptions()}</select></label><label data-enquiry-brand-other hidden>Other brand<input name="otherBrand" autocomplete="off" maxlength="60" placeholder="e.g. Falken" disabled /></label></div>
              <label class="enquiry-wide">Email<input name="email" type="email" autocomplete="email" spellcheck="false" maxlength="254" /></label>
              <label class="enquiry-wide">Note<textarea name="notes" rows="2" autocomplete="off" maxlength="1000" placeholder="Best day or time, or anything else"></textarea></label>
            </div>
          </details>
          <button class="button button-primary enquiry-send" type="submit"><span>Send enquiry</span></button>
          <div class="form-status enquiry-submit-status" data-enquiry-submit-status role="status" aria-live="polite"></div>
          <p class="enquiry-privacy">This is an enquiry, not an order. Your details are sent to Ossett Tyres through Web3Forms (<a href="https://web3forms.com/privacy" target="_blank" rel="noopener noreferrer" aria-label="Web3Forms privacy policy (opens in a new tab)">privacy policy</a>).</p>
        </fieldset>
      </form>
    </section>
    <section class="enquiry-fallback content-shell"><p>Need an answer urgently?</p><a class="button button-dark" href="tel:${phoneHref}">Call ${config.phone}</a><a class="text-link" href="https://wa.me/${whatsappNumber}" target="_blank" rel="noreferrer">Message on WhatsApp</a></section>`;
    return pageFrame(path, main, { bodyClass: "tyre-enquiry-page" });
  }

  function contactPage(path) {
    const main = `
      <section class="contact-masthead page-masthead dark-section"><div class="content-shell"><p class="eyebrow">Contact Ossett Tyres</p><h1>Tell us what<br />your car needs.</h1><p>Choose the quickest route below. Tyre enquiries go straight to availability checking; servicing and general questions come to the workshop team.</p></div></section>
      <section class="contact-paths content-shell" aria-label="Ways to contact Ossett Tyres">
        <article class="contact-path contact-path-urgent"><p class="eyebrow">Tyres or urgent repair</p><h2>Need to get moving?</h2><p>Send a detailed tyre enquiry, call for immediate advice, or message the workshop on WhatsApp.</p><div class="contact-path-actions"><a class="button button-primary" href="/tyre-enquiry">Send tyre enquiry</a><a class="button button-dark" href="tel:${phoneHref}">Call ${config.phone}</a><a class="text-link" href="https://wa.me/${whatsappNumber}" target="_blank" rel="noreferrer">Message on WhatsApp</a></div></article>
        <article class="contact-path contact-path-general"><p class="eyebrow">Servicing &amp; general enquiry</p><h2>Planning workshop work?</h2><p>Send the details using the enquiry form. Our team aims to get back to you within 24 hours.</p><a class="text-link" href="#general-enquiry">Write to the workshop <span aria-hidden="true">↓</span></a></article>
      </section>
      <section class="contact-form-section content-shell" id="general-enquiry">
        <div class="contact-copy"><p class="eyebrow">General enquiries</p><h2>Start a conversation.</h2><p>For servicing, repairs and other workshop questions, tell us what you need and how best to reach you.</p><div class="contact-details"><div><h3>Phone</h3><a href="tel:${phoneHref}">${config.phone}</a></div><div><h3>Email</h3><a href="mailto:${config.contactEmail}">${config.contactEmail}</a></div></div></div>
        <form class="contact-form panel" data-contact-form novalidate>
          <h2>Send an enquiry</h2>
          <label>Name<input name="name" type="text" autocomplete="name" placeholder="Enter your first name…" required /></label>
          <label>Email Address<input name="email" type="email" autocomplete="email" spellcheck="false" placeholder="Enter your email address…" required /></label>
          <label>Phone Number<input name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="07123 456789…" /></label>
          <label>Message<textarea name="message" rows="5" placeholder="Type your message here…" required></textarea></label>
          <button class="button button-dark" type="submit">Send Message</button>
          <p class="form-status" aria-live="polite" data-contact-status></p>
        </form>
      </section>
      <div class="content-shell contact-tyre-check" id="contact-tyre-finder">${tyreForm({ compact: true, heading: "Find tyres &amp; send us an enquiry" })}</div>
      ${locationSection("contact")}`;
    return pageFrame(path, main, { bodyClass: "contact-page" });
  }

  function locationSection(variant) {
    const isContact = variant === "contact";
    const mapTitle = "Interactive map showing Ossett Tyres at 9 Farfield Road, Neepsend, Sheffield";
    const mapEmbed = "https://www.google.com/maps?q=9%20Farfield%20Rd%2C%20Neepsend%2C%20Sheffield%20S3%208AB&output=embed";
    const mapLink = "https://www.google.com/maps/search/?api=1&query=9%20Farfield%20Road%2C%20Neepsend%2C%20Sheffield%20S3%208AB";
    const directionsLink = "https://www.google.com/maps/dir/?api=1&destination=9%20Farfield%20Road%2C%20Neepsend%2C%20Sheffield%20S3%208AB";
    return `<section class="location-section content-shell ${isContact ? "contact-location" : "services-location"}">
      <div class="location-copy">
        <p class="eyebrow">Find the workshop</p><h2>${isContact ? "We’re easy to reach." : "Ossett Tyres, Neepsend."}</h2>
        <p>${isContact ? "9 Farfield Road, Neepsend, Sheffield S3 8AB" : "Visit our Sheffield workshop for tyre repair, tyre sales and car servicing. We help keep your vehicle running smoothly and safely."}</p>
        ${isContact ? "" : '<h3>Address</h3><address>9 Farfield Road<br />Neepsend, Sheffield S3 8AB</address>'}
        <h3>Hours</h3>
        <ul class="hours-list">
          <li><span>Monday:</span> 8:30 a.m - 6 p.m</li>
          <li><span>Tuesday:</span> 8:30 a.m - 6 p.m</li>
          <li><span>Wednesday:</span> 8:30 a.m - 6 p.m</li>
          <li><span>Thursday:</span> 8:30 a.m - 6 p.m</li>
          <li><span>Friday:</span> 8:30 a.m - 6 p.m</li>
          <li><span>Saturday:</span> 8:30 a.m - 6 p.m</li>
          <li><span>Sunday:</span> 9 a.m - 5 p.m</li>
        </ul><div class="location-actions"><a class="button button-dark" href="${directionsLink}" target="_blank" rel="noreferrer">Get directions</a><a class="text-link" href="tel:${phoneHref}">Call before you travel</a></div>
      </div>
      <div class="map-frame ${isContact ? "contact-map" : "services-map"}">
        <iframe class="map-embed" src="${mapEmbed}" title="${mapTitle}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allow="fullscreen" allowfullscreen></iframe>
        <a class="map-fallback" href="${mapLink}" target="_blank" rel="noreferrer">Open in Google Maps</a>
      </div>
    </section>`;
  }

  function orderPage(path) {
    const main = `<section class="order-hero dark-section"><div class="order-layout content-shell"><div class="order-intro"><p class="eyebrow">Tyres &amp; fitting</p><h1>Find tyres for your vehicle.</h1><p>Search by registration or tyre details, choose suitable tyres and arrange fitting with our Sheffield workshop.</p><ul class="order-assurances"><li>Budget, mid-range and premium options</li><li>Fitting at Ossett Tyres</li><li>Workshop support if online search is unavailable</li></ul></div><div class="order-content">${tyreScopeExperience()}</div></div></section>
      <section class="order-process content-shell"><header class="section-heading split-heading"><div><p class="eyebrow">How it works</p><h2>From search to fitting.</h2></div><p>The online experience and the workshop remain connected, with direct help available whenever you need it.</p></header><ol class="process-list"><li><span>01</span><h3>Find the right tyres</h3><p>Use your registration or tyre details to see compatible choices.</p></li><li><span>02</span><h3>Choose and arrange fitting</h3><p>Review the available options, quantity and fitting details supplied through the official ecommerce service.</p></li><li><span>03</span><h3>Get workshop support</h3><p>Call Ossett Tyres if you need urgent help or want the team to verify fitment before booking.</p></li></ol><div class="order-help"><p>Tyre search unavailable or need a tyre urgently?</p><a class="button button-dark" href="tel:${phoneHref}">Call ${config.phone}</a></div></section>`;
    return pageFrame(path, main, { bodyClass: "order-page" });
  }

  function articlePage(path, article) {
    const content = article.sections
      .map(
        ([heading, ...paragraphs]) => `<section><h2>${heading}</h2>${paragraphs.map((copy) => `<p>${copy}</p>`).join("")}</section>`,
      )
      .join("");
    const main = `<article class="article-page content-shell page-top">
      <header class="article-header"><a class="back-link" href="/blog">← All advice</a><p class="eyebrow">Workshop advice</p><h1>${article.title}</h1><p class="article-meta">Published ${dateMeta(article.date, article.read)}</p></header>
      ${sourceMedia(article.imageClass, article.alt)}
      <div class="article-layout"><div class="article-copy">${content}</div><aside class="article-cta"><p class="eyebrow">Need workshop help?</p><h2>Keep your car road-ready.</h2><p>For tyre fitting, puncture repairs or dependable servicing in Sheffield, speak directly with Ossett Tyres.</p><a class="button button-primary" href="/order-your-tyres-online">Find tyres</a><a class="text-link" href="tel:${phoneHref}">Call ${config.phone}</a></aside></div>
    </article>`;
    return pageFrame(path, main, { bodyClass: "article-route" });
  }

  function notFoundPage(path) {
    const main = `<section class="not-found content-shell"><p class="eyebrow">404</p><h1>That page isn't here.</h1><p>Use the navigation above or return to the Ossett Tyres home page.</p><a class="button button-dark" href="/">Back to home</a></section>`;
    return pageFrame(path, main, { bodyClass: "not-found-page" });
  }

  function motCheckPage(path) {
    const main = `<section class="page-masthead dark-section"><div class="content-shell"><p class="eyebrow">Free vehicle check</p><h1>MOT &amp; tax check.</h1><p>Enter a registration to see MOT and tax status, recorded mileage and past MOT results and advisories, straight from DVLA and DVSA records.</p></div></section>
      <section class="mot-check content-shell" aria-labelledby="mot-check-title">
        <form class="mot-check-form panel" data-mot-form novalidate>
          <h2 id="mot-check-title">Check a vehicle</h2>
          <div class="tyre-form mot-check-fields">
            <div class="registration-row">
              <label>Registration<input class="registration-input" name="registration" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" placeholder="AB12 CDE…" required /></label>
              <button class="button button-dark tyre-submit" type="submit"><span>Check vehicle</span></button>
            </div>
            <p class="form-status" aria-live="polite" data-mot-status></p>
          </div>
          <p class="tyre-disclaimer">Free to use. Data comes from DVLA and DVSA and may take a few days to update after a test or tax change.</p>
        </form>
        <div class="mot-results" data-mot-results hidden></div>
      </section>`;
    return pageFrame(path, main, { bodyClass: "mot-check-page" });
  }

  function formatUkDate(value) {
    if (!value) return "";
    const date = new Date(`${String(value).slice(0, 10)}T12:00:00Z`);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  }

  function daysUntil(value) {
    const date = new Date(`${String(value || "").slice(0, 10)}T12:00:00Z`);
    if (Number.isNaN(date.getTime())) return null;
    return Math.round((date.getTime() - Date.now()) / 86400000);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function renderMotResults(container, data) {
    const v = data.vehicle || {};
    const mot = data.mot || null;
    const tests = (mot && mot.tests) || [];
    container.replaceChildren();

    const title = [v.make, mot && mot.model].filter(Boolean).join(" ");
    const head = el("header", "mot-results-head");
    head.append(el("p", "mot-plate", v.registration), el("h2", "", title || "Vehicle found"));
    head.append(el("p", "", [v.colour, v.year, v.fuelType || (mot && mot.fuelType), v.engineCapacity ? `${v.engineCapacity}cc` : ""].filter(Boolean).join(" · ")));
    container.append(head);

    const cards = el("div", "mot-status-grid");
    const card = (label, value, sub, tone) => {
      const box = el("div", `mot-status-card${tone ? ` is-${tone}` : ""}`);
      box.append(el("span", "mot-status-label", label), el("strong", "", value || "Unknown"));
      if (sub) box.append(el("span", "mot-status-sub", sub));
      cards.append(box);
    };
    const motDays = daysUntil(v.motExpiryDate);
    const motTone = v.motStatus === "Valid" ? (motDays !== null && motDays <= 90 ? "warn" : "good") : v.motStatus === "No details held by DVLA" ? "" : "bad";
    card("MOT", v.motStatus, v.motExpiryDate
      ? motDays !== null && motDays >= 0 ? `Expires ${formatUkDate(v.motExpiryDate)} (${motDays} days)` : `Expired ${formatUkDate(v.motExpiryDate)}`
      : "", motTone);
    const taxDays = daysUntil(v.taxDueDate);
    card("Tax", v.taxStatus, v.taxDueDate ? `Due ${formatUkDate(v.taxDueDate)}` : "",
      v.taxStatus === "Taxed" ? (taxDays !== null && taxDays <= 30 ? "warn" : "good") : v.taxStatus === "SORN" ? "warn" : "bad");
    const lastMileage = tests.find((test) => test.mileage);
    card("Last recorded mileage", lastMileage ? `${Number(lastMileage.mileage).toLocaleString("en-GB")} ${lastMileage.unit}` : "Not recorded",
      lastMileage ? `At MOT on ${formatUkDate(lastMileage.date)}` : "");
    if (mot && mot.hasOutstandingRecall) {
      card("Outstanding recall", mot.hasOutstandingRecall, mot.hasOutstandingRecall === "Yes" ? "Contact the manufacturer or a dealer" : "",
        mot.hasOutstandingRecall === "Yes" ? "bad" : mot.hasOutstandingRecall === "No" ? "good" : "");
    }
    const motExpired = v.motStatus === "Not valid" || (motDays !== null && motDays < 0);
    const motDueSoon = !motExpired && v.motStatus === "Valid" && motDays !== null && motDays <= 90;
    if (motExpired || motDueSoon) {
      const banner = el("section", `mot-due-banner${motExpired ? " is-expired" : ""}`);
      const text = el("div");
      text.append(
        el("strong", "", motExpired
          ? "This vehicle's MOT has expired"
          : motDays === 0 ? "This vehicle's MOT expires today" : `MOT due in ${motDays} day${motDays === 1 ? "" : "s"}`),
        el("span", "", motExpired
          ? "It isn't legal to drive without a valid MOT, except to a booked test. Book it with Ossett Tyres."
          : `Expires ${formatUkDate(v.motExpiryDate)}. Book your MOT with Ossett Tyres before it runs out.`),
      );
      const book = el("button", "button button-primary", "Book my MOT");
      book.type = "button";
      book.addEventListener("click", () => focusBooking("mot"));
      banner.append(text, book);
      container.append(banner);
    }
    container.append(cards);

    const tyreNotes = [];
    for (const test of tests.slice(0, 2)) {
      for (const defect of test.defects || []) {
        if (/tyre/i.test(defect.text) && !tyreNotes.includes(defect.text)) tyreNotes.push(defect.text);
      }
    }
    if (tyreNotes.length) {
      const alert = el("section", "mot-tyre-alert");
      alert.append(el("h3", "", "Your recent MOT mentioned your tyres"));
      const list = el("ul");
      tyreNotes.slice(0, 6).forEach((note) => list.append(el("li", "", note)));
      const cta = el("button", "button button-primary", "Get a tyre quote");
      cta.type = "button";
      cta.addEventListener("click", () => focusBooking("tyres"));
      alert.append(list, cta);
      container.append(alert);
    }

    const facts = [
      ["First registered", formatUkDate(v.firstRegistered) || (mot && formatUkDate(mot.firstUsedDate))],
      ["Fuel type", v.fuelType || (mot && mot.fuelType)],
      ["Engine size", v.engineCapacity ? `${v.engineCapacity}cc` : ""],
      ["CO2 emissions", v.co2Emissions ? `${v.co2Emissions} g/km` : ""],
      ["Euro status", v.euroStatus],
      ["Last V5C issued", formatUkDate(v.lastV5CIssued)],
      ["Marked for export", v.markedForExport],
    ].filter(([, value]) => value);
    if (facts.length) {
      const section = el("section", "mot-facts panel");
      section.append(el("h3", "", "Vehicle details"));
      const dl = el("dl");
      facts.forEach(([label, value]) => dl.append(el("dt", "", label), el("dd", "", value)));
      section.append(dl);
      container.append(section);
    }

    const history = el("section", "mot-history");
    history.append(el("h3", "", "MOT history"));
    if (!tests.length) {
      history.append(el("p", "", mot ? "No MOT tests are recorded yet. Cars usually need their first MOT three years after registration." : "MOT history is unavailable right now."));
    }
    tests.forEach((test) => {
      const item = el("article", `mot-test${test.result === "PASSED" ? " is-pass" : " is-fail"}`);
      const top = el("div", "mot-test-top");
      top.append(
        el("strong", "", formatUkDate(test.date)),
        el("span", "mot-badge", test.result === "PASSED" ? "Pass" : test.result === "FAILED" ? "Fail" : test.result || "Unknown"),
        el("span", "mot-test-mileage", test.mileage ? `${Number(test.mileage).toLocaleString("en-GB")} ${test.unit}` : "Mileage not recorded"),
      );
      item.append(top);
      if (test.defects && test.defects.length) {
        const list = el("ul", "mot-defects");
        test.defects.forEach((defect) => {
          const li = el("li", /tyre/i.test(defect.text) ? "is-tyre" : "");
          const kind = { ADVISORY: "Advisory", MINOR: "Minor", MAJOR: "Major", DANGEROUS: "Dangerous", FAIL: "Fail", PRS: "Fixed at test", USER_ENTERED: "Note" }[defect.type] || defect.type;
          li.append(el("span", "mot-defect-type", defect.dangerous ? "Dangerous" : kind), document.createTextNode(` ${defect.text}`));
          list.append(li);
        });
        item.append(list);
      } else {
        item.append(el("p", "mot-test-clean", "No advisories or defects recorded."));
      }
      history.append(item);
    });
    container.append(history);

    container.append(motBookingForm(v, mot, { motExpired, motDueSoon, motDays, tyreNotes, lastMileage }));
    container.hidden = false;
  }

  function focusBooking(service) {
    const form = document.querySelector("[data-mot-booking]");
    if (!form) return;
    const box = form.querySelector(`input[name="service"][value="${service}"]`);
    if (box) box.checked = true;
    form.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    form.querySelector('input[name="name"]')?.focus({ preventScroll: true });
  }

  function motBookingForm(v, mot, info) {
    const section = el("section", "mot-booking panel");
    section.id = "book";
    const heading = info.motExpired
      ? "Book your MOT with us"
      : info.motDueSoon ? `Your MOT is due in ${info.motDays} day${info.motDays === 1 ? "" : "s"} — book it with us` : "Book an MOT, tyres or a service";
    section.append(
      el("h3", "", heading),
      el("p", "", "Send us your details and we'll call you back to arrange a time. Your vehicle and MOT details are included automatically."),
    );
    const form = el("form", "mot-booking-form");
    form.dataset.motBooking = "";
    form.noValidate = true;
    const field = (label, name, type, attrs = {}) => {
      const wrap = el("label", "", label);
      const input = el("input");
      Object.assign(input, { name, type, required: attrs.required !== false, ...attrs });
      wrap.append(input);
      return wrap;
    };
    const grid = el("div", "mot-booking-grid");
    grid.append(
      field("Name", "name", "text", { autocomplete: "name", maxLength: 80, placeholder: "Full name…" }),
      field("Phone", "phone", "tel", { autocomplete: "tel", inputMode: "tel", maxLength: 25, placeholder: "07xxx xxxxxx…" }),
    );
    const services = el("fieldset", "mot-services");
    services.append(el("legend", "", "What do you need?"));
    [["mot", "MOT"], ["tyres", "Tyres"], ["service", "Service or repair"]].forEach(([value, label]) => {
      const option = el("label", "service-option");
      const box = el("input");
      Object.assign(box, { type: "checkbox", name: "service", value });
      box.checked = (value === "mot" && (info.motExpired || info.motDueSoon)) || (value === "tyres" && info.tyreNotes.length > 0);
      option.append(box, el("span", "", label));
      services.append(option);
    });
    const notes = el("label", "", "Notes ");
    notes.append(el("span", "label-note", "Optional"));
    const textarea = el("textarea");
    Object.assign(textarea, { name: "notes", rows: 3, maxLength: 1000, placeholder: "Preferred day or time, or anything else we should know…" });
    notes.append(textarea);
    const submit = el("button", "button button-dark", "Send booking enquiry");
    submit.type = "submit";
    const status = el("div", "form-status");
    status.setAttribute("aria-live", "polite");
    const call = el("a", "text-link", `Or call ${config.phone}`);
    call.href = `tel:${phoneHref}`;
    const actions = el("div", "mot-booking-actions");
    actions.append(submit, call);
    form.append(grid, services, notes, actions, status);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const name = form.elements.namedItem("name");
      const phone = form.elements.namedItem("phone");
      name.setCustomValidity(/\p{L}/u.test(name.value) ? "" : "Enter your name.");
      const digits = phone.value.replace(/\D/g, "");
      phone.setCustomValidity(digits.length >= 10 && digits.length <= 15 ? "" : "Enter a phone number with 10 to 15 digits.");
      if (!form.reportValidity()) return;
      const chosen = [...form.querySelectorAll('input[name="service"]:checked')]
        .map((box) => box.nextElementSibling.textContent);
      const latest = (mot && mot.tests && mot.tests[0]) || null;
      const lines = [
        "CUSTOMER",
        `Name: ${name.value.trim()}`,
        `Phone: ${phone.value.trim()}`,
        `Needs: ${chosen.length ? chosen.join(", ") : "Not specified"}`,
        "",
        "VEHICLE",
        `Registration: ${v.registration}`,
        `Vehicle: ${[v.make, mot && mot.model, titleCase(v.colour), v.year].filter(Boolean).join(" ")}`,
        `Fuel / engine: ${[v.fuelType, v.engineCapacity ? `${v.engineCapacity}cc` : ""].filter(Boolean).join(", ") || "Unknown"}`,
        "",
        "MOT & TAX",
        `MOT: ${v.motStatus || "Unknown"}${v.motExpiryDate ? ` (expiry ${formatUkDate(v.motExpiryDate)}${info.motDays !== null && info.motDays >= 0 ? `, ${info.motDays} days left` : ""})` : ""}`,
        `Tax: ${v.taxStatus || "Unknown"}${v.taxDueDate ? ` (due ${formatUkDate(v.taxDueDate)})` : ""}`,
        `Last MOT: ${latest ? `${formatUkDate(latest.date)} – ${latest.result}` : "None recorded"}`,
        `Last recorded mileage: ${info.lastMileage ? `${info.lastMileage.mileage} ${info.lastMileage.unit}` : "Unknown"}`,
        ...(info.tyreNotes.length ? ["", "TYRE ADVISORIES FROM RECENT MOTS", ...info.tyreNotes.map((note) => `- ${note}`)] : []),
        "",
        "NOTES",
        textarea.value.trim() || "None",
      ];
      submit.disabled = true;
      status.className = "form-status";
      status.textContent = "Sending your enquiry…";
      const subject = `${info.motExpired || info.motDueSoon ? "MOT booking" : "Vehicle check enquiry"} – ${v.registration} – ${name.value.trim()}`;
      const sent = await postEnquiry(subject, lines.join("\n"));
      submit.disabled = false;
      if (sent) {
        status.className = "form-status is-success has-result";
        status.replaceChildren(sentConfirmation("Enquiry sent", `Thanks — we'll call you on ${phone.value.trim()} to arrange a time.`));
        form.querySelectorAll("input, textarea, button").forEach((control) => { control.disabled = true; });
      } else {
        status.className = "form-status is-error";
        status.textContent = `Sorry, we couldn't send your enquiry. Please call ${config.phone}.`;
      }
    });
    section.append(form);
    return section;
  }

  async function submitMotForm(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const status = form.querySelector("[data-mot-status]");
    const results = document.querySelector("[data-mot-results]");
    const button = form.querySelector('button[type="submit"]');
    const input = form.elements.namedItem("registration");
    const registration = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!registration) {
      input.setCustomValidity("Enter a registration.");
      input.reportValidity();
      return;
    }
    input.setCustomValidity("");
    button.disabled = true;
    status.className = "form-status";
    status.textContent = "Checking DVLA and DVSA records…";
    try {
      const response = await fetch("/api/vehicle-check", {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ registrationNumber: registration }),
        cache: "no-store",
        credentials: "same-origin",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) {
        status.className = "form-status is-error";
        status.textContent = response.status === 400
          ? "We couldn't find that registration. Check it and try again."
          : response.status === 429
            ? "Please wait a few seconds before checking again."
            : "The vehicle check is unavailable right now. Please try again shortly.";
        results.hidden = true;
        return;
      }
      status.className = "form-status";
      status.textContent = "";
      renderMotResults(results, data);
      results.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    } catch (error) {
      status.className = "form-status is-error";
      status.textContent = "The vehicle check is unavailable right now. Please try again shortly.";
    } finally {
      button.disabled = false;
    }
  }

  const routes = {
    "/": homePage,
    "/services": servicesPage,
    "/blog": blogPage,
    "/contact-us": contactPage,
    "/tyre-enquiry": tyreEnquiryPage,
    "/order-your-tyres-online": orderPage,
    "/mot-check": motCheckPage,
  };

  function setDocumentTitle(path) {
    const titles = {
      "/": "Ossett Tyres: Quality Tyre Repair and Car Servicing",
      "/services": "Tyre Services Sheffield | Ossett Tyres",
      "/blog": "Automotive Advice | Ossett Tyres Blog",
      "/contact-us": "Contact Ossett Tyres",
      "/tyre-enquiry": "Request Tyre Availability & Pricing | Ossett Tyres",
      "/order-your-tyres-online": "Find Tyres in Sheffield | Ossett Tyres",
      "/mot-check": "Free MOT & Tax Check | Ossett Tyres",
    };
    document.title = titles[path] || (articles[path] ? `${articles[path].title} | Ossett Tyres` : "Page not found | Ossett Tyres");
  }

  function setDocumentMeta(path) {
    const descriptions = {
      "/": "Ossett Tyres provides expert tyre repair, tyre sales and dependable car servicing in Sheffield.",
      "/services": "Tyre repairs, replacement tyres and dependable car servicing from Ossett Tyres in Sheffield.",
      "/blog": "Practical tyre, maintenance and vehicle advice from Ossett Tyres in Sheffield.",
      "/contact-us": "Contact Ossett Tyres in Neepsend, Sheffield for tyre fitting, puncture repairs and car servicing.",
      "/tyre-enquiry": "Send Ossett Tyres your vehicle and tyre requirements to request availability, pricing and fitting information.",
      "/order-your-tyres-online": "Find suitable tyres for your vehicle and arrange fitting with Ossett Tyres in Sheffield.",
      "/mot-check": "Free MOT and tax check: see MOT status, tax status, mileage history and past MOT advisories for any UK registration.",
    };
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = descriptions[path] || "Ossett Tyres in Sheffield.";
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = new URL(path, "https://ossetttyres.co.uk").href;
  }

  function getHashTarget(hash) {
    if (!hash || hash === "#") return null;
    try {
      return document.getElementById(decodeURIComponent(hash.slice(1)));
    } catch {
      return null;
    }
  }

  function finishNavigation({ scroll = false, focus = false, hash = "" } = {}) {
    const main = document.querySelector("#main-content");
    const hashTarget = getHashTarget(hash);
    const focusTarget = hashTarget || main;

    if (focus && focusTarget) {
      if (!focusTarget.hasAttribute("tabindex")) focusTarget.setAttribute("tabindex", "-1");
      focusTarget.focus({ preventScroll: true });
    }

    if (!scroll) return;
    if (hashTarget) {
      hashTarget.scrollIntoView({ block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  function render(pathname, { scroll = false, focus = false, hash = "" } = {}) {
    const path = normalisePath(pathname);
    const app = document.querySelector("#app");
    const page = routes[path] ? routes[path](path) : articles[path] ? articlePage(path, articles[path]) : notFoundPage(path);
    document.body.classList.remove("menu-open");
    app.innerHTML = page;
    if (Array.isArray(window.__captureKnownRoutes)) {
      document.body.classList.add("capture-full-page");
    }
    document.body.dataset.route = path.replace(/^\//, "") || "home";
    setDocumentTitle(path);
    setDocumentMeta(path);
    bindPageInteractions();
    finishNavigation({ scroll, focus, hash });
  }

  function setMobileMenuOpen(open) {
    const menuButton = document.querySelector(".menu-toggle");
    const navigation = document.querySelector(".primary-nav");
    if (!menuButton || !navigation) {
      document.body.classList.remove("menu-open");
      return;
    }
    menuButton.setAttribute("aria-expanded", String(open));
    navigation.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    const label = menuButton.querySelector(".sr-only");
    if (label) label.textContent = open ? "Close navigation" : "Open navigation";
  }

  function bindPageInteractions() {
    const menuButton = document.querySelector(".menu-toggle");
    menuButton?.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!open);
    });

    const notice = document.querySelector("[data-cookie-notice]");
    const hasCookieChoice = Boolean(sessionStorage.getItem("ossett-cookie-choice"));
    document.body.classList.toggle("cookie-visible", Boolean(notice && !hasCookieChoice));
    if (notice && hasCookieChoice) notice.remove();
    document.querySelector("[data-cookie-accept]")?.addEventListener("click", () => dismissCookies("accepted"));
    document.querySelector("[data-cookie-decline]")?.addEventListener("click", () => dismissCookies("declined"));

    document.querySelector("[data-contact-form]")?.addEventListener("submit", submitContactForm);
    document.querySelector("[data-mot-form]")?.addEventListener("submit", submitMotForm);
    const tyreLookupForm = document.querySelector("[data-tyre-form]");
    tyreLookupForm?.addEventListener("submit", submitTyreForm);
    tyreLookupForm?.querySelectorAll("input").forEach((input) => {
      input.addEventListener("input", () => {
        input.setCustomValidity("");
        // Changed details make a size question that is still open out of date.
        const status = tyreLookupForm.querySelector("[data-tyre-status]");
        if (!status.classList.contains("is-choosing")) return;
        status.className = "form-status";
        status.replaceChildren();
        tyreLookupForm.querySelector(".tyre-submit").hidden = false;
      });
    });
    document.querySelectorAll(".registration-input").forEach((input) => {
      input.addEventListener("input", () => {
        input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
      });
    });
    bindTyreEnquiryForm();
    const tyreScopeContainer = document.querySelector("[data-tyrescope-embed]");
    if (tyreScopeContainer) {
      if (tyreScope) {
        tyreScope.mount(tyreScopeContainer, config);
      } else {
        tyreScopeContainer.dataset.tyrescopeState = "error";
        tyreScopeContainer.querySelector("[data-tyrescope-fallback]")?.removeAttribute("hidden");
        const state = tyreScopeContainer.querySelector("[data-tyrescope-status]");
        if (state) state.textContent = "Online tyre ordering is unavailable. Use the registration check below or contact the workshop.";
      }
    }
    bindReviews();
  }

  function bindTyreEnquiryForm() {
    const form = document.querySelector("[data-enquiry-form]");
    if (!form) return;

    const lookupButton = form.querySelector("[data-enquiry-lookup]");
    const lookupStatus = form.querySelector("[data-enquiry-lookup-status]");
    const manualButton = form.querySelector("[data-enquiry-manual]");
    const submitStatus = form.querySelector("[data-enquiry-submit-status]");
    const submitButton = form.querySelector(".enquiry-send");
    const registrationInput = form.elements.namedItem("registration");
    const requestIdInput = form.elements.namedItem("requestId");
    const frontInput = form.elements.namedItem("frontTyreSize");
    const rearInput = form.elements.namedItem("rearTyreSize");
    const sizeEditor = form.querySelector("[data-size-editor]");
    const sizeEdit = form.querySelector("[data-size-edit]");
    const sizeBadge = form.querySelector("[data-size-badge]");
    const sizeOptionsBox = form.querySelector("[data-size-options]");
    const brandSelect = form.elements.namedItem("preferredBrand");
    const tierSelect = form.elements.namedItem("budgetTier");
    const brandOtherWrap = form.querySelector("[data-enquiry-brand-other]");
    const brandOtherInput = form.elements.namedItem("otherBrand");
    const steps = [...form.querySelectorAll("[data-enquiry-step]")];
    let vehicle = null;
    let lookupRegistration = "";
    let lookupSequence = 0;
    let sizeOptions = [];
    let prefilled = null;
    let rearFollowsFront = true;
    let submitSequence = 0;

    try {
      requestIdInput.value = tyreEnquiryApi.createRequestId();
    } catch (error) {
      submitStatus.className = "form-status enquiry-submit-status is-error";
      submitStatus.textContent = "This browser cannot prepare the enquiry form. Please call the workshop.";
      lookupButton.disabled = true;
      return;
    }

    const setEditorOpen = (open) => {
      sizeEditor.hidden = !open;
      sizeEdit.textContent = open ? "Done" : "Change size";
      sizeEdit.setAttribute("aria-expanded", String(open));
    };

    // The standard way to write a size, or the raw text while it is not one yet.
    const sizeText = (input) => tyreEnquiryApi.normalizeTyreSize(input.value) || input.value.trim();
    const isUnreadable = (input) => Boolean(input.value.trim()) && !tyreEnquiryApi.normalizeTyreSize(input.value);
    const matches = (option) => Boolean(option)
      && sizeText(frontInput) === option.front && sizeText(rearInput) === option.rear;

    // The two size inputs are the only source of truth; this redraws what sits around them.
    const refreshSize = () => {
      const front = sizeText(frontInput);
      const rear = sizeText(rearInput);
      const blank = !front && !rear;
      const unreadable = isUnreadable(frontInput) || isUnreadable(rearInput);
      const option = sizeOptions.find(matches);
      const lines = unreadable
        ? ["Enter your size"]
        : blank
        ? [sizeOptions.length && !prefilled ? "Choose your size" : "Not sure yet"]
        : front === rear ? [front] : [front && `Front ${front}`, rear && `Rear ${rear}`].filter(Boolean);
      form.querySelector("[data-size-value]").replaceChildren(...lines.map((line) => el("span", "", line)));
      sizeBadge.hidden = blank || unreadable;
      sizeBadge.textContent = option ? (option.estimated ? "AI estimate" : option.fit) : "Your size";
      sizeBadge.classList.toggle("is-estimate", Boolean(option && option.estimated));
      form.querySelector("[data-size-extra]").textContent = option ? option.extra : "";
      // The explanation describes the size we filled in, so it goes once the customer changes it.
      form.querySelector("[data-size-note]").textContent = unreadable
        ? "Sizes look like 225/40R18. You'll find yours printed on the side of the tyre."
        : matches(prefilled) || (blank && !prefilled)
        ? sizeNote(sizeOptions, prefilled)
        : blank
          ? "No problem, we'll work out the size with you."
          : "We'll use the size you've chosen. Please check it against your tyre sidewall.";
      sizeOptionsBox.querySelectorAll("button").forEach((button, index) => {
        button.setAttribute("aria-pressed", String(matches(sizeOptions[index])));
      });
    };

    const setSize = (option) => {
      frontInput.removeAttribute("aria-invalid");
      rearInput.removeAttribute("aria-invalid");
      frontInput.value = option ? option.front : "";
      rearInput.value = option ? option.rear : "";
      rearFollowsFront = frontInput.value === rearInput.value;
      refreshSize();
    };

    const showSizes = (fitment) => {
      sizeOptions = fitmentOptions(fitment);
      prefilled = defaultOption(sizeOptions);
      sizeOptionsBox.replaceChildren(...(sizeOptions.length > 1 ? sizeOptions : []).map((option) => {
        const button = fillSizeChip(el("button", "size-chip size-pick"), option);
        button.type = "button";
        button.addEventListener("click", () => setSize(option));
        return button;
      }));
      sizeOptionsBox.hidden = sizeOptions.length < 2;
      setSize(prefilled);
      // Nothing to check means nothing to edit, so go straight to the inputs.
      setEditorOpen(!prefilled);
      sizeEdit.hidden = !prefilled;
    };

    const sizeSource = () => {
      if (!frontInput.value.trim() && !rearInput.value.trim()) return "";
      const option = sizeOptions.find(matches);
      if (!option) return "Typed by the customer";
      const unchanged = option === prefilled;
      if (option.estimated) {
        return `AI ESTIMATE, ${unchanged ? "not changed by the customer" : "picked by the customer from the AI suggestions"}. Check before ordering`;
      }
      return unchanged ? "Filled in from factory data, not changed by the customer" : "Factory option picked by the customer";
    };

    const setStepTwo = (visible) => {
      steps[1].hidden = !visible;
      steps[1].disabled = !visible;
    };

    const resetDetailSteps = () => {
      vehicle = null;
      lookupRegistration = "";
      showSizes(null);
      form.querySelector('[name="quantity"][value="0,0"]').checked = true;
      tierSelect.value = "";
      brandSelect.innerHTML = enquiryBrandOptions();
      brandOtherWrap.hidden = true;
      brandOtherInput.disabled = true;
      brandOtherInput.value = "";
      setStepTwo(false);
      lookupStatus.className = "form-status enquiry-lookup-status";
      lookupStatus.textContent = "";
      manualButton.hidden = true;
      lookupButton.hidden = false;
      submitStatus.className = "form-status enquiry-submit-status";
      submitStatus.textContent = "";
      // A different vehicle is a new enquiry, whatever happened to the last one.
      submitSequence += 1;
      requestIdInput.value = tyreEnquiryApi.createRequestId();
      submitButton.disabled = false;
      submitButton.classList.remove("is-loading");
    };

    sizeEdit.addEventListener("click", () => {
      setEditorOpen(sizeEditor.hidden);
      if (!sizeEditor.hidden) (sizeOptionsBox.querySelector("button") || frontInput).focus();
    });
    [frontInput, rearInput].forEach((input) => {
      input.addEventListener("focus", () => input.select());
      input.addEventListener("input", () => {
        input.setCustomValidity("");
        input.removeAttribute("aria-invalid");
      });
      input.addEventListener("change", () => {
        input.value = sizeText(input);
        if (rearFollowsFront) rearInput.value = frontInput.value;
        if (isUnreadable(input)) input.setAttribute("aria-invalid", "true");
        refreshSize();
      });
    });
    frontInput.addEventListener("input", () => {
      if (rearFollowsFront) rearInput.value = frontInput.value;
      refreshSize();
    });
    rearInput.addEventListener("input", () => {
      rearFollowsFront = rearInput.value === frontInput.value;
      refreshSize();
    });

    const showVehicle = (result, registration, manual = false) => {
      vehicle = manual
        ? { make: "", colour: "", year: "", details: [] }
        : {
          details: result.vehicle.details || [],
          make: result.vehicle.make == null ? "" : String(result.vehicle.make),
          colour: result.vehicle.colour == null ? "" : String(result.vehicle.colour),
          year: result.vehicle.year == null ? "" : String(result.vehicle.year),
        };
      // Looking up the same vehicle again must not undo a size the customer entered.
      const kept = registration === lookupRegistration && !matches(prefilled) && (frontInput.value || rearInput.value)
        ? { front: frontInput.value, rear: rearInput.value }
        : null;
      lookupRegistration = registration;
      const summary = form.querySelector("[data-enquiry-vehicle-summary]");
      summary.replaceChildren(
        manual
          ? vehicleCard(registration, { make: "Vehicle details entered manually" })
          : vehicleCard(registration, vehicle),
      );
      summary.tabIndex = -1;

      showSizes(manual ? null : result.fitment);
      if (kept) setSize(kept);
      setStepTwo(true);
      lookupButton.hidden = !manual;
      lookupStatus.className = "form-status enquiry-lookup-status is-success";
      lookupStatus.textContent = manual
        ? "Continue below."
        : kept
        ? "Found your vehicle. We've kept the size you entered."
        : !sizeOptions.length
        ? "Found your vehicle, but not its tyre size."
        : !prefilled
        ? "Found your vehicle. Pick your tyre size below."
        : prefilled.estimated
        ? `Found your vehicle. We've estimated the size as ${prefilled.text}, so please check it.`
        : `Found your vehicle. Its tyre size is ${prefilled.text}.`;
      manualButton.hidden = true;
      summary.focus({ preventScroll: true });
      steps[1].scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
    };

    const showLookupError = (message) => {
      lookupStatus.className = "form-status enquiry-lookup-status is-error";
      lookupStatus.textContent = message;
      manualButton.hidden = false;
    };

    lookupButton.addEventListener("click", async () => {
      form.querySelectorAll("input, select, textarea").forEach((field) => field.setCustomValidity(""));
      const name = form.elements.namedItem("name");
      const phone = form.elements.namedItem("phone");
      if (!name.value.trim() || !phone.value.trim() || !registrationInput.value.trim()) {
        steps[0].querySelector(":invalid")?.reportValidity();
        return;
      }
      if (!tyreClient) {
        showLookupError(
          tyreConfigError
            ? "Vehicle lookup is unavailable. You can still continue below."
            : "Vehicle lookup did not load. You can still continue below.",
        );
        return;
      }

      let values;
      try {
        values = tyreApi.normalizeLookupInput({
          name: name.value,
          phone: phone.value,
          registration: registrationInput.value,
        });
      } catch (error) {
        const field = error.field ? form.elements.namedItem(error.field) : null;
        if (field) {
          field.setCustomValidity(error.message);
          field.reportValidity();
        } else {
          showLookupError(error.message || "Check your details and try again.");
        }
        return;
      }

      name.value = values.name;
      phone.value = values.phone;
      registrationInput.value = values.registration;
      const requestSequence = ++lookupSequence;
      lookupButton.disabled = true;
      lookupButton.classList.add("is-loading");
      lookupStatus.className = "form-status enquiry-lookup-status";
      lookupStatus.textContent = "Searching for your vehicle…";
      manualButton.hidden = true;
      try {
        const result = await tyreClient.lookup(values);
        if (!tyreEnquiryApi.lookupMatches(
          registrationInput.value,
          values.registration,
          requestSequence,
          lookupSequence,
        )) return;
        showVehicle(result, values.registration);
      } catch (error) {
        if (!tyreEnquiryApi.lookupMatches(
          registrationInput.value,
          values.registration,
          requestSequence,
          lookupSequence,
        )) return;
        let message = "We could not find the vehicle. Check the registration or continue manually.";
        if (error && error.code === "TIMEOUT") message = "The lookup took too long. Try again or continue manually.";
        if (error && error.code === "RATE_LIMIT") message = "Too many searches were made. Wait briefly or continue manually.";
        if (error && ["SERVER_ERROR", "NETWORK_ERROR", "MALFORMED_RESPONSE"].includes(error.code)) {
          message = "We couldn't check the vehicle just now. You can still continue below.";
        }
        showLookupError(message);
      } finally {
        lookupButton.disabled = false;
        lookupButton.classList.remove("is-loading");
      }
    });

    // Enter (or "Go" on a phone keyboard) in step 1 should look the vehicle up.
    steps[0].addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || event.target.tagName !== "INPUT") return;
      event.preventDefault();
      if (!lookupButton.hidden) lookupButton.click();
    });

    manualButton.addEventListener("click", () => {
      try {
        const values = tyreApi.normalizeLookupInput({
          name: form.elements.namedItem("name").value,
          phone: form.elements.namedItem("phone").value,
          registration: registrationInput.value,
        });
        form.elements.namedItem("name").value = values.name;
        form.elements.namedItem("phone").value = values.phone;
        registrationInput.value = values.registration;
        showVehicle(null, values.registration, true);
      } catch (error) {
        const field = error.field ? form.elements.namedItem(error.field) : null;
        if (field) {
          field.setCustomValidity(error.message);
          field.reportValidity();
        }
      }
    });

    registrationInput.addEventListener("input", () => {
      lookupSequence += 1;
      if (lookupButton.disabled) {
        lookupStatus.className = "form-status enquiry-lookup-status";
        lookupStatus.textContent = "Registration changed. Find the vehicle again.";
      }
      if (lookupRegistration && tyreEnquiryApi.normalizeRegistration(registrationInput.value) !== lookupRegistration) {
        resetDetailSteps();
      }
    });

    tierSelect.addEventListener("change", () => {
      const tierBrands = enquiryBrandsByTier[tierSelect.value] || brands.map(([name]) => name);
      brandSelect.innerHTML = enquiryBrandOptions(tierBrands);
      brandOtherWrap.hidden = true;
      brandOtherInput.disabled = true;
      brandOtherInput.value = "";
    });

    brandSelect.addEventListener("change", () => {
      const isOther = brandSelect.value === "Other";
      brandOtherWrap.hidden = !isOther;
      brandOtherInput.disabled = !isOther;
      if (isOther) brandOtherInput.focus();
      else brandOtherInput.value = "";
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      form.querySelectorAll("input, select, textarea").forEach((field) => field.setCustomValidity(""));
      if (!vehicle || !lookupRegistration) {
        showLookupError("Find the vehicle or continue manually before sending the enquiry.");
        steps[0].scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start",
        });
        return;
      }
      const invalid = form.querySelector(":invalid:not(fieldset)");
      if (invalid && invalid.closest("details")) invalid.closest("details").open = true;
      if (!form.reportValidity()) return;
      if (!tyreEnquiryClient) {
        submitStatus.className = "form-status enquiry-submit-status is-error";
        submitStatus.textContent = tyreEnquiryConfigError
          ? "Online enquiries are unavailable. Please call the workshop."
          : "The enquiry service did not load. Please call the workshop.";
        return;
      }

      const [frontQuantity, rearQuantity] = form.elements.namedItem("quantity").value.split(",");
      const preferredBrand = brandSelect.value === "Other"
        ? brandOtherInput.value
        : brandSelect.value;
      const input = {
        requestId: requestIdInput.value,
        name: form.elements.namedItem("name").value,
        phone: form.elements.namedItem("phone").value,
        email: form.elements.namedItem("email").value,
        registration: lookupRegistration,
        vehicleMake: vehicle.make,
        vehicleColour: vehicle.colour,
        vehicleYear: vehicle.year,
        vehicleDetails: vehicle.details || [],
        frontTyreSize: frontInput.value,
        rearTyreSize: rearInput.value,
        sizeSource: sizeSource(),
        frontQuantity,
        rearQuantity,
        budgetTier: tierSelect.value,
        preferredBrand,
        notes: form.elements.namedItem("notes").value,
        website: form.elements.namedItem("website").value,
      };

      let normalized;
      try {
        normalized = tyreEnquiryApi.normalizeEnquiryInput(input);
      } catch (error) {
        const field = form.elements.namedItem(error.field);
        // A field must be visible before the browser can point at it.
        if (field === frontInput || field === rearInput) setEditorOpen(true);
        if (field && field.closest && field.closest("details")) field.closest("details").open = true;
        if (field && typeof field.setCustomValidity === "function") {
          field.setCustomValidity(error.message);
          field.reportValidity();
        } else {
          submitStatus.className = "form-status enquiry-submit-status is-error";
          submitStatus.textContent = error.message || "Check the enquiry and try again.";
        }
        return;
      }

      const sequence = ++submitSequence;
      submitButton.disabled = true;
      submitButton.classList.add("is-loading");
      submitStatus.className = "form-status enquiry-submit-status";
      submitStatus.textContent = "Sending your enquiry…";
      try {
        await tyreEnquiryClient.submit(normalized);
        if (sequence !== submitSequence) return;
        form.dataset.enquirySubmitted = "true";
        submitStatus.className = "form-status enquiry-submit-status is-success has-result";
        submitStatus.replaceChildren(
          sentConfirmation("Enquiry sent", "Thanks — the Ossett Tyres team will contact you about availability and pricing."),
        );
      } catch (error) {
        if (sequence !== submitSequence) return;
        submitStatus.className = "form-status enquiry-submit-status is-error";
        if (error && error.code === "TIMEOUT") {
          submitStatus.textContent = "The request timed out and may have been delivered. Call the workshop before sending it again.";
        } else if (error && error.code === "RATE_LIMIT") {
          submitStatus.textContent = "This enquiry was already sent or too many requests were made. Please wait before trying again.";
        } else {
          submitStatus.replaceChildren(
            document.createTextNode("The enquiry could not be delivered. Please "),
            contactLink("phone", `call ${config.phone}`),
            document.createTextNode(" or "),
            contactLink("whatsapp", "message us on WhatsApp"),
            document.createTextNode("."),
          );
        }
        submitButton.disabled = false;
      } finally {
        if (sequence === submitSequence) submitButton.classList.remove("is-loading");
      }
    });
  }

  function dismissCookies(choice) {
    sessionStorage.setItem("ossett-cookie-choice", choice);
    document.body.classList.remove("cookie-visible");
    document.querySelector("[data-cookie-notice]")?.classList.add("is-closing");
    window.setTimeout(() => document.querySelector("[data-cookie-notice]")?.remove(), 180);
  }

  function bindReviews() {
    if (reviewTimer !== null) {
      window.clearInterval(reviewTimer);
      reviewTimer = null;
    }
    const track = document.querySelector("[data-review-track]");
    if (!track) return;
    let index = 0;
    const visibleCards = () => {
      if (window.matchMedia("(max-width: 680px)").matches) return 1;
      if (window.matchMedia("(max-width: 940px)").matches) return 2;
      return 3;
    };
    const move = (direction, wrap = false) => {
      const lastIndex = Math.max(0, reviews.length - visibleCards());
      index = wrap && lastIndex > 0
        ? (index + direction + lastIndex + 1) % (lastIndex + 1)
        : Math.max(0, Math.min(lastIndex, index + direction));
      const card = track.querySelector(".review-card");
      if (!card) return;
      const gap = Number.parseFloat(getComputedStyle(track).gap) || 0;
      track.style.transform = `translateX(-${index * (card.getBoundingClientRect().width + gap)}px)`;
    };
    document.querySelector("[data-review-prev]")?.addEventListener("click", () => move(-1));
    document.querySelector("[data-review-next]")?.addEventListener("click", () => move(1));

    const pauseButton = document.querySelector("[data-review-pause]");
    let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const updatePauseButton = () => {
      pauseButton.textContent = paused ? "▶" : "Ⅱ";
      pauseButton.setAttribute("aria-label", paused ? "Start automatic review rotation" : "Pause automatic review rotation");
    };
    const schedule = () => {
      if (paused || reviews.length <= visibleCards()) return;
      reviewTimer = window.setInterval(() => move(1, true), 5000);
    };
    pauseButton?.addEventListener("click", () => {
      paused = !paused;
      if (reviewTimer !== null) {
        window.clearInterval(reviewTimer);
        reviewTimer = null;
      }
      updatePauseButton();
      schedule();
    });
    updatePauseButton();
    schedule();
  }

  async function submitContactForm(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const status = form.querySelector("[data-contact-status]");
    const button = form.querySelector('button[type="submit"]');
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim().slice(0, 80);
    const email = String(data.get("email") || "").trim().slice(0, 254);
    const phone = String(data.get("phone") || "").trim().slice(0, 32) || "Not supplied";
    const message = String(data.get("message") || "").trim().slice(0, 4000);
    const text = `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\n\n${message}`;
    const accessKey = String(config.web3FormsAccessKey || "").trim();

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(accessKey)) {
      // Last-resort fallback when the form service is not configured.
      status.className = "form-status";
      status.textContent = "Your email app is opening with the completed enquiry.";
      window.location.href = `mailto:${config.contactEmail}?subject=${encodeURIComponent(`Website enquiry from ${name}`)}&body=${encodeURIComponent(text)}`;
      return;
    }

    button.disabled = true;
    status.className = "form-status";
    status.textContent = "Sending your enquiry…";
    const sent = await postEnquiry(`Website enquiry – ${name}`, text, email);
    button.disabled = false;
    if (sent) {
      form.reset();
      status.className = "form-status is-success";
      status.textContent = "Thanks — your enquiry has been sent. Ossett Tyres will be in touch soon.";
    } else {
      status.className = "form-status is-error";
      status.textContent = `Sorry, your enquiry could not be sent. Please call ${config.phone} or email ${config.contactEmail}.`;
    }
  }

  async function postEnquiry(subject, message, email = "") {
    const accessKey = String(config.web3FormsAccessKey || "").trim();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(accessKey)) return false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const payload = { access_key: accessKey, from_name: "Ossett Tyres website", subject, message, botcheck: false };
      if (email) payload.email = email;
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        cache: "no-store",
        credentials: "omit",
        signal: controller.signal,
      });
      const result = await response.json().catch(() => ({}));
      return response.ok && result.success === true;
    } catch (error) {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  async function submitTyreForm(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const status = form.querySelector("[data-tyre-status]");
    const button = form.querySelector(".tyre-submit");
    // Enter while the size question is open means "send this", not "look up again".
    if (status.classList.contains("is-choosing")) {
      status.querySelector("[data-confirm-size]").click();
      return;
    }
    form.querySelectorAll("input").forEach((input) => input.setCustomValidity(""));
    if (!form.reportValidity()) return;
    status.className = "form-status";

    if (!tyreApi) {
      renderManualTyreState(status, null, "Online tyre lookup is unavailable in this build.");
      return;
    }

    let values;
    try {
      const data = new FormData(form);
      values = tyreApi.normalizeLookupInput({
        name: data.get("name"),
        phone: data.get("phone"),
        registration: data.get("registration"),
      });
    } catch (error) {
      const field = error && error.field ? form.elements.namedItem(error.field) : null;
      if (field && typeof field.setCustomValidity === "function") {
        field.setCustomValidity(error.message);
        field.reportValidity();
      } else {
        status.classList.add("is-error");
        status.textContent = error.message || "Check your details and try again.";
      }
      return;
    }

    form.elements.namedItem("name").value = values.name;
    form.elements.namedItem("phone").value = values.phone;
    form.elements.namedItem("registration").value = values.registration;

    if (!tyreClient) {
      renderManualTyreState(
        status,
        values,
        tyreConfigError
          ? "Online tyre lookup is unavailable because this build is not configured correctly."
          : "Online tyre lookup is unavailable in this build.",
      );
      return;
    }

    button.disabled = true;
    button.classList.add("is-loading");
    status.textContent = "Checking your details…";

    try {
      let result = null;
      try {
        result = await tyreClient.lookup(values);
      } catch (error) {
        if (error && error.code === "INVALID_REQUEST") {
          renderTyreLookupError(status, form, error);
          return;
        }
        console.info("Tyre lookup failed; sending the enquiry without vehicle data", error);
      }
      await sendQuickTyreEnquiry(status, values, result);
    } finally {
      button.disabled = false;
      button.classList.remove("is-loading");
    }
  }

  function contactLink(type, label) {
    const link = document.createElement("a");
    link.textContent = label;
    if (type === "phone") {
      link.href = `tel:${phoneHref}`;
    } else if (type === "whatsapp") {
      Object.assign(link, { href: `https://wa.me/${whatsappNumber}`, target: "_blank", rel: "noreferrer" });
    }
    return link;
  }

  function renderManualTyreState(status, values, message) {
    status.className = "form-status is-manual";
    status.replaceChildren(document.createTextNode(`${message} `));
    if (values) {
      const subject = encodeURIComponent(`Tyre availability: ${values.registration}`);
      const body = encodeURIComponent(
        `Name: ${values.name}\nPhone: ${values.phone}\nRegistration: ${values.registration}\n\nPlease confirm tyre availability and pricing.`,
      );
      const email = contactLink("email", "Email your request");
      email.href = `mailto:${config.contactEmail}?subject=${subject}&body=${body}`;
      status.append(email, document.createTextNode(" or "));
    }
    const phone = contactLink("phone", `call ${config.phone}`);
    status.append(phone, document.createTextNode("."));
  }

  function tyreText(size, rating) {
    if (!size) return "";
    return String(rating).startsWith("C") ? `${size}${rating}` : [size, rating].filter(Boolean).join(" ");
  }

  const LIKELIHOOD_WORDS = { high: "Likely", medium: "Possible", low: "Less likely" };

  // One entry per factory fitment, so staggered front/rear sizes stay together.
  function fitmentOptions(fitment) {
    const options = [];
    for (const pair of (fitment && fitment.pairs) || []) {
      const front = tyreText(pair.front, pair.frontRating);
      const rear = tyreText(pair.rear, pair.rearRating);
      const text = front === rear
        ? front
        : [front && `${front} front`, rear && `${rear} rear`].filter(Boolean).join(" / ");
      if (options.some((option) => option.text === text && option.runFlat === pair.runFlat)) continue;
      const estimated = Boolean(fitment.estimated || pair.likelihood);
      const { frontPsi, rearPsi } = pair;
      const pressure = frontPsi && rearPsi
        ? frontPsi === rearPsi ? `${frontPsi} psi` : `${frontPsi} psi front, ${rearPsi} psi rear`
        : "";
      options.push({
        text,
        front,
        rear,
        estimated,
        runFlat: pair.runFlat,
        standard: pair.standard,
        fit: estimated ? LIKELIHOOD_WORDS[pair.likelihood] || "Possible" : pair.standard ? "Standard fit" : "Optional fit",
        extra: [pair.runFlat ? "Run-flat" : "", pressure].filter(Boolean).join(" · "),
      });
    }
    return options.slice(0, 6);
  }

  // The size to fill in: standard fit, best AI estimate, or the only one there is.
  function defaultOption(options) {
    const [first] = options;
    return first && (first.standard || first.estimated || options.length === 1) ? first : null;
  }

  function sizeNote(options, prefilled) {
    if (!options.length) return "We couldn't find the size for this vehicle. Enter it from your tyre sidewall, or leave it blank and we'll work it out.";
    if (!prefilled) return "This vehicle came with more than one size. Pick yours, or leave it blank and we'll work it out.";
    if (prefilled.estimated) {
      const how = prefilled.fit === LIKELIHOOD_WORDS.low ? "made a rough guess" : "estimated the size";
      return `We couldn't find the factory record for this vehicle, so AI has ${how} from its make, model and age. Please check it against your tyre sidewall.`;
    }
    if (!prefilled.standard) return "This is the only factory size we found for your vehicle. Please check it against your tyre sidewall.";
    return "This is the standard factory size for your vehicle. Wheels can be changed, so please check your tyre sidewall.";
  }

  function titleCase(value) {
    return String(value || "").toLowerCase().replace(/(^|[\s-])([a-z])/g, (_m, sep, ch) => sep + ch.toUpperCase());
  }

  function vehicleCard(registration, vehicle) {
    const card = el("div", "result-vehicle");
    card.append(el("span", "mot-plate", registration));
    const text = el("div", "result-vehicle-text");
    text.append(el("strong", "", vehicle && vehicle.make ? vehicle.make : "Vehicle details to be confirmed"));
    const sub = [vehicle && titleCase(vehicle.colour), vehicle && vehicle.year].filter(Boolean).join(" · ");
    if (sub) text.append(el("span", "", sub));
    card.append(text);
    return card;
  }

  function fillSizeChip(chip, option) {
    chip.append(el("strong", "", option.text));
    if (option.fit) chip.append(el("span", "size-fit", option.fit));
    if (option.extra) chip.append(el("span", "size-extra", option.extra));
    if (option.standard) chip.classList.add("is-standard");
    return chip;
  }

  function sentConfirmation(title, message) {
    const box = el("div", "result-sent");
    box.append(el("p", "result-title", title), el("p", "result-next", message));
    return box;
  }

  async function sendQuickTyreEnquiry(status, values, result) {
    const vehicle = result
      ? [result.vehicle.make, result.vehicle.colour, result.vehicle.year]
          .filter((value) => value !== null && value !== "")
          .map(String)
          .join(" · ")
      : "";
    const sizes = result && result.fitment.status === "available" ? fitmentOptions(result.fitment) : [];
    const preselected = defaultOption(sizes);
    const describe = (option) => `${option.text} (${option.fit.toLowerCase()})`;

    const firstButton = status.closest("form").querySelector(".tyre-submit");
    const send = async (chosen) => {
      status.className = "form-status";
      status.textContent = "Sending your enquiry…";
      const lines = [
        "CUSTOMER",
        `Name: ${values.name}`,
        `Phone: ${values.phone}`,
        "",
        "VEHICLE",
        `Registration: ${values.registration}`,
        `Vehicle: ${vehicle || "Not found by lookup"}`,
        "",
        "TYRES",
        `${sizes.some((option) => option.estimated) ? "AI ESTIMATED sizes (not factory data)" : "Factory sizes"}: ${sizes.length ? sizes.map(describe).join(", ") : "None available"}`,
        `Customer selected: ${chosen ? `${describe(chosen)}${chosen === preselected ? " - filled in for them, not changed" : ""}` : sizes.length ? "Not sure" : "Not asked (no sizes found)"}`,
        "Please confirm the size with the customer before ordering.",
        ...(result && result.vehicle.details && result.vehicle.details.length
          ? ["", "DVLA & MOT DETAILS", ...result.vehicle.details.map(([label, value]) => `${label}: ${value}`)]
          : []),
      ];
      firstButton.disabled = true;
      const sent = await postEnquiry(`Tyre availability – ${values.registration} – ${values.name}`, lines.join("\n"));
      firstButton.hidden = false;
      firstButton.disabled = false;
      if (!sent) {
        status.className = "form-status is-error";
        status.replaceChildren(
          document.createTextNode("Sorry, we couldn't send your enquiry. Please "),
          contactLink("phone", `call ${config.phone}`),
          document.createTextNode("."),
        );
        return;
      }
      status.className = "form-status is-success has-result";
      const summary = el("p", "result-next", chosen
        ? `Your size: ${chosen.text}. We'll double-check it when we call.`
        : sizes.length ? "No problem — we'll confirm your tyre size when we call." : "");
      status.replaceChildren(
        sentConfirmation("Enquiry sent", `Thanks — we'll call you on ${values.phone} about stock and pricing.`),
        vehicleCard(values.registration, result ? result.vehicle : null),
      );
      if (summary.textContent) status.append(summary);
    };

    if (!sizes.length) {
      await send(null);
      return;
    }

    // Let the customer confirm a size (or say they're not sure) before sending.
    // The first button is hidden so there is only one way to send.
    firstButton.hidden = true;
    status.className = "form-status has-result is-choosing";
    const chooser = el("fieldset", "size-chooser");
    chooser.append(el("legend", "result-label", "One last check: which size is on your tyre?"));
    const group = `size-${Math.random().toString(36).slice(2, 8)}`;
    const options = el("div", "size-chips");
    const unsure = { text: "I'm not sure", extra: "We'll work it out" };
    const addOption = (value, option) => {
      const chip = el("label", "size-chip size-option");
      const radio = el("input");
      Object.assign(radio, { type: "radio", name: group, value, checked: option === (preselected || unsure) });
      chip.append(radio);
      options.append(fillSizeChip(chip, option));
    };
    sizes.forEach((option, index) => addOption(String(index), option));
    addOption("", unsure);
    chooser.append(options, el("p", "result-hint", sizeNote(sizes, preselected)));
    const confirm = el("button", "button button-dark", "Send enquiry");
    confirm.type = "button";
    confirm.dataset.confirmSize = "";
    confirm.addEventListener("click", async () => {
      confirm.disabled = true;
      const picked = chooser.querySelector(`input[name="${group}"]:checked`);
      await send(picked && picked.value !== "" ? sizes[Number(picked.value)] : null);
    });
    status.replaceChildren(vehicleCard(values.registration, result ? result.vehicle : null), chooser, confirm);
    status.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
    chooser.querySelector("input:checked").focus({ preventScroll: true });
  }

  function renderTyreLookupError(status, form, error) {
    status.className = "form-status is-error";
    if (error && error.code === "INVALID_REQUEST") {
      const registration = form.elements.namedItem("registration");
      registration.setCustomValidity("Check the registration and try again.");
      registration.reportValidity();
      status.textContent = "The registration was not accepted.";
      return;
    }

    let message = "We could not check availability just now.";
    if (error && error.code === "TIMEOUT") {
      message = "The tyre lookup took too long to respond.";
    } else if (error && error.code === "RATE_LIMIT") {
      message = error.retryAfter
        ? `Too many searches were made. Please try again in about ${error.retryAfter} seconds.`
        : "Too many searches were made. Please wait before trying again.";
    } else if (error && error.code === "FORBIDDEN") {
      message = "Online lookup is not available from this website address.";
    } else if (error && ["SERVER_ERROR", "MALFORMED_RESPONSE", "API_ERROR"].includes(error.code)) {
      message = "The tyre lookup service is temporarily unavailable.";
    }

    status.replaceChildren(
      document.createTextNode(`${message} Please `),
      contactLink("phone", `call ${config.phone}`),
      document.createTextNode("."),
    );
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || link.target || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || !url.pathname.startsWith("/")) return;
    const sameDocumentHash = Boolean(url.hash)
      && normalisePath(url.pathname) === normalisePath(window.location.pathname)
      && url.search === window.location.search;
    if (sameDocumentHash) return;
    event.preventDefault();
    history.pushState({}, "", `${url.pathname}${url.search}${url.hash}`);
    render(url.pathname, { scroll: true, focus: true, hash: url.hash });
  });

  window.addEventListener("hashchange", () => {
    const target = getHashTarget(window.location.hash);
    if (!target) return;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !document.body.classList.contains("menu-open")) return;
    setMobileMenuOpen(false);
    document.querySelector(".menu-toggle")?.focus();
  });
  const mobileNavigationQuery = window.matchMedia("(max-width: 940px)");
  const resetNavigationAtDesktopWidth = (event) => {
    if (!event.matches) setMobileMenuOpen(false);
  };
  if (typeof mobileNavigationQuery.addEventListener === "function") {
    mobileNavigationQuery.addEventListener("change", resetNavigationAtDesktopWidth);
  } else {
    mobileNavigationQuery.addListener(resetNavigationAtDesktopWidth);
  }
  window.addEventListener("popstate", () => render(window.location.pathname, {
    scroll: true,
    focus: true,
    hash: window.location.hash,
  }));
  render(window.location.pathname, {
    scroll: Boolean(window.location.hash),
    focus: Boolean(window.location.hash),
    hash: window.location.hash,
  });
})();
