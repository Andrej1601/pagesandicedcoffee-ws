"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  animate,
  AnimatePresence,
  type Variants,
} from "framer-motion";
import { assetUrl, standaloneRuntime, type VariantWebsiteRuntime } from "./runtime";
import styles from "./site.module.css";
import content from "./content.json";

/* -------------------------------------------------------
   V11 "Stille Kraft / Bildhero" — Immersive Scrollytelling
   V8 body language with V7-inspired editorial hero image
   ------------------------------------------------------- */

// ---- Content from content.json (edit that file to change texts, KPIs, images) ----

const {
  settings,
  images,
  nav: NAV_LINKS,
  hero: HERO,
  manifesto: MANIFESTO,
  editorialStatement: EDITORIAL_STATEMENT,
  about: ABOUT,
  editorialBreak: EDITORIAL_BREAK,
  brandNotes: BRAND_NOTES,
  instagram: INSTAGRAM_SECTION,
  services: SERVICES,
  cooperations: COOPERATIONS,
  kpis: KPIS,
  testimonials: TESTIMONIALS,
  contact: CONTACT,
  footer: FOOTER,
} = content;

const BEHOLD_FEED_ID = settings.beholdFeedId;

// ---- Instagram Feed (Behold JSON API) ----

interface BeholdMediaSizes {
  small: { mediaUrl: string; width: number; height: number };
  medium: { mediaUrl: string; width: number; height: number };
  large: { mediaUrl: string; width: number; height: number };
  full: { mediaUrl: string; width: number; height: number };
}

interface BeholdChild {
  id: string;
  mediaType: "IMAGE" | "VIDEO";
  mediaUrl: string;
  sizes: BeholdMediaSizes;
}

interface BeholdPost {
  id: string;
  timestamp: string;
  permalink: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  mediaUrl: string;
  caption?: string;
  prunedCaption?: string;
  thumbnailUrl?: string;
  isReel?: boolean;
  sizes: BeholdMediaSizes;
  children?: BeholdChild[];
  colorPalette?: {
    dominant: string;
    muted: string;
    vibrant: string;
  };
}

interface BeholdFeed {
  username: string;
  profilePictureUrl?: string;
  followersCount?: number;
  posts: BeholdPost[];
}

