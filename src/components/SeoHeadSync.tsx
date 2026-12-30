import { useEffect } from 'react';
import { LANG_OPTIONS } from '../lib/i18n';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildStoreJsonLd,
  buildWebSiteJsonLd,
  getAlternateLangPath,
  STORE_DEFAULT_FAQS,
  type GeoSeoPageConfig,
} from '../lib/seo';
import type { Lang } from '../types/store';

interface SeoHeadSyncProps {
  lang: Lang;
  pathname: string;
  geoConfig?: GeoSeoPageConfig;
  isAdmin?: boolean;
  showroomPhone: string;
}

function setMetaTag(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
}

function setLinkTag(id: string, rel: string, href: string, hreflang?: string) {
  let el = document.head.querySelector(`link[data-seo-id="${id}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('data-seo-id', id);
    document.head.appendChild(el);
  }
  el.rel = rel;
  el.href = href;
  if (hreflang) {
    el.setAttribute('hreflang', hreflang);
  } else {
    el.removeAttribute('hreflang');
  }
}

export function SeoHeadSync({
  lang,
  pathname,
  geoConfig,
  isAdmin,
  showroomPhone,
}: SeoHeadSyncProps) {
  useEffect(() => {
    const langMeta = LANG_OPTIONS.find((opt) => opt.id === lang);
    document.documentElement.lang = langMeta?.htmlLang ?? 'kaa';
    const origin = window.location.origin;

    const titleMap: Record<Lang, string> = {
      kaa: 'TechnoLux Nukus — Kompyuter, noutbuk, printer hám ońlaw',
      'kaa-cyrl': 'TechnoLux Нөкис — Компьютер, ноутбук, принтер ҳәм оңлаў',
      ru: 'TechnoLux Нукус — Компьютеры, ноутбуки, принтеры и ремонт',
      uz: "TechnoLux Nukus — Kompyuter, noutbuk, printer va ta'mir",
    };

    const descMap: Record<Lang, string> = {
      kaa: 'Nókis (Nukus) qalasında kompyuter satıw, noutbuklar, printer hám orgtexnika, kompyuter ońlaw, toner, fotobaraban hám sarp materialları. Jetkerip beriw.',
      'kaa-cyrl': 'Нөкисте (Нукус) компьютер сатыў, ноутбуклар, принтер ҳәм оргтехника, компьютер оңлаў, тонер, фотобарабан ҳәм сарп материаллары. Жеткерип бериў бар.',
      ru: 'Продажа компьютеров, ноутбуков, принтеров и оргтехники в Нукусе. Ремонт компьютеров, тонер, фотобарабан и расходные материалы. Рассрочка и доставка.',
      uz: "Nukusda kompyuter va noutbuk savdosi, printer, orgtexnika, kompyuter ta'mirlash, toner, fotobaraban hamda sarf materiallari. Bo'lib to'lash va yetkazib berish.",
    };

    const keywordsMap: Record<Lang, string> = {
      kaa: 'Nókis, Nukus, Нукус, Нөкис, TechnoLux, kompyuter satıw, kompyuterler, noutbuklar, oyın PC, printerler, MFO, orgtexnika, kompyuter ońlaw, servis, sarp materialları, kartridj, toner, fotobaraban, продажа компьютеров, ремонт компьютеров, оргтехника, расходные материалы',
      'kaa-cyrl': 'Нөкис, Нукус, Nukus, в Нукусе, TechnoLux, компьютер сатыў, компьютерлер, ноутбуклар, ойын PC, принтерлер, МФУ, оргтехника, компьютер оңлаў, принтер оңлаў, сервис, сарп материаллары, картридж, тонер, фотобарабан, продажа компьютеров, ремонт компьютеров, расходные материалы',
      ru: 'Нукус, Nukus, Нөкис, в Нукусе, TechnoLux, продажа компьютеров, компьютеры, ноутбуки, игровые ПК, принтеры, МФУ, оргтехника, ремонт компьютеров, ремонт принтеров, расходные материалы, фотобарабан, тонер, картриджи, мониторы, Каракалпакстан, рассрочка',
      uz: "Nukus, Нукус, Нөкис, TechnoLux, kompyuter savdosi, kompyuterlar, noutbuklar, o'yin PK, printerlar, MFO, orgtexnika, kompyuter ta'mirlash, servis, sarf materiallari, kartridj, toner, fotobaraban, продажа компьютеров, ремонт компьютеров, расходные материалы",
    };

    const siteNameMap: Record<Lang, string> = {
      kaa: 'TechnoLux Nukus',
      'kaa-cyrl': 'TechnoLux Нөкис',
      ru: 'TechnoLux Нукус',
      uz: 'TechnoLux Nukus',
    };

    const imageAltMap: Record<Lang, string> = {
      kaa: 'TechnoLux Nukus — kompyuter, noutbuk, printer hám orgtexnika satıw',
      'kaa-cyrl': 'TechnoLux Нөкис — компьютер, ноутбук, принтер ҳәм оргтехника сатыў',
      ru: 'TechnoLux Нукус — продажа компьютеров, ноутбуков, принтеров и оргтехники в Нукусе',
      uz: 'TechnoLux Nukus — kompyuter, noutbuk, printer va orgtexnika savdosi',
    };

    const geoPlaceMap: Record<Lang, string> = {
      kaa: 'Nókis, Qaraqalpaqstan',
      'kaa-cyrl': 'Нөкис, Қарақалпақстан',
      ru: 'Нукус, Каракалпакстан',
      uz: "Nukus, Qoraqalpog'iston",
    };

    const localeMap: Record<Lang, string> = {
      kaa: 'kaa_UZ',
      'kaa-cyrl': 'kaa_UZ',
      ru: 'ru_UZ',
      uz: 'uz_UZ',
    };

    const title = isAdmin
      ? 'TechnoLux Admin — Exchange Rate & Inventory'
      : geoConfig
      ? geoConfig.title
      : titleMap[lang];

    const description = isAdmin
      ? 'Protected TechnoLux catalog and exchange rate administration panel.'
      : geoConfig
      ? geoConfig.metaDescription
      : descMap[lang];

    const canonicalUrl = `${origin}${pathname}`;
    const imageUrl = `${origin}/src/assets/images/boutique_hero_light_1798525898400.jpg`;
    const activeLocale = localeMap[lang];
    const altLocales = ['ru_UZ', 'kaa_UZ', 'uz_UZ'].filter((loc) => loc !== activeLocale);

    document.title = title;
    setMetaTag('meta[name="description"]', { name: 'description', content: description });
    setMetaTag('meta[name="keywords"]', { name: 'keywords', content: keywordsMap[lang] });
    setMetaTag('meta[name="robots"]', {
      name: 'robots',
      content: isAdmin ? 'noindex, nofollow' : 'index, follow',
    });
    setMetaTag('meta[name="geo.region"]', { name: 'geo.region', content: 'UZ-QR' });
    setMetaTag('meta[name="geo.placename"]', {
      name: 'geo.placename',
      content: geoPlaceMap[lang],
    });
    setMetaTag('meta[property="og:site_name"]', {
      property: 'og:site_name',
      content: siteNameMap[lang],
    });
    setMetaTag('meta[property="og:title"]', { property: 'og:title', content: title });
    setMetaTag('meta[property="og:description"]', {
      property: 'og:description',
      content: description,
    });
    setMetaTag('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl });
    setMetaTag('meta[property="og:image"]', { property: 'og:image', content: imageUrl });
    setMetaTag('meta[property="og:image:type"]', {
      property: 'og:image:type',
      content: 'image/jpeg',
    });
    setMetaTag('meta[property="og:image:width"]', {
      property: 'og:image:width',
      content: '1376',
    });
    setMetaTag('meta[property="og:image:height"]', {
      property: 'og:image:height',
      content: '768',
    });
    setMetaTag('meta[property="og:image:alt"]', {
      property: 'og:image:alt',
      content: imageAltMap[lang],
    });
    setMetaTag('meta[property="og:locale"]', { property: 'og:locale', content: activeLocale });

    document.head
      .querySelectorAll('meta[property="og:locale:alternate"]')
      .forEach((el) => el.remove());
    altLocales.forEach((loc) => {
      const el = document.createElement('meta');
      el.setAttribute('property', 'og:locale:alternate');
      el.setAttribute('content', loc);
      document.head.appendChild(el);
    });

    setMetaTag('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
    setMetaTag('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: description,
    });
    setMetaTag('meta[name="twitter:image"]', { name: 'twitter:image', content: imageUrl });
    setMetaTag('meta[name="twitter:image:alt"]', {
      name: 'twitter:image:alt',
      content: imageAltMap[lang],
    });

    const kaaUrl = `${origin}${getAlternateLangPath(pathname, 'kaa')}`;
    const kaaCyrlUrl = `${origin}${getAlternateLangPath(pathname, 'kaa-cyrl')}`;
    const ruUrl = `${origin}${getAlternateLangPath(pathname, 'ru')}`;
    const uzUrl = `${origin}${getAlternateLangPath(pathname, 'uz')}`;

    setLinkTag('canonical', 'canonical', canonicalUrl);
    setLinkTag('hreflang-ru', 'alternate', ruUrl, 'ru');
    setLinkTag('hreflang-kaa-cyrl', 'alternate', kaaCyrlUrl, 'kaa-Cyrl');
    setLinkTag('hreflang-kaa', 'alternate', kaaUrl, 'kaa');
    setLinkTag('hreflang-uz', 'alternate', uzUrl, 'uz');
    setLinkTag('hreflang-default', 'alternate', ruUrl, 'x-default');

    // Sync JSON-LD structured data (Store + WebSite + FAQPage + optional BreadcrumbList)
    const existingScript = document.head.querySelector('script[data-seo-jsonld="true"]');
    if (existingScript) existingScript.remove();

    if (!isAdmin) {
      const storeLd = buildStoreJsonLd(lang, showroomPhone);
      const webSiteLd = buildWebSiteJsonLd(lang, origin);
      const payload = geoConfig
        ? [
            storeLd,
            webSiteLd,
            buildBreadcrumbJsonLd(lang, geoConfig, origin),
            buildFaqJsonLd(geoConfig.faqs),
          ]
        : [storeLd, webSiteLd, buildFaqJsonLd(STORE_DEFAULT_FAQS[lang])];

      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-jsonld', 'true');
      script.textContent = JSON.stringify(payload);
      document.head.appendChild(script);
    }
  }, [lang, pathname, geoConfig, isAdmin, showroomPhone]);

  return null;
}
