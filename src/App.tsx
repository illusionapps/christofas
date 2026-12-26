import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Clock3, Instagram, Mail, MapPin, Menu as MenuIcon, MessageCircle, Phone, X } from 'lucide-react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const dineplanUrl = 'https://www.dineplan.com/restaurant/christofas';
const whatsappUrl = 'https://wa.me/27662246463';
const instagramUrl = 'https://www.instagram.com/christofas_restaurant';
const emailAddress = 'christofasgreekrestaurant@gmail.com';
const mapUrl = 'https://www.google.com/maps/search/?api=1&query=37+Parliament+Street+Cape+Town+8000';

const heroStages = [
  {
    image: '/images/hero-entrance.webp',
    eyebrow: 'A new address for Greek dining',
    title: 'FROM THE STREET,',
    accent: 'to the table.',
    position: 'center center',
  },
  {
    image: '/images/hero-dining.webp',
    eyebrow: 'Ground floor · Speakers Corner',
    title: 'GREEK FINE DINING,',
    accent: 'on Parliament St.',
    position: 'center center',
  },
  {
    image: '/images/hero-candlelight.webp',
    eyebrow: 'An evening worth lingering over',
    title: 'SETTLE IN,',
    accent: 'stay awhile.',
    position: 'center center',
  },
  {
    image: '/images/hero-salad.webp',
    eyebrow: 'A table shaped by the Aegean',
    title: 'COME HUNGRY,',
    accent: 'leave glowing.',
    position: 'center center',
  },
];

const menuSections = [
  {
    label: 'Small plates',
    number: '01',
    dishes: [
      { name: 'Yemista', price: 'R130', description: 'peppers stuffed with herb rice, feta, smoked tomato, pine nuts, mint.' },
      { name: 'Prawn Pasta', price: 'R200', description: 'ouzo bisque, smoked jalapeno, preserved lemon, parsley oil.' },
      { name: 'Keftedes', price: 'R140', description: 'Greek meatballs, tzatziki, pickled shallots, lemon, mint, dill.' },
      { name: 'Phyllo Parcel', price: 'R160' },
      { name: 'Chicken Souvlaki', price: 'R150' },
    ],
  },
  {
    label: 'Mains',
    number: '02',
    dishes: [
      { name: 'Lamb Gyro', price: 'R170', description: 'pulled lamb, tzatziki, crispy potato, pickles, roasted tomatoes.' },
      { name: 'Pork Belly', price: 'R225', description: 'smoked mash, avgolemono, pickles, broccoli.' },
    ],
  },
  {
    label: 'Sides',
    number: '03',
    dishes: [
      { name: 'Lemon Potatoes', price: 'R65' },
      { name: 'Greek Salad', price: 'R80' },
    ],
  },
  {
    label: 'Desserts',
    number: '04',
    dishes: [
      { name: 'Bougatsa', price: 'R150', description: 'pistachio labneh, seasonal berries.' },
      { name: 'Apple', price: 'R130', description: 'lemon, almond, lemongrass, phyllo, Greek yoghurt.' },
    ],
  },
];

const galleryImages = [
  { src: '/images/gallery-table.webp', alt: 'Pistachio dessert and a spritz on a sunny table' },
  { src: '/images/gallery-toast.webp', alt: 'Two glasses raised over the restaurant terrace' },
  { src: '/images/gallery-main.webp', alt: 'A plated main course with vegetables and sauce' },
  { src: '/images/gallery-spread.webp', alt: 'A Greek dining spread with plates, wine and bread' },
  { src: '/images/gallery-lamb.webp', alt: 'Glazed lamb on a ceramic plate with rosemary' },
];

