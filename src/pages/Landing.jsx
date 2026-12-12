import { useEffect, useId, useRef, useState } from "react";
import CustomDropdown from "../components/CustomDropdown.jsx";
import { fetchServices, fetchStories, fetchWorks, submitContact } from "../api.js";
import PolicyNav from "../components/PolicyNav.jsx";
import Reveal from "../components/Reveal.jsx";
import { primaryNavItems } from "../siteNav.js";

const steps = [
  {
    title: "01. Discover",
    body: "We dive into your brand goals and requirements.",
  },
  {
    title: "02. Plan",
    body: "We select the best template and map out custom features.",
  },
  {
    title: "03. Design & Launch",
    body: "We customize, develop, and go live in days.",
  },
];

const starterPoints = [
  "Shopify Store Setup & Configuration",
  "Home Page + 1 Collection Page Template",
  "1 Product Page Template",
  "Basic Pages (About / Contact / Policy)",
  "Launch Support",
];

const scalePoints = [
  { text: "Everything in ", strong: "STARTER" },
  { text: "Custom Shopify theme development" },
  { text: "2 - 3 Collection Template" },
  { text: "App Integrations" },
  { text: "30 days - Post Launch Support" },
];

const maintainLeft = [
  "Theme updates & improvements",
  "Product Listing",
  "Minor design & content updates",
];

const maintainRight = [
  "Technical support",
  "Ongoing store improvements",
  "App & integration support",
];

const gridStops = ["3%", "20%", "36%", "53%", "69%", "85%", "100%"];

function Arrow() {
  return <img src="/assets/arrow.svg" alt="" width="10.8" height="10.8" />;
}

function Stars() {
  return (
    <div className="stars" aria-label="5 stars">
      {Array.from({ length: 5 }, (_, i) => (
        <img key={i} src="/assets/star.svg" alt="" width="15" height="14.25" />
      ))}
    </div>
  );
}

