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
  Check,
  Copy,
  ExternalLink,
  MapPin,
  Search,
  Share2,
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

function ShareBrandModal({
  brand,
  shareUrl,
  copy,
  onClose,
}: {
  brand: BrandDirectoryItem;
  shareUrl: string;
  copy: {
    shareTitle: string;
    shareSubtitle: string;
    shareSocialLabel: string;
    shareLinkLabel: string;
    shareCopyBtn: string;
    shareCopiedBtn: string;
    shareInstagramHint: string;
    shareTextTemplate: string;
  };
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [instagramNotice, setInstagramNotice] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const copyToClipboard = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    } catch {
      return false;
    }
  };

  const handleCopyUrl = async () => {
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleInstagramShare = async () => {
    await copyToClipboard(shareUrl);
    setCopied(true);
    setInstagramNotice(true);
    setTimeout(() => setCopied(false), 2000);
    window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
  };

  const shareText = copy.shareTextTemplate.replace('{{name}}', brand.name);
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);

  const socialOptions = [
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
      bgClass: 'bg-[#25D366]/15 hover:bg-[#25D366]/25 border-[#25D366]/30 text-[#4ADE80]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.02c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.02-1.3-5-4.35-5.15-4.55-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38.2 0 .4 0 .58.01.19.01.44-.07.69.53.26.62.88 2.15.96 2.31.08.15.13.34.03.54-.1.2-.15.34-.3.51-.15.18-.32.39-.45.53-.15.15-.31.32-.13.62.18.3.78 1.29 1.68 2.09 1.16 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.77.83 2.07.98.3.15.5.23.58.35.08.13.08.73-.16 1.41z" />
        </svg>
      ),
    },
    {
      id: 'instagram',
      name: 'Instagram',
      onClick: handleInstagramShare,
      bgClass: 'bg-[#E1306C]/15 hover:bg-[#E1306C]/25 border-[#E1306C]/30 text-[#F472B6]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5zm9.15 1.45a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3zM12 6.85a5.15 5.15 0 1 1 0 10.3 5.15 5.15 0 0 1 0-10.3zm0 1.8a3.35 3.35 0 1 0 0 6.7 3.35 3.35 0 0 0 0-6.7z" />
        </svg>
      ),
    },
    {
      id: 'x',
      name: 'X',
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      bgClass: 'bg-white/10 hover:bg-white/20 border-white/20 text-white',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      bgClass: 'bg-[#0A66C2]/15 hover:bg-[#0A66C2]/25 border-[#0A66C2]/35 text-[#60A5FA]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      ),
    },
    {
      id: 'facebook',
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      bgClass: 'bg-[#1877F2]/15 hover:bg-[#1877F2]/25 border-[#1877F2]/35 text-[#60A5FA]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
        </svg>
      ),
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md max-h-[90vh] flex flex-col bg-[#111115] rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-white/10 bg-white/[0.02] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white shrink-0">
              <Share2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-white font-bold text-sm sm:text-base truncate">{copy.shareTitle}</h3>
              <p className="text-gray-400 text-xs truncate">{brand.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto">
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">{copy.shareSubtitle}</p>

          {/* Social Platforms */}
          <div>
            <span className="block text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-3">
              {copy.shareSocialLabel}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-2">
              {socialOptions.map((item, idx) => {
                const isLastOdd = idx === socialOptions.length - 1;
                const sharedClassName = `flex flex-row sm:flex-col items-center gap-2.5 sm:gap-1.5 px-3.5 py-2.5 sm:py-3 sm:px-1.5 rounded-xl border transition cursor-pointer ${
                  isLastOdd ? 'col-span-2 sm:col-span-1 justify-center' : 'justify-start sm:justify-center'
                } ${item.bgClass}`;

                return item.href ? (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={sharedClassName}
                    title={item.name}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    <span className="text-xs sm:text-[11px] font-medium text-gray-200 whitespace-nowrap sm:truncate sm:max-w-full">
                      {item.name}
                    </span>
                  </a>
                ) : (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className={sharedClassName}
                    title={item.name}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    <span className="text-xs sm:text-[11px] font-medium text-gray-200 whitespace-nowrap sm:truncate sm:max-w-full">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
            {instagramNotice && (
              <p className="mt-2.5 text-xs text-pink-300 bg-pink-500/10 border border-pink-500/20 rounded-xl px-3 py-2">
                {copy.shareInstagramHint}
              </p>
            )}
          </div>

          {/* Page Link & Copy Button */}
          <div className="pt-1 border-t border-white/10">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-gray-400 mt-3 mb-2">
              {copy.shareLinkLabel}
            </label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full sm:flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-gray-200 text-xs font-mono focus:outline-none focus:border-white/30 select-all"
              />
              <button
                type="button"
                onClick={handleCopyUrl}
                className={`w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  copied
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white text-black hover:bg-gray-200'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? copy.shareCopiedBtn : copy.shareCopyBtn}</span>
              </button>
            </div>
          </div>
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
  const [isShareOpen, setIsShareOpen] = useState(false);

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
    shareBtn: isTr ? 'Paylaş' : isDe ? 'Teilen' : 'Share',
    shareTitle: isTr ? 'Firmayı Paylaş' : isDe ? 'Unternehmen teilen' : 'Share Company',
    shareSubtitle: isTr
      ? 'Bu çözüm ortağının 3D model vitrinini sosyal medyada veya doğrudan bağlantı ile paylaşın.'
      : isDe
      ? 'Teilen Sie die 3D-Showcase-Seite dieses Partners über soziale Medien oder per Direktlink.'
      : 'Share this partner showcase page via social media or direct link.',
    shareSocialLabel: isTr ? 'Sosyal Medyada Paylaş' : isDe ? 'In sozialen Medien teilen' : 'Share on Social Media',
    shareLinkLabel: isTr ? 'Sayfa Bağlantısı' : isDe ? 'Seitenlink' : 'Page Link',
    shareCopyBtn: isTr ? 'Kopyala' : isDe ? 'Kopieren' : 'Copy',
    shareCopiedBtn: isTr ? 'Kopyalandı' : isDe ? 'Kopiert' : 'Copied',
    shareInstagramHint: isTr
      ? 'Sayfa bağlantısı panoya kopyalandı! Instagram uygulamanızda veya hikayenizde yapıştırarak paylaşabilirsiniz.'
      : isDe
      ? 'Der Link wurde in die Zwischenablage kopiert! Sie können ihn jetzt in Ihrer Instagram-Story oder Bio teilen.'
      : 'Page link copied to clipboard! Paste it into your Instagram Story, bio, or message.',
    shareTextTemplate: isTr
      ? '{{name}} 3D & AR ürün modellerini 3DStorelink üzerinde inceleyin:'
      : isDe
      ? 'Entdecken Sie die 3D- & AR-Produktmodelle von {{name}} auf 3DStorelink:'
      : 'Explore 3D & AR product models by {{name}} on 3DStorelink:',
  };

  const currentShareUrl =
    typeof window !== 'undefined' ? window.location.href : `https://3dstorelink.com${brandsPath}${slug || ''}`;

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

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsShareOpen(true)}
                    aria-label={copy.shareBtn}
                    title={copy.shareBtn}
                    className="w-10 h-10 sm:w-[42px] sm:h-[42px] rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 hover:border-white/30 text-white flex items-center justify-center transition cursor-pointer shrink-0"
                  >
                    <Share2 className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </button>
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

      {isShareOpen && brand && (
        <ShareBrandModal
          brand={brand}
          shareUrl={currentShareUrl}
          copy={copy}
          onClose={() => setIsShareOpen(false)}
        />
      )}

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