function App() {
  const heroRef = useRef<HTMLElement>(null);
  const heroPanelRef = useRef<HTMLDivElement>(null);
  const heroSlidesRef = useRef<HTMLDivElement[]>([]);
  const menuRailRef = useRef<HTMLDivElement>(null);
  const [activeStage, setActiveStage] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const dragStartScroll = useRef(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = reduceMotion ? null : new Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false });
    const update = (time: number) => {
      lenis?.raf(time * 1000);
    };
    if (lenis) gsap.ticker.add(update);
    ScrollTrigger.refresh();

    const context = gsap.context(() => {
      if (reduceMotion || !heroRef.current || !heroPanelRef.current) {
        return;
      }

      const media = gsap.matchMedia();
      media.add({
        desktop: '(min-width: 769px)',
        mobile: '(max-width: 768px)',
      }, (contextValue) => {
        const { desktop } = contextValue.conditions as { desktop: boolean; mobile: boolean };
        const slides = heroSlidesRef.current.filter(Boolean);
        const stageCount = slides.length;
        const trigger = ScrollTrigger.create({
          trigger: heroRef.current,
          start: 'top top',
          end: desktop ? '+=300%' : '+=180%',
          pin: heroPanelRef.current,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const stage = Math.min(stageCount - 1, Math.floor(self.progress * stageCount));
            setActiveStage(stage);
            slides.forEach((slide, index) => {
              const distance = Math.abs(index - self.progress * (stageCount - 1));
              gsap.to(slide, {
                autoAlpha: index === stage ? 1 : 0,
                scale: index === stage ? 1.03 : 1.1,
                duration: 0.55,
                overwrite: true,
                ease: 'power2.out',
              });
              gsap.to(slide.querySelector('.hero-stage__veil'), {
                opacity: Math.min(0.48, 0.18 + distance * 0.1),
                duration: 0.4,
                overwrite: true,
              });
            });
          },
        });

        slides.forEach((slide, index) => {
          gsap.set(slide, { autoAlpha: index === 0 ? 1 : 0, scale: index === 0 ? 1.03 : 1.1 });
        });
        return () => trigger.kill();
      });

      const refreshImages = Array.from(document.images).map((image) => {
        if (image.complete) return Promise.resolve();
        return new Promise<void>((resolve) => {
          image.addEventListener('load', () => resolve(), { once: true });
          image.addEventListener('error', () => resolve(), { once: true });
        });
      });
      Promise.all(refreshImages).then(() => ScrollTrigger.refresh());
      const handleResize = () => ScrollTrigger.refresh();
      window.addEventListener('resize', handleResize);

      return () => window.removeEventListener('resize', handleResize);
    }, heroRef);

    return () => {
      context.revert();
      lenis?.destroy();
      if (lenis) gsap.ticker.remove(update);
    };
  }, []);

  const scrollMenu = (direction: number) => {
    menuRailRef.current?.scrollBy({ left: direction * Math.min(window.innerWidth * 0.72, 520), behavior: 'smooth' });
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!menuRailRef.current) return;
    setIsDragging(true);
    dragStartX.current = event.clientX;
    dragStartScroll.current = menuRailRef.current.scrollLeft;
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging || !menuRailRef.current) return;
    const distance = event.clientX - dragStartX.current;
    if (Math.abs(distance) > 4) event.preventDefault();
    menuRailRef.current.scrollLeft = dragStartScroll.current - distance;
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand-mark" href="#top" aria-label="Christofas home">
          <span className="brand-mark__symbol">C</span>
          <span className="brand-mark__name">Christofas</span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#story">Our story</a>
          <a href="#menu">Menu</a>
          <a href="#gallery">Gallery</a>
          <a href="#visit">Visit</a>
        </nav>
        <div className="header-actions">
          <a className="header-phone" href="tel:+27662246463"><Phone size={15} strokeWidth={1.6} /> 066 224 6463</a>
          <a className="button button--small button--cream" href={dineplanUrl} target="_blank" rel="noreferrer">Book on Dineplan <ArrowUpRight size={15} /></a>
          <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X size={21} /> : <MenuIcon size={21} />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-menu">
          <a href="#story" onClick={() => setMenuOpen(false)}>Our story</a>
          <a href="#menu" onClick={() => setMenuOpen(false)}>Menu</a>
          <a href="#gallery" onClick={() => setMenuOpen(false)}>Gallery</a>
          <a href="#visit" onClick={() => setMenuOpen(false)}>Visit</a>
          <a className="button button--terracotta" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp us</a>
        </div>
      )}

      <main id="top">
        <section className="hero-journey" ref={heroRef} aria-label="Christofas restaurant introduction">
          <div className="hero-panel" ref={heroPanelRef}>
            {heroStages.map((stage, index) => (
              <div className="hero-stage" key={stage.image} ref={(element) => { if (element) heroSlidesRef.current[index] = element; }}>
                <img src={stage.image} alt={index === 0 ? 'The entrance to Christofas Greek Restaurant' : stage.eyebrow} loading={index === 0 ? 'eager' : 'lazy'} style={{ objectPosition: stage.position }} />
                <div className="hero-stage__veil" />
              </div>
            ))}
            <div className="hero-content">
              <div className="hero-kicker"><span>Christofas</span><span className="hero-kicker__line" /><span>Cape Town · Est. 2026</span></div>
              <div className="hero-copy" aria-live="polite">
                <p className="eyebrow">{heroStages[activeStage].eyebrow}</p>
                <h1>{heroStages[activeStage].title}<em>{heroStages[activeStage].accent}</em></h1>
              </div>
              <div className="hero-footer">
                <span>37 Parliament St</span>
                <span className="hero-progress" aria-label={`Stage ${activeStage + 1} of ${heroStages.length}`}><span style={{ width: `${((activeStage + 1) / heroStages.length) * 100}%` }} /></span>
                <a href="#story">Scroll to explore <ArrowDown size={16} /></a>
              </div>
            </div>
          </div>
        </section>

        <section className="story-section section-pad" id="story">
          <div className="section-label"><span>01</span><span>Our story</span></div>
          <div className="story-grid">
            <div className="story-heading">
              <p className="eyebrow eyebrow--terracotta">A new chapter in Cape Town</p>
              <h2>GREEK AT HEART.<br /><em>City by soul.</em></h2>
            </div>
            <div className="story-copy">
              <p className="lead-copy">Christofas is a new Greek fine dining restaurant on Parliament Street, where generous food and a beautiful room meet in the middle.</p>
              <p>Opened in November 2026, we bring the warmth of the Aegean to Cape Town City Centre. Expect sun-bright plates, slow evenings, and a table that feels like it has been waiting for you.</p>
              <a className="text-link" href="#menu">Discover the menu <ArrowUpRight size={16} /></a>
            </div>
            <div className="story-image-wrap">
              <img src="/images/chef.webp" alt="Christofas chef preparing a plate in the open kitchen" loading="lazy" />
              <span className="image-caption">The open kitchen<br />at Christofas</span>
            </div>
          </div>
        </section>

        <section className="menu-section section-pad" id="menu">
          <div className="section-label section-label--light"><span>02</span><span>The menu</span></div>
          <div className="menu-intro">
            <div>
              <p className="eyebrow eyebrow--gold">Made for sharing</p>
              <h2>A LITTLE<br /><em>GREECE,</em> SERVED<br />WITH INTENT.</h2>
            </div>
            <p className="menu-intro__note">A menu of familiar Greek flavours, given room to speak. Start with something small. Stay for the rest.</p>
          </div>
          <div className="menu-rail-wrap">
            <button className="rail-arrow rail-arrow--left" type="button" aria-label="Previous dishes" onClick={() => scrollMenu(-1)}><ChevronLeft size={20} /></button>
            <div className={`menu-rail ${isDragging ? 'is-dragging' : ''}`} ref={menuRailRef} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={() => setIsDragging(false)} onPointerCancel={() => setIsDragging(false)} onPointerLeave={() => setIsDragging(false)}>
              {menuSections.map((section) => (
                <article className="menu-category" key={section.label}>
                  <div className="menu-category__header"><span>{section.number}</span><h3>{section.label}</h3></div>
                  <div className="menu-category__items">
                    {section.dishes.map((dish) => (
                      <div className="menu-card" key={dish.name}>
                        <div className="menu-card__top"><h4>{dish.name}</h4><span>{dish.price}</span></div>
                        {dish.description && <p>{dish.description}</p>}
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
            <button className="rail-arrow rail-arrow--right" type="button" aria-label="Next dishes" onClick={() => scrollMenu(1)}><ChevronRight size={20} /></button>
          </div>
          <p className="menu-footnote">Sample menu, may differ on the day.</p>
        </section>

        <section className="gallery-section section-pad" id="gallery">
          <div className="section-label"><span>03</span><span>At the table</span></div>
          <div className="gallery-heading"><p className="eyebrow eyebrow--terracotta">The Christofas feeling</p><h2>COME FOR<br /><em>THE FEELING.</em></h2><p>Long lunches, late dinners, and all the little moments in between.</p></div>
          <div className="gallery-grid">
            {galleryImages.map((image, index) => <figure className={`gallery-item gallery-item--${index + 1}`} key={image.src}><img src={image.src} alt={image.alt} loading="lazy" /></figure>)}
          </div>
        </section>

        <section className="visit-section" id="visit">
          <div className="visit-image"><img src="/images/hero-entrance.webp" alt="The welcoming entrance to Christofas restaurant" loading="lazy" /></div>
          <div className="visit-content section-pad">
            <div className="section-label section-label--light"><span>04</span><span>Visit us</span></div>
            <p className="eyebrow eyebrow--gold">Make an evening of it</p>
            <h2>YOUR TABLE<br /><em>AWAITS.</em></h2>
            <div className="visit-details">
              <div className="visit-detail"><MapPin size={19} /><div><span>Find us</span><a href={mapUrl} target="_blank" rel="noreferrer">Ground Floor, Speakers Corner<br />37 Parliament St, Cape Town<br />City Centre, 8000</a></div></div>
              <div className="visit-detail"><Clock3 size={19} /><div><span>Come as you are</span><p>Lunch to late dinner<br />Bookings recommended</p></div></div>
              <div className="visit-detail"><Phone size={19} /><div><span>Call or WhatsApp</span><a href="tel:+27662246463">066 224 6463</a></div></div>
              <div className="visit-detail"><Mail size={19} /><div><span>Email us</span><a href={`mailto:${emailAddress}`}>{emailAddress}</a></div></div>
            </div>
            <div className="visit-actions"><a className="button button--cream" href={dineplanUrl} target="_blank" rel="noreferrer">Book on Dineplan <ArrowUpRight size={16} /></a><a className="button button--outline-light" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp us</a></div>
          </div>
        </section>
      </main>

      <footer className="site-footer"><a className="brand-mark brand-mark--footer" href="#top"><span className="brand-mark__symbol">C</span><span className="brand-mark__name">Christofas</span></a><span>Greek fine dining · Cape Town</span><a href={instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={18} /></a></footer>
    </div>
  );
}

export default App;
