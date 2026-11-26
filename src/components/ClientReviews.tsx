"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { REVIEW_SERVICE_OPTIONS, type ClientReview, type ReviewServiceKey } from "@/data/client-reviews";

type StatementReview = {
  name: string;
  role: string;
  company: string;
  logo: string;
  color: string;
  text: string;
};

type LogoWallItem = {
  k: string;
  logo: string;
};

const DELAY = 7000;

const SAMPLE_REVIEWS: StatementReview[] = [
  {
    name: "Client Name",
    role: "Founder",
    company: "Company One",
    logo: "",
    color: "#111",
    text: "Replace this with the client’s own words. [[One team]] handled everything, and nothing fell between vendors.",
  },
  {
    name: "Client Name",
    role: "Director",
    company: "Company Two",
    logo: "",
    color: "#2E5B34",
    text: "We finally had a partner who [[owned the outcome]], not just a task.",
  },
  {
    name: "Client Name",
    role: "Co-founder",
    company: "Company Three",
    logo: "",
    color: "#3140A3",
    text: "Registration, website and marketing finally [[spoke to each other]].",
  },
  {
    name: "Client Name",
    role: "CEO",
    company: "Company Four",
    logo: "",
    color: "#A33131",
    text: "Our finance, compliance and growth work now run as [[one system]].",
  },
];

const LOGOS: string[] = [
  "Company One",
  "Company Two",
  "Company Three",
  "Company Four",
  "Company Five",
  "Company Six",
  "Company Seven",
  "Company Eight",
];

const SERVICE_COLOR = Object.fromEntries(
  REVIEW_SERVICE_OPTIONS.map((service) => [service.key, service.deep])
) as Record<ReviewServiceKey, string>;

function mapCmsReview(review: ClientReview): StatementReview {
  const firstService = review.services[0];
  const color = (firstService && SERVICE_COLOR[firstService]) || "#111";
  const text =
    review.highlight && review.quote.includes(review.highlight)
      ? review.quote.replace(review.highlight, `[[${review.highlight}]]`)
      : review.quote;

  return {
    name: review.name,
    role: review.role,
    company: review.business,
    logo: "",
    color,
    text,
  };
}

