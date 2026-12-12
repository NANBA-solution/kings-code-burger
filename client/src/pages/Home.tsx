/*
Design: Premium Smash Burger — heavy custom CSS (site.css)
*/

import React, { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Star, MapPin, Phone, Clock, Instagram, Globe, Heart } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Mascot } from "@/components/Mascot";
import { publicAsset } from "@/lib/assets";
import { BURGERS, type BurgerItem } from "@/data/burgers";
import { SIDE_ITEMS, SOFT_DRINK_ITEMS, ALCOHOL_ITEMS, SAUCE_ITEMS } from "@/data/menuExtras";
import { LanguageToggle } from "@/components/LanguageToggle";
import { SwipeImages } from "@/components/SwipeImages";
import { scrollToId } from "@/lib/scroll";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import {
  SITE_DESCRIPTION,
  SITE_DESCRIPTION_EN,
  SITE_FAQS,
  SITE_INSTAGRAM,
  SITE_MAPS_DIR_URL,
  SITE_MAPS_SEARCH_URL,
  SITE_OG_IMAGE,
  SITE_TITLE,
  SITE_TITLE_EN,
  SITE_UBER_EATS,
  type SiteFaqLang,
} from "@/lib/site";

/** 初期ヘッダー画像（CDNから取得した原本をローカル保存） */
const HERO_BG = publicAsset("images/hero-original.webp");

function MenuCardImages({
  item,
  alt,
  tag,
}: {
  item: BurgerItem;
  alt: string;
  tag?: React.ReactNode;
}) {
  return (
    <SwipeImages
      images={[item.image, item.image2].filter(Boolean) as string[]}
      alt={alt}
      className="kcb-menu-card__image-wrap"
      imageClassName="kcb-menu-card__image"
      dotsClassName="kcb-menu-card__shots"
      dotClassName="kcb-menu-card__shot"
      overlay={tag}
    />
  );
}

const MARQUEE_ITEMS = [
  "SMASH BURGER",
  "100% AUSSIE BEEF",
  "OSAKA",
  "geezer",
  "SHINSAIBASHI",
  "NO COMPROMISE",
  "JUICY",
  "CRISPY",
];

