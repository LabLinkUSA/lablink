"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";

import { authCtaHref } from "@/lib/site-mode";

import styles from "./home-page-redesign.module.css";

const fieldPhotos = [
  { src: "/home-photo-bethesda-exterior.jpg", small: "/home-photo-bethesda-exterior-500.jpg", alt: "Outside Hospital Bethesda", caption: "Hospital Bethesda — Quetzaltenango" },
  { src: "/home-photo-medical-team.jpg", small: "/home-photo-medical-team-500.jpg", alt: "With the medical team", caption: "With the Hospital Bethesda medical team" },
  { src: "/home-photo-equipment-lab.jpg", small: "/home-photo-equipment-lab-500.jpg", alt: "Assessing equipment in the hospital lab", caption: "Assessing equipment in the hospital lab" },
  {
    src: "/home-photo-yale-new-haven.jpg", small: "/home-photo-yale-new-haven-500.jpg",
    alt: "Collecting surplus supplies at Yale New Haven Hospital",
    caption: "Collecting surplus at Yale New Haven Hospital",
  },
];

const impactItems = [
  { key: "moved", label: "Equipment value", sublabel: "Donated & in verified stock" },
  { key: "labs", label: "Yale labs", sublabel: "Contacted as donor partners" },
  { key: "schools", label: "Schools served", sublabel: "5 more in active pipeline" },
  { key: "bethesda", label: "Hospital Bethesda", sublabel: "Clinical equipment to Guatemala" },
] as const;

const teamItems = [
  {
    photo: "/team-josh-shin.jpg",
    name: "Josh Shin",
    role: "Co-Head",
    bio: "LabLink's operational backbone. Leads lab outreach, partner coordination, and logistics on the ground. Co-led the Guatemala volunteer medical trip that sparked LabLink's global mission.",
  },
  {
    photo: "/team-sebastian-cuervo.jpg",
    name: "Sebastian Cuervo",
    role: "Co-Head",
    bio: "Conceived LabLink's founding idea and helped secure its initial funding. Co-built its early leadership team and served as Spanish-language interpreter on the founding medical mission to Guatemala, which established our first international partnership.",
  },
  {
    photo: "/team-daniel-lee.jpg",
    name: "Daniel Lee",
    role: "Chief Technology Officer",
    bio: "Leads back-end development and the website platform. Builds the infrastructure that keeps equipment moving from donors to the schools and labs that need it most.",
  },
  {
    photo: "/team-aydan-lee.jpg",
    name: "Aydan Lee",
    role: "Chief Operating Officer",
    bio: "Drives outreach to schools, research labs, and hospitals. Builds the partnerships that connect surplus equipment with institutions that can put it to use.",
  },
  {
    photo: "/team-alex-bai.jpg",
    name: "Alex Bai",
    role: "Chief Financial Officer",
    bio: "Oversees LabLink's finances, from budgeting and fundraising to tracking the value of every donation. Keeps the organization accountable to the donors, partners, and communities it serves.",
  },
];

const RING_LENGTH = 326.7;

// Count-up formats, keyed by the element's data-count attribute. Each receives eased progress 0..1.
const COUNT_FORMATS: Record<string, (v: number) => string> = {
  heroMoved: (v) => `$${Math.round(80 * v)}K`,
  moved: (v) => `$${Math.round(80 * v)}K`,
  labs: (v) => `${Math.round(400 * v)}+`,
  schools: (v) => String(Math.round(3 * v)),
  bethesda: (v) => `$${Math.round(6 * v)}K`,
  pct: (v) => `${Math.round(46 * v)}%`,
};

function Highlight({ children }: { children: string }) {
  return (
    <span data-hl="" className={styles.hl}>
      <span className={styles.hlBar} />
      <span className={styles.hlText}>{children}</span>
    </span>
  );
}

function FlowConnector() {
  return (
    <svg viewBox="0 0 120 40" preserveAspectRatio="none" className={styles.flowConnector}>
      <path d="M0 20 H120" fill="none" stroke="#10C79A" strokeWidth="2" strokeDasharray="8 8" className={styles.flowDash} />
      <circle cx="112" cy="20" r="4" fill="#10C79A" />
    </svg>
  );
}

function delay(seconds: number): CSSProperties {
  return { transitionDelay: `${seconds}s` };
}

