"use client";

import { useEffect, useMemo, useState, type ImgHTMLAttributes } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Instagram, Menu, Minus, Plus, ShoppingBag, X } from "lucide-react";

type Product = {
  id: string;
  name: string;
  category: string;
  image: string;
  description: string;
  status: "available" | "coming";
};

const products: Product[] = [
  { id: "self-care", name: "The Self-Care Edit", category: "Beauty & self-care", image: "/images/self-care.webp", description: "A curated beauty selection for the moments you keep for yourself.", status: "available" },
  { id: "black-tee", name: "Black Cotton Tee", category: "Everyday clothing", image: "/images/black-tee.webp", description: "A classic cotton tee for the everyday rotation.", status: "coming" },
  { id: "white-tee", name: "White Cotton Tee", category: "Everyday clothing", image: "/images/white-tee.webp", description: "An easy essential, made to go with everything.", status: "coming" },
  { id: "black-joggers", name: "Black Joggers", category: "Off-duty clothing", image: "/images/black-joggers.webp", description: "A relaxed off-duty staple in black.", status: "coming" },
  { id: "red-joggers", name: "Red Joggers", category: "Off-duty clothing", image: "/images/red-joggers.webp", description: "A statement take on an everyday favourite.", status: "coming" }
];

const storyBeats = [
  { eyebrow: "01 / MAKE SPACE", title: "A moment that's yours.", copy: "A little pause in the middle of everything. Start with the things that make you feel like yourself.", image: "/images/self-care.webp", alt: "Kralice self-care collection" },
  { eyebrow: "02 / KEEP IT EASY", title: "Less effort. More you.", copy: "Thoughtful everyday pieces belong in the repeat rotation. Comfortable, uncomplicated and entirely your own.", image: "/images/white-tee.webp", alt: "Kralice white cotton tee" },
  { eyebrow: "03 / STEP OUT", title: "Take your own space.", copy: "From slow days to full days, build a wardrobe and a routine that move at your pace.", image: "/images/red-joggers.webp", alt: "Kralice red joggers" }
];


const productImageCache = new Map<string, Promise<string>>();

const PRODUCT_IMAGE_VERSION = "20261229-clean-assets-v2";

function loadProductImage(src: string): Promise<string> {
  if (!productImageCache.has(src)) {
    const request = fetch(`${src}.b64.txt?v=${PRODUCT_IMAGE_VERSION}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Image asset unavailable: ${src} (${response.status})`);
        const encoded = (await response.text()).trim();
        if (!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) throw new Error(`Invalid image asset encoding: ${src}`);
        return `data:image/webp;base64,${encoded}`;
      });
    productImageCache.set(src, request);
  }
  return productImageCache.get(src)!;
}

type ProductImageProps = ImgHTMLAttributes<HTMLImageElement> & { src: string };

function ProductImage({ src, ...props }: ProductImageProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string>();
  useEffect(() => {
    let active = true;
    loadProductImage(src)
      .then((uri) => { if (active) setResolvedSrc(uri); })
      .catch((error) => console.error(error));
    return () => { active = false; };
  }, [src]);
  return <img {...props} src={resolvedSrc} />;
}

