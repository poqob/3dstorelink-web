import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import { useAuthStore } from '../store/auth';
import Typewriter from '../components/Typewriter';
import LanguageDropdown from '../components/LanguageDropdown';
import { Box, Check, Upload, Image as ImageIcon, AlertCircle, X, User } from 'lucide-react';
import { ARTICLES } from '../data/blogArticles';
import { getArticleSlug } from '../utils/seo';

type FrameTheme = 'compact' | 'transparent' | 'technical';

const getHeroIframeSrc = (slug: string, mode: FrameTheme) => {
  const encSlug = encodeURIComponent(slug);
  const base = `https://view.3dstorelink.com/${encSlug}`;
  if (mode === 'transparent') {
    return `${base}?theme=transparent&showTitle=0&showDimensions=0&enableAR=1&autoRotate=1&autoplay=1&cameraOrbit=0deg%2075deg%20auto&showControls=1&enableDownload=0`;
  }
  if (mode === 'technical') {
    return `${base}?theme=technical&showTitle=0&autoRotate=1&autoplay=1&enableAR=1&cameraOrbit=0deg%2075deg%20auto&showControls=1&enableDownload=0`;
  }
  // compact
  return `${base}?theme=compact&bgColor=111111&showTitle=0&autoRotate=1&autoplay=1&enableAR=1&cameraOrbit=0deg%2075deg%20auto&showControls=1&enableDownload=0`;
};

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': any;
    }
  }
}

const SUPPORTED_FORMATS = ['.glb', '.gltf', '.step', '.stp', '.obj'];
const MAX_MODEL_SIZE = 20 * 1024 * 1024; // 20MB
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;  // 2MB
const MAX_NAME_LEN = 25;

const API_BASE = import.meta.env.VITE_API_URL || 'https://api.3dstorelink.com/api';

const getThumbnailUrl = (thumb?: string) => {
  if (!thumb) return '';
  if (thumb.startsWith('http://') || thumb.startsWith('https://')) return thumb;
  return `${API_BASE}${thumb.startsWith('/') ? '' : '/'}${thumb}`;
};