export function HomePageRedesign() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const frames: number[] = [];
    const observers: IntersectionObserver[] = [];
    const cleanups: (() => void)[] = [];

    function listen<K extends keyof HTMLElementEventMap>(
      el: HTMLElement,
      type: K,
      handler: (event: HTMLElementEventMap[K]) => void,
    ) {
      el.addEventListener(type, handler);
      cleanups.push(() => el.removeEventListener(type, handler));
    }

    function tween(group: "k" | "im" | "pk", duration: number, wait: number) {
      const targets = q(`[data-count-group="${group}"]`);
      const t0 = performance.now() + wait;
      const step = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - t0) / duration));
        const eased = 1 - Math.pow(1 - p, 3);
        targets.forEach((el) => {
          el.textContent = COUNT_FORMATS[el.dataset.count ?? ""](eased);
        });
        if (p < 1) {
          frames.push(requestAnimationFrame(step));
        }
      };
      frames.push(requestAnimationFrame(step));
    }

    function observe(callback: IntersectionObserverCallback, options: IntersectionObserverInit) {
      const observer = new IntersectionObserver(callback, options);
      observers.push(observer);
      return observer;
    }

    const q = <T extends HTMLElement = HTMLElement>(selector: string) =>
      Array.from(root.querySelectorAll<T>(selector));
    const show = (el: HTMLElement) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    };

    // In-page anchor links (the nav's own hash links are handled in AppNavClient).
    q<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
      listen(a, "click", (event) => {
        const target = document.querySelector(a.getAttribute("href") ?? "");
        if (!target) {
          return;
        }
        event.preventDefault();
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: "smooth" });
      }),
    );

    // Field photos clip in when scrolled into view.
    const ftilts = q("[data-ftilt]");
    const fio = observe(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.firstElementChild?.classList.add(styles.fieldClipIn);
            fio.unobserve(entry.target);
          }
        }),
      { threshold: 0.15 },
    );
    ftilts.forEach((figure) => fio.observe(figure));

    // Reveal-on-scroll blocks.
    const io = observe(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            show(entry.target as HTMLElement);
            io.unobserve(entry.target);
          }
        }),
      { threshold: 0.1, rootMargin: "0px 0px -5% 0px" },
    );
    q("[data-reveal]").forEach((el) => io.observe(el));

    // Counters.
    tween("k", 1600, 900);
    const impact = root.querySelector("[data-impact]");
    if (impact) {
      const io2 = observe(
        (entries) => {
          if (entries[0].isIntersecting) {
            tween("im", 1800, 100);
            io2.disconnect();
          }
        },
        { threshold: 0.25 },
      );
      io2.observe(impact);
    }

    const ring = root.querySelector<SVGCircleElement>("[data-ring]");
    const ringWrap = ring?.closest("div");
    if (ring && ringWrap) {
      const io3 = observe(
        (entries) => {
          if (entries[0].isIntersecting) {
            ring.style.strokeDashoffset = String(RING_LENGTH * (1 - 0.46));
            tween("pk", 1800, 300);
            io3.disconnect();
          }
        },
        { threshold: 0.4 },
      );
      io3.observe(ringWrap);
    }

    q("[data-hl]").forEach((hl) => {
      const io4 = observe(
        (entries) => {
          if (entries[0].isIntersecting) {
            (hl.firstElementChild as HTMLElement).style.transform = "scaleX(1)";
            io4.disconnect();
          }
        },
        { threshold: 0.5 },
      );
      io4.observe(hl);
    });

    // Scroll progress bar.
    const progress = root.querySelector<HTMLElement>("[data-progress]");
    const onScroll = () => {
      const sy = window.scrollY;
      const vh = window.innerHeight;
      const dh = document.documentElement.scrollHeight - vh;
      if (progress) {
        progress.style.transform = `scaleX(${dh > 0 ? sy / dh : 0})`;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    cleanups.push(() => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    });

    // Mouse: hero tilt, photo tilt, magnetic buttons, team spotlight.
    const hero = root.querySelector<HTMLElement>("[data-hero]");
    const tilt = root.querySelector<HTMLElement>("[data-tilt]");
    if (hero && tilt) {
      listen(hero, "mousemove", (event) => {
        const r = hero.getBoundingClientRect();
        const x = (event.clientX - r.left) / r.width - 0.5;
        const y = (event.clientY - r.top) / r.height - 0.5;
        tilt.style.transform = `perspective(1200px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
      });
      listen(hero, "mouseleave", () => {
        tilt.style.transform = "perspective(1200px) rotateY(0) rotateX(0)";
      });
    }

    ftilts.forEach((figure) => {
      listen(figure, "mousemove", (event) => {
        const r = figure.getBoundingClientRect();
        const x = (event.clientX - r.left) / r.width - 0.5;
        const y = (event.clientY - r.top) / r.height - 0.5;
        figure.style.transform = `perspective(1200px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });
      listen(figure, "mouseleave", () => {
        figure.style.transform = "perspective(1200px) rotateY(0) rotateX(0)";
      });
    });

    q("[data-magnet]").forEach((button) => {
      listen(button, "mousemove", (event) => {
        const r = button.getBoundingClientRect();
        const x = event.clientX - r.left - r.width / 2;
        const y = event.clientY - r.top - r.height / 2;
        button.style.transform = `translate(${x * 0.25}px,${y * 0.35}px)`;
      });
      listen(button, "mouseleave", () => {
        button.style.transform = "translate(0,0)";
      });
    });

    q("[data-teamcard]").forEach((card) => {
      const spot = card.querySelector<HTMLElement>("[data-spot]");
      if (!spot) {
        return;
      }
      const spotArea = spot.parentElement ?? card;
      listen(card, "mousemove", (event) => {
        const r = spotArea.getBoundingClientRect();
        spot.style.left = `${event.clientX - r.left}px`;
        spot.style.top = `${event.clientY - r.top}px`;
        spot.style.opacity = "1";
      });
      listen(card, "mouseleave", () => {
        spot.style.opacity = "0";
      });
    });

    return () => {
      frames.forEach((frame) => cancelAnimationFrame(frame));
      observers.forEach((observer) => observer.disconnect());
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.home}>
      <div className={styles.progressTrack}>
        <div data-progress="" className={styles.progressBar} />
      </div>

      <section data-hero="" className={styles.hero}>
        <div className={styles.heroOrb}>
          <span className={styles.orbDot} />
        </div>
        <div className={styles.heroOrbDashed} />

        <div className={styles.heroCopy}>
          <div className={styles.heroBadge}>
            <span className={styles.pulseWrap}>
              <span className={styles.pulseDot} />
              <span className={styles.pulseRing} />
            </span>
            Yale-founded · Student-run · Nonprofit
          </div>
          <h1 className={styles.heroTitle}>
            <span className={styles.heroLine}>
              <span className={styles.heroWord} style={{ animationDelay: ".35s" }}>
                Surplus
              </span>
            </span>
            <span className={styles.heroLine}>
              <span className={styles.heroWord} style={{ animationDelay: ".48s" }}>
                equipment.
              </span>
            </span>
            <span className={`${styles.heroLine} ${styles.heroLineLast}`}>
              <em className={`${styles.heroWord} ${styles.heroEm}`} style={{ animationDelay: ".62s" }}>
                Real impact.
              </em>
            </span>
          </h1>
          <p className={styles.heroSub}>
            A Yale-founded nonprofit turning idle university lab equipment into hands-on science tools for
            under-resourced schools and hospitals across the U.S. and globally.
          </p>
          <div className={styles.heroActions}>
            <a href={authCtaHref("Donating equipment")} data-magnet="" className={styles.heroPrimary}>
              Donate equipment <span className={styles.heroPrimaryArrow}>→</span>
            </a>
            <a href={authCtaHref("Requesting equipment")} data-magnet="" className={styles.heroSecondary}>
              Request equipment
            </a>
          </div>
        </div>

        <div data-tilt="" className={styles.heroMedia}>
          <a href="#team" aria-label="About us" className={styles.heroCard}>
            <img
              src="/home-hero-team.jpg"
              srcSet="/home-hero-team-640.jpg 640w, /home-hero-team.jpg 960w"
              sizes="(max-width: 560px) calc(100vw - 32px), 520px"
              alt="The LabLink team"
              width={960}
              height={1200}
              fetchPriority="high"
              className={styles.heroImage}
            />
            <div className={styles.heroShade} />
            <div className={styles.heroCardFooter}>
              <div className={styles.heroCardTitle}>The team</div>
              <span className={styles.heroCardArrow}>→</span>
            </div>
          </a>
          <div className={styles.heroFloat}>
            <div className={styles.heroFloatValue} data-count-group="k" data-count="heroMoved">
              {COUNT_FORMATS.heroMoved(0)}
            </div>
            <div className={styles.heroFloatLabel}>equipment moved</div>
          </div>
        </div>

        <div className={styles.scrollHint}>
          <span className={styles.scrollTrack}>
            <span className={styles.scrollThumb} />
          </span>
          Scroll
        </div>
      </section>

      <section id="mission" className={styles.section}>
        <div className={styles.container}>
          <h2 data-reveal="" className={`${styles.missionTitle} ${styles.reveal28}`} style={delay(0.1)}>
            Our <Highlight>Mission</Highlight>
          </h2>

          <div className={styles.missionGrid}>
            <div data-reveal="" className={styles.reveal28}>
              <p className={styles.missionText}>
                Universities retire functional microscopes, centrifuges, pipettes, and surgical tools every year. At the
                same time, under-resourced schools run science labs with a fraction of what they need — and rural
                hospitals in low-income countries operate without basic diagnostic tools.
              </p>
              <p className={`${styles.missionText} ${styles.missionTextNext}`}>
                LabLink bridges that gap: a circular-economy nonprofit connecting lab surplus to the communities that
                need it most — locally in New Haven and globally through health partners like Hospital Bethesda.
              </p>
            </div>
            <div data-reveal="" className={`${styles.statCard} ${styles.reveal28}`} style={delay(0.15)}>
              <div className={styles.ringWrap}>
                <svg viewBox="0 0 120 120" className={styles.ring}>
                  <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="10" />
                  <circle
                    data-ring=""
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="#10C79A"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={RING_LENGTH}
                    strokeDashoffset={RING_LENGTH}
                    className={styles.ringProgress}
                  />
                </svg>
                <div className={styles.ringValue} data-count-group="pk" data-count="pct">
                  {COUNT_FORMATS.pct(0)}
                </div>
              </div>
              <div>
                <div className={styles.statCardTitle}>of needed equipment</div>
                <p className={styles.statCardText}>
                  is all the average under-resourced school science lab actually has on its shelves.
                </p>
              </div>
            </div>
          </div>

          <div data-reveal="" className={`${styles.flow} ${styles.reveal28}`}>
            <div className={`${styles.flowCard} ${styles.flowSupply}`}>
              <div className={styles.flowStep}>01 · Supply</div>
              <div className={styles.flowTitle}>Labs post surplus</div>
              <p className={styles.flowText}>
                400+ Yale research labs contacted. Working instruments listed instead of discarded.
              </p>
            </div>
            <FlowConnector />
            <div className={`${styles.flowCard} ${styles.flowVerify}`}>
              <div className={styles.flowStep}>02 · Verify</div>
              <div className={styles.flowTitle}>LabLink checks &amp; matches</div>
              <p className={styles.flowText}>
                Every item and institution is admin-reviewed. Refurbished, packed, and routed.
              </p>
            </div>
            <FlowConnector />
            <div className={`${styles.flowCard} ${styles.flowDeliver}`}>
              <div className={styles.flowStep}>03 · Deliver</div>
              <div className={styles.flowTitle}>Schools &amp; hospitals receive</div>
              <p className={styles.flowText}>3 New Haven schools served, 5 in pipeline, and one hospital in Guatemala.</p>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.container}>
          <div data-reveal="" className={`${styles.fieldHeading} ${styles.reveal24}`}>
            <div>
              <h2 className={styles.sectionTitle}>
                The work, <Highlight>up close.</Highlight>
              </h2>
            </div>
          </div>
          <div className={styles.fieldGrid}>
            {fieldPhotos.map((photo, index) => (
              <figure
                key={photo.src}
                data-ftilt=""
                className={styles.fieldFigure}
                style={{ "--d": `${index * 0.12}s` } as CSSProperties}
              >
                <div className={styles.fieldClip}>
                  <img
                    src={photo.src}
                    srcSet={`${photo.small} 500w, ${photo.src} 1000w`}
                    sizes="(max-width: 1100px) 45vw, 490px"
                    alt={photo.alt}
                    loading="lazy"
                    decoding="async"
                    className={styles.coverImage}
                  />
                  <figcaption className={styles.fieldCaption}>{photo.caption}</figcaption>
                </div>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section data-impact="" className={`${styles.section} ${styles.impact}`}>
        <div className={`${styles.container} ${styles.impactInner}`}>
          <div data-reveal="" className={styles.reveal24}>
            <h2 className={styles.impactTitle}>
              Our <Highlight>Impact</Highlight>
            </h2>
          </div>
          <div className={styles.impactGrid}>
            {impactItems.map((item, index) => (
              <div
                key={item.key}
                data-reveal=""
                className={`${styles.impactCard} ${styles.reveal24}`}
                style={{ transitionDelay: `${index * 0.08}s, 0s` }}
              >
                <div className={styles.impactValue} data-count-group="im" data-count={item.key}>
                  {COUNT_FORMATS[item.key](0)}
                </div>
                <div className={styles.impactLabel}>{item.label}</div>
                <div className={styles.impactSub}>{item.sublabel}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="team" className={styles.section}>
        <div className={styles.container}>
          <div data-reveal="" className={`${styles.teamHeading} ${styles.reveal24}`}>
            <div>
              <h2 className={styles.sectionTitle}>
                <Highlight>About Us</Highlight>
              </h2>
            </div>
          </div>
          <div className={styles.teamGrid}>
            {teamItems.map((member, index) => (
              <div
                key={member.name}
                data-reveal=""
                data-teamcard=""
                className={`${styles.teamCard} ${styles.reveal24}`}
                style={{ transitionDelay: `${index * 0.06}s, ${index * 0.06}s, 0s` }}
              >
                <div className={styles.teamPhotoFrame}>
                  <img
                    src={member.photo}
                    alt={member.name}
                    width={800}
                    height={1000}
                    loading="lazy"
                    className={styles.teamPhoto}
                  />
                </div>
                <div className={styles.teamBody}>
                  <span data-spot="" className={styles.teamSpot} />
                  <div className={styles.teamName}>{member.name}</div>
                  <div className={styles.teamRole}>{member.role}</div>
                  <p className={styles.teamBio}>{member.bio}</p>
                </div>
              </div>
            ))}
            <a
              href={authCtaHref("Joining the volunteer team")}
              data-reveal=""
              className={`${styles.joinCard} ${styles.reveal24}`}
              style={{ transitionDelay: ".3s, .3s, 0s" }}
            >
              <div className={styles.joinAvatar}>+5</div>
              <div>
                <div className={styles.joinTitle}>Join the volunteer team</div>
                <p className={styles.joinText}>
                  Yale undergraduates managing intake, outreach, refurbishment, and school partnerships.
                </p>
                <div className={styles.joinCta}>Reach out →</div>
              </div>
            </a>
          </div>
        </div>
      </section>

      <section className={styles.cta}>
        <div className={styles.ctaOrbOuter}>
          <div className={styles.ctaOrbOuterRing} />
          <div className={styles.ctaOrbOuterSpin}>
            <span className={styles.ctaOrbOuterDot} />
          </div>
        </div>
        <div className={styles.ctaOrbInner}>
          <div className={styles.ctaOrbInnerRing} />
          <div className={styles.ctaOrbInnerSpin}>
            <span className={styles.ctaOrbInnerDot} />
          </div>
        </div>
        <div data-reveal="" className={`${styles.ctaContent} ${styles.reveal24}`}>
          <div className={styles.ctaEyebrow}>Get involved</div>
          <h2 className={styles.ctaTitle}>
            Put idle equipment <em className={styles.ctaEm}>back to work.</em>
          </h2>
          <p className={styles.ctaText}>
            Labs list surplus. Schools and hospitals request what they need. LabLink verifies and moves it — no cost to
            either side.
          </p>
          <div className={styles.ctaActions}>
            <a href={authCtaHref("Donating equipment")} data-magnet="" className={styles.ctaPrimary}>
              I have equipment to donate
            </a>
            <a href={authCtaHref("Requesting equipment")} data-magnet="" className={styles.ctaSecondary}>
              My institution needs equipment
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