function renderHighlightedText(text: string) {
  const parts = text.split(/(\[\[.+?\]\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith("[[") && part.endsWith("]]")) {
      return <mark key={idx}>{part.slice(2, -2)}</mark>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function clamp01(x: number) {
  return Math.max(0, Math.min(1, x));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export default function ClientReviews() {
  const [reviews, setReviews] = useState<StatementReview[]>(SAMPLE_REVIEWS);
  const [isSample, setIsSample] = useState(true);
  const [cur, setCur] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  const sxRef = useRef<HTMLElement>(null);
  const stRef = useRef<HTMLDivElement>(null);
  const bdrRef = useRef<SVGRectElement>(null);
  const s1Ref = useRef<HTMLHeadingElement>(null);
  const s2Ref = useRef<HTMLParagraphElement>(null);
  const clRef = useRef<HTMLDivElement>(null);
  const rvStRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const timerRef = useRef<number | null>(null);
  const swipeStartRef = useRef<number | null>(null);

  const count = reviews.length;

  // Optionally load published CMS reviews if any exist; otherwise keep exact sample layout
  useEffect(() => {
    let active = true;
    fetch("/api/client-reviews", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const data = await response.json();
        if (active && Array.isArray(data) && data.length > 0) {
          setReviews((data as ClientReview[]).map(mapCmsReview));
          setIsSample(false);
          setCur(0);
        }
      })
      .catch(() => {
        // Keep sample reviews on error
      });
    return () => {
      active = false;
    };
  }, []);

  // Track prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  const clearAutoTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const arm = useCallback(() => {
    clearAutoTimer();
    if (!reduceMotion && count > 1) {
      timerRef.current = window.setTimeout(() => {
        setCur((prev) => (prev + 1) % count);
      }, DELAY);
    }
  }, [clearAutoTimer, count, reduceMotion]);

  const go = useCallback(
    (index: number) => {
      if (!count) return;
      setCur(((index % count) + count) % count);
      arm();
    },
    [arm, count]
  );

  // Restart progress bar animation & card shine sweep when cur changes
  useEffect(() => {
    const bar = barRef.current;
    if (bar) {
      bar.style.animation = "none";
      void bar.offsetWidth;
      if (!reduceMotion) {
        bar.style.animation = `sx-rvp ${DELAY}ms linear forwards`;
      }
    }

    const rvSt = rvStRef.current;
    if (rvSt) {
      const cards = Array.from(rvSt.children) as HTMLElement[];
      cards.forEach((card, i) => {
        const p = (i - cur + count) % count;
        card.classList.remove("fx");
        if (p === 0) {
          void card.offsetWidth;
          card.classList.add("fx");
        }
      });
    }

    arm();
    return clearAutoTimer;
  }, [cur, count, reduceMotion, arm, clearAutoTimer]);

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable ||
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (e.key === "ArrowRight") go(cur + 1);
      if (e.key === "ArrowLeft") go(cur - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cur, go]);

  // Scroll transition: statement frame draws itself in and client panel rises like a shutter
  useEffect(() => {
    const sx = sxRef.current;
    const st = stRef.current;
    const cl = clRef.current;
    const rc = bdrRef.current;
    const s1 = s1Ref.current;
    const s2 = s2Ref.current;
    if (!sx || !st || !cl || !rc || !s1 || !s2) return;

    let raf = 0;

    const size = () => {
      const w = st.clientWidth;
      const h = st.clientHeight;
      rc.setAttribute("x", "1.25");
      rc.setAttribute("y", "1.25");
      rc.setAttribute("width", String(Math.max(0, w - 2.5)));
      rc.setAttribute("height", String(Math.max(0, h - 2.5)));
      rc.setAttribute("rx", "27");
      rc.setAttribute("pathLength", "1");
    };

    const apply = (p: number) => {
      const e = easeOutCubic(p);
      const b = easeOutCubic(clamp01(p * 1.2));
      const t = clamp01((p - 0.3) / 0.5);
      const q = easeOutCubic(clamp01((p - 0.2) / 0.8));

      st.style.transform = `translate3d(0,${((1 - e) * 46).toFixed(1)}px,0) scale(${(0.9 + 0.1 * e).toFixed(4)})`;
      st.style.borderRadius = `${(28 + (1 - e) * 34).toFixed(1)}px`;
      rc.style.strokeDashoffset = (1 - b).toFixed(4);
      s1.style.opacity = t.toFixed(3);
      s1.style.transform = `translate3d(0,${((1 - t) * 22).toFixed(1)}px,0)`;
      const t2 = clamp01((p - 0.45) / 0.5);
      s2.style.opacity = t2.toFixed(3);
      s2.style.transform = `translate3d(0,${((1 - t2) * 26).toFixed(1)}px,0) scale(${(0.97 + 0.03 * t2).toFixed(4)})`;
      cl.style.transform = `translate3d(0,${((1 - q) * 70).toFixed(1)}px,0)`;
      cl.style.clipPath = `inset(${((1 - q) * 100).toFixed(2)}% 0 0 0)`;
    };

    const upd = () => {
      raf = 0;
      const r = sx.getBoundingClientRect();
      const vh = window.innerHeight;
      apply(reduceMotion ? 1 : clamp01((vh - r.top) / vh));
    };

    const req = () => {
      if (!raf) raf = window.requestAnimationFrame(upd);
    };

    const onResize = () => {
      size();
      req();
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(st);

    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", onResize);
    size();
    upd();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", req);
      window.removeEventListener("resize", onResize);
    };
  }, [reduceMotion]);

  const { colA, colB } = useMemo(() => {
    const wall: LogoWallItem[] = [];
    reviews.forEach((r) => wall.push({ k: r.company, logo: r.logo }));
    LOGOS.forEach((x) => {
      if (!wall.some((w) => w.k === x)) {
        wall.push({ k: x, logo: /^(https?:|\/|\.)/.test(x) ? x : "" });
      }
    });
    return {
      colA: wall.filter((_, i) => i % 2 === 0),
      colB: wall.filter((_, i) => i % 2 === 1),
    };
  }, [reviews]);

  const activeCompany = reviews[cur]?.company ?? "";

  const renderColumn = (items: LogoWallItem[], colKey: string) => {
    const doubled = [...items, ...items];
    return (
      <div className="lc" key={colKey}>
        <div className="lt">
          {doubled.map((w, idx) => {
            const reviewIdx = reviews.findIndex((r) => r.company === w.k);
            const isActive = w.k === activeCompany;
            return (
              <button
                key={`${colKey}-${w.k}-${idx}`}
                type="button"
                className={`lk${isActive ? " act" : ""}`}
                data-c={w.k}
                {...(reviewIdx > -1
                  ? {
                      "data-r": reviewIdx,
                      "aria-label": `Show review from ${w.k}`,
                      onClick: () => go(reviewIdx),
                    }
                  : {
                      tabIndex: -1,
                      "aria-hidden": true,
                    })}
              >
                {w.logo ? <img src={w.logo} alt={`${w.k} logo`} /> : w.k}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section className="sx" id="clients" aria-labelledby="hd" ref={sxRef}>
      <div className="st" id="st" ref={stRef}>
        <svg className="bd" id="bd" aria-hidden="true">
          <rect id="bdr" ref={bdrRef} />
        </svg>
        <h2 className="s1" id="hd" ref={s1Ref}>
          Businesses with innovative products and standout services don&rsquo;t lose because of{" "}
          <b>what they sell</b>. They <i>bleed in the gaps</i> between multiple separate vendors
          &mdash; where your accountant never speaks to your marketer, your developer never sees your
          margins, your designer never hears a sales objection, your ad agency celebrates clicks
          while your pipeline stays empty, and{" "}
          <b>everyone owns a task while nobody owns the outcome.</b>
        </h2>
        <p className="s2" ref={s2Ref}>
          <b>SLATOUT</b> is India&rsquo;s all-in-one business solutions partner for startups, SMEs,
          and scaling companies. We replace multiple disconnected agencies with{" "}
          <em>one accountable team</em> &mdash; uniting business registration, custom websites,
          technology and AI automation, branding, digital marketing, e-commerce marketplace growth,
          B2B lead generation, legal compliance, and Virtual CFO financial governance into a single
          operating system built to scale revenue.
        </p>
      </div>

      <div className="cl" id="cl" ref={clRef}>
        <div className="rv" role="region" aria-roledescription="carousel" aria-label="Client reviews">
          <div
            className="rv-st"
            id="rv-st"
            aria-live="polite"
            ref={rvStRef}
            onPointerDown={(e) => {
              swipeStartRef.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (swipeStartRef.current !== null && Math.abs(e.clientX - swipeStartRef.current) > 40) {
                go(cur + (e.clientX < swipeStartRef.current ? 1 : -1));
              }
              swipeStartRef.current = null;
            }}
            onPointerCancel={() => {
              swipeStartRef.current = null;
            }}
            onPointerMove={(e) => {
              if (reduceMotion || e.pointerType === "touch") return;
              const rvSt = rvStRef.current;
              if (!rvSt) return;
              const r = rvSt.getBoundingClientRect();
              rvSt.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2)}deg`);
              rvSt.style.setProperty("--rx", `${(-((e.clientY - r.top) / r.height - 0.5) * 5).toFixed(2)}deg`);
            }}
            onPointerEnter={() => {
              clearAutoTimer();
              if (barRef.current) barRef.current.style.animationPlayState = "paused";
            }}
            onPointerLeave={() => {
              const rvSt = rvStRef.current;
              if (rvSt) {
                rvSt.style.setProperty("--rx", "0deg");
                rvSt.style.setProperty("--ry", "0deg");
              }
              if (barRef.current) barRef.current.style.animationPlayState = "running";
              arm();
            }}
          >
            {reviews.map((r, i) => {
              const p = (i - cur + count) % count;
              const pos = p < 3 ? String(p) : "x";
              return (
                <figure
                  key={`${r.company}-${i}`}
                  className="rv-c"
                  data-p={pos}
                  aria-hidden={p !== 0}
                >
                  <span className="rv-pk">{r.company}</span>
                  {isSample ? <span className="rv-s">Sample</span> : null}
                  <span className="rv-no">
                    {i < 9 ? "0" : ""}
                    {i + 1}
                  </span>
                  <div className="rv-logo" style={{ "--lg": r.color } as React.CSSProperties}>
                    {r.logo ? <img src={r.logo} alt={`${r.company} logo`} /> : r.company}
                  </div>
                  <blockquote className="rv-q" style={{ margin: 0 }}>
                    {renderHighlightedText(r.text)}
                  </blockquote>
                  <figcaption className="rv-w">
                    <b>{r.name}</b>
                    <span>
                      {r.role}, {r.company}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>

          <div className="rv-ct">
            <button
              className="rv-bt"
              id="rv-pv"
              type="button"
              aria-label="Previous review"
              onClick={() => go(cur - 1)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </button>
            <button
              className="rv-bt"
              id="rv-nx"
              type="button"
              aria-label="Next review"
              onClick={() => go(cur + 1)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
            <span className="rv-n" id="rv-n">
              {cur + 1 < 10 ? "0" : ""}
              {cur + 1}{" "}
              <i>
                / {count < 10 ? "0" : ""}
                {count}
              </i>
            </span>
            <span className="rv-bar" aria-hidden="true">
              <i id="rv-bar" ref={barRef} />
            </span>
          </div>
        </div>

        <div className="lw" id="lw" aria-label="Our clients">
          {renderColumn(colA, "colA")}
          {renderColumn(colB, "colB")}
        </div>
      </div>
    </section>
  );
}