export default function Home() {
  const { language, t } = useLanguage();
  const instagramGridRef = useRef<HTMLDivElement>(null);
  const shopVideoRef = useRef<HTMLVideoElement>(null);
  const [navScrolled, setNavScrolled] = useState(false);

  useEffect(() => {
    const title = language === "en" ? SITE_TITLE_EN : SITE_TITLE;
    const description =
      language === "en" ? SITE_DESCRIPTION_EN : SITE_DESCRIPTION;
    const pageUrl =
      language === "en"
        ? "https://geezer-smash-burger.vercel.app/?lang=en"
        : "https://geezer-smash-burger.vercel.app/";
    document.title = title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute("content", title);
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute("content", description);
    document
      .querySelector('meta[property="og:locale"]')
      ?.setAttribute("content", language === "en" ? "en_US" : "ja_JP");
    document
      .querySelector('meta[property="og:url"]')
      ?.setAttribute("content", pageUrl);
    document
      .querySelector('meta[property="og:image"]')
      ?.setAttribute("content", SITE_OG_IMAGE);
    document
      .querySelector('meta[name="twitter:title"]')
      ?.setAttribute("content", title);
    document
      .querySelector('meta[name="twitter:description"]')
      ?.setAttribute("content", description);
    document
      .querySelector('meta[name="twitter:image"]')
      ?.setAttribute("content", SITE_OG_IMAGE);
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", pageUrl);
  }, [language]);

  useEffect(() => {
    const onScroll = () => {
      setNavScrolled(window.scrollY > 40);
      document.documentElement.style.setProperty(
        "--hero-shift",
        `${Math.min(window.scrollY, 700) * 0.28}px`
      );
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // SPA / 初回ロードでも #menu 等へ確実にスクロール
  useEffect(() => {
    let cancelled = false;
    let attempts = 0;

    const resolveTargetId = () => {
      let id = window.location.hash.replace(/^#/, "");
      if (!id) {
        try {
          id = sessionStorage.getItem("kcb-scroll-to") || "";
          if (id) {
            sessionStorage.removeItem("kcb-scroll-to");
            history.replaceState(null, "", `/#${id}`);
          }
        } catch {
          /* ignore */
        }
      }
      return id;
    };

    const tryScroll = (behavior: ScrollBehavior) => {
      if (cancelled) return;
      const id = resolveTargetId();
      if (!id) return;
      if (scrollToId(id, behavior)) return;
      if (attempts++ < 16) {
        window.setTimeout(() => tryScroll(behavior), 40);
      }
    };

    const t0 = window.setTimeout(() => tryScroll("auto"), 0);
    const onHash = () => {
      attempts = 0;
      tryScroll("smooth");
    };
    window.addEventListener("hashchange", onHash);
    return () => {
      cancelled = true;
      clearTimeout(t0);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  useEffect(() => {
    const reveals = document.querySelectorAll(".kcb-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("kcb-visible");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [language]);

  useEffect(() => {
    const videos = instagramGridRef.current?.querySelectorAll("video");
    if (!videos?.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.5 }
    );

    videos.forEach((video) => observer.observe(video));
    return () => videos.forEach((video) => observer.unobserve(video));
  }, []);

  useEffect(() => {
    const video = shopVideoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.45 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const menuItems = BURGERS;

  const deliveryLinks = {
    uberEats: "https://www.ubereats.com/jp/search?q=Geezer%20Smash%20Burger",
    rocketNow: "https://apps.apple.com/jp/app/rocket-now-%E5%87%BA%E5%89%8D-%E3%83%95%E3%83%BC%E3%83%89%E3%83%87%E3%83%AA%E3%83%90%E3%83%AA%E3%83%BC/id6739188587",
  };

  const socialLinks = {
    instagram: SITE_INSTAGRAM,
    googleReviews: SITE_MAPS_SEARCH_URL,
    googleNavigation: SITE_MAPS_DIR_URL,
  };

  const reviews = [
    {
      text: "Best burger I've had in Japan. No joke. Perfectly cooked. Juicy and so full of flavour.",
      author: "American Tourist",
      flag: "🇺🇸",
    },
    {
      text: "Proper hidden gem. The beef is 100% Aussie, and you can tell—it's rich, flavorful, and cooked just right.",
      author: "Australian Tourist",
      flag: "🇦🇺",
    },
    {
      text: "シンプルだからこそ、肉の旨味が際立つ。外はカリカリ、中はジューシー。今まで食べた中で最高のバーガーです。",
      author: "日本人リピーター",
      flag: "🇯🇵",
    },
  ];

  const philosophyItems = [
    { icon: MapPin, titleKey: "philosophy.beef", descKey: "philosophy.beef_desc" },
    {
      icon: null as null,
      titleKey: "philosophy.smash",
      descKey: "philosophy.smash_desc",
      svg: (
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      ),
    },
    {
      icon: null as null,
      titleKey: "philosophy.house",
      descKey: "philosophy.house_desc",
      svg: (
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
    },
  ];

  return (
    <div className="kcb-site min-h-screen bg-white">
      <SeoJsonLd />
      {/* Navigation */}
      <nav className={`kcb-nav ${navScrolled ? "scrolled" : ""}`}>
        <div className="container flex items-center justify-between py-3 md:py-4">
          <a
            href="/"
            className="kcb-nav__brand kcb-nav__logo"
            aria-label="geezer"
            onClick={(e) => {
              e.preventDefault();
              history.pushState(null, "", "/");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <Mascot size="md" className="kcb-nav__logo-img" />
          </a>

          <div className="hidden md:flex gap-6 lg:gap-10 items-center">
            {[
              { id: "philosophy", label: t("nav.philosophy") },
              { id: "menu", label: t("nav.menu") },
              { id: "delivery", label: t("nav.delivery") },
              { id: "reviews", label: t("nav.reviews") },
              { id: "instagram", label: t("nav.instagram") },
              { id: "shop", label: t("nav.shop") },
              { id: "access", label: t("nav.access") },
            ].map((link) => (
              <a
                key={link.id}
                href={`/#${link.id}`}
                className="kcb-nav__link"
                onClick={(e) => {
                  e.preventDefault();
                  history.pushState(null, "", `/#${link.id}`);
                  scrollToId(link.id, "smooth");
                }}
              >
                {link.label}
              </a>
            ))}
            <Link href="/recruit" className="kcb-nav__link">
              {t("nav.recruit")}
            </Link>
          </div>

          <div className="flex gap-3 md:gap-4 items-center">
            <div className="flex gap-2 md:gap-3">
              <a
                href={socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="kcb-social-icon"
              >
                <Instagram className="w-4 h-4 md:w-5 md:h-5" />
              </a>
              <a
                href={socialLinks.googleReviews}
                target="_blank"
                rel="noopener noreferrer"
                className="kcb-social-icon"
              >
                <Globe className="w-4 h-4 md:w-5 md:h-5" />
              </a>
            </div>

            <LanguageToggle />
          </div>
        </div>
      </nav>

      {/* Hero — 初期と同じ backgroundImage + brightness(0.5) */}
      <section className="kcb-hero">
        <div
          className="kcb-hero__bg absolute inset-0 z-0"
          style={{
            backgroundImage: `url('${HERO_BG}')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          role="img"
          aria-label="Geezer Smash Burger — 大阪・心斎橋のスマッシュバーガー"
        />

        <div className="container kcb-hero__content">
          <p className="kcb-hero__kicker">{t("hero.kicker")}</p>
          <p className="kcb-hero__title" aria-hidden="true">
            <span className="kcb-hero__line kcb-hero__line--1">{t("hero.title1")}</span>
            <span className="kcb-hero__line kcb-hero__line--2 text-primary accent-line inline-block">
              {t("hero.title2")}
            </span>
            <span className="kcb-hero__line kcb-hero__line--3">{t("hero.title3")}</span>
          </p>
          <h1 className="kcb-hero__h1">{t("hero.h1")}</h1>

          <p className="kcb-hero__subtitle">{t("hero.subtitle")}</p>
          <p className="kcb-hero__tagline">{t("hero.tagline")}</p>

          <div className="kcb-hero__actions">
            <a
              href={SITE_UBER_EATS}
              target="_blank"
              rel="noopener noreferrer"
              className="kcb-hero__cta"
            >
              <span className="kcb-hero__cta-label">{t("hero.uber")}</span>
            </a>
            <a href="#access" className="kcb-hero__cta kcb-hero__cta--ghost">
              <span className="kcb-hero__cta-label">{t("hero.takeout")}</span>
            </a>
            <a
              href={SITE_INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              className="kcb-hero__cta kcb-hero__cta--ghost"
            >
              <span className="kcb-hero__cta-label">{t("hero.instagram")}</span>
            </a>
          </div>

          <div className="kcb-hero__scroll-hint" aria-hidden="true">
            <span>{t("hero.scroll")}</span>
            <div className="kcb-hero__scroll-line" />
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="kcb-marquee" aria-hidden="true">
        {[false, true].map((reverse) => (
          <div
            key={reverse ? "rev" : "fwd"}
            className={`kcb-marquee__track${reverse ? " kcb-marquee__track--reverse" : ""}`}
          >
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <React.Fragment key={`${reverse ? "r" : "f"}-${i}`}>
                <span className="kcb-marquee__item">
                  <span className="kcb-marquee__text">{item}</span>
                  <span className="kcb-marquee__dot" />
                </span>
                {i % 2 === 0 && (
                  <img
                    src={publicAsset("images/geezer-logo.png")}
                    alt=""
                    aria-hidden
                    className="kcb-mascot kcb-mascot--xs kcb-marquee__mascot"
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>

      {/* Philosophy */}
      <section id="philosophy" className="kcb-section kcb-section--white">
        <div className="container">
          <header className="kcb-section__header kcb-reveal">
            <div className="kcb-section__header-mascot">
              <Mascot size="md" animated />
            </div>
            <span className="kcb-section__label">{t("section.philosophy_label")}</span>
            <h2 className="kcb-section__title">{t("philosophy.title")}</h2>
            <p className="kcb-manifesto__lead">{t("philosophy.lead")}</p>
            <p className="kcb-manifesto__headline">{t("philosophy.headline")}</p>
            <p className="kcb-manifesto__pillars">{t("philosophy.pillars")}</p>
            <p className="kcb-manifesto__body">{t("philosophy.body")}</p>
            <p className="kcb-manifesto__offer">{t("philosophy.offer")}</p>
            <p className="kcb-manifesto__closer">{t("philosophy.closer")}</p>
            <p className="kcb-manifesto__value">{t("philosophy.value")}</p>
            <p className="kcb-manifesto__tagline">{t("hero.tagline")}</p>
            <p className="kcb-manifesto__en">{t("philosophy.en_blurb")}</p>
            <div className="kcb-section__divider" />
          </header>

          <div className="kcb-philosophy-grid">
            {philosophyItems.map((item, index) => (
              <article
                key={item.titleKey}
                className={`kcb-philosophy-card kcb-reveal kcb-reveal-delay-${index + 1}`}
              >
                <div className="kcb-philosophy-card__icon">
                  {item.icon ? <item.icon /> : item.svg}
                </div>
                <h3 className="kcb-philosophy-card__title">{t(item.titleKey)}</h3>
                <p className="kcb-philosophy-card__text">{t(item.descKey)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Menu */}
      <section id="menu" className="kcb-section kcb-section--muted">
        <div className="container">
          <header className="kcb-section__header kcb-reveal">
            <div className="kcb-section__header-mascot">
              <img
                src={publicAsset("images/menu/geezer-menu.jpg")}
                alt="Geezer Smash Burger メニュー — 心斎橋のスマッシュバーガー"
                className="kcb-menu__mascot"
                loading="lazy"
              />
            </div>
            <span className="kcb-section__label">{t("section.menu_label")}</span>
            <h2 className="kcb-section__title">{t("menu.title")}</h2>
            <p className="kcb-section__subtitle">{t("menu.subtitle")}</p>
            <div className="kcb-section__divider" />
          </header>

          <div className="kcb-menu-grid">
            {menuItems.map((item, index) => (
              <article
                key={item.slug}
                className={`kcb-menu-card kcb-reveal kcb-reveal-delay-${(index % 3) + 1}`}
              >
                <MenuCardImages
                  item={item}
                  alt={
                    language === "ja"
                      ? `Geezer Smash Burger ${t(item.nameJaKey)} — 心斎橋のスマッシュバーガー`
                      : `Geezer Smash Burger ${t(item.nameKey)} — smash burger in Shinsaibashi, Osaka`
                  }
                  tag={
                    item.tagKey ? (
                      <span
                        className={`kcb-menu-card__tag ${
                          item.hot
                            ? "kcb-menu-card__tag--hot"
                            : item.tagKey === "menu.tag_popular"
                              ? "kcb-menu-card__tag--hot"
                              : ""
                        }`}
                      >
                        {t(item.tagKey)}
                      </span>
                    ) : null
                  }
                />
                <div className="kcb-menu-card__body">
                  <div className="kcb-menu-card__header">
                    <div>
                      <h3 className="kcb-menu-card__name">{t(item.nameKey)}</h3>
                      <p className="kcb-menu-card__name-ja">{t(item.nameJaKey)}</p>
                    </div>
                    <span className="kcb-menu-card__price">{item.price}</span>
                  </div>
                  <p className="kcb-menu-card__desc">{t(item.descKey)}</p>
                  <Link href={`/menu/${item.slug}`} className="kcb-menu-card__ingredients-link">
                    {t("ingredients.view")}
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* Side Menu */}
          <div id="sides" className="kcb-menu-extra kcb-reveal">
            <header className="kcb-menu-extra__header">
              <h3 className="kcb-menu-extra__title">{t("sides.title")}</h3>
            </header>
            <div className="kcb-side-list">
              {SIDE_ITEMS.map((item) => (
                <article key={item.id} className="kcb-side-item">
                  <img
                    src={item.image}
                    alt={language === "ja" ? item.nameJa : item.nameEn}
                    className="kcb-side-item__image"
                    loading="lazy"
                  />
                  <div className="kcb-side-item__text">
                    <h4 className="kcb-side-item__name">
                      {language === "ja" ? item.nameJa : item.nameEn}
                    </h4>
                    {language === "ja" && (
                      <p className="kcb-side-item__name-ja">{item.nameEn}</p>
                    )}
                  </div>
                  <span className="kcb-side-item__price">{item.price}</span>
                </article>
              ))}
            </div>
          </div>

          {/* Dipping Sauce */}
          <div id="sauces" className="kcb-menu-extra kcb-reveal">
            <header className="kcb-menu-extra__header">
              <h3 className="kcb-menu-extra__title">{t("sauces.title")}</h3>
            </header>
            <div className="kcb-sauce-list">
              {SAUCE_ITEMS.map((item) => (
                <article key={item.id} className="kcb-sauce-item">
                  <img
                    src={item.image}
                    alt={language === "ja" ? item.nameJa : item.nameEn}
                    className="kcb-sauce-item__image"
                    loading="lazy"
                  />
                  <div className="kcb-sauce-item__text">
                    <h4 className="kcb-sauce-item__name">
                      {language === "ja" ? item.nameJa : item.nameEn}
                    </h4>
                    {language === "ja" && (
                      <p className="kcb-sauce-item__name-ja">{item.nameEn}</p>
                    )}
                  </div>
                  <span className="kcb-sauce-item__price">{item.price}</span>
                </article>
              ))}
            </div>
          </div>

          {/* Soft Drink */}
          <div id="drinks" className="kcb-menu-extra kcb-reveal">
            <header className="kcb-menu-extra__header">
              <h3 className="kcb-menu-extra__title">{t("drinks.soft_title")}</h3>
            </header>
            <div className="kcb-drink-grid">
              {SOFT_DRINK_ITEMS.map((item) => (
                <div key={item.id} className="kcb-drink-item">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={language === "ja" ? item.nameJa : item.nameEn}
                      className="kcb-drink-item__logo"
                      loading="lazy"
                    />
                  )}
                  <span className="kcb-drink-item__name">
                    {language === "ja" ? item.nameJa : item.nameEn}
                  </span>
                  {language === "ja" && (
                    <span className="kcb-drink-item__name-ja">{item.nameEn}</span>
                  )}
                </div>
              ))}
            </div>
            <p className="kcb-drink-note">{t("drinks.note")}</p>
            <p className="kcb-drink-brand-note">{t("drinks.brand_note")}</p>
          </div>

          {/* Alcohol */}
          <div id="alcohol" className="kcb-menu-extra kcb-reveal">
            <header className="kcb-menu-extra__header">
              <h3 className="kcb-menu-extra__title">{t("drinks.alcohol_title")}</h3>
            </header>
            <div className="kcb-drink-grid kcb-drink-grid--alcohol">
              {ALCOHOL_ITEMS.map((item) => (
                <div key={item.id} className="kcb-drink-item kcb-drink-item--alcohol">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={language === "ja" ? item.nameJa : item.nameEn}
                      className="kcb-drink-item__logo"
                      loading="lazy"
                    />
                  )}
                  <span className="kcb-drink-item__name">
                    {language === "ja" ? item.nameJa : item.nameEn}
                  </span>
                  {language === "ja" && (
                    <span className="kcb-drink-item__name-ja">{item.nameEn}</span>
                  )}
                </div>
              ))}
            </div>
            <p className="kcb-drink-brand-note">{t("drinks.alcohol_takeout_note")}</p>
          </div>

        </div>
      </section>

      {/* Delivery — convert desire into an order */}
      <section id="delivery" className="kcb-section kcb-section--delivery">
        <div className="container">
          <header className="kcb-section__header kcb-reveal">
            <div className="kcb-section__header-mascot">
              <img
                src={publicAsset("images/delivery/geezer-delivery.jpg")}
                alt="Geezer Smash Burger デリバリー — Uber Eats / Rocket Now"
                className="kcb-delivery__mascot"
                loading="lazy"
              />
            </div>
            <span className="kcb-section__label">{t("section.delivery_label")}</span>
            <h2 className="kcb-section__title">{t("delivery.title")}</h2>
            <p className="kcb-delivery__headline">{t("delivery.headline")}</p>
            <p className="kcb-section__subtitle">{t("delivery.subtitle")}</p>
            <div className="kcb-section__divider" />
          </header>

          <div className="kcb-delivery__grid kcb-reveal">
            <a
              href={deliveryLinks.uberEats}
              target="_blank"
              rel="noopener noreferrer"
              className="kcb-delivery__card kcb-delivery__card--uber"
            >
              <img
                src={publicAsset("images/delivery/uber-eats.jpg")}
                alt="Uber Eats"
                className="kcb-delivery__logo"
                loading="lazy"
              />
              <span className="kcb-delivery__cta">{t("delivery.uber")}</span>
            </a>
            <a
              href={deliveryLinks.rocketNow}
              target="_blank"
              rel="noopener noreferrer"
              className="kcb-delivery__card kcb-delivery__card--rocket"
            >
              <img
                src={publicAsset("images/delivery/rocket-now.png")}
                alt="Rocket Now"
                className="kcb-delivery__logo"
                loading="lazy"
              />
              <span className="kcb-delivery__cta">{t("delivery.rocket")}</span>
            </a>
          </div>
          <p className="kcb-delivery__note kcb-reveal">{t("delivery.note")}</p>
        </div>
      </section>
      <section id="reviews" className="kcb-section kcb-section--cream relative">
        <div className="container">
          <header className="kcb-section__header kcb-reveal">
            <span className="kcb-section__label">{t("section.reviews_label")}</span>
            <h2 className="kcb-section__title">
              {t("reviews.title")}
            </h2>
            <p className="kcb-section__subtitle">{t("reviews.subtitle")}</p>
            <div className="kcb-section__divider" />
          </header>

          <div className="kcb-reviews-grid">
            {reviews.map((review, index) => (
              <article
                key={index}
                className={`kcb-review-card kcb-reveal kcb-reveal-delay-${index + 1}`}
              >
                <span className="kcb-review-card__quote">&ldquo;</span>
                <p className="kcb-review-card__text">{review.text}</p>
                <div className="kcb-review-card__author">
                  <span className="kcb-review-card__flag">{review.flag}</span>
                  <div>
                    <div className="kcb-review-card__stars flex gap-0.5 mb-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4" />
                      ))}
                    </div>
                    <p className="text-sm opacity-60">{review.author}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>

        </div>
      </section>

      {/* Instagram */}
      <section id="instagram" className="kcb-section kcb-section--cream">
        <div className="container">
          <header className="kcb-section__header kcb-reveal">
            <div className="kcb-section__header-mascot">
              <Mascot size="md" />
            </div>
            <span className="kcb-section__label">@geezer.smash.burger</span>
            <h2 className="kcb-section__title">
              {t("nav.instagram")}
            </h2>
            <p className="kcb-section__subtitle">
              {t("instagram.subtitle")}
            </p>
            <div className="kcb-section__divider" />
          </header>

          <div className="max-w-7xl mx-auto">
            <div ref={instagramGridRef} className="kcb-instagram-grid">
              <a
                href={socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="kcb-instagram-item kcb-instagram-follow hidden md:flex kcb-reveal"
              >
                <div>
                  <Instagram className="w-10 h-10 mx-auto mb-3" />
                  <p className="font-bold text-lg">{t("instagram.follow")}</p>
                  <p className="text-sm opacity-80">@geezer.smash.burger</p>
                </div>
              </a>

              {[
                {
                  src: publicAsset("images/instagram/01.jpg"),
                  href: "https://www.instagram.com/geezer.smash.burger/p/DgFu-A3D1Nt/",
                },
                {
                  src: publicAsset("images/instagram/02.jpg"),
                  href: "https://www.instagram.com/geezer.smash.burger/p/DfZq8hQPQrX/",
                },
                {
                  src: publicAsset("images/instagram/03.jpg"),
                  href: "https://www.instagram.com/geezer.smash.burger/p/DeNcapfze9i/",
                },
                {
                  src: publicAsset("images/instagram/04.jpg"),
                  href: "https://www.instagram.com/geezer.smash.burger/p/DcphumPCa8o/",
                },
                {
                  src: publicAsset("images/instagram/05.jpg"),
                  href: "https://www.instagram.com/geezer.smash.burger/p/DXlpgYyn4JM/",
                },
                {
                  src: publicAsset("images/instagram/06.jpg"),
                  href: "https://www.instagram.com/geezer.smash.burger/p/DXQIF6tjOCZ/",
                },
              ].map((item, i) => (
                <a
                  key={`photo-${i}`}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`kcb-instagram-item kcb-reveal kcb-reveal-delay-${(i % 3) + 1} ${i === 2 || i === 5 ? "hidden md:block" : ""}`}
                >
                  <img
                    src={item.src}
                    alt={`Geezer Smash Burger Instagram — 心斎橋スマッシュバーガー ${i + 1}`}
                    loading="lazy"
                  />
                  <div className="kcb-instagram-item__overlay">
                    <Heart className="w-8 h-8 text-white" />
                  </div>
                </a>
              ))}
            </div>

            <div className="text-center mt-10 kcb-reveal">
              <a
                href={socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="kcb-instagram-cta"
              >
                <Instagram className="w-5 h-5" />
                {t("instagram.view")}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Shop photos */}
      <section id="shop" className="kcb-section kcb-section--white">
        <div className="container">
          <header className="kcb-section__header kcb-reveal">
            <span className="kcb-section__label">{t("section.shop_label")}</span>
            <h2 className="kcb-section__title">{t("shop.title")}</h2>
            <p className="kcb-section__subtitle">{t("shop.subtitle")}</p>
            <p className="kcb-shop__note">{t("shop.note")}</p>
            <div className="kcb-section__divider" />
          </header>

          <figure className="kcb-shop__video kcb-reveal">
            <video
              ref={shopVideoRef}
              src={publicAsset("videos/shop-directions.mp4")}
              poster={publicAsset("images/shop/directions-poster.jpg")}
              muted
              playsInline
              loop
              controls
              preload="metadata"
              aria-label={t("shop.directions_alt")}
            />
            <figcaption>{t("shop.directions")}</figcaption>
          </figure>

          <div className="kcb-shop">
            {(
              [
                { src: "images/shop/exterior.jpg", key: "shop.exterior" as const },
                { src: "images/shop/interior.jpg", key: "shop.interior" as const },
                { src: "images/shop/seating.jpg", key: "shop.seating" as const },
                { src: "images/shop/counter-seat.jpg", key: "shop.counter" as const },
              ] as const
            ).map((item, index) => (
              <figure
                key={item.key}
                className={`kcb-shop__item kcb-reveal kcb-reveal-delay-${Math.min(index + 1, 4)}`}
              >
                <img
                  src={publicAsset(item.src)}
                  alt={t(item.key)}
                  loading="lazy"
                />
                <figcaption>{t(item.key)}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Access */}
      <section id="access" className="kcb-section kcb-section--muted">
        <div className="container">
          <header className="kcb-section__header kcb-reveal">
            <div className="kcb-section__header-mascot">
              <img
                src={publicAsset("images/access/geezer-access.jpg")}
                alt="Geezer Smash Burger アクセス — 大阪・心斎橋 三ッ寺会館1F"
                className="kcb-access__mascot"
                loading="lazy"
              />
            </div>
            <span className="kcb-section__label">{t("section.access_label")}</span>
            <h2 className="kcb-section__title">
              {t("access.title")}
            </h2>
            <p className="kcb-access__headline">{t("access.headline")}</p>
            <p className="kcb-section__subtitle">{t("access.subtitle")}</p>
            <div className="kcb-section__divider" />
          </header>

          <div className="kcb-access-grid">
            <div className="kcb-access-card kcb-reveal">
              <div className="kcb-access-card__row">
                <div className="kcb-access-card__icon">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="kcb-access-card__title">{t("access.address")}</h3>
                  <p className="kcb-access-card__value">{t("access.address_value")}</p>
                </div>
              </div>

              <div className="kcb-access-card__row">
                <div className="kcb-access-card__icon">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="kcb-access-card__title">{t("access.station")}</h3>
                  <p className="kcb-access-card__value">{t("access.station_value")}</p>
                </div>
              </div>

              <div className="space-y-3 mt-2">
                <a
                  href={socialLinks.googleNavigation}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kcb-btn-primary"
                >
                  <MapPin className="w-4 h-4" />
                  {t("access.navigation")}
                </a>
                <a
                  href={SITE_MAPS_SEARCH_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kcb-btn-outline"
                >
                  <Globe className="w-4 h-4" />
                  {t("access.map")}
                </a>
              </div>
            </div>

            <div className="kcb-access-card kcb-reveal kcb-reveal-delay-2">
              <div className="kcb-access-card__row">
                <div className="kcb-access-card__icon">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="kcb-access-card__title">{t("access.phone")}</h3>
                  <p className="kcb-access-card__value">
                    <a href="tel:08015200694" className="kcb-access-card__tel">
                      {t("access.phone_value")}
                    </a>
                  </p>
                </div>
              </div>

              <div className="kcb-access-card__row">
                <div className="kcb-access-card__icon">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="kcb-access-card__title">{t("access.hours")}</h3>
                  <p className="kcb-access-card__value">{t("access.hours_weekday")}</p>
                  <p className="kcb-access-card__value">{t("access.hours_weekend")}</p>
                </div>
              </div>

              <a
                href={socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="kcb-btn-outline mt-4"
              >
                {t("access.instagram")}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Payment */}
      <section id="payment" className="kcb-section">
        <div className="container">
          <header className="kcb-section__header kcb-reveal">
            <span className="kcb-section__label">{t("payment.title")}</span>
            <h2 className="kcb-section__title">{t("payment.subtitle")}</h2>
            <div className="kcb-section__divider" />
          </header>
          <div className="kcb-payment kcb-reveal">
            <p className="kcb-payment-cash">{t("payment.cash")}</p>
            <div className="kcb-payment-brands">
              <img
                src={publicAsset("images/payment-methods.jpg")}
                alt={t("payment.brands_alt")}
                className="kcb-payment-brands__image"
                loading="lazy"
              />
            </div>
            <p className="kcb-payment-note">{t("payment.note")}</p>
          </div>
        </div>
      </section>

      {/* Recruit teaser — last section before the footer */}
      <section className="kcb-section kcb-section--cream">
        <div className="container">
          <header className="kcb-section__header kcb-reveal">
            <div className="kcb-section__header-mascot">
              <Mascot size="sm" animated />
            </div>
            <span className="kcb-section__label">{t("recruit.label")}</span>
            <h2 className="kcb-section__title">{t("recruit.title")}</h2>
            <p className="kcb-section__subtitle">{t("recruit.lead")}</p>
            <div className="kcb-section__divider" />
          </header>
          <div className="kcb-recruit__cta kcb-reveal">
            <Link href="/recruit" className="kcb-instagram-cta">
              {t("recruit.more")}
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ — answer-first facts for AIO / local search */}
      <section id="faq" className="kcb-section kcb-section--muted">
        <div className="container">
          <header className="kcb-section__header kcb-reveal">
            <span className="kcb-section__label">{t("section.faq_label")}</span>
            <h2 className="kcb-section__title">{t("faq.title")}</h2>
            <p className="kcb-section__subtitle">{t("faq.subtitle")}</p>
            <div className="kcb-section__divider" />
          </header>
          <div className="kcb-faq">
            {SITE_FAQS[language as SiteFaqLang].map((item, index) => (
              <div
                key={item.question}
                className={`kcb-faq__item kcb-reveal kcb-reveal-delay-${Math.min(index + 1, 4)}`}
              >
                <h3 className="kcb-faq__q">{item.question}</h3>
                <p className="kcb-faq__a">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="kcb-footer kcb-reveal">
        <div className="kcb-footer__glow" />
        <div className="container relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="kcb-footer__brand">
              <Mascot size="xl" animated className="kcb-footer__logo" />
              <p className="opacity-60">{t("footer.subtitle")}</p>
              <p className="kcb-footer__nap">{t("footer.nap")}</p>
            </div>
            <div className="kcb-footer__social flex gap-6">
              <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer">
                <Instagram className="w-6 h-6" />
              </a>
              <a href={SITE_MAPS_SEARCH_URL} target="_blank" rel="noopener noreferrer">
                <MapPin className="w-6 h-6" />
              </a>
              <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer">
                <Globe className="w-6 h-6" />
              </a>
            </div>
          </div>
          <p className="kcb-footer__copy">{t("footer.copyright")}</p>
        </div>
      </footer>
    </div>
  );
}