function CheckList({ items }) {
  return (
    <ul className="checks">
      {items.map((item) => {
        const label = typeof item === "string" ? item : null;
        return (
          <li key={label || item.text + (item.strong || "")}>
            <img src="/assets/check.svg" alt="" width="24" height="24" />
            {label ? (
              <span>{label}</span>
            ) : (
              <span>
                {item.text}
                {item.strong ? <strong>{item.strong}</strong> : null}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Header({ menuOpen, onToggle, onNavigate, navHidden, navScrolled, navSuppressed }) {
  const hideNav = navSuppressed || (navHidden && !menuOpen);

  return (
    <header
      className={`site-header${navScrolled ? " is-scrolled" : ""}${hideNav ? " is-hidden" : ""}`}
    >
      <nav className={`nav${menuOpen ? " is-open" : ""}`} aria-label="Primary">
        <a className="nav-brand" href="#top" onClick={onNavigate}>
          <img src="/assets/logo.png" alt="" width="67" height="67" />
          <span className="nav-wordmark">
            <span className="nav-wordmark-bold">INZO.</span>
            <span className="nav-wordmark-soft">Studio</span>
          </span>
        </a>
        <a className="nav-mark" href="#top" onClick={onNavigate}>
          <img src="/assets/logo.png" alt="" width="36" height="36" />
          <span>INZO.</span>
        </a>
        <div className="nav-links" id="site-menu">
          {primaryNavItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={item.cta ? "nav-cta" : undefined}
              onClick={onNavigate}
            >
              {item.label}
            </a>
          ))}
        </div>
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          onClick={onToggle}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section className="card hero" aria-labelledby="hero-title">
      <Reveal className="hero-copy" immediate>
        <p className="hero-eyebrow">Shopify design & development studio</p>
        <h1 id="hero-title">
          <span>Shopify stores</span>
          <span className="accent">built for Growth</span>
        </h1>
        <p>
          We design, develop, and optimize Shopify stores that help ambitious brands launch
          faster and grow with confidence.
        </p>
      </Reveal>
      <Reveal className="hero-actions" immediate delay={120}>
        <a className="btn btn-primary" href="#contact">
          Start a Project <Arrow />
        </a>
        <a className="btn btn-ghost" href="#work">
          View Our Work
        </a>
      </Reveal>
    </section>
  );
}

function Brands() {
  return (
    <Reveal as="section" className="card brands" aria-label="Brands we've worked with">
      <p className="eyebrow">BRANDS WE’VE BRAND FOR</p>
      <div className="brand-row">
        <img
          className="brand brand-comforer"
          src="/assets/brand-comforer.png"
          alt="The Comforer"
          width="145"
          height="37"
        />
        <img className="brand brand-ibr" src="/assets/brand-ibr.png" alt="IBR Perfume" width="200" height="35" />
        <img
          className="brand brand-phyto"
          src="/assets/brand-phytonutics.png"
          alt="Phytonutics"
          width="146"
          height="35"
        />
      </div>
    </Reveal>
  );
}

function Services({ services }) {
  return (
    <Reveal as="section" className="card" id="services" aria-labelledby="services-title">
      <header className="section-head">
        <h2 id="services-title">What we do</h2>
        <p>We are Shopify specialists. We do</p>
      </header>
      <div className="service-list">
        {services.map((item, index) => (
          <Reveal as="article" className="service" key={item.id} delay={index * 70}>
            <span className="service-n">{item.n}</span>
            <div>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Reveal>
  );
}

function workThumbSrc(project) {
  return project.thumbnailUrl || "/assets/work-placeholder.svg";
}

function Works({ projects, onOpen }) {
  return (
    <Reveal as="section" className="card" id="work" aria-labelledby="work-title">
      <header className="section-head">
        <h2 id="work-title">Recent Works</h2>
        <p>
          A few storefronts we've designed, built, and shipped on Shopify — from first launch
          to full replatforms.
        </p>
      </header>
      <div className="work-grid">
        {projects.slice(0, 3).map((project, index) => (
          <Reveal
            as="button"
            type="button"
            className="work-card"
            key={project.id}
            delay={index * 80}
            onClick={() => onOpen(project)}
          >
            <span className="work-media">
              <img src={workThumbSrc(project)} alt="" width="64" height="64" />
            </span>
            <span className="work-meta">
              <span className="work-name">{project.name}</span>
              <span className="work-cat">{project.category}</span>
            </span>
          </Reveal>
        ))}
        <Reveal as="a" className="work-card work-build" href="#contact" delay={260}>
          <span className="work-build-copy">
            It’s time to build
            <br />
            your store
          </span>
          <img src="/assets/build-arrow.svg" alt="" width="64" height="64" />
        </Reveal>
      </div>
    </Reveal>
  );
}

function Process() {
  return (
    <Reveal as="section" className="card process" id="process" aria-labelledby="process-title">
      <header className="section-head">
        <h2 id="process-title">How we work?</h2>
        <p>Three steps, start to launch.</p>
      </header>
      <div className="steps">
        <div className="grid-lines" aria-hidden="true">
          {gridStops.map((left) => (
            <img key={left} src="/assets/grid-line.svg" alt="" style={{ left }} width="1" height="365" />
          ))}
        </div>
        {steps.map((step, index) => (
          <Reveal as="article" className={`step step-${index + 1}`} key={step.title} delay={index * 90}>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </Reveal>
        ))}
      </div>
    </Reveal>
  );
}

function Pricing() {
  return (
    <Reveal as="section" className="card" id="pricing" aria-labelledby="pricing-title">
      <header className="section-head">
        <h2 id="pricing-title">Pricing</h2>
        <p>See What Your Website Could Cost</p>
      </header>
      <div className="plans">
        <Reveal as="article" className="plan plan-starter">
          <div className="plan-name">
            <h3>STARTER</h3>
            <p>Template Setup & Customization</p>
          </div>
          <div className="plan-price">
            <p className="price">
              <span className="currency">$</span>
              <span className="amount">1200</span>
              <span className="from">from</span>
            </p>
            <p className="plan-note">Ideal for quick, professional e-commerce launches</p>
          </div>
          <CheckList items={starterPoints} />
          <a className="btn btn-line" href="#contact">
            Get Started
          </a>
        </Reveal>
        <Reveal className="plan-wrap" delay={100}>
          <div className="popular">POPULAR</div>
          <article className="plan plan-scale">
            <div className="plan-name">
              <h3>SCALE</h3>
              <p>Custom Development</p>
            </div>
            <div className="plan-price">
              <p className="price">
                <span className="currency">$</span>
                <span className="amount">2500</span>
                <span className="from">from</span>
              </p>
              <p className="plan-note">
                For businesses that need more than a standard Shopify setup
              </p>
            </div>
            <CheckList items={scalePoints} />
            <a className="btn btn-line" href="#contact">
              Get Started
            </a>
          </article>
        </Reveal>
      </div>
      <article className="plan plan-maintain">
        <h3>Shopify Yearly Maintenance</h3>
        <p className="price price-year">
          <span className="amount amount-sm">$800</span>
          <span className="from">/ Yearly</span>
        </p>
        <p className="plan-note">
          For businesses that need their Shopify store maintained and technical issues handled
        </p>
        <div className="maintain-cols">
          <CheckList items={maintainLeft} />
          <CheckList items={maintainRight} />
        </div>
        <a className="btn btn-line" href="#contact">
          Get Started
        </a>
      </article>
    </Reveal>
  );
}

const STORY_AUTO_MS = 6000;

function Stories({ stories, loading }) {
  const [active, setActive] = useState(0);
  const [slideDir, setSlideDir] = useState("next");
  const pausedRef = useRef(false);
  const lastActiveRef = useRef(0);

  function goToStory(index) {
    if (index === active || !stories.length) return;
    const len = stories.length;
    const nextIndex = ((index % len) + len) % len;
    const prev = lastActiveRef.current;
    const forward = (nextIndex - prev + len) % len;
    const backward = (prev - nextIndex + len) % len;
    setSlideDir(forward <= backward ? "next" : "prev");
    lastActiveRef.current = nextIndex;
    setActive(nextIndex);
  }

  useEffect(() => {
    lastActiveRef.current = 0;
    setActive(0);
    setSlideDir("next");
  }, [stories]);

  useEffect(() => {
    if (loading || stories.length <= 1) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const id = window.setInterval(() => {
      if (pausedRef.current || document.hidden) return;
      setSlideDir("next");
      setActive((index) => {
        const next = (index + 1) % stories.length;
        lastActiveRef.current = next;
        return next;
      });
    }, STORY_AUTO_MS);

    return () => window.clearInterval(id);
  }, [loading, stories]);

  const story = stories[active];

  return (
    <Reveal as="section" className="card" id="stories" aria-labelledby="stories-title">
      <header className="section-head">
        <h2 id="stories-title">Client Stories</h2>
        <p>Verified Shopify Owners</p>
      </header>
      {loading ? <p className="form-note story-carousel-note">Loading stories…</p> : null}
      {!loading && stories.length === 0 ? (
        <p className="form-note story-carousel-note">No client stories yet.</p>
      ) : null}
      {!loading && story ? (
        <Reveal
          className="story-carousel"
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            pausedRef.current = false;
          }}
        >
          <article className="story-feature" aria-live="polite">
            <img
              className="story-quote-mark"
              key={`quote-${story.id}`}
              src="/assets/quote-mark.svg"
              alt=""
              width="152"
              height="127"
            />
            <div className={`story-panel story-panel--${slideDir}`} key={story.id}>
              <div className="story">
                <div className="story-mark">
                  <img src="/assets/story-mark.png" alt="" width="28" height="28" />
                </div>
                <div>
                  <Stars />
                  <blockquote>
                    <p>{story.quote}</p>
                  </blockquote>
                  <p className="story-by">{story.authorLine}</p>
                </div>
              </div>
            </div>
          </article>
          {stories.length > 1 ? (
            <div className="story-dots" role="tablist" aria-label="Client stories">
              {stories.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  className={index === active ? "is-active" : ""}
                  onClick={() => goToStory(index)}
                />
              ))}
            </div>
          ) : null}
        </Reveal>
      ) : null}
    </Reveal>
  );
}

function Contact({ serviceOptions }) {
  const [sent, setSent] = useState(false);
  const [interest, setInterest] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    if (!interest) {
      setError("Please select a service.");
      return;
    }

    const form = event.currentTarget;
    setSubmitting(true);
    try {
      await submitContact({
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        interest,
        websiteUrl: form.url.value.trim(),
        description: form.description.value.trim(),
      });
      setSent(true);
      form.reset();
      setInterest("");
    } catch (err) {
      setError(err.message || "Could not send message.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Reveal as="section" className="card" id="contact" aria-labelledby="contact-title">
      <header className="contact-head">
        <div className="icon-tile">
          <img src="/assets/phone.svg" alt="" width="28" height="28" />
        </div>
        <div className="section-head">
          <h2 id="contact-title">Let’s Talk</h2>
          <p>Drop us a line and we'll get back to you within 24 hours.</p>
        </div>
      </header>
      <form className="form" onSubmit={onSubmit}>
        <div className="form-row">
          <label>
            Name
            <input name="name" type="text" autoComplete="name" required />
          </label>
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
        </div>
        <div className="form-row">
          <label className="dropdown-field">
            What are you looking for?
            <CustomDropdown
              name="interest"
              value={interest}
              onChange={setInterest}
              options={serviceOptions}
              placeholder="Select a service"
              required
            />
          </label>
          <label>
            Website URL
            <input name="url" type="url" inputMode="url" placeholder="https://" />
          </label>
        </div>
        <label>
          Project Description
          <textarea name="description" rows={4} />
        </label>
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Sending…" : sent ? "Message sent" : "Send Message"}
        </button>
        {error ? (
          <p className="form-note form-error" role="alert">
            {error}
          </p>
        ) : null}
        {sent ? (
          <p className="form-note" role="status">
            Thanks — we’ll reply within 24 hours.
          </p>
        ) : null}
      </form>
    </Reveal>
  );
}

function Closing() {
  return (
    <Reveal as="section" className="cta-band" aria-labelledby="cta-title">
      <div className="card cta">
        <h2 id="cta-title">Let's Build Your Shopify Store</h2>
        <p>
          Tell us what you're building, what isn't working, or where you want to go next. We'll
          help you figure out the right Shopify solution
        </p>
        <a className="btn btn-primary" href="#contact">
          Start a Conversation <Arrow />
        </a>
      </div>
    </Reveal>
  );
}

function Footer() {
  return (
    <>
      <footer className="card site-footer">
        <p className="footer-name">Inzo.Studio</p>
        <p className="footer-copy">
          © 2026 <span>inzo</span>.studio
        </p>
      </footer>
      <PolicyNav />
    </>
  );
}

function CaseStudy({ project, onClose }) {
  const titleId = useId();

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="modal" onClick={onClose}>
      <div
        className="modal-card modal-card-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
          <img src="/assets/close.svg" alt="" width="64" height="64" />
        </button>
        <div className="case-hero">
          <img src={project.thumbnailUrl || "/assets/popup-placeholder.svg"} alt="" width="150" height="150" />
        </div>
        <div className="case-body">
          <p className="case-kicker">{project.category}</p>
          <h2 id={titleId}>{project.name}</h2>
          {project.summary ? <p className="case-summary">{project.summary}</p> : null}
          <img className="divider" src="/assets/divider.svg" alt="" width="759" height="1" />
          <div className="case-extra">
            <div className="tags">
              {project.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            {project.challenge ? (
              <button type="button" className="btn btn-primary">
                Visit Live Store <Arrow />
              </button>
            ) : (
              <a className="btn btn-primary" href="#contact" onClick={onClose}>
                Start a Project <Arrow />
              </a>
            )}
          </div>
        </div>
        {project.challenge ? (
          <div className="case-study">
            <div>
              <h3>{project.challenge.title}</h3>
              <div className="case-copy">
                <p>{project.challenge.intro}</p>
                <ul>
                  {project.challenge.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="case-photos">
              <div className="case-photo">
                <img src="/assets/case-photo.svg" alt="" width="150" height="150" />
              </div>
              <div className="case-photo">
                <img src="/assets/case-photo.svg" alt="" width="150" height="150" />
              </div>
            </div>
            {project.challenge.outcome ? (
              <div>
                <h3>The Outcome</h3>
                <div className="case-copy">
                  <ul>
                    {project.challenge.outcome.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
            {project.challenge.quote ? (
              <figure className="case-quote">
                <img className="case-quote-mark" src="/assets/quote-mark.svg" alt="" width="152" height="127" />
                <div className="story">
                  <div className="story-mark">
                    <img src="/assets/story-mark.png" alt="" width="28" height="28" />
                  </div>
                  <div>
                    <Stars />
                    <blockquote>
                      <p>{project.challenge.quote.text}</p>
                    </blockquote>
                    <p className="story-by">{project.challenge.quote.by}</p>
                  </div>
                </div>
              </figure>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [project, setProject] = useState(null);
  const [services, setServices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [serviceOptions, setServiceOptions] = useState([]);
  const [stories, setStories] = useState([]);
  const [storiesLoading, setStoriesLoading] = useState(true);
  const [navHidden, setNavHidden] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const scrollThreshold = 10;
    const hideAfter = 72;
    let frame = 0;

    function onScroll() {
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastScrollY.current;

        setNavScrolled(y > 12);

        if (menuOpen || y < hideAfter) {
          setNavHidden(false);
        } else if (delta > scrollThreshold) {
          setNavHidden(true);
        } else if (delta < -scrollThreshold) {
          setNavHidden(false);
        }

        lastScrollY.current = y;
        frame = 0;
      });
    }

    lastScrollY.current = window.scrollY;
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [menuOpen]);


  useEffect(() => {
    let alive = true;
    Promise.all([fetchServices(), fetchWorks(), fetchStories()])
      .then(([svc, work, storyItems]) => {
        if (!alive) return;
        setServices(svc);
        setProjects(work);
        setServiceOptions([...svc.map((s) => s.title), "Not sure yet"]);
        setStories(storyItems);
      })
      .catch(() => {
        if (!alive) return;
        setServices([]);
        setProjects([]);
        setServiceOptions(["Not sure yet"]);
        setStories([]);
      })
      .finally(() => {
        if (alive) setStoriesLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="page" id="top">
      <div className="shell">
        <Header
          menuOpen={menuOpen}
          navHidden={navHidden}
          navScrolled={navScrolled}
          navSuppressed={Boolean(project)}
          onToggle={() => setMenuOpen((open) => !open)}
          onNavigate={() => setMenuOpen(false)}
        />
        <Hero />
        <Brands />
        <Services services={services} />
        <Works
          projects={projects}
          onOpen={(item) => {
            setMenuOpen(false);
            setProject(item);
          }}
        />
        <Process />
        <Pricing />
        <Stories stories={stories} loading={storiesLoading} />
        <Contact serviceOptions={serviceOptions} />
        <Closing />
        <Footer />
      </div>
      {project ? <CaseStudy project={project} onClose={() => setProject(null)} /> : null}
    </div>
  );
}
