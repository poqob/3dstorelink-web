import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import LanguageDropdown from '../components/LanguageDropdown';
import { updatePageSeoHead } from '../utils/seo';
import {
  ArrowLeft,
  BadgeCheck,
  Box,
  ExternalLink,
  MapPin,
  Search,
  User,
  X,
} from 'lucide-react';
import {
  BrandDirectoryItem,
  BrandModelItem,
  SECTOR_LABELS,
  getAssetUrl,
  getLocalizedText,
} from '../utils/brands';

function ModelViewerModal({
  model,
  brand,
  subtitle,
  noDescText,
  brandLabel,
  onClose,
}: {
  model: BrandModelItem;
  brand: BrandDirectoryItem;
  subtitle: string;
  noDescText: string;
  brandLabel: string;
  onClose: () => void;
}) {
  const embedUrl = `https://view.3dstorelink.com/${model.slug}?autoRotate=1&bgColor=111111&showControls=1&enableAR=1`;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-6xl bg-[#0e0e11] rounded-2xl overflow-hidden shadow-2xl border border-white/10 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#111115]">
          <div className="flex items-center gap-3 min-w-0">
            {brand.logo ? (
              <img
                src={getAssetUrl(brand.logo)}
                alt={brand.name}
                className="w-8 h-8 rounded-lg object-contain bg-white/95 p-0.5 shrink-0"
              />
            ) : (
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {brand.name.slice(0, 2).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <h3 className="text-white font-bold text-base sm:text-lg truncate">{model.name}</h3>
              <p className="text-gray-400 text-xs truncate">{subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col lg:flex-row flex-1 min-h-0 overflow-hidden">
          <div className="w-full lg:flex-1 h-[45vh] sm:h-[55vh] lg:h-[72vh] bg-[#09090b] relative">
            <iframe
              src={embedUrl}
              className="w-full h-full border-none"
              allow="xr-spatial-tracking"
              title={model.name}
            />
          </div>

          <aside className="w-full lg:w-80 xl:w-96 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#111115] p-5 sm:p-6 overflow-y-auto flex flex-col gap-5">
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-3.5">
              {brand.logo ? (
                <img
                  src={getAssetUrl(brand.logo)}
                  alt={brand.name}
                  className="w-12 h-12 rounded-xl object-contain bg-white p-1 shrink-0"
                />
              ) : (
                <span className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-sm font-bold text-white shrink-0">
                  {brand.name.slice(0, 2).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <span className="block text-[10px] font-mono uppercase tracking-wider text-gray-400">
                  {brandLabel}
                </span>
                <p className="text-sm font-bold text-white truncate">{brand.name}</p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-gray-400 mb-2">
                {model.name}
              </h4>
              <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                {model.description?.trim() ? model.description : noDescText}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function BrandDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { i18n } = useTranslation();
  const isTr = !i18n.language || i18n.language.startsWith('tr');
  const isDe = i18n.language?.startsWith('de');
  const langKey: 'tr' | 'en' | 'de' = isTr ? 'tr' : isDe ? 'de' : 'en';

  const homePath = isTr ? '/' : isDe ? '/de/' : '/en/';
  const blogPath = isTr ? '/blog/' : isDe ? '/de/blog/' : '/en/blog/';
  const modelsPath = isTr ? '/modeller/' : isDe ? '/de/modelle/' : '/en/models/';
  const brandsPath = isTr ? '/markalar/' : isDe ? '/de/marken/' : '/en/brands/';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModel, setSelectedModel] = useState<BrandModelItem | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['public-brand-detail', slug],
    queryFn: () => api.get(`/v1/models/community/brands/${encodeURIComponent(slug || '')}`).then((r) => r.data),
    enabled: Boolean(slug),
  });

  const brand: BrandDirectoryItem | null = data?.brand || null;
  const models: BrandModelItem[] = data?.models || [];

  useEffect(() => {
    if (!brand) return;
    const desc = getLocalizedText(brand.description, i18n.language) || getLocalizedText(brand.tagline, i18n.language);
    const title = isTr
      ? `${brand.name} — 3DStorelink İş Ortakları`
      : isDe
      ? `${brand.name} — 3DStorelink Partner`
      : `${brand.name} — 3DStorelink Partners`;
    updatePageSeoHead(window.location.pathname, title, desc || undefined);
  }, [brand, i18n.language, isTr, isDe]);

  const filteredModels = models.filter((m) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      (m.description && m.description.toLowerCase().includes(q))
    );
  });

  const copy = {
    navHome: isTr ? 'Ana Sayfa' : isDe ? 'Startseite' : 'Home',
    navModels: isTr ? 'Modeller' : isDe ? 'Modelle' : 'Models',
    navPartners: isTr ? 'Çözüm Ortaklarımız' : isDe ? 'Partner' : 'Partners',
    navLogin: isTr ? 'Giriş Yap' : isDe ? 'Anmelden' : 'Sign In',
    backToPartners: isTr ? 'Tüm Çözüm Ortaklarımız' : isDe ? 'Alle Partner' : 'All Partners',
    verifiedPartner: isTr ? 'Doğrulanmış Partner' : isDe ? 'Verifizierter Partner' : 'Verified Partner',
    aboutCompany: isTr ? 'Firma Hakkında' : isDe ? 'Über das Unternehmen' : 'About the Company',
    visitWebsite: isTr ? 'Web Sitesini Ziyaret Et' : isDe ? 'Webseite besuchen' : 'Visit Website',
    modelsHeading: isTr ? 'Firmaya Ait 3D & AR Modeller' : isDe ? '3D- & AR-Modelle des Unternehmens' : '3D & AR Models by This Company',
    searchPlaceholder: isTr ? 'Bu firmanın modellerinde ara...' : isDe ? 'Modelle dieses Unternehmens durchsuchen...' : 'Search models by this company...',
    inspect: isTr ? '3D İncele →' : isDe ? '3D ansehen →' : 'Inspect 3D →',
    emptyModels: isTr ? 'Bu firma henüz vitrin modeli yayınlamamış.' : isDe ? 'Dieses Unternehmen hat noch keine Showcase-Modelle veröffentlicht.' : 'This company has not published any showcase models yet.',
    emptySearch: isTr ? 'Aramanızla eşleşen model bulunamadı.' : isDe ? 'Keine passenden Modelle gefunden.' : 'No matching models found.',
    notFound: isTr ? 'Çözüm ortağı bulunamadı.' : isDe ? 'Partner nicht gefunden.' : 'Partner not found.',
    modalSubtitle: isTr ? '3D & AR İnteraktif Önizleme' : isDe ? 'Interaktive 3D- & AR-Vorschau' : 'Interactive 3D & AR Preview',
    brandLabel: isTr ? 'Üretici / Firma' : isDe ? 'Hersteller / Unternehmen' : 'Manufacturer / Brand',
    noDesc: isTr ? 'Bu model için henüz açıklama eklenmemiş.' : isDe ? 'Für dieses Modell wurde noch keine Beschreibung hinzugefügt.' : 'No description has been added for this model yet.',
  };

  const sectorLabel = brand?.sector && SECTOR_LABELS[brand.sector] ? SECTOR_LABELS[brand.sector][langKey] : '';
  const tagline = getLocalizedText(brand?.tagline, i18n.language);
  const description = getLocalizedText(brand?.description, i18n.language);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-black/60 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2">
          <Link to={homePath} className="hover:opacity-90 transition shrink-0 flex items-center">
            <img src="/brand-dark-theme.webp" alt="3D Store" className="h-10 sm:h-14 lg:h-16 w-auto" />
          </Link>
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Link to={modelsPath} className="text-gray-400 hover:text-white text-xs sm:text-sm font-medium transition whitespace-nowrap">
              {copy.navModels}
            </Link>
            <Link to={brandsPath} className="text-white text-xs sm:text-sm font-semibold transition whitespace-nowrap">
              {copy.navPartners}
            </Link>
            <Link to={blogPath} className="text-gray-400 hover:text-white text-sm font-medium transition hidden sm:block">
              Blog
            </Link>
            <LanguageDropdown />
            <a
              href="https://dash.3dstorelink.com/login"
              className="hidden sm:inline-flex items-center justify-center bg-white text-black px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-100 transition"
            >
              {copy.navLogin}
            </a>
            <a
              href="https://dash.3dstorelink.com/login"
              className="sm:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white text-black hover:bg-gray-100 transition"
              aria-label={copy.navLogin}
            >
              <User className="w-4 h-4" />
            </a>
          </div>
        </div>
      </nav>

      <main className="pt-28 pb-24 px-6 max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <nav className="flex items-center gap-2 text-xs text-gray-500">
            <Link to={homePath} className="hover:text-white transition">{copy.navHome}</Link>
            <span>/</span>
            <Link to={brandsPath} className="hover:text-white transition">{copy.navPartners}</Link>
            {brand && (
              <>
                <span>/</span>
                <span className="text-gray-300 truncate max-w-[200px] sm:max-w-none">{brand.name}</span>
              </>
            )}
          </nav>

          <Link
            to={brandsPath}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{copy.backToPartners}</span>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <div className="h-52 rounded-2xl bg-white/[0.03] animate-pulse border border-white/5" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-64 rounded-2xl bg-white/[0.03] animate-pulse border border-white/5" />
              ))}
            </div>
          </div>
        ) : isError || !brand ? (
          <div className="text-center py-20 border border-white/10 rounded-2xl bg-white/[0.02] space-y-4">
            <p className="text-gray-400">{copy.notFound}</p>
            <Link
              to={brandsPath}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-black text-sm font-semibold hover:bg-gray-200 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{copy.backToPartners}</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-10">
            {/* ── Company Info Banner ── */}
            <section className="rounded-2xl border border-white/10 bg-[#0d0d10] p-6 sm:p-8 space-y-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="flex flex-col sm:flex-row items-start gap-5 min-w-0">
                  {brand.logo ? (
                    <img
                      src={getAssetUrl(brand.logo)}
                      alt={brand.name}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-contain bg-white/95 p-2 shrink-0"
                    />
                  ) : (
                    <span className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/10 flex items-center justify-center text-2xl font-bold text-white shrink-0">
                      {brand.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                        {brand.name}
                      </h1>
                      {brand.isVerified && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                          <BadgeCheck className="w-3.5 h-3.5" />
                          {copy.verifiedPartner}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-gray-400">
                      {sectorLabel && (
                        <span className="px-2.5 py-0.5 rounded-lg bg-white/5 border border-white/10 text-zinc-200">
                          {sectorLabel}
                        </span>
                      )}
                      {brand.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" />
                          {brand.location}
                        </span>
                      )}
                    </div>
                    {tagline && (
                      <p className="text-sm sm:text-base font-medium text-blue-300 pt-1">{tagline}</p>
                    )}
                  </div>
                </div>

                {brand.website && (
                  brand.hasBacklink ? (
                    <a
                      href={brand.website}
                      target="_blank"
                      rel="noopener"
                      className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-black text-xs sm:text-sm font-semibold hover:bg-gray-200 transition"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>{copy.visitWebsite}</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => window.open(brand.website!, '_blank', 'noopener,noreferrer')}
                      className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-black text-xs sm:text-sm font-semibold hover:bg-gray-200 transition cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>{copy.visitWebsite}</span>
                    </button>
                  )
                )}
              </div>

              {description && (
                <div className="pt-5 border-t border-white/10">
                  <h2 className="text-xs font-mono uppercase tracking-wider text-gray-400 mb-2">
                    {copy.aboutCompany}
                  </h2>
                  <p className="text-sm sm:text-base text-gray-300 leading-relaxed whitespace-pre-line">
                    {description}
                  </p>
                </div>
              )}
            </section>

            {/* ── Company's 3D Models ── */}
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-xl sm:text-2xl font-bold text-white">
                  {copy.modelsHeading} <span className="text-gray-500 font-mono text-base">({models.length})</span>
                </h2>
                {models.length > 0 && (
                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={copy.searchPlaceholder}
                      className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-gray-500 text-xs sm:text-sm focus:outline-none focus:border-white/30"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {models.length === 0 ? (
                <div className="text-center py-16 border border-white/10 rounded-2xl bg-white/[0.02] text-gray-400 text-sm">
                  {copy.emptyModels}
                </div>
              ) : filteredModels.length === 0 ? (
                <div className="text-center py-16 border border-white/10 rounded-2xl bg-white/[0.02] text-gray-400 text-sm">
                  {copy.emptySearch}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {filteredModels.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => setSelectedModel(m)}
                      className="group cursor-pointer rounded-2xl border border-white/10 bg-[#0d0d10] hover:border-white/30 hover:bg-[#121216] transition-all duration-300 overflow-hidden flex flex-col"
                    >
                      <div className="relative h-48 bg-[#141418] overflow-hidden flex items-center justify-center">
                        {m.thumbnail ? (
                          <img
                            src={getAssetUrl(m.thumbnail)}
                            alt={m.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                        ) : (
                          <Box className="w-10 h-10 text-zinc-700" />
                        )}
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-semibold text-white opacity-0 group-hover:opacity-100 transition">
                          {copy.inspect}
                        </span>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-white text-sm line-clamp-1 mb-1 group-hover:text-blue-400 transition">
                            {m.name}
                          </h3>
                          {m.description && (
                            <p className="text-xs text-gray-500 line-clamp-2">{m.description}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {selectedModel && brand && (
        <ModelViewerModal
          model={selectedModel}
          brand={brand}
          subtitle={copy.modalSubtitle}
          brandLabel={copy.brandLabel}
          noDescText={copy.noDesc}
          onClose={() => setSelectedModel(null)}
        />
      )}
    </div>
  );
}
