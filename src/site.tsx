"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  animate,
  AnimatePresence,
  type Variants,
} from "framer-motion";
import { assetUrl, pageUrl, standaloneRuntime, type VariantWebsiteRuntime } from "./runtime";
import styles from "./site.module.css";
import content from "./content.json";
import { FlowButton } from "../components/ui/flow-button";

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
  process: PROCESS,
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

      {/* Mobile scroll hint */}
      <div
        className={styles.carouselScrollHint}
        style={{ opacity: canScrollRight ? 1 : 0 }}
        aria-hidden="true"
      >
        <span>Wischen</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
        </svg>
      </div>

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

// ---- Section wrapper with fade-in (supports variant entrances) ----

type EntranceVariant = "fadeUp" | "clipUp" | "scaleIn" | "slideLeft" | "instant";

const entranceConfigs = {
  fadeUp: {
    initial: { opacity: 0, y: 50 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1.1, ease: [0.25, 0.1, 0.25, 1] as const },
  },
  clipUp: {
    initial: { opacity: 0, y: 40, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { duration: 1.4, ease: [0.22, 1, 0.36, 1] as const },
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.94 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 1.2, ease: [0.25, 0.1, 0.25, 1] as const },
  },
  slideLeft: {
    initial: { opacity: 0, x: -40 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] as const },
  },
  instant: {
    initial: { opacity: 1 },
    animate: { opacity: 1 },
    transition: { duration: 0, ease: [0, 0, 1, 1] as const },
  },
} as const;