function useInstagramFeed(feedId: string) {
  const [feed, setFeed] = useState<BeholdFeed | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (feedId === "DEINE_FEED_ID") {
      setLoading(false);
      return;
    }
    fetch(`https://feeds.behold.so/${feedId}`)
      .then((r) => r.json())
      .then((data: BeholdFeed) => {
        setFeed(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [feedId]);

  return { feed, loading };
}

// ---- Instagram Carousel ----

function InstagramCarousel({
  posts,
  onSelect,
}: {
  posts: BeholdPost[];
  onSelect: (post: BeholdPost) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  const checkScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 2);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll, posts]);

  const scroll = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth = el.querySelector("button")?.offsetWidth ?? 260;
    el.scrollBy({ left: direction * cardWidth * 2, behavior: "smooth" });
  };

  return (
    <div className={styles.carouselWrap}>
      {/* Fade edges */}
      <div
        className={`${styles.carouselFade} ${styles.carouselFadeLeft}`}
        style={{ opacity: canScrollLeft ? 1 : 0 }}
        aria-hidden="true"
      />
      <div
        className={`${styles.carouselFade} ${styles.carouselFadeRight}`}
        style={{ opacity: canScrollRight ? 1 : 0 }}
        aria-hidden="true"
      />

      {/* Arrow buttons */}
      {canScrollLeft && (
        <button
          className={`${styles.carouselArrow} ${styles.carouselArrowLeft}`}
          onClick={() => scroll(-1)}
          aria-label="Zurück"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      )}
      {canScrollRight && (
        <button
          className={`${styles.carouselArrow} ${styles.carouselArrowRight}`}
          onClick={() => scroll(1)}
          aria-label="Weiter"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      )}

      {/* Scrollable track */}
      <div ref={trackRef} className={styles.carouselTrack}>
        {posts.map((post, i) => (
          <motion.button
            key={post.id}
            className={styles.carouselCard}
            onClick={() => onSelect(post)}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, delay: i * 0.08, ease: [0.25, 0.1, 0.25, 1] }}
            aria-label={post.prunedCaption || post.caption || "Instagram Post"}
          >
            <div className={styles.carouselImageWrap}>
              <img
                src={post.mediaType === "VIDEO" ? (post.thumbnailUrl || post.sizes.medium.mediaUrl) : post.sizes.medium.mediaUrl}
                alt={post.prunedCaption || ""}
                className={styles.carouselImage}
                loading="lazy"
              />
              {/* Media type badge */}
              {post.mediaType === "VIDEO" && (
                <div className={styles.carouselBadge} aria-label="Video">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              )}
              {post.mediaType === "CAROUSEL_ALBUM" && (
                <div className={styles.carouselBadge} aria-label="Karussell">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="16" height="16" rx="2" />
                    <path d="M22 8v12a2 2 0 01-2 2H8" />
                  </svg>
                </div>
              )}
              <div className={styles.carouselImageOverlay} aria-hidden="true">
                {post.mediaType === "VIDEO" ? (
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="rgba(255,255,255,0.9)">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                ) : (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="5" />
                    <circle cx="17.5" cy="6.5" r="1.5" />
                  </svg>
                )}
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

// ---- Lightbox Media Renderer ----

function LightboxMedia({
  mediaType,
  mediaUrl,
  sizes,
  thumbnailUrl,
  alt,
}: {
  mediaType: string;
  mediaUrl: string;
  sizes: BeholdMediaSizes;
  thumbnailUrl?: string;
  alt: string;
}) {
  if (mediaType === "VIDEO") {
    return (
      <video
        src={mediaUrl}
        poster={thumbnailUrl || sizes.large.mediaUrl}
        controls
        autoPlay
        playsInline
        className={styles.lightboxVideo}
      />
    );
  }
  return (
    <img
      src={sizes.large.mediaUrl}
      alt={alt}
      className={styles.lightboxImage}
    />
  );
}

// ---- Instagram Lightbox ----

function InstagramLightbox({
  post,
  onClose,
}: {
  post: BeholdPost;
  onClose: () => void;
}) {
  const isCarousel = post.mediaType === "CAROUSEL_ALBUM" && post.children && post.children.length > 0;
  const [slideIndex, setSlideIndex] = useState(0);

  // Close on Escape, navigate carousel with arrows
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (isCarousel) {
        if (e.key === "ArrowLeft") setSlideIndex((p) => Math.max(0, p - 1));
        if (e.key === "ArrowRight") setSlideIndex((p) => Math.min((post.children?.length ?? 1) - 1, p + 1));
      }
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose, isCarousel, post.children?.length]);

  const caption = post.caption || post.prunedCaption || "";
  const date = new Date(post.timestamp).toLocaleDateString("de-DE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const currentChild = isCarousel ? post.children![slideIndex] : null;
  const totalSlides = isCarousel ? post.children!.length : 1;

  return (
    <motion.div
      className={styles.lightboxBackdrop}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Instagram Post"
    >
      <motion.div
        className={styles.lightboxContent}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className={styles.lightboxClose} onClick={onClose} aria-label="Schließen">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <div className={styles.lightboxGrid}>
          <div className={styles.lightboxImageWrap}>
            {/* Carousel album: show current child */}
            {isCarousel && currentChild ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentChild.id}
                  className={styles.lightboxSlide}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                >
                  <LightboxMedia
                    mediaType={currentChild.mediaType}
                    mediaUrl={currentChild.mediaUrl}
                    sizes={currentChild.sizes}
                    alt={caption}
                  />
                </motion.div>
              </AnimatePresence>
            ) : (
              /* Single image or video */
              <LightboxMedia
                mediaType={post.mediaType}
                mediaUrl={post.mediaUrl}
                sizes={post.sizes}
                thumbnailUrl={post.thumbnailUrl}
                alt={caption}
              />
            )}

            {/* Carousel navigation arrows */}
            {isCarousel && totalSlides > 1 && (
              <>
                {slideIndex > 0 && (
                  <button
                    className={`${styles.lightboxNav} ${styles.lightboxNavLeft}`}
                    onClick={() => setSlideIndex((p) => p - 1)}
                    aria-label="Vorheriges Bild"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M15 18l-6-6 6-6" />
                    </svg>
                  </button>
                )}
                {slideIndex < totalSlides - 1 && (
                  <button
                    className={`${styles.lightboxNav} ${styles.lightboxNavRight}`}
                    onClick={() => setSlideIndex((p) => p + 1)}
                    aria-label="Nächstes Bild"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </button>
                )}
              </>
            )}

            {/* Carousel dots */}
            {isCarousel && totalSlides > 1 && (
              <div className={styles.lightboxDots}>
                {post.children!.map((child, i) => (
                  <button
                    key={child.id}
                    className={`${styles.lightboxDot} ${i === slideIndex ? styles.lightboxDotActive : ""}`}
                    onClick={() => setSlideIndex(i)}
                    aria-label={`Bild ${i + 1} von ${totalSlides}`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className={styles.lightboxMeta}>
            <p className={styles.lightboxDate}>{date}</p>
            {caption && <p className={styles.lightboxCaption}>{caption}</p>}
            <a
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.lightboxPermalink}
            >
              Auf Instagram ansehen
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17L17 7M17 7H7M17 7v10" />
              </svg>
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ---- Animation helpers ----

const fadeUpEase: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 1, ease: fadeUpEase } },
};

const stagger: Variants = {
  visible: { transition: { staggerChildren: 0.15 } },
};

// ---- Section wrapper with fade-in ----

function FadeSection({
  children,
  className,
  id,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  delay?: number;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.section
      ref={ref}
      id={id}
      className={className}
      style={style}
      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 50 }}
      animate={
        prefersReducedMotion
          ? undefined
          : isInView
            ? { opacity: 1, y: 0 }
            : { opacity: 0, y: 50 }
      }
      transition={{ duration: 1.1, delay, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {children}
    </motion.section>
  );
}

// ---- CountUp component ----

function CountUp({
  target,
  suffix,
  duration = 2,
}: {
  target: number;
  suffix: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (!isInView) return;

    if (prefersReducedMotion) {
      setDisplay(formatKpi(target, suffix));
      return;
    }

    const controls = animate(0, target, {
      duration,
      ease: [0.25, 0.1, 0.25, 1],
      onUpdate(value) {
        setDisplay(formatKpi(value, suffix));
      },
    });

    return () => controls.stop();
  }, [isInView, target, suffix, duration, prefersReducedMotion]);

  return <span ref={ref}>{display}</span>;
}

function formatKpi(value: number, suffix: string): string {
  if (suffix === "k") {
    const k = value / 1000;
    if (k >= 10) return Math.round(k).toString();
    return k.toFixed(1).replace(".", ",");
  }
  if (suffix === "%") return Math.round(value).toString();
  return Math.round(value).toString();
}

// ---- Main Site Component ----

export default function Site({ runtime = standaloneRuntime }: { runtime?: VariantWebsiteRuntime }) {
  const prefersReducedMotion = useReducedMotion();
  const brandSeal = assetUrl(runtime, images.brandSeal);
  const heroImage = assetUrl(runtime, images.heroImage);
  const editorialBreakImage = assetUrl(runtime, images.editorialBreak);
  const basePath = runtime?.mode === "hub"
    ? `/sites/${runtime.siteSlug}/variants/${runtime.variantSlug}`
    : "";

  // --- Instagram Feed ---
  const { feed, loading: feedLoading } = useInstagramFeed(BEHOLD_FEED_ID);
  const [selectedPost, setSelectedPost] = useState<BeholdPost | null>(null);

  // --- Nav scroll state ---
  const [navScrolled, setNavScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => setNavScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);


  // --- Hero entrance animation (staggered on load) ---
  const ease = [0.22, 1, 0.36, 1] as const;

  // --- Contact form state ---
  const [formData, setFormData] = useState<Record<string, string>>({
    name: "",
    email: "",
    company: "",
    type: "",
    message: "",
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleFieldChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const [formError, setFormError] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError(false);

    const typeLabel = CONTACT.fields.find((f) => f.name === "type")?.label ?? "Art der Anfrage";

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: settings.web3formsKey,
          subject: `Neue Anfrage von ${formData.name} – ${formData.type}`,
          from_name: formData.name,
          replyto: formData.email,
          name: formData.name,
          email: formData.email,
          company: formData.company || "–",
          [typeLabel]: formData.type,
          message: formData.message,
        }),
      });

      if (res.ok) {
        setFormSubmitted(true);
      } else {
        setFormError(true);
      }
    } catch {
      setFormError(true);
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div className={styles.shell}>
      {/* ===== Navigation ===== */}
      <nav
        className={`${styles.nav} ${navScrolled ? styles.navScrolled : ""}`}
        role="navigation"
        aria-label="Hauptnavigation"
      >
        <a href="#" className={styles.navBrand}>
          <span className={styles.navLogoWrap} aria-hidden="true">
            <img
              src={brandSeal}
              alt=""
              className={styles.navLogo}
              width={40}
              height={40}
            />
          </span>
          <span className={styles.navBrandText}>pagesandicedcoffee</span>
        </a>
        <div className={styles.navLinks}>
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className={styles.navLink}>
              {link.label}
            </a>
          ))}
          <a href="#kontakt" className={styles.navCta}>
            Anfrage
          </a>
        </div>
      </nav>

      {/* ===== Hero ===== */}
      <section className={styles.hero} aria-label="Hero">
        <div
          className={styles.heroBackdropBlur}
          style={{ backgroundImage: `url(${heroImage})` }}
          aria-hidden="true"
        />
        <div
          className={styles.heroBackdrop}
          style={{ backgroundImage: `url(${heroImage})` }}
          aria-hidden="true"
        />
        <div className={styles.heroShade} aria-hidden="true" />
        <div className={styles.heroAura} aria-hidden="true" />
        <div className={styles.heroFilm} aria-hidden="true" />
        <div className={styles.heroGrain} />

        <div className={styles.heroContent}>
          {/* Eyebrow */}
          <motion.p
            className={styles.heroEyebrow}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease }}
          >
            {HERO.eyebrow}
          </motion.p>

          {/* Title — staggered entrance */}
          <h1 className={styles.heroTitle} aria-label={HERO.titleLines.join(" ")}>
            {HERO.titleLines.map((line, i) => (
              <motion.span
                key={line}
                className={styles.heroTitleLine}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.35 + i * 0.15, ease }}
              >
                {line}
              </motion.span>
            ))}
          </h1>

          {/* Subtitle */}
          <motion.p
            className={styles.heroSubtitle}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.9, ease }}
          >
            {HERO.subtitle}
          </motion.p>

          {/* CTAs */}
          <motion.div
            className={styles.heroCtas}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.15, ease }}
          >
            <a href={HERO.primaryCta.href} className={styles.heroPrimaryCta}>
              {HERO.primaryCta.label}
            </a>
            <a href={HERO.secondaryCta.href} className={styles.heroSecondaryCta}>
              {HERO.secondaryCta.label}
            </a>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className={styles.scrollIndicator}
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.5 }}
          aria-hidden="true"
        >
          <div className={styles.scrollLine} />
          <span>Scroll</span>
        </motion.div>
      </section>

      {/* ===== Manifesto ===== */}
      <FadeSection className={styles.sectionLight} style={{ padding: "clamp(5rem, 12vw, 10rem) 1.5rem" }}>
        <div className={styles.sectionInner}>
          <p className={styles.manifesto}>{MANIFESTO}</p>
        </div>
      </FadeSection>

      {/* ===== Über die Marke ===== */}
      <FadeSection className={styles.sectionLight} id="ueber">
        <div className={styles.aboutWrap}>
          <header className={styles.aboutHeader}>
            <p className={`${styles.eyebrow} ${styles.eyebrowLight}`}>{ABOUT.eyebrow}</p>
            <h2 className={styles.sectionTitle}>{ABOUT.title}</h2>
          </header>

          <div className={styles.aboutGrid}>
            {/* Left: pull-quote + question */}
            <aside className={styles.aboutAside}>
              <blockquote className={styles.aboutPullQuote}>
                <p>{ABOUT.paragraphs[0]}</p>
              </blockquote>
              <div className={styles.aboutQuestionBlock}>
                <p className={styles.aboutQuestionLead}>{ABOUT.questionLead}</p>
                <p className={styles.aboutQuestion}>{ABOUT.question}</p>
              </div>
            </aside>

            {/* Right: body text */}
            <div className={styles.aboutProse}>
              <p>{ABOUT.paragraphs[1]}</p>
              <p>{ABOUT.paragraphs[2]}</p>
              <p>{ABOUT.paragraphs[3]}</p>
            </div>
          </div>

          <footer className={styles.aboutFooter}>
            <p className={styles.aboutClosing}>{ABOUT.paragraphs[4]}</p>
          </footer>
        </div>
      </FadeSection>

      {/* ===== Editorial Break ===== */}
      <FadeSection className={styles.editBreak}>
        <div className={styles.editBreakInner}>
          {/* Image + caption */}
          <motion.div
            className={styles.editBreakVisualWrap}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1, ease }}
          >
            <div className={styles.editBreakVisual}>
              <img
                src={editorialBreakImage}
                alt={images.editorialBreakAlt}
                className={styles.editBreakImage}
              />
            </div>
            <div className={styles.editBreakCaption}>
              <span className={styles.editBreakCaptionLabel}>{EDITORIAL_BREAK.captionLabel}</span>
              <p>{EDITORIAL_BREAK.caption}</p>
            </div>
          </motion.div>

          {/* Text column */}
          <div className={styles.editBreakContent}>
            <p className={styles.editBreakEyebrow}>{EDITORIAL_BREAK.eyebrow}</p>

            <h2 className={styles.editBreakTitle}>
              {EDITORIAL_BREAK.titleLine1}
              <br />
              {EDITORIAL_BREAK.titleLine2}
            </h2>

            <div className={styles.editBreakDivider} aria-hidden="true" />

            <p className={styles.editBreakBody}>{EDITORIAL_STATEMENT}</p>

            <div className={styles.editBreakTags}>
              {BRAND_NOTES.map((note) => (
                <span key={note} className={styles.editBreakTag}>
                  {note}
                </span>
              ))}
            </div>
          </div>
        </div>
      </FadeSection>

      {/* ===== Instagram Feed ===== */}
      <FadeSection className={styles.sectionLight} id="instagram">
        <div className={styles.sectionWide}>
          <div className={styles.editorialSectionHead}>
            <div>
              <p className={`${styles.eyebrow} ${styles.eyebrowLight}`}>{INSTAGRAM_SECTION.eyebrow}</p>
              <h2 className={styles.sectionTitle}>{INSTAGRAM_SECTION.title}</h2>
            </div>
            <p className={styles.editorialSectionNote}>
              {INSTAGRAM_SECTION.subtitle}
            </p>
          </div>
          <div className={styles.instagramFeedWrap}>
            {feedLoading ? (
              <div className={styles.instagramPlaceholder}>
                <div className={styles.instagramPlaceholderIcon} aria-hidden="true">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="5" />
                    <circle cx="17.5" cy="6.5" r="1.5" />
                  </svg>
                </div>
                <p className={styles.instagramPlaceholderText}>
                  {BEHOLD_FEED_ID === "DEINE_FEED_ID"
                    ? "Instagram Feed wird hier angezeigt, sobald die Behold Feed-ID konfiguriert ist."
                    : "Feed wird geladen\u2026"}
                </p>
              </div>
            ) : feed && feed.posts.length > 0 ? (
              <InstagramCarousel posts={feed.posts} onSelect={setSelectedPost} />
            ) : (
              <div className={styles.instagramPlaceholder}>
                <div className={styles.instagramPlaceholderIcon} aria-hidden="true">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="5" />
                    <circle cx="17.5" cy="6.5" r="1.5" />
                  </svg>
                </div>
                <p className={styles.instagramPlaceholderText}>
                  Konfiguriere deine Behold Feed-ID, um den Instagram Feed anzuzeigen.
                </p>
              </div>
            )}
          </div>
        </div>
      </FadeSection>

      {/* ===== Leistungen ===== */}
      <FadeSection className={styles.sectionLight} id="leistungen">
        <div className={styles.servicesLayout}>
          <div className={styles.servicesIntro} id="mediakit-einstieg">
            <p className={`${styles.eyebrow} ${styles.eyebrowLight}`}>{SERVICES.eyebrow}</p>
            <h2 className={styles.sectionTitle}>{SERVICES.title}</h2>
            <p className={`${styles.sectionBody} ${styles.sectionBodyMutedLight}`}>
              {SERVICES.subtitle}
            </p>
            <a href="#media-kit" className={styles.servicesMediaKitCta}>
              Mediakit
            </a>
          </div>
          <motion.div
            className={styles.servicesGrid}
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
          >
            {SERVICES.items.map((item, index) => (
              <motion.article
                key={item.title}
                className={`${styles.serviceCard} ${index === 1 ? styles.serviceCardFeatured : ""}`}
                variants={fadeUp}
              >
                <p className={styles.serviceIndex}>{String(index + 1).padStart(2, "0")}</p>
                <h3 className={styles.serviceTitle}>{item.title}</h3>
                <p className={styles.serviceBody}>{item.body}</p>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </FadeSection>

      {/* ===== Kooperationen ===== */}
      <FadeSection className={styles.sectionLight} id="kooperationen">
        <div className={styles.sectionWide}>
          <div className={styles.sectionInner}>
            <p className={`${styles.eyebrow} ${styles.eyebrowLight}`}>{COOPERATIONS.eyebrow}</p>
            <h2 className={styles.sectionTitle}>{COOPERATIONS.title}</h2>
          </div>
          <motion.div
            className={styles.coopGrid}
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
          >
            {COOPERATIONS.items.map((item) => (
              <motion.div key={item.partner} className={styles.coopCard} variants={fadeUp}>
                <h3 className={styles.coopPartner}>{item.partner}</h3>
                <p className={styles.coopProject}>{item.project}</p>
                <p className={styles.coopDescription}>{item.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </FadeSection>

      {/* ===== KPIs / Media Kit ===== */}
      <FadeSection className={styles.sectionDark} id="media-kit">
        <div className={styles.sectionWide}>
          <div style={{ textAlign: "center" }}>
            <p className={`${styles.eyebrow} ${styles.eyebrowDark}`}>{KPIS.eyebrow}</p>
            <h2 className={styles.sectionTitle}>{KPIS.title}</h2>
          </div>
          <div className={styles.kpiGrid}>
            {KPIS.items.map((item) => {
              // Dynamic follower count from Behold feed
              const resolvedValue =
                item.dynamic && item.key === "follower" && feed?.followersCount
                  ? feed.followersCount
                  : item.value;

              return (
                <div key={item.label} className={styles.kpiItem}>
                  <div className={styles.kpiValue}>
                    {resolvedValue !== null ? (
                      <>
                        <CountUp target={resolvedValue} suffix={item.suffix} />
                        <span className={styles.kpiSuffix}>{item.suffix}</span>
                      </>
                    ) : (
                      <span className={styles.kpiTextValue}>{item.displayValue}</span>
                    )}
                  </div>
                  <p className={styles.kpiLabel}>{item.label}</p>
                  <p className={styles.kpiDetail}>{item.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </FadeSection>

      {/* ===== Testimonials ===== */}
      <FadeSection className={styles.sectionDark} id="testimonials">
        <div className={styles.sectionInner}>
          {TESTIMONIALS.map((t, i) => (
            <div key={t.author}>
              <blockquote className={styles.testimonialQuote} aria-label={`Zitat von ${t.author}`}>
                {t.quote}
              </blockquote>
              <p className={styles.testimonialAuthor}>{t.author}</p>
              <p className={styles.testimonialRole}>{t.role}</p>
              {i < TESTIMONIALS.length - 1 && <div className={styles.testimonialDivider} />}
            </div>
          ))}
        </div>
      </FadeSection>

      {/* ===== Kontakt ===== */}
      <FadeSection className={styles.sectionLight} id="kontakt">
        <div className={styles.sectionInner}>
          <p className={`${styles.eyebrow} ${styles.eyebrowLight}`}>{CONTACT.eyebrow}</p>
          <h2 className={styles.sectionTitle}>{CONTACT.title}</h2>
          <p className={`${styles.sectionBody} ${styles.sectionBodyMutedLight}`}>{CONTACT.subtitle}</p>

          {formSubmitted ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              style={{ marginTop: "2.5rem" }}
            >
              <p className={styles.sectionTitle} style={{ fontSize: "1.5rem" }}>
                Vielen Dank.
              </p>
              <p className={`${styles.sectionBody} ${styles.sectionBodyMutedLight}`}>
                Deine Nachricht ist angekommen. Ich melde mich zeitnah bei dir.
              </p>
            </motion.div>
          ) : (
            <form className={styles.contactForm} onSubmit={handleSubmit} aria-label="Kontaktformular">
              {/* Name + Email row */}
              <div className={`${styles.formRow} ${styles.formRowDouble}`}>
                {CONTACT.fields.filter((f) => f.name === "name" || f.name === "email").map(
                  (field) => (
                    <div key={field.name} className={styles.formField}>
                      <label htmlFor={`field-${field.name}`} className={styles.formLabel}>
                        {field.label}
                        {field.required && <span aria-hidden="true"> *</span>}
                      </label>
                      <input
                        id={`field-${field.name}`}
                        type={field.type}
                        required={field.required}
                        value={formData[field.name] || ""}
                        onChange={(e) => handleFieldChange(field.name, e.target.value)}
                        className={styles.formInput}
                        autoComplete={field.name === "email" ? "email" : "name"}
                      />
                    </div>
                  )
                )}
              </div>

              {/* Company + Type row */}
              <div className={`${styles.formRow} ${styles.formRowDouble}`}>
                {/* Company */}
                <div className={styles.formField}>
                  <label htmlFor="field-company" className={styles.formLabel}>
                    Unternehmen
                  </label>
                  <input
                    id="field-company"
                    type="text"
                    value={formData.company || ""}
                    onChange={(e) => handleFieldChange("company", e.target.value)}
                    className={styles.formInput}
                    autoComplete="organization"
                  />
                </div>

                {/* Select */}
                <div className={styles.formField}>
                  <label htmlFor="field-type" className={styles.formLabel}>
                    Art der Anfrage *
                  </label>
                  <select
                    id="field-type"
                    required
                    value={formData.type || ""}
                    onChange={(e) => handleFieldChange("type", e.target.value)}
                    className={styles.formSelect}
                  >
                    <option value="" disabled>
                      Bitte wählen
                    </option>
                    {CONTACT.fields.find((f) => f.name === "type")?.options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Message */}
              <div className={styles.formField}>
                <label htmlFor="field-message" className={styles.formLabel}>
                  Nachricht *
                </label>
                <textarea
                  id="field-message"
                  required
                  value={formData.message || ""}
                  onChange={(e) => handleFieldChange("message", e.target.value)}
                  className={styles.formTextarea}
                />
              </div>

              <button
                type="submit"
                className={styles.formSubmit}
                disabled={formSubmitting}
              >
                {formSubmitting ? "Wird gesendet..." : CONTACT.submitLabel}
              </button>

              {formError && (
                <p className={styles.formError}>
                  Etwas ist schiefgelaufen. Bitte versuche es erneut oder schreibe direkt an{" "}
                  <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
                </p>
              )}

              <p className={styles.contactEmail}>
                Oder direkt per E-Mail:{" "}
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </p>
            </form>
          )}
        </div>
      </FadeSection>

      {/* ===== Footer ===== */}
      <footer className={styles.footer} role="contentinfo">
        <p className={styles.footerBrand}>pagesandicedcoffee</p>
        <div className={styles.footerDivider} />

        <div className={styles.footerLinks}>
          <a href={FOOTER.instagram} target="_blank" rel="noopener noreferrer" className={styles.footerLink}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="5" />
              <circle cx="12" cy="12" r="5" />
              <circle cx="17.5" cy="6.5" r="1.5" />
            </svg>
            Instagram
          </a>
          <a href={`mailto:${CONTACT.email}`} className={styles.footerLink}>
            {CONTACT.email}
          </a>
        </div>

        <div className={styles.footerLegal}>
          {FOOTER.legal.map((item) => (
            <a key={item.href} href={`${basePath}${item.href}`} className={styles.footerLink}>
              {item.label}
            </a>
          ))}
        </div>

        <p className={styles.footerCopyright}>
          &copy; {new Date().getFullYear()} pagesandicedcoffee. Alle Rechte vorbehalten.
        </p>
      </footer>

      {/* ===== Instagram Lightbox ===== */}
      <AnimatePresence>
        {selectedPost && (
          <InstagramLightbox
            post={selectedPost}
            onClose={() => setSelectedPost(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
