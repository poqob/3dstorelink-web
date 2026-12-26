import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import LanguageDropdown from '../components/LanguageDropdown';
import { Search, Box, X, Building2, User } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'https://api.3dstorelink.com/api';

const getAssetUrl = (url?: string | null) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
};

const getLocalizedCompanyDescription = (
  desc?: CompanyDescription | null,
  language?: string,
): string => {
  if (!desc) return '';
  const lang = language?.toLowerCase() || 'tr';
  const key: 'tr' | 'en' | 'de' = lang.startsWith('de')
    ? 'de'
    : lang.startsWith('en')
    ? 'en'
    : 'tr';
  return desc[key]?.trim() || desc.en?.trim() || desc.tr?.trim() || desc.de?.trim() || '';
};

function ModelModal({
  model,
  subtitle,
  noDescText,
  brandLabel,
  companyAboutLabel,
  companyDescription,
  onClose,
}: {
  model: CommunityModel;
  subtitle: string;
  noDescText: string;
  brandLabel: string;
  companyAboutLabel: string;
  companyDescription: string;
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
        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#111115]">
          <div className="flex items-center gap-3 min-w-0">
            {model.authorLogo ? (
              <img
                src={getAssetUrl(model.authorLogo)}
                alt={model.author}
                className="w-8 h-8 rounded-lg object-contain bg-white/95 p-0.5 shrink-0"
              />
            ) : (
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {(model.author || 'T').slice(0, 2).toUpperCase()}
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

        {/* Body: 3D Viewer + Info Sidebar */}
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
            {/* Brand Card */}
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
              <div className="flex items-center gap-3.5">
                {model.authorLogo ? (
                  <img
                    src={getAssetUrl(model.authorLogo)}
                    alt={model.author}
                    className="w-12 h-12 rounded-xl object-contain bg-white p-1 shrink-0"
                  />
                ) : (
                  <span className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-sm font-bold text-white shrink-0">
                    {(model.author || 'T').slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-gray-400">
                    {brandLabel}
                  </span>
                  <p className="text-sm font-bold text-white truncate">{model.author}</p>
                </div>
              </div>
              {companyDescription && (
                <div className="pt-3 border-t border-white/10">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 mb-1">
                    {companyAboutLabel}
                  </span>
                  <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-line">
                    {companyDescription}
                  </p>
                </div>
              )}
            </div>

            {/* Model Description */}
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

interface CompanyDescription {
  tr?: string;
  en?: string;
  de?: string;
}

interface CommunityModel {
  id: string;
  name: string;
  slug: string;
  description?: string;
  author: string;
  authorId?: string | null;
  authorLogo?: string | null;
  authorAccountType?: 'individual' | 'company' | null;
  authorDescription?: CompanyDescription | null;
  thumbnail?: string | null;
}

interface BrandItem {
  key: string;
  name: string;
  logo: string | null;
  description: CompanyDescription | null;
  count: number;
}

export default function ModelsPage() {
  const { i18n } = useTranslation();
  const isTr = !i18n.language || i18n.language.startsWith('tr');
  const isDe = i18n.language?.startsWith('de');

  const homePath = isTr ? '/' : isDe ? '/de/' : '/en/';
  const blogPath = isTr ? '/blog/' : isDe ? '/de/blog/' : '/en/blog/';
  const modelsPath = isTr ? '/modeller/' : isDe ? '/de/modelle/' : '/en/models/';
  const brandsPath = isTr ? '/markalar/' : isDe ? '/de/marken/' : '/en/brands/';

  const [searchParams, setSearchParams] = useSearchParams();
  const initialBrand = searchParams.get('brand');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string | null>(initialBrand);
  const [selectedModel, setSelectedModel] = useState<CommunityModel | null>(null);

  useEffect(() => {
    const paramBrand = searchParams.get('brand');
    if (paramBrand !== selectedBrand) {
      setSelectedBrand(paramBrand);
    }
  }, [searchParams]);

  const handleSelectBrand = (brandKey: string | null) => {
    setSelectedBrand(brandKey);
    if (brandKey) {
      setSearchParams({ brand: brandKey }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const { data, isLoading } = useQuery({
    queryKey: ['all-community-models'],
    queryFn: () => api.get('/v1/models/community/all', { params: { page: 1, limit: 200 } }).then((r) => r.data),
  });

  const models: CommunityModel[] = data?.data || [];

  // Extract unique brands that have at least 1 published model in showcase
  const brands: BrandItem[] = useMemo(() => {
    const map = new Map<string, BrandItem>();
    for (const m of models) {
      const brandName = (m.author || '').trim();
      if (!brandName || brandName === 'Topluluk') continue;
      const key = m.authorId || brandName.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        if (!existing.logo && m.authorLogo) {
          existing.logo = m.authorLogo;
        }
        if (!existing.description && m.authorDescription) {
          existing.description = m.authorDescription;
        }
      } else {
        map.set(key, {
          key,
          name: brandName,
          logo: m.authorLogo || null,
          description: m.authorDescription || null,
          count: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [models]);

  const filteredModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return models.filter((m) => {
      const brandKey = m.authorId || (m.author || '').trim().toLowerCase();
      if (selectedBrand && brandKey !== selectedBrand) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.description && m.description.toLowerCase().includes(q)) ||
        (m.author && m.author.toLowerCase().includes(q))
      );
    });
  }, [models, searchQuery, selectedBrand]);

  const copy = {
    navModels: isTr ? 'Modeller' : isDe ? 'Modelle' : 'Models',
    navBrands: isTr ? 'Çözüm Ortaklarımız' : isDe ? 'Partner' : 'Partners',
    navLogin: isTr ? 'Giriş Yap' : isDe ? 'Anmelden' : 'Sign In',
    badge: isTr ? '3D MODEL KATALOĞU' : isDe ? '3D-MODELLKATALOG' : '3D MODEL DIRECTORY',
    title1: isTr ? 'Yayındaki ' : isDe ? 'Veröffentlichte ' : 'Published ',
    title2: isTr ? '3D Modeller & Markalar' : isDe ? '3D-Modelle & Marken' : '3D Models & Brands',
    subtitle: isTr
      ? 'Sisteme kayıtlı firmaların showcase vitrininde yayına aldığı interaktif 3D ve AR modelleri keşfedin.'
      : isDe
      ? 'Entdecken Sie interaktive 3D- und AR-Modelle registrierter Unternehmen im Showcase.'
      : 'Explore interactive 3D and AR models published by registered companies in the showcase.',
    searchPlaceholder: isTr
      ? 'Model adı, parça kodu veya firma ara...'
      : isDe
      ? 'Modellname, Teilenummer oder Firma suchen...'
      : 'Search model name, part code, or company...',
    brandsTitle: isTr ? 'Vitrine Model Ekleyen Markalar' : isDe ? 'Marken im Showcase' : 'Brands in Showcase',
    allBrands: isTr ? 'Tümü' : isDe ? 'Alle' : 'All',
    empty: isTr ? 'Aramanızla eşleşen model bulunamadı.' : isDe ? 'Keine passenden Modelle gefunden.' : 'No matching models found.',
    inspect: isTr ? '3D İncele →' : isDe ? '3D ansehen →' : 'Inspect 3D →',
    modalSubtitle: isTr
      ? '3D & AR İnteraktif Önizleme'
      : isDe
      ? 'Interaktive 3D- & AR-Vorschau'
      : 'Interactive 3D & AR Preview',
    brandLabel: isTr ? 'Üretici / Firma' : isDe ? 'Hersteller / Unternehmen' : 'Manufacturer / Brand',
    companyAboutLabel: isTr ? 'Firma Hakkında' : isDe ? 'Über das Unternehmen' : 'About the Company',
    noDesc: isTr
      ? 'Bu model için henüz açıklama eklenmemiş.'
      : isDe
      ? 'Für dieses Modell wurde noch keine Beschreibung hinzugefügt.'
      : 'No description has been added for this model yet.',
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-black/60 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2">
          <Link to={homePath} className="hover:opacity-90 transition shrink-0 flex items-center">
            <img src="/brand-dark-theme.webp" alt="3D Store" className="h-10 sm:h-14 lg:h-16 w-auto" />
          </Link>
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Link to={modelsPath} className="text-white text-xs sm:text-sm font-semibold transition whitespace-nowrap">
              {copy.navModels}
            </Link>
            <Link to={brandsPath} className="text-gray-400 hover:text-white text-xs sm:text-sm font-medium transition whitespace-nowrap">
              {copy.navBrands}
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

      {/* ── Header & Searchbox ── */}
      <section className="pt-32 pb-10 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-block text-xs font-mono uppercase tracking-widest text-zinc-400 font-bold mb-3">
            {copy.badge}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight mb-4">
            {copy.title1}
            <span className="text-gray-500">{copy.title2}</span>
          </h1>
          <p className="text-gray-400 text-sm sm:text-base">{copy.subtitle}</p>
        </div>

        {/* Searchbox */}
        <div className="max-w-2xl mx-auto relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="w-full pl-12 pr-10 py-4 rounded-2xl bg-white/[0.04] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition text-sm sm:text-base"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-1"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* ── Registered Brands with Showcase Models ── */}
      {brands.length > 0 && (
        <section className="pb-10 px-6 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-mono uppercase tracking-widest text-gray-400 font-bold flex items-center gap-2">
              <Building2 className="w-4 h-4 text-zinc-400" />
              <span>{copy.brandsTitle}</span>
            </h2>
            {selectedBrand && (
              <button
                onClick={() => handleSelectBrand(null)}
                className="text-xs text-zinc-300 hover:text-white underline underline-offset-4"
              >
                {copy.allBrands} ({models.length})
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleSelectBrand(null)}
              className={`px-4 py-2.5 rounded-xl border text-xs font-semibold transition flex items-center gap-2 ${
                selectedBrand === null
                  ? 'bg-white text-black border-white'
                  : 'bg-white/[0.03] border-white/10 text-gray-300 hover:border-white/25 hover:text-white'
              }`}
            >
              <span>{copy.allBrands}</span>
              <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${selectedBrand === null ? 'bg-black/10 text-black' : 'bg-white/10 text-gray-400'}`}>
                {models.length}
              </span>
            </button>

            {brands.map((brand) => {
              const isSelected = selectedBrand === brand.key;
              return (
                <button
                  key={brand.key}
                  onClick={() => handleSelectBrand(isSelected ? null : brand.key)}
                  className={`px-3.5 py-2 rounded-xl border transition flex items-center gap-2.5 ${
                    isSelected
                      ? 'bg-white text-black border-white shadow-lg'
                      : 'bg-white/[0.03] border-white/10 text-gray-200 hover:border-white/30 hover:bg-white/[0.06]'
                  }`}
                >
                  {brand.logo ? (
                    <img
                      src={getAssetUrl(brand.logo)}
                      alt={brand.name}
                      className="w-7 h-7 rounded-lg object-contain bg-white/90 p-0.5"
                    />
                  ) : (
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                        isSelected ? 'bg-black text-white' : 'bg-white/10 text-white'
                      }`}
                    >
                      {brand.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <span className="text-xs sm:text-sm font-semibold">{brand.name}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                      isSelected ? 'bg-black/10 text-black' : 'bg-white/10 text-gray-400'
                    }`}
                  >
                    {brand.count}
                  </span>
                </button>
              );
            })}
          </div>

          {(() => {
            if (!selectedBrand) return null;
            const activeBrand = brands.find((b) => b.key === selectedBrand);
            const activeDesc = getLocalizedCompanyDescription(activeBrand?.description, i18n.language);
            if (!activeBrand || !activeDesc) return null;
            return (
              <div className="mt-5 p-4 sm:p-5 rounded-2xl border border-white/10 bg-white/[0.03] flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="flex items-center gap-3 shrink-0">
                  {activeBrand.logo ? (
                    <img
                      src={getAssetUrl(activeBrand.logo)}
                      alt={activeBrand.name}
                      className="w-11 h-11 rounded-xl object-contain bg-white/95 p-1"
                    />
                  ) : (
                    <span className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center text-xs font-bold text-white">
                      {activeBrand.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 mb-1">
                    {copy.companyAboutLabel} — {activeBrand.name}
                  </span>
                  <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                    {activeDesc}
                  </p>
                </div>
              </div>
            );
          })()}
        </section>
      )}

      {/* ── Models Grid ── */}
      <section className="pb-24 px-6 max-w-7xl mx-auto">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-white/[0.03] animate-pulse border border-white/5" />
            ))}
          </div>
        ) : filteredModels.length === 0 ? (
          <div className="text-center py-20 border border-white/10 rounded-2xl bg-white/[0.02] text-gray-400">
            {copy.empty}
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
                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center gap-2">
                    {m.authorLogo ? (
                      <img
                        src={getAssetUrl(m.authorLogo)}
                        alt={m.author}
                        className="w-5 h-5 rounded object-contain bg-white/90 p-0.5"
                      />
                    ) : (
                      <span className="w-5 h-5 rounded bg-white/10 flex items-center justify-center text-[9px] font-bold text-gray-300">
                        {(m.author || 'T').slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span className="text-xs text-gray-400 truncate">{m.author}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {selectedModel && (
        <ModelModal
          model={selectedModel}
          subtitle={copy.modalSubtitle}
          brandLabel={copy.brandLabel}
          companyAboutLabel={copy.companyAboutLabel}
          companyDescription={getLocalizedCompanyDescription(selectedModel.authorDescription, i18n.language)}
          noDescText={copy.noDesc}
          onClose={() => setSelectedModel(null)}
        />
      )}
    </div>
  );
}