function FadeSection({
  children,
  className,
  id,
  delay = 0,
  style,
  entrance = "fadeUp",
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  delay?: number;
  style?: React.CSSProperties;
  entrance?: EntranceVariant;
}) {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const prefersReducedMotion = useReducedMotion();
  const config = entranceConfigs[entrance];

  return (
    <motion.section
      ref={ref}
      id={id}
      className={className}
      style={style}
      initial={prefersReducedMotion ? undefined : config.initial}
      animate={
        prefersReducedMotion
          ? undefined
          : isInView
            ? config.animate
            : config.initial
      }
      transition={{ ...config.transition, delay }}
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

  // --- Instagram Feed ---
  const { feed, loading: feedLoading } = useInstagramFeed(BEHOLD_FEED_ID);
  const [selectedPost, setSelectedPost] = useState<BeholdPost | null>(null);

  // --- Mobile menu ---
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // --- Nav scroll state ---
  const [navScrolled, setNavScrolled] = useState(false);

  // --- Scroll progress bar ---
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  // --- Hero parallax (direct scroll state for reliability) ---
  const [heroScroll, setHeroScroll] = useState(0);
  useEffect(() => {
    const handleScroll = () => {
      const sy = window.scrollY;
      setNavScrolled(sy > 60);
      setHeroScroll(sy);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
  const heroT = clamp(heroScroll / 800, 0, 1);
  const heroT600 = clamp(heroScroll / 600, 0, 1);
  const heroBackdropY = heroT * 50;
  const heroBlurY = heroT * 70;
  const heroContentY = heroT600 * 90;
  const heroContentOpacity = heroScroll <= 400 ? 1 : 1 - clamp((heroScroll - 400) / 250, 0, 1);
  const heroShadeOpacity = 0.28 + heroT600 * (0.55 - 0.28);

  // --- Hero cursor-reactive aura (desktop only) ---
  const [cursorAura, setCursorAura] = useState({ x: 0, y: 0 });
  const handleHeroMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 30;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 30;
    setCursorAura({ x, y });
  }, []);

  // --- Scroll indicator auto-hide ---
  const scrollIndicatorVisible = heroScroll <= 100;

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
  const [formTouched, setFormTouched] = useState<Record<string, boolean>>({});
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleFieldChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFieldBlur = (name: string) => {
    setFormTouched((prev) => ({ ...prev, [name]: true }));
  };

  const fieldError = (name: string): string | null => {
    if (!formTouched[name]) return null;
    const val = formData[name]?.trim() ?? "";
    if (name === "name" && !val) return "Bitte gib deinen Namen ein.";
    if (name === "email") {
      if (!val) return "Bitte gib deine E-Mail-Adresse ein.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return "Bitte gib eine gültige E-Mail-Adresse ein.";
    }
    if (name === "type" && !val) return "Bitte wähle eine Anfrageart.";
    if (name === "message" && !val) return "Bitte schreibe eine Nachricht.";
    return null;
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
      {/* ===== Scroll progress bar ===== */}
      <motion.div className={styles.scrollProgress} style={{ scaleX }} />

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

        {/* Mobile hamburger */}
        <button
          className={styles.navHamburger}
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Menü öffnen"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </nav>

      {/* ===== Mobile Menu Overlay ===== */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className={styles.mobileMenu}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <button
              className={styles.mobileMenuClose}
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Menü schließen"
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
            <nav className={styles.mobileMenuNav}>
              {NAV_LINKS.map((link, i) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  className={styles.mobileMenuLink}
                  onClick={() => setMobileMenuOpen(false)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 + i * 0.08 }}
                >
                  {link.label}
                </motion.a>
              ))}
              <motion.a
                href="#kontakt"
                className={styles.mobileMenuCta}
                onClick={() => setMobileMenuOpen(false)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 + NAV_LINKS.length * 0.08 }}
              >
                Anfrage
              </motion.a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== Hero ===== */}
      <section className={styles.hero} aria-label="Hero" onMouseMove={handleHeroMouseMove}>
        {/* Video backdrop */}
        <div
          className={styles.heroVideoWrap}
          style={{
            transform: prefersReducedMotion ? undefined : `translateY(${heroBackdropY}px)`,
            willChange: "transform",
          }}
          aria-hidden="true"
        >
          <video
            className={styles.heroVideo}
            src={assetUrl(runtime, "Video_Korrektur_und_Fertigstellung-ezgif.com-video-cutter.webm")}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        </div>
        <div className={styles.heroShade} style={{ opacity: prefersReducedMotion ? 0.28 : heroShadeOpacity }} aria-hidden="true" />
        <div
          className={styles.heroAura}
          style={prefersReducedMotion ? {} : {
            transform: `translate(${cursorAura.x}px, ${cursorAura.y}px)`,
            transition: "transform 0.8s ease-out",
          }}
          aria-hidden="true"
        />
        <div className={styles.heroFilm} aria-hidden="true" />
        <div className={styles.heroGrain} />

        <motion.div
          className={styles.heroContent}
          style={prefersReducedMotion ? {} : {
            transform: `translateY(${heroContentY}px)`,
            opacity: heroContentOpacity,
          }}
        >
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
            <a href={pageUrl(runtime, HERO.primaryCta.href)}>
              <FlowButton text={HERO.primaryCta.label} variant="primary" />
            </a>
            <a href={pageUrl(runtime, HERO.secondaryCta.href)}>
              <FlowButton text={HERO.secondaryCta.label} variant="secondaryFilled" />
            </a>
          </motion.div>
        </motion.div>

        {/* Scroll indicator — pulses, hides on scroll */}
        <motion.div
          className={styles.scrollIndicator}
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: scrollIndicatorVisible ? 1 : 0 }}
          transition={{ duration: scrollIndicatorVisible ? 1 : 0.6, delay: scrollIndicatorVisible ? 1.5 : 0 }}
          aria-hidden="true"
        >
          <div className={styles.scrollLine} />
          <span>Scroll</span>
        </motion.div>
      </section>

      {/* ===== Manifesto ===== */}
      <FadeSection className={styles.sectionLight} entrance="clipUp" style={{ padding: "clamp(5rem, 12vw, 10rem) 1.5rem" }}>
        <div className={styles.sectionInner}>
          <p className={styles.manifesto}>{MANIFESTO}</p>
        </div>
      </FadeSection>

      {/* ===== Über die Marke ===== */}
      <FadeSection className={styles.sectionLight} id="ueber" entrance="fadeUp">
        <div className={styles.aboutWrap}>
          <header className={styles.aboutHeader}>
            <motion.p
              className={`${styles.eyebrow} ${styles.eyebrowLight}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease }}
            >
              {ABOUT.eyebrow}
            </motion.p>
            <motion.h2
              className={styles.sectionTitle}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.15, ease }}
            >
              {ABOUT.title}
            </motion.h2>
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
      <FadeSection className={styles.editBreak} entrance="instant">
        <div className={styles.editBreakInner}>
          {/* Image + caption — slides in from left */}
          <motion.div
            className={styles.editBreakVisualWrap}
            initial={prefersReducedMotion ? false : { opacity: 0, x: "-6%", scale: 0.97 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.2, ease }}
          >
            <div className={styles.editBreakVisual}>
              <motion.img
                src={editorialBreakImage}
                alt={images.editorialBreakAlt}
                className={styles.editBreakImage}
                initial={{ scale: 1.08 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 1.8, ease: [0.25, 0.1, 0.25, 1] }}
              />
            </div>
            <div className={styles.editBreakCaption}>
              <span className={styles.editBreakCaptionLabel}>{EDITORIAL_BREAK.captionLabel}</span>
              <p>{EDITORIAL_BREAK.caption}</p>
            </div>
          </motion.div>

          {/* Text column — slides in from right */}
          <motion.div
            className={styles.editBreakContent}
            initial={prefersReducedMotion ? false : { opacity: 0, x: "6%" }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.2, delay: 0.15, ease }}
          >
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
          </motion.div>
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
            <motion.p
              className={`${styles.eyebrow} ${styles.eyebrowLight}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease }}
            >
              {SERVICES.eyebrow}
            </motion.p>
            <motion.h2
              className={styles.sectionTitle}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.15, ease }}
            >
              {SERVICES.title}
            </motion.h2>
            <p className={`${styles.sectionBody} ${styles.sectionBodyMutedLight}`}>
              {SERVICES.subtitle}
            </p>
            <a href={pageUrl(runtime, "/mediakit")} style={{ marginTop: "1.75rem" }}>
              <FlowButton text="Mediakit" variant="submit" />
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

      {/* ===== Prozess ===== */}
      <FadeSection className={styles.processSection} id="prozess" entrance="clipUp">
        <div className={styles.processInner}>
          <header className={styles.processHeader}>
            <motion.p
              className={`${styles.eyebrow} ${styles.eyebrowLight}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease }}
            >
              {PROCESS.eyebrow}
            </motion.p>
            <motion.h2
              className={styles.sectionTitle}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.15, ease }}
            >
              {PROCESS.title}
            </motion.h2>
            <motion.p
              className={styles.processSubtitle}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3, ease }}
            >
              {PROCESS.subtitle}
            </motion.p>
          </header>

          <div className={styles.processTimeline}>
            {/* Vertical connecting line */}
            <div className={styles.processLine} aria-hidden="true" />

            {PROCESS.steps.map((step: { number: string; title: string; description: string; optional?: boolean }, i: number) => (
              <motion.div
                key={step.number}
                className={`${styles.processStep} ${step.optional ? styles.processStepOptional : ""}`}
                initial={prefersReducedMotion ? false : { opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.9, delay: i * 0.1, ease }}
              >
                <div className={styles.processStepDot} aria-hidden="true">
                  <span className={styles.processStepNumber}>{step.number}</span>
                </div>
                <div className={styles.processStepContent}>
                  <h3 className={styles.processStepTitle}>
                    {step.title}
                    {step.optional && <span className={styles.processStepBadge}>Optional</span>}
                  </h3>
                  <p className={styles.processStepBody}>{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </FadeSection>

      {/* ===== KPIs / Media Kit ===== */}
      <FadeSection className={styles.sectionDark} id="media-kit" entrance="instant">
        <div className={styles.sectionWide}>
          <div style={{ textAlign: "center" }}>
            <motion.p
              className={`${styles.eyebrow} ${styles.eyebrowDark}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease }}
            >
              {KPIS.eyebrow}
            </motion.p>
            <motion.h2
              className={styles.sectionTitle}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.15, ease }}
            >
              {KPIS.title}
            </motion.h2>
          </div>
          <div className={styles.kpiGrid}>
            {KPIS.items.map((item, i) => {
              // Dynamic follower count from Behold feed
              const resolvedValue =
                item.dynamic && item.key === "follower" && feed?.followersCount
                  ? feed.followersCount
                  : item.value;

              return (
                <motion.div
                  key={item.label}
                  className={styles.kpiItem}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.8, delay: i * 0.12, ease: [0.25, 0.1, 0.25, 1] }}
                >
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
                </motion.div>
              );
            })}
          </div>
        </div>
      </FadeSection>

      {/* ===== Testimonials ===== */}
      <FadeSection className={styles.sectionDark} id="testimonials" entrance="scaleIn">
        <div className={styles.sectionInner}>
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={`${t.author}-${i}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.9, delay: i * 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <blockquote className={styles.testimonialQuote} aria-label={`Zitat von ${t.author}`}>
                {t.quote}
              </blockquote>
              <p className={styles.testimonialAuthor}>{t.author}</p>
              {i < TESTIMONIALS.length - 1 && <div className={styles.testimonialDivider} />}
            </motion.div>
          ))}
        </div>
      </FadeSection>

      {/* ===== Kontakt ===== */}
      <FadeSection className={styles.sectionLight} id="kontakt" entrance="fadeUp">
        <div className={styles.sectionInner}>
          <motion.p
            className={`${styles.eyebrow} ${styles.eyebrowLight}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease }}
          >
            {CONTACT.eyebrow}
          </motion.p>
          <motion.h2
            className={styles.sectionTitle}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.15, ease }}
          >
            {CONTACT.title}
          </motion.h2>
          <p className={`${styles.sectionBody} ${styles.sectionBodyMutedLight}`}>{CONTACT.subtitle}</p>

          {formSubmitted ? (
            <motion.div
              className={styles.formSuccess}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <motion.div
                className={styles.formSuccessCheck}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1, ease: [0.34, 1.56, 0.64, 1] }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </motion.div>
              <div>
                <p className={styles.sectionTitle} style={{ fontSize: "1.5rem" }}>
                  Vielen Dank.
                </p>
                <p className={`${styles.sectionBody} ${styles.sectionBodyMutedLight}`}>
                  Deine Nachricht ist angekommen. Ich melde mich zeitnah bei dir.
                </p>
              </div>
            </motion.div>
          ) : (
            <form className={styles.contactForm} onSubmit={handleSubmit} aria-label="Kontaktformular">
              {/* Name + Email row */}
              <div className={`${styles.formRow} ${styles.formRowDouble}`}>
                {CONTACT.fields.filter((f) => f.name === "name" || f.name === "email").map(
                  (field) => {
                    const err = fieldError(field.name);
                    return (
                      <div key={field.name} className={`${styles.formField} ${err ? styles.formFieldError : ""}`}>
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
                          onBlur={() => handleFieldBlur(field.name)}
                          className={styles.formInput}
                          autoComplete={field.name === "email" ? "email" : "name"}
                          aria-invalid={!!err}
                        />
                        {err && <p className={styles.formFieldHint} role="alert">{err}</p>}
                      </div>
                    );
                  }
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
                {(() => {
                  const err = fieldError("type");
                  return (
                    <div className={`${styles.formField} ${err ? styles.formFieldError : ""}`}>
                      <label htmlFor="field-type" className={styles.formLabel}>
                        Art der Anfrage *
                      </label>
                      <select
                        id="field-type"
                        required
                        value={formData.type || ""}
                        onChange={(e) => handleFieldChange("type", e.target.value)}
                        onBlur={() => handleFieldBlur("type")}
                        className={styles.formSelect}
                        aria-invalid={!!err}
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
                      {err && <p className={styles.formFieldHint} role="alert">{err}</p>}
                    </div>
                  );
                })()}
              </div>

              {/* Message */}
              {(() => {
                const err = fieldError("message");
                return (
                  <div className={`${styles.formField} ${err ? styles.formFieldError : ""}`}>
                    <label htmlFor="field-message" className={styles.formLabel}>
                      Nachricht *
                    </label>
                    <textarea
                      id="field-message"
                      required
                      value={formData.message || ""}
                      onChange={(e) => handleFieldChange("message", e.target.value)}
                      onBlur={() => handleFieldBlur("message")}
                      className={styles.formTextarea}
                      aria-invalid={!!err}
                    />
                    {err && <p className={styles.formFieldHint} role="alert">{err}</p>}
                  </div>
                );
              })()}

              <FlowButton
                type="submit"
                variant="submit"
                text={formSubmitting ? "Wird gesendet..." : CONTACT.submitLabel}
                disabled={formSubmitting}
              />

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
        <div className={styles.footerRow}>
          <a href={FOOTER.instagram} target="_blank" rel="noopener noreferrer" className={styles.footerLink}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="5" />
              <circle cx="12" cy="12" r="5" />
              <circle cx="17.5" cy="6.5" r="1.5" />
            </svg>
            Instagram
          </a>
          <span className={styles.footerSep} aria-hidden="true" />
          <a href={`mailto:${CONTACT.email}`} className={styles.footerLink}>
            {CONTACT.email}
          </a>
          <span className={styles.footerSep} aria-hidden="true" />
          {FOOTER.legal.map((item, i) => (
            <span key={item.href} style={{ display: 'contents' }}>
              <a href={pageUrl(runtime, item.href)} className={styles.footerLink}>
                {item.label}
              </a>
              {i < FOOTER.legal.length - 1 && <span className={styles.footerSep} aria-hidden="true" />}
            </span>
          ))}
        </div>
        <p className={styles.footerCopyright}>
          &copy; {new Date().getFullYear()} pagesandicedcoffee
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