export default function Home() {
  const [bag, setBag] = useState<Record<string, number>>({});
  const [bagOpen, setBagOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeStory, setActiveStory] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add("is-visible"); });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
    const storyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = Number((entry.target as HTMLElement).dataset.storyIndex);
          if (!Number.isNaN(index)) setActiveStory(index);
        }
      });
    }, { rootMargin: "-35% 0px -45% 0px", threshold: 0 });
    document.querySelectorAll("[data-story-index]").forEach((el) => storyObserver.observe(el));
    return () => {
      window.removeEventListener("scroll", onScroll);
      revealObserver.disconnect();
      storyObserver.disconnect();
    };
  }, []);

  const bagCount = useMemo(() => Object.values(bag).reduce((sum, qty) => sum + qty, 0), [bag]);
  const bagItems = useMemo(() => products.filter((p) => bag[p.id]).map((p) => ({ ...p, qty: bag[p.id] })), [bag]);

  function addToBag(product: Product) {
    setBag((current) => ({ ...current, [product.id]: (current[product.id] || 0) + 1 }));
    setSelectedProduct(null);
    setBagOpen(true);
  }
  function adjustBag(id: string, delta: number) {
    setBag((current) => {
      const next = { ...current };
      const qty = (next[id] || 0) + delta;
      if (qty <= 0) delete next[id]; else next[id] = qty;
      return next;
    });
  }
  function enquiryLink(product: Product) {
    const subject = encodeURIComponent("Kralice — " + product.name);
    const body = encodeURIComponent("Hello Kralice,\n\nI'm interested in the " + product.name + ". Please share the details, pricing and availability.\n\nThank you.");
    return "mailto:hello@kralice.com?subject=" + subject + "&body=" + body;
  }
  function bagEnquiryLink() {
    const lines = bagItems.map((item) => item.name + " × " + item.qty).join("\n");
    const subject = encodeURIComponent("Kralice — product enquiry");
    const body = encodeURIComponent("Hello Kralice,\n\nI'd like to enquire about:\n" + lines + "\n\nPlease share the pricing, sizes (where applicable) and availability.\n\nThank you.");
    return "mailto:hello@kralice.com?subject=" + subject + "&body=" + body;
  }

  const instagramUrl = "https://www.instagram.com/kralice_officiall/";

  return (
    <main>
      <div className="announcement"><span>THE KRALICE EDIT</span><span className="announcement-center">A LITTLE RITUAL. A LOT OF YOU.</span><span>NIGERIA · NATIONWIDE DELIVERY</span></div>
      <header className={"site-header " + (scrolled ? "header-scrolled" : "")}>
        <button className="mobile-menu-trigger icon-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
        <nav className="desktop-nav"><a href="#self-care">SELF-CARE</a><a href="#clothing">CLOTHING</a><a href="#about">OUR WORLD</a></nav>
        <a href="#top" className="wordmark" aria-label="Kralice home">KRALICE<span>®</span></a>
        <div className="header-actions">
          <a className="header-instagram" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={15} /><span>INSTAGRAM</span></a>
          <button className="bag-trigger" onClick={() => setBagOpen(true)} aria-label="Open bag"><ShoppingBag size={17} /><span>BAG</span><b>{bagCount}</b></button>
        </div>
      </header>

      {menuOpen && <div className="mobile-menu-overlay">
        <div className="mobile-menu-top"><a className="wordmark" href="#top">KRALICE<span>®</span></a><button className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X /></button></div>
        <nav className="mobile-menu-links"><a href="#self-care" onClick={() => setMenuOpen(false)}>Self-care <ArrowUpRight /></a><a href="#clothing" onClick={() => setMenuOpen(false)}>Clothing <ArrowUpRight /></a><a href="#about" onClick={() => setMenuOpen(false)}>Our world <ArrowUpRight /></a><a href="#contact" onClick={() => setMenuOpen(false)}>Contact <ArrowUpRight /></a></nav>
        <a className="mobile-social" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={17} /> FOLLOW ON INSTAGRAM</a>
      </div>}

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow light-eyebrow"><span className="eyebrow-dot" /> FOR THE GIRLIES, ALWAYS</div>
          <h1>A little<br /><em>ritual.</em><br />A lot of you.</h1>
          <p>Beauty, everyday essentials and the little things that make a day feel like yours.</p>
          <div className="hero-ctas"><a className="button button-cream" href="#self-care">EXPLORE THE EDIT <ArrowUpRight size={15} /></a><a className="text-link light-link" href="#about">GET TO KNOW US <ArrowDown size={14} /></a></div>
          <div className="hero-index"><span>01</span><i /><span>THE KRALICE WORLD</span></div>
        </div>
        <div className="hero-visual">
          <div className="hero-image-frame"><ProductImage src="/images/self-care.webp" alt="Kralice curated self-care collection" /></div>
          <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
          <div className="hero-sticker"><span>YOUR</span><strong>OWN</strong><span>RHYTHM</span><i>✳</i></div>
          <div className="hero-caption"><span>THE SELF-CARE EDIT</span><span>01 — 05</span></div>
        </div>
        <div className="hero-side-note">SKIN · STYLE · SELF</div>
      </section>

      <div className="ticker"><div className="ticker-track">{Array.from({ length: 4 }).map((_, i) => <span key={i}>FEEL GOOD IN YOUR OWN WAY <b>✳</b> MAKE SPACE FOR YOURSELF <b>✳</b> EVERYDAY, YOUR WAY <b>✳</b></span>)}</div></div>

      <section className="intro-section" id="about">
        <div className="intro-side reveal"><span className="section-label">A NOTE FROM KRALICE</span><span className="intro-number">[ 01 — THE WHY ]</span></div>
        <div className="intro-main"><h2 className="reveal">Not a new you.<br /><em>Just more of you.</em></h2>
          <div className="intro-bottom reveal"><p>Kralice is a fashion and lifestyle world built around feeling good in your own skin. From curated beauty collections to the pieces you reach for on repeat, we believe the everyday deserves a little intention.</p><a href="#self-care" className="round-link" aria-label="Explore Kralice"><ArrowDown /></a></div>
        </div>
      </section>

      <section className="story-section" aria-label="The Kralice story">
        <div className="story-left"><div className="story-sticky"><div className="story-image-wrap">
          {storyBeats.map((beat, index) => <ProductImage key={beat.image} className={activeStory === index ? "story-image active" : "story-image"} src={beat.image} alt={beat.alt} />)}
          <div className="story-image-index">0{activeStory + 1}<span> / 03</span></div>
        </div><div className="story-progress">{storyBeats.map((beat, index) => <span key={beat.eyebrow} className={activeStory === index ? "active" : ""} />)}</div></div></div>
        <div className="story-right"><div className="story-heading"><span className="section-label light-section-label">THE KRALICE PHILOSOPHY</span><span className="intro-number">[ 02 — THE FEELING ]</span></div>
          {storyBeats.map((beat, index) => <article className={"story-beat " + (activeStory === index ? "story-beat-active" : "")} data-story-index={index} key={beat.eyebrow}>
            <span className="story-eyebrow">{beat.eyebrow}</span><h3>{beat.title}</h3><p>{beat.copy}</p><span className="story-asterisk">✳</span>
          </article>)}
        </div>
      </section>

      <section className="selfcare-section" id="self-care">
        <div className="section-heading reveal"><div><span className="section-label">THE FIRST THING FIRST</span><h2>Your time.<br /><em>Your ritual.</em></h2></div><p>Little rituals can change the tone of a whole day. Explore the Kralice self-care edit — curated beauty, made for your everyday.</p></div>
        <div className="selfcare-feature reveal">
          <div className="selfcare-photo"><ProductImage src="/images/self-care.webp" alt="Kralice self-care products" /><span className="photo-stamp">THE<br />SELF-CARE<br />EDIT <b>✳</b></span></div>
          <div className="selfcare-info"><span className="product-number">KR / 001 — BEAUTY & SELF-CARE</span><h3>The Self-Care<br /><em>Edit</em></h3><p>A considered collection of beauty essentials for the girlies. Pick your moment, make it yours, and take the day at your own pace.</p>
            <div className="selfcare-tags"><span>CURATED BEAUTY</span><span>EVERYDAY RITUALS</span></div>
            <div className="selfcare-actions"><button className="button button-dark" onClick={() => setSelectedProduct(products[0])}>DISCOVER THE EDIT <ArrowUpRight size={15} /></button><a className="text-link dark-link" href="mailto:hello@kralice.com?subject=Kralice%20Self-Care%20Enquiry">ASK US A QUESTION <ArrowRight size={14} /></a></div>
            <span className="selfcare-footnote">A LITTLE SPACE, JUST FOR YOU.</span>
          </div>
        </div>
      </section>

      <section className="divider-phrase"><span>AND THEN, THERE'S</span><h2>THE EVERYDAY<br /><em>UNIFORM.</em></h2><span>THE PIECES THAT FEEL LIKE YOU.</span></section>

      <section className="clothing-section" id="clothing">
        <div className="section-heading clothing-heading reveal"><div><span className="section-label">THE OFF-DUTY EDIT</span><h2>Wear your<br /><em>own pace.</em></h2></div>
          <div className="clothing-heading-right"><p>Easy essentials, in the colours you keep coming back to. The Kralice clothing drop is on its way.</p><span className="drop-note"><i /> CLOTHING DROP — COMING SOON</span></div>
        </div>
        <div className="product-grid">{products.slice(1).map((product, index) => <article className={"product-card reveal product-card-" + (index + 1)} key={product.id}>
          <button className="product-image-button" onClick={() => setSelectedProduct(product)} aria-label={"View " + product.name}>
            <div className="product-image"><ProductImage src={product.image} alt={product.name} /></div><span className="product-plus"><Plus size={18} /></span><span className="product-coming">COMING SOON</span>
          </button>
          <div className="product-meta"><div><span className="product-category">{product.category}</span><h3>{product.name}</h3></div><button className="product-arrow" onClick={() => setSelectedProduct(product)} aria-label={"View " + product.name}><ArrowUpRight size={19} /></button></div>
        </article>)}</div>
        <div className="clothing-bottom reveal"><span>THE NEXT CHAPTER IS ALMOST HERE.</span><a href="mailto:hello@kralice.com?subject=Kralice%20Clothing%20Drop%20Updates" className="text-link dark-link">LET ME KNOW WHEN IT DROPS <ArrowUpRight size={14} /></a></div>
      </section>

      <section className="lookbook-section">
        <div className="lookbook-top reveal"><span className="section-label light-section-label">A LITTLE LOOK AHEAD</span><span className="intro-number">[ 03 — THE MOODBOARD ]</span></div>
        <h2 className="lookbook-title reveal">Made for<br /><em>your kind of day.</em></h2>
        <div className="lookbook-grid">
          <div className="lookbook-cell lookbook-cell-one reveal"><ProductImage src="/images/black-tee.webp" alt="Kralice black cotton tee" /><span>01 / THE DAILY TEE</span></div>
          <div className="lookbook-cell lookbook-cell-two reveal"><ProductImage src="/images/black-joggers.webp" alt="Kralice black joggers" /><span>02 / OFF-DUTY HOURS</span></div>
          <div className="lookbook-note reveal"><span>THE KRALICE WAY</span><p>Beauty for your rituals.<br />Clothing for your real life.<br /><em>Always, on your terms.</em></p><span className="note-star">✳</span></div>
          <div className="lookbook-cell lookbook-cell-three reveal"><ProductImage src="/images/white-tee.webp" alt="Kralice white cotton tee" /><span>03 / BACK TO BASICS</span></div>
          <div className="lookbook-cell lookbook-cell-four reveal"><ProductImage src="/images/red-joggers.webp" alt="Kralice red joggers" /><span>04 / A LITTLE COLOUR</span></div>
        </div>
      </section>

      <section className="delivery-strip reveal"><span>MADE FOR THE EVERYDAY</span><div className="delivery-center"><span className="delivery-star">✳</span><strong>From our edit to your door.</strong><span>DELIVERING NATIONWIDE IN NIGERIA</span></div><span>THE KRALICE WORLD</span></section>

      <footer className="footer" id="contact">
        <div className="footer-top">
          <div className="footer-brand"><span className="section-label light-section-label">STAY IN OUR WORLD</span><h2>See you<br /><em>around.</em></h2><p>For enquiries, collaborations and everything in between.</p><a className="footer-email" href="mailto:hello@kralice.com">hello@kralice.com <ArrowUpRight size={17} /></a></div>
          <div className="footer-side"><a href={instagramUrl} target="_blank" rel="noreferrer" className="instagram-button"><Instagram size={18} /> FOLLOW KRALICE <ArrowUpRight size={15} /></a>
            <div className="footer-links"><a href="#self-care">SELF-CARE</a><a href="#clothing">CLOTHING</a><a href="#about">OUR WORLD</a><a href="mailto:hello@kralice.com">CONTACT</a></div>
            <div className="footer-location"><span>NIGERIA</span><span>NATIONWIDE DELIVERY</span></div>
          </div>
        </div>
        <div className="footer-wordmark">KRALICE<span>®</span></div>
        <div className="footer-bottom"><span>© 2026 KRALICE. ALL RIGHTS RESERVED.</span><a href="#top">BACK TO THE TOP ↑</a><span>MADE FOR YOUR EVERYDAY.</span></div>
      </footer>

      {bagOpen && <div className="drawer-backdrop" onClick={() => setBagOpen(false)}><aside className="bag-drawer" onClick={(event) => event.stopPropagation()}>
        <div className="drawer-head"><div><span className="section-label">YOUR SELECTION</span><h2>Your bag <em>({bagCount})</em></h2></div><button className="icon-button" onClick={() => setBagOpen(false)} aria-label="Close bag"><X /></button></div>
        {bagItems.length === 0 ? <div className="empty-bag"><span className="empty-star">✳</span><h3>A little room<br /><em>for something good.</em></h3><p>Your bag is waiting for its first pick.</p><button className="button button-dark" onClick={() => { setBagOpen(false); document.getElementById("self-care")?.scrollIntoView({ behavior: "smooth" }); }}>EXPLORE THE EDIT <ArrowRight size={15} /></button></div> :
          <><div className="bag-list">{bagItems.map((item) => <div className="bag-item" key={item.id}><ProductImage src={item.image} alt={item.name} /><div className="bag-item-info"><span>{item.category}</span><strong>{item.name}</strong><div className="quantity-control"><button onClick={() => adjustBag(item.id, -1)} aria-label="Remove one"><Minus size={13} /></button><b>{item.qty}</b><button onClick={() => adjustBag(item.id, 1)} aria-label="Add one"><Plus size={13} /></button></div></div><button className="remove-item" onClick={() => setBag((current) => { const next = { ...current }; delete next[item.id]; return next; })}>REMOVE</button></div>)}</div>
          <div className="bag-summary"><p>Pricing and availability are confirmed by the Kralice team.</p><a className="button button-dark full-button" href={bagEnquiryLink()}>ENQUIRE ABOUT YOUR SELECTION <ArrowUpRight size={15} /></a></div></>}
      </aside></div>}

      {selectedProduct && <div className="product-modal-backdrop" onClick={() => setSelectedProduct(null)}><div className="product-modal" onClick={(event) => event.stopPropagation()}>
        <button className="modal-close icon-button" onClick={() => setSelectedProduct(null)} aria-label="Close product details"><X /></button>
        <div className="modal-image"><ProductImage src={selectedProduct.image} alt={selectedProduct.name} /></div>
        <div className="modal-info"><span className="product-number">KR / PRODUCT NOTE</span><span className="product-category">{selectedProduct.category}</span><h2>{selectedProduct.name}</h2><p>{selectedProduct.description}</p>
          {selectedProduct.status === "available" ? <><span className="modal-status available-status"><i /> AVAILABLE TO ENQUIRE</span><button className="button button-dark full-button" onClick={() => addToBag(selectedProduct)}>ADD TO BAG <Plus size={15} /></button></> :
            <><span className="modal-status"><i /> CLOTHING DROP — COMING SOON</span><a className="button button-dark full-button" href={enquiryLink(selectedProduct)}>REQUEST A DROP UPDATE <ArrowUpRight size={15} /></a></>}
        </div>
      </div></div>}
    </main>
  );
}