/* ─── 3D Modal ─────────────────────────────────────────────────────────────── */
function ModelModal({ slug, name, onClose }: { slug: string; name: string; onClose: () => void }) {
  const { t } = useTranslation();
  const embedUrl = `https://view.3dstorelink.com/${slug}?autoRotate=1&bgColor=111111&showControls=1&enableAR=1`;
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" onClick={onClose}>
      <div
        className="relative w-full max-w-4xl bg-[#111] rounded-2xl overflow-hidden shadow-2xl border border-white/10"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <h3 className="text-white font-bold text-lg">{name}</h3>
            <p className="text-gray-400 text-xs mt-0.5 flex items-center gap-1.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
              {t('showcase.ar_ready')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-4 h-4 text-gray-300" />
          </button>
        </div>
        <div className="aspect-video w-full bg-[#0a0a0a]">
          <iframe
            src={embedUrl}
            className="w-full h-full"
            allow="xr-spatial-tracking"
            title={name}
            style={{ border: 'none' }}
          />
        </div>
        <div className="px-6 py-4 flex items-center justify-between bg-[#0d0d0d]">
          <p className="text-gray-500 text-xs">{t('showcase.ar_hint')}</p>
          <a
            href={embedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition"
          >
            {t('showcase.fullscreen')}
          </a>
        </div>
      </div>
    </div>
  );
}

/* ─── Showcase Gallery ──────────────────────────────────────────────────────── */
function ShowcaseGallery() {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<{ slug: string; name: string } | null>(null);
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading } = useQuery({
    queryKey: ['community-models', page, limit],
    queryFn: () => api.get('/v1/models/community/all', { params: { page, limit } }).then(r => r.data),
  });

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    const el = document.getElementById('showcase');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="rounded-2xl bg-white/5 animate-pulse aspect-square" />
        ))}
      </div>
    );
  }

  const models = data?.data || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || Math.ceil(total / limit) || 1;

  if (models.length === 0) {
    return (
      <div className="text-center py-20 border border-dashed border-white/20 rounded-2xl">
        <Box className="w-12 h-12 text-zinc-500 mx-auto mb-3" />
        <p className="text-gray-500">{t('showcase.empty')}</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {models.map((model: any) => (
          <button
            key={model.id}
            onClick={() => setSelected({ slug: model.slug, name: model.name })}
            className="group relative rounded-2xl overflow-hidden border border-white/10 hover:border-white/40 transition-all duration-300 hover:shadow-xl hover:shadow-black/50 hover:-translate-y-1 text-left cursor-pointer"
          >
            <div className="aspect-square bg-gradient-to-br from-gray-900 to-black flex items-center justify-center relative overflow-hidden">
              {model.thumbnail ? (
                <img
                  src={getThumbnailUrl(model.thumbnail)}
                  alt={model.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-zinc-900/60">
                  <Box className="w-12 h-12 text-zinc-600" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                <span className="text-white text-xs font-bold bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="white"><path d="M5 0L9.33 2.5v5L5 10 .67 7.5v-5z"/></svg>
                  {t('showcase.view')}
                </span>
              </div>
            </div>
            <div className="p-3 bg-black/40 backdrop-blur-sm">
              <h3 className="font-semibold text-white text-sm truncate">{model.name}</h3>
              <p className="text-xs text-gray-400 mt-0.5 truncate">@{model.author}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Pagination Controls - Alt Ortada */}
      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-center mt-12 gap-3">
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            {/* Önceki Butonu (Sol Ok) */}
            <button
              onClick={() => handlePageChange(Math.max(1, page - 1))}
              disabled={page === 1}
              className="p-2 sm:px-3.5 sm:py-2 rounded-xl text-sm font-medium border border-white/15 bg-white/5 text-gray-300 hover:text-white hover:border-white/40 hover:bg-white/10 disabled:opacity-25 disabled:cursor-not-allowed transition flex items-center gap-1 cursor-pointer"
              aria-label={t('showcase.prev')}
              title={t('showcase.prev')}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="hidden sm:inline">{t('showcase.prev')}</span>
            </button>

            {/* Sayfa Numaraları */}
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .map((p, idx, arr) => {
                const showEllipsis = idx > 0 && p - arr[idx - 1] > 1;
                return (
                  <div key={p} className="flex items-center gap-1.5 sm:gap-2">
                    {showEllipsis && <span className="px-1 text-gray-600 text-sm select-none">...</span>}
                    <button
                      onClick={() => handlePageChange(p)}
                      className={`min-w-[38px] h-9 sm:min-w-[42px] sm:h-10 rounded-xl text-sm transition flex items-center justify-center cursor-pointer ${
                        page === p
                          ? 'bg-white text-black font-extrabold shadow-lg shadow-white/15'
                          : 'border border-white/15 bg-white/5 text-gray-300 hover:text-white hover:border-white/40 hover:bg-white/10 font-semibold'
                      }`}
                    >
                      {p}
                    </button>
                  </div>
                );
              })}

            {/* Sonraki Butonu (Sağ Ok) */}
            <button
              onClick={() => handlePageChange(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              className="p-2 sm:px-3.5 sm:py-2 rounded-xl text-sm font-medium border border-white/15 bg-white/5 text-gray-300 hover:text-white hover:border-white/40 hover:bg-white/10 disabled:opacity-25 disabled:cursor-not-allowed transition flex items-center gap-1 cursor-pointer"
              aria-label={t('showcase.next')}
              title={t('showcase.next')}
            >
              <span className="hidden sm:inline">{t('showcase.next')}</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {total > 0 && (
            <p className="text-xs text-gray-500 font-medium">
              {t('showcase.page_info', { page, totalPages, total })}
            </p>
          )}
        </div>
      )}

      {selected && (
        <ModelModal slug={selected.slug} name={selected.name} onClose={() => setSelected(null)} />
      )}
    </>
  );
}

/* ─── Guest Upload Form ─────────────────────────────────────────────────────── */
function GuestUploadForm() {
  const { t } = useTranslation();
  const [step, setStep] = useState<1 | 2>(1);
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLInputElement>(null);

  const validateAndSetFile = (f: File | null) => {
    if (!f) return;
    const ext = '.' + f.name.split('.').pop()?.toLowerCase();
    if (!SUPPORTED_FORMATS.includes(ext)) {
      setError(`${t('upload.err_format')} ${ext}.`);
      return;
    }
    if (f.size > MAX_MODEL_SIZE) {
      setError(t('upload.err_file_size'));
      return;
    }
    setFile(f);
    setError('');
  };

  const validateAndSetImage = (f: File | null) => {
    if (!f) return;
    const ext = f.name.split('.').pop()?.toLowerCase();
    if (!['jpg', 'jpeg', 'png'].includes(ext || '')) {
      setError(t('upload.err_img_format'));
      return;
    }
    if (f.size > MAX_IMAGE_SIZE) {
      setError(t('upload.err_img_size'));
      return;
    }
    setImage(f);
    setError('');
  };

  const handleNext = () => {
    if (!fullName.trim()) { setError(t('upload.err_required_name')); return; }
    if (!company.trim()) { setError(t('upload.err_required_company')); return; }
    if (!phone.trim()) { setError(t('upload.err_required_phone')); return; }
    if (!email.trim()) { setError(t('upload.err_required_email')); return; }
    setError('');
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      handleNext();
      return;
    }

    if (!name.trim()) { setError(t('upload.err_required_model_name')); return; }
    if (!file) { setError(t('upload.err_required_file')); return; }
    if (!image) { setError(t('upload.err_required_image')); return; }

    setLoading(true);
    setError('');
    const fd = new FormData();
    fd.append('file', file);
    fd.append('image', image);
    fd.append('name', name.trim().substring(0, MAX_NAME_LEN));
    fd.append('email', email.trim());
    fd.append('fullName', fullName.trim());
    fd.append('company', company.trim());
    fd.append('phone', phone.trim());

    try {
      await api.post('/v1/models/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || t('upload.err_generic'));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-12 px-6">
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-emerald-400" />
        </div>
        <h3 className="text-white text-xl font-bold mb-2">{t('upload.success_title')}</h3>
        <p className="text-gray-400 text-sm max-w-sm mx-auto">
          {t('upload.success_desc')}{' '}
          <a href="mailto:info@3dstorelink.com" className="text-white underline underline-offset-2">info@3dstorelink.com</a>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {step === 1 && (
        <div className="space-y-4 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-widest">
                {t('upload.full_name_lbl')}
              </label>
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder={t('upload.full_name_ph')}
                required
                className="w-full bg-white/5 border border-white/15 text-white placeholder-gray-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-white/40 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-widest">
                {t('upload.company_lbl')}
              </label>
              <input
                type="text"
                value={company}
                onChange={e => setCompany(e.target.value)}
                placeholder={t('upload.company_ph')}
                required
                className="w-full bg-white/5 border border-white/15 text-white placeholder-gray-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-white/40 transition"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-widest">
                {t('upload.phone_lbl')}
              </label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder={t('upload.phone_ph')}
                required
                className="w-full bg-white/5 border border-white/15 text-white placeholder-gray-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-white/40 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-widest">
                {t('upload.email_lbl')}
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={t('upload.email_ph')}
                required
                className="w-full bg-white/5 border border-white/15 text-white placeholder-gray-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-white/40 transition"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleNext}
              className="bg-white text-black hover:bg-gray-200 font-bold py-3 px-8 rounded-xl transition shadow-[0_0_20px_rgba(255,255,255,0.2)] text-sm uppercase tracking-wider"
            >
              {t('upload.btn_next')}
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4 animate-fade-in">
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-widest">
              {t('upload.name_lbl')} <span className="text-gray-600 font-normal normal-case">{t('upload.name_hint')}</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value.substring(0, MAX_NAME_LEN))}
              placeholder={t('upload.name_ph')}
              maxLength={MAX_NAME_LEN}
              required
              className="w-full bg-white/5 border border-white/15 text-white placeholder-gray-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-white/40 transition"
            />
            <p className="text-right text-xs text-gray-600 mt-1">{name.length}/{MAX_NAME_LEN}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-widest">
                {t('upload.file_lbl')} <span className="text-gray-600 font-normal normal-case">{t('upload.file_hint')}</span>
              </label>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className={`w-full border-2 border-dashed rounded-xl px-4 py-5 text-center transition cursor-pointer ${
                  file ? 'border-white/40 bg-white/5' : 'border-white/15 hover:border-white/30'
                }`}
              >
                {file ? (
                  <div>
                    <p className="text-white text-sm font-semibold truncate">{file.name}</p>
                    <p className="text-gray-500 text-xs mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-6 h-6 text-zinc-400 mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">{t('upload.file_sel')}</p>
                    <p className="text-gray-600 text-xs mt-1">{SUPPORTED_FORMATS.join(' · ')}</p>
                  </div>
                )}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".glb,.gltf,.step,.stp,.obj"
                className="hidden"
                onChange={e => validateAndSetFile(e.target.files?.[0] || null)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-widest">
                {t('upload.img_lbl')} <span className="text-gray-600 font-normal normal-case">{t('upload.img_hint')}</span>
              </label>
              <button
                type="button"
                onClick={() => imgRef.current?.click()}
                className={`w-full border-2 border-dashed rounded-xl px-4 py-5 text-center transition cursor-pointer overflow-hidden relative ${
                  image ? 'border-white/40 bg-white/5' : 'border-white/15 hover:border-white/30'
                }`}
              >
                {image ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={URL.createObjectURL(image)}
                      className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                      alt="preview"
                    />
                    <div className="text-left min-w-0">
                      <p className="text-white text-sm font-semibold truncate">{image.name}</p>
                      <p className="text-gray-500 text-xs">{(image.size / 1024).toFixed(0)} KB</p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <ImageIcon className="w-6 h-6 text-zinc-400 mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">{t('upload.img_sel')}</p>
                    <p className="text-gray-600 text-xs mt-1">JPG · JPEG · PNG</p>
                  </div>
                )}
              </button>
              <input
                ref={imgRef}
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                className="hidden"
                onChange={e => validateAndSetImage(e.target.files?.[0] || null)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-gray-400 hover:text-white transition text-sm uppercase tracking-wider font-semibold"
            >
              {t('upload.btn_back')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`bg-white text-black hover:bg-gray-200 font-bold py-3 px-8 rounded-xl transition shadow-[0_0_20px_rgba(255,255,255,0.2)] text-sm uppercase tracking-wider flex items-center justify-center min-w-[140px] ${
                loading ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              ) : (
                t('upload.submit')
              )}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
          <div>
            {error}
            {' '}{t('upload.err_contact')}{' '}
            <a href="mailto:info@3dstorelink.com" className="underline underline-offset-2 text-red-300">info@3dstorelink.com</a>
          </div>
        </div>
      )}
    </form>
  );
}

/* ─── Landing Page ──────────────────────────────────────────────────────────── */
export default function Landing() {
  const { t, i18n } = useTranslation();
  const { token } = useAuthStore();

  const isTr = !i18n.language || i18n.language.startsWith('tr');
  const isDe = i18n.language?.startsWith('de');
  const homePath = isTr ? '/' : isDe ? '/de/' : '/en/';
  const blogPath = isTr ? '/blog/' : isDe ? '/de/blog/' : '/en/blog/';
  const comparePath = isTr ? '/karsilastirma/' : isDe ? '/de/vergleich/' : '/en/compare/';
  const glossaryPath = isTr ? '/sozluk/' : isDe ? '/de/glossar/' : '/en/glossary/';

  const showcaseRef = useRef<HTMLDivElement>(null);
  const comparisonRef = useRef<HTMLDivElement>(null);
  const faqRef = useRef<HTMLDivElement>(null);
  const uploadRef = useRef<HTMLDivElement>(null);
  const [activeEmbed, setActiveEmbed] = useState(-1);
  const [frameTheme, setFrameTheme] = useState<FrameTheme>('compact');

  const { data: heroData, isLoading: _isLoadingHero } = useQuery({
    queryKey: ['hero-models'],
    queryFn: () => api.get('/v1/models/community/all').then(r => r.data?.data || []),
  });
  
  const heroEmbeds = heroData?.length > 0 ? heroData : [
    { slug: 'default-key', label: 'Model' }
  ];

  useEffect(() => {
    if (heroData && heroData.length > 0 && activeEmbed === -1) {
      setActiveEmbed(Math.floor(Math.random() * heroData.length));
    }
  }, [heroData, activeEmbed]);

  const currentEmbed = heroEmbeds[activeEmbed === -1 ? 0 : activeEmbed] || heroEmbeds[0];
  const currentLang = isDe ? 'de' : isTr ? 'tr' : 'en';

  const scrollTo = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const landingJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': 'https://3dstorelink.com/#website',
        url: 'https://3dstorelink.com',
        name: '3D StoreLink',
        inLanguage: currentLang,
      },
      {
        '@type': 'SoftwareApplication',
        '@id': 'https://3dstorelink.com/#software',
        name: '3D StoreLink',
        url: `https://3dstorelink.com${homePath}`,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'All',
        description: isTr
          ? 'CAD ve 3D modellerinizi optimize Web GLB formatına dönüştüren, web sitelerinize tek tıkla 3D & AR entegrasyonu sağlayan dağıtım platformu.'
          : isDe
          ? 'Konvertieren Sie CAD-Modelle in optimierte Web-GLB-Formate. Einzeilige 3D- & AR-Einbettung für jeden Online-Shop.'
          : 'Transform CAD and 3D models into optimized Web GLB assets. Single-line 3D & native mobile AR embed for e-commerce.',
      },
      {
        '@type': 'Organization',
        '@id': 'https://3dstorelink.com/#organization',
        name: '3D StoreLink',
        url: `https://3dstorelink.com${homePath}`,
        logo: 'https://3dstorelink.com/brand.png',
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      {/* Structured Data (JSON-LD) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(landingJsonLd) }} />

      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-black/60 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2">
          <div className="flex items-center shrink-0">
            <Link to={homePath} className="hover:opacity-90 transition flex items-center">
              <img src="/brand-dark-theme.webp" alt="3D Store" className="h-10 sm:h-14 lg:h-16 w-auto" />
            </Link>
          </div>
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Link
              to={isTr ? '/modeller/' : isDe ? '/de/modelle/' : '/en/models/'}
              className="text-gray-200 hover:text-white text-xs sm:text-sm font-medium transition whitespace-nowrap px-2.5 py-1.5 sm:p-0 rounded-lg sm:rounded-none bg-white/5 sm:bg-transparent border border-white/10 sm:border-0"
            >
              {isTr ? 'Modeller' : isDe ? 'Modelle' : 'Models'}
            </Link>
            <Link
              to={isTr ? '/markalar/' : isDe ? '/de/marken/' : '/en/brands/'}
              className="text-gray-200 hover:text-white text-xs sm:text-sm font-medium transition whitespace-nowrap px-2.5 py-1.5 sm:p-0 rounded-lg sm:rounded-none bg-white/5 sm:bg-transparent border border-white/10 sm:border-0"
            >
              {isTr ? 'Çözüm Ortaklarımız' : isDe ? 'Partner' : 'Partners'}
            </Link>
            <Link
              to={blogPath}
              className="text-gray-400 hover:text-white text-sm font-medium transition hidden lg:block"
            >
              Blog
            </Link>
            <button
              onClick={() => scrollTo(showcaseRef)}
              className="text-gray-400 hover:text-white text-sm font-medium transition hidden sm:block"
            >
              {t('nav.showcase')}
            </button>
            <button
              onClick={() => scrollTo(comparisonRef)}
              className="text-gray-400 hover:text-white text-sm font-medium transition hidden md:block"
            >
              {t('nav.comparison')}
            </button>
            <button
              onClick={() => scrollTo(faqRef)}
              className="text-gray-400 hover:text-white text-sm font-medium transition hidden md:block"
            >
              {t('nav.faq')}
            </button>
            <button
              onClick={() => scrollTo(uploadRef)}
              className="text-gray-400 hover:text-white text-sm font-medium transition hidden sm:block"
            >
              {t('nav.upload')}
            </button>
            {/* Mobile Login Icon Button (matches LanguageDropdown exactly) */}
            <a
              href={token ? 'https://dash.3dstorelink.com/dashboard' : 'https://dash.3dstorelink.com/login'}
              aria-label={token ? t('nav.dashboard') : t('nav.login')}
              title={token ? t('nav.dashboard') : t('nav.login')}
              className="sm:hidden w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 hover:border-white/20 transition cursor-pointer flex items-center justify-center focus:outline-none shadow-xs group"
            >
              <User className="w-4 h-4 text-gray-300 group-hover:text-white transition-colors" />
            </a>

            {/* Desktop Full Login / Dashboard Button */}
            <a
              href={token ? 'https://dash.3dstorelink.com/dashboard' : 'https://dash.3dstorelink.com/login'}
              className="hidden sm:inline-flex items-center justify-center bg-white text-black px-4 py-2 text-sm font-bold rounded-lg hover:bg-gray-200 transition"
            >
              {token ? t('nav.dashboard') : t('nav.login')}
            </a>
            <LanguageDropdown />
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="min-h-screen flex flex-col lg:flex-row relative overflow-hidden pt-16 lg:pt-20">
        {/* Left content */}
        <div className="flex-1 flex flex-col justify-center px-4 sm:px-12 lg:px-16 xl:px-24 py-12 lg:py-0 relative z-10 w-full lg:w-1/2">
          <div className="max-w-lg mx-auto lg:mx-0 text-center lg:text-left">
            <Typewriter text1={t('hero.title1')} text2={t('hero.title2')} />
            <p className="text-gray-400 text-base sm:text-lg leading-relaxed mb-8">
              {t('hero.desc')}
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap justify-center lg:justify-start gap-3">
              <button
                onClick={() => scrollTo(showcaseRef)}
                className="w-full sm:w-auto bg-white text-black px-7 py-3.5 font-bold rounded-xl hover:bg-gray-100 transition"
              >
                {t('hero.btn_showcase')}
              </button>
              <button
                onClick={() => scrollTo(uploadRef)}
                className="w-full sm:w-auto border border-white/20 text-white px-7 py-3.5 font-bold rounded-xl hover:bg-white/5 transition"
              >
                {t('hero.btn_upload')}
              </button>
            </div>
          </div>
        </div>

        {/* Right: 3D Embed */}
        <div className="flex-1 w-full lg:w-1/2 flex flex-col p-4 sm:p-8 lg:p-12 mt-8 lg:mt-0 min-h-[500px] sm:min-h-[600px] lg:min-h-[700px]">
          <div
            className={`w-full flex-1 rounded-3xl overflow-hidden relative transition-all duration-300 ${
              frameTheme === 'compact'
                ? 'border border-white/10 bg-[#111] shadow-2xl'
                : frameTheme === 'transparent'
                ? 'border-0 bg-transparent shadow-none'
                : 'border border-sky-500/30 bg-[#0b0f19] shadow-[0_0_30px_rgba(56,189,248,0.12)]'
            }`}
          >
            {_isLoadingHero || !currentEmbed || currentEmbed.slug === 'default-key' ? (
              <div className="w-full h-full absolute inset-0 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : (
              <iframe
                key={`${currentEmbed.slug}-${frameTheme}`}
                src={getHeroIframeSrc(currentEmbed.slug, frameTheme)}
                className="w-full h-full absolute inset-0 border-none"
                allow="xr-spatial-tracking"
                allowTransparency={true}
                title={currentEmbed.name || currentEmbed.label || '3D Model'}
              />
            )}
          </div>

          {/* Frame Theme Switcher (3 Round Icon Buttons) */}
          <div className="flex items-center justify-center gap-3 mt-4">
            {/* 1. Compact / Standart */}
            <button
              type="button"
              onClick={() => setFrameTheme('compact')}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 relative group cursor-pointer focus:outline-none ${
                frameTheme === 'compact'
                  ? 'bg-white text-black ring-2 ring-white/60 scale-110 shadow-lg shadow-white/20'
                  : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 hover:border-white/20 hover:scale-105'
              }`}
              title={t('hero.frame_compact')}
              aria-label={t('hero.frame_compact')}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <line x1="3" y1="8" x2="21" y2="8" strokeWidth="1.5" />
              </svg>
              <span className="absolute -top-8 px-2 py-0.5 rounded text-[11px] font-medium bg-gray-900 border border-gray-700 text-gray-200 pointer-events-none opacity-0 group-hover:opacity-100 transition whitespace-nowrap shadow-md z-30">
                {t('hero.frame_compact')}
              </span>
            </button>

            {/* 2. Transparent / Şeffaf */}
            <button
              type="button"
              onClick={() => setFrameTheme('transparent')}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 relative group cursor-pointer focus:outline-none ${
                frameTheme === 'transparent'
                  ? 'bg-purple-600 text-white ring-2 ring-purple-400/60 scale-110 shadow-lg shadow-purple-500/30'
                  : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 hover:border-white/20 hover:scale-105'
              }`}
              title={t('hero.frame_transparent')}
              aria-label={t('hero.frame_transparent')}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="3" strokeDasharray="4 3" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span className="absolute -top-8 px-2 py-0.5 rounded text-[11px] font-medium bg-gray-900 border border-gray-700 text-gray-200 pointer-events-none opacity-0 group-hover:opacity-100 transition whitespace-nowrap shadow-md z-30">
                {t('hero.frame_transparent')}
              </span>
            </button>

            {/* 3. Technical / CAD */}
            <button
              type="button"
              onClick={() => setFrameTheme('technical')}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 relative group cursor-pointer focus:outline-none ${
                frameTheme === 'technical'
                  ? 'bg-sky-500 text-black ring-2 ring-sky-300/80 scale-110 shadow-lg shadow-sky-500/30 font-bold'
                  : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 hover:border-white/20 hover:scale-105'
              }`}
              title={t('hero.frame_technical')}
              aria-label={t('hero.frame_technical')}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h4M4 4v4m16-4h-4m4 0v4M4 20h4m-4 0v-4m16 4h-4m4 0v-4" strokeLinecap="round" />
                <line x1="12" y1="8" x2="12" y2="16" strokeDasharray="2 2" strokeWidth="1.5" />
                <line x1="8" y1="12" x2="16" y2="12" strokeDasharray="2 2" strokeWidth="1.5" />
              </svg>
              <span className="absolute -top-8 px-2 py-0.5 rounded text-[11px] font-medium bg-gray-900 border border-gray-700 text-gray-200 pointer-events-none opacity-0 group-hover:opacity-100 transition whitespace-nowrap shadow-md z-30">
                {t('hero.frame_technical')}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* ── Features & Technical Benchmarks ── */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Box 1 */}
            <div className="p-7 rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition-all flex flex-col justify-between group shadow-sm hover:border-white/20">
              <div>
                <div className="flex items-center justify-between gap-3 mb-6">
                  <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-zinc-300 font-semibold">
                    {t('features.f1_badge')}
                  </span>
                  <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-white group-hover:text-zinc-200 transition">
                    {t('features.f1_stat')}
                  </span>
                </div>
                <h3 className="font-bold text-lg text-white mb-2.5 leading-snug">
                  {t('features.f1_title')}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed mb-6">
                  {t('features.f1_desc')}
                </p>
              </div>

              <div className="pt-5 border-t border-white/5 space-y-2.5 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-sans">{t('features.f1_m1_label')}</span>
                  <span className="text-zinc-200 font-semibold">{t('features.f1_m1_val')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-sans">{t('features.f1_m2_label')}</span>
                  <span className="text-zinc-200 font-semibold">{t('features.f1_m2_val')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-sans">{t('features.f1_m3_label')}</span>
                  <span className="text-zinc-300 font-sans text-right truncate ml-2">{t('features.f1_m3_val')}</span>
                </div>
              </div>
            </div>

            {/* Box 2 */}
            <div className="p-7 rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition-all flex flex-col justify-between group shadow-sm hover:border-white/20">
              <div>
                <div className="flex items-center justify-between gap-3 mb-6">
                  <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-zinc-300 font-semibold">
                    {t('features.f2_badge')}
                  </span>
                  <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-white group-hover:text-zinc-200 transition">
                    {t('features.f2_stat')}
                  </span>
                </div>
                <h3 className="font-bold text-lg text-white mb-2.5 leading-snug">
                  {t('features.f2_title')}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed mb-6">
                  {t('features.f2_desc')}
                </p>
              </div>

              <div className="pt-5 border-t border-white/5 space-y-2.5 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-sans">{t('features.f2_m1_label')}</span>
                  <span className="text-emerald-400 font-semibold">{t('features.f2_m1_val')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-sans">{t('features.f2_m2_label')}</span>
                  <span className="text-zinc-200 font-semibold">{t('features.f2_m2_val')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-sans">{t('features.f2_m3_label')}</span>
                  <span className="text-zinc-300 font-sans text-right truncate ml-2">{t('features.f2_m3_val')}</span>
                </div>
              </div>
            </div>

            {/* Box 3 */}
            <div className="p-7 rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition-all flex flex-col justify-between group shadow-sm hover:border-white/20">
              <div>
                <div className="flex items-center justify-between gap-3 mb-6">
                  <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-zinc-300 font-semibold">
                    {t('features.f3_badge')}
                  </span>
                  <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-white group-hover:text-zinc-200 transition">
                    {t('features.f3_stat')}
                  </span>
                </div>
                <h3 className="font-bold text-lg text-white mb-2.5 leading-snug">
                  {t('features.f3_title')}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed mb-6">
                  {t('features.f3_desc')}
                </p>
              </div>

              <div className="pt-5 border-t border-white/5 space-y-2.5 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-sans">{t('features.f3_m1_label')}</span>
                  <span className="text-zinc-200 font-semibold">{t('features.f3_m1_val')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-sans">{t('features.f3_m2_label')}</span>
                  <span className="text-emerald-400 font-semibold">{t('features.f3_m2_val')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-sans">{t('features.f3_m3_label')}</span>
                  <span className="text-zinc-300 font-sans text-right truncate ml-2">{t('features.f3_m3_val')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Showcase ── */}
      <section ref={showcaseRef} id="showcase" className="py-24 px-6 border-t border-white/5 scroll-mt-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-600 mb-2">{t('showcase.tag')}</p>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
                {t('showcase.title1')}
                <span className="text-gray-600"> {t('showcase.title2')}</span>
              </h2>
              <p className="text-gray-500 mt-2 text-sm">{t('showcase.desc')}</p>
            </div>
            <button
              onClick={() => scrollTo(uploadRef)}
              className="self-start sm:self-auto text-sm text-gray-400 border border-white/15 hover:border-white/40 px-4 py-2 rounded-xl transition"
            >
              {t('showcase.btn_add')}
            </button>
          </div>
          <ShowcaseGallery />
        </div>
      </section>

      {/* ── Comparison Matrix (GEO & Conversion) ── */}
      <section ref={comparisonRef} id="comparison" className="py-24 px-6 border-t border-white/5 scroll-mt-16 bg-white/[0.01]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-xs uppercase tracking-widest text-zinc-400 font-mono font-bold mb-2">{t('comparison.tag')}</p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
              {t('comparison.title1')}
              <span className="text-gray-500"> {t('comparison.title2')}</span>
            </h2>
            <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
              {t('comparison.desc')}
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0a0a0c] shadow-2xl">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.04]">
                  <th className="py-4 px-6 font-semibold text-gray-300 w-1/3">{t('comparison.col_metric')}</th>
                  <th className="py-4 px-6 font-semibold text-gray-400 w-1/3">{t('comparison.col_traditional')}</th>
                  <th className="py-4 px-6 font-bold text-white bg-gradient-to-b from-white/[0.12] to-white/[0.04] border-x border-white/20 w-1/3 shadow-inner">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-zinc-200 animate-pulse shadow-[0_0_6px_rgba(255,255,255,0.8)]" />
                      <span>{t('comparison.col_3dstorelink')}</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[
                  { title: t('comparison.row1_title'), trad: t('comparison.row1_trad'), store: t('comparison.row1_3d'), highlight: true },
                  { title: t('comparison.row2_title'), trad: t('comparison.row2_trad'), store: t('comparison.row2_3d'), highlight: true },
                  { title: t('comparison.row3_title'), trad: t('comparison.row3_trad'), store: t('comparison.row3_3d'), highlight: true },
                  { title: t('comparison.row4_title'), trad: t('comparison.row4_trad'), store: t('comparison.row4_3d'), highlight: false },
                  { title: t('comparison.row5_title'), trad: t('comparison.row5_trad'), store: t('comparison.row5_3d'), highlight: false },
                  { title: t('comparison.row6_title'), trad: t('comparison.row6_trad'), store: t('comparison.row6_3d'), highlight: false },
                ].map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02] transition">
                    <td className="py-4 px-6 font-medium text-white">{row.title}</td>
                    <td className="py-4 px-6 text-gray-400">{row.trad}</td>
                    <td className={`py-4 px-6 border-x border-white/15 bg-white/[0.03] ${row.highlight ? 'text-zinc-100 font-semibold' : 'text-gray-300'}`}>
                      {row.store}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── Engineering Guides & Blog Section ── */}
      <section className="py-24 px-6 border-t border-white/5 bg-white/[0.005]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-zinc-400 font-mono font-bold mb-2">
                {isTr ? 'MÜHENDİSLİK REHBERLERİ & SEKTÖR RAPORLARI' : isDe ? 'ENGINEERING-LEITFÄDEN & BRANCHENBERICHTE' : 'ENGINEERING GUIDES & BENCHMARKS'}
              </p>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                {isTr ? 'Web 3D, CAD ve AR' : isDe ? 'Web-3D, CAD und AR' : 'Web 3D, CAD & AR'}
                <span className="text-gray-500"> {isTr ? 'Uzmanlık Merkezi' : isDe ? 'Wissenszentrum' : 'Knowledge Hub'}</span>
              </h2>
            </div>
            <Link
              to={blogPath}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-zinc-300 transition group"
            >
              <span>{isTr ? 'Tüm Makaleleri Oku' : isDe ? 'Alle Artikel lesen' : 'Browse All Guides'}</span>
              <span className="group-hover:translate-x-1 transition-transform" aria-hidden="true">&rarr;</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              ARTICLES.find(a => a.slug === 'endustriyel-b2b-makine-dijital-3d-yedek-parca-katalogu'),
              ARTICLES[0],
              ARTICLES.find(a => a.slug === 'endustriyel-cad-stp-step-webgl-draco-optimizasyon-rehberi'),
            ].filter(Boolean).map((art) => {
              if (!art) return null;
              const artLang = isTr ? 'tr' : isDe ? 'de' : 'en';
              const slug = getArticleSlug(art, artLang);
              const artUrl = isTr ? `/blog/${slug}/` : isDe ? `/de/blog/${slug}/` : `/en/blog/${slug}/`;
              return (
                <Link
                  key={art.slug}
                  to={artUrl}
                  className="group flex flex-col justify-between p-7 rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/25 transition-all duration-300 shadow-sm hover:shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-gray-400 mb-3.5 font-mono">
                      <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-gray-300 font-medium">
                        {art.category[artLang]}
                      </span>
                      <span>{art.readTime[artLang]}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-2 mb-2.5 leading-snug">
                      {art.title[artLang]}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-400 line-clamp-3 leading-relaxed mb-5">
                      {art.desc[artLang]}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-zinc-300 group-hover:text-white pt-3 border-t border-white/5">
                    <span>{isTr ? 'Rehberi İncele' : isDe ? 'Leitfaden lesen' : 'Read Guide'}</span>
                    <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FAQ Section (GEO & Rich Results) ── */}
      <section ref={faqRef} id="faq" className="py-24 px-6 border-t border-white/5 scroll-mt-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs uppercase tracking-widest text-zinc-400 font-mono font-bold mb-2">{t('faq.tag')}</p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-3">
              {t('faq.title1')}
              <span className="text-gray-500"> {t('faq.title2')}</span>
            </h2>
            <p className="text-gray-400 text-sm max-w-lg mx-auto">
              {t('faq.desc')}
            </p>
          </div>

          <div className="space-y-4">
            {[
              { q: t('faq.q1'), a: t('faq.a1') },
              { q: t('faq.q2'), a: t('faq.a2') },
              { q: t('faq.q3'), a: t('faq.a3') },
              { q: t('faq.q4'), a: t('faq.a4') },
              { q: t('faq.q5'), a: t('faq.a5') },
            ].map((faq, idx) => (
              <details
                key={idx}
                className="group border border-white/10 rounded-2xl bg-white/[0.02] hover:border-white/20 transition overflow-hidden"
              >
                <summary className="flex items-center justify-between p-6 cursor-pointer list-none select-none font-semibold text-white hover:text-zinc-200 transition">
                  <span className="pr-4">{faq.q}</span>
                  <span className="text-gray-500 group-open:rotate-180 transition-transform duration-200 shrink-0">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                </summary>
                <div className="px-6 pb-6 text-gray-400 text-sm leading-relaxed border-t border-white/5 pt-4">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── Guest Upload ── */}
      <section ref={uploadRef} id="upload" className="py-24 px-6 border-t border-white/5 scroll-mt-16">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-widest text-gray-600 mb-2">{t('upload.tag')}</p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-3">
              {t('upload.title1')}
              <span className="text-gray-600"> {t('upload.title2')}</span>
            </h2>
            <p className="text-gray-500 text-sm max-w-md mx-auto">
              {t('upload.desc')}<br/>
              {t('upload.contact_hint')}{' '}
              <a href="mailto:info@3dstorelink.com" className="text-white underline underline-offset-2">info@3dstorelink.com</a>
            </p>
          </div>

          {/* Format info */}
          <div className="flex flex-wrap gap-2 justify-center mb-8">
            {SUPPORTED_FORMATS.map(f => (
              <span key={f} className="text-xs bg-white/5 border border-white/10 text-gray-400 px-3 py-1 rounded-full">{f}</span>
            ))}
            <span className="text-xs bg-white/5 border border-white/10 text-gray-500 px-3 py-1 rounded-full">{t('upload.format_model')}</span>
            <span className="text-xs bg-white/5 border border-white/10 text-gray-500 px-3 py-1 rounded-full">{t('upload.format_img')}</span>
          </div>

          <div className="bg-white/3 border border-white/10 rounded-2xl p-6 sm:p-8">
            <GuestUploadForm />
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-gray-600 text-xs">
          <div className="flex items-center gap-2">
            <img src="/icon.webp" alt="Logo" className="w-5 h-5 opacity-50" />
            <span>3D StoreLink</span>
          </div>
          <div className="flex items-center gap-6 flex-wrap justify-center">
            <Link to={blogPath} className="hover:text-white transition font-medium">
              Blog
            </Link>
            <Link to={comparePath} className="hover:text-white transition font-medium">
              {t('nav.comparison')}
            </Link>
            <Link to={glossaryPath} className="hover:text-white transition font-medium">
              {t('nav.glossary')}
            </Link>
            <button onClick={() => scrollTo(faqRef)} className="hover:text-white transition font-medium">
              {t('nav.faq')}
            </button>
            <a href="mailto:info@3dstorelink.com" className="hover:text-white transition">info@3dstorelink.com</a>
            <a
              href="https://www.instagram.com/3dstorelink/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition flex items-center gap-1.5"
              aria-label="Instagram"
              title="Instagram: @3dstorelink"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
              <span>Instagram</span>
            </a>
            <a
              href="https://www.linkedin.com/company/3dstorelink/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition flex items-center gap-1.5"
              aria-label="LinkedIn"
              title="LinkedIn: 3D StoreLink"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect width="4" height="12" x="2" y="9" />
                <circle cx="4" cy="4" r="2" />
              </svg>
              <span>LinkedIn</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
