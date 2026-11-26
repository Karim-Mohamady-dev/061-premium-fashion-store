import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bag,
  CheckCircle,
  CoatHanger,
  Dress,
  Handbag,
  Heart,
  MagnifyingGlass,
  Minus,
  Plus,
  ShirtFolded,
  ShoppingBag,
  TShirt,
  Trash,
  Watch,
  X,
} from '@phosphor-icons/react';
import { DICTS, getString } from './lib/i18n';
import type { Dict, Lang } from './lib/i18n';
import { FREE_SHIPPING_THRESHOLD, PRODUCTS, formatPrice } from './lib/products';
import type { CartItem, Category, Product } from './lib/products';

type View = 'shop' | 'wishlist' | 'checkout';
type SortKey = 'featured' | 'priceAsc' | 'priceDesc' | 'name';

const CATEGORIES: Category[] = ['coats', 'dresses', 'knitwear', 'accessories'];
const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable, state still works in memory
  }
}

function productIcon(product: Product) {
  const cls = 'h-16 w-16 text-[#181818]';
  if (product.icon === 'coat') return <CoatHanger className={cls} weight="light" aria-hidden="true" />;
  if (product.icon === 'dress') return <Dress className={cls} weight="light" aria-hidden="true" />;
  if (product.icon === 'bag') return <Handbag className={cls} weight="light" aria-hidden="true" />;
  if (product.icon === 'scarf') return <ShirtFolded className={cls} weight="light" aria-hidden="true" />;
  if (product.icon === 'watch') return <Watch className={cls} weight="light" aria-hidden="true" />;
  return <TShirt className={cls} weight="light" aria-hidden="true" />;
}

function ProductVisual({ product, label }: { product: Product; label: string }) {
  return (
    <div
      className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-4 rounded-2xl"
      style={{ backgroundColor: product.panel }}
      role="img"
      aria-label={label}
    >
      {productIcon(product)}
      <span className="title-1 font-semibold tracking-wide text-[#181818]">{product.monogram}</span>
      <span className="caption-4 uppercase text-[#181818]/60">Vela</span>
    </div>
  );
}

function StockBadge({ product, t }: { product: Product; t: (k: string) => string }) {
  if (product.stock === 'out') {
    return (
      <span className="caption-4 rounded-full bg-[#181818] px-3 py-2 text-white">{t('product.outOfStock')}</span>
    );
  }
  if (product.stock === 'low') {
    return (
      <span className="caption-4 rounded-full bg-[#F5F5F5] px-3 py-2 text-[#181818] ring-1 ring-[#E3E3E3]">
        {t('product.lowStock')}
      </span>
    );
  }
  return (
    <span className="caption-4 rounded-full bg-[#F5F5F5] px-3 py-2 text-[#181818] ring-1 ring-[#E3E3E3]">
      {t('product.inStock')}
    </span>
  );
}

function TaglineReveal({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const words = text.split(' ');
  return (
    <p ref={ref} className="heading-3 mx-auto max-w-[680px] text-center" aria-label={text}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="motion-base inline-block transition-opacity"
          style={{
            opacity: visible ? 1 : 0.3,
            transitionDelay: visible ? `${Math.min(i * 60, 600)}ms` : '0ms',
          }}
        >
          {word}
          {'\u00A0'}
        </span>
      ))}
    </p>
  );
}

interface FormState {
  name: string;
  email: string;
  address: string;
  city: string;
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => load<Lang>('vela-lang', 'en'));
  const [view, setView] = useState<View>('shop');
  const [cart, setCart] = useState<CartItem[]>(() => load<CartItem[]>('vela-cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() => load<string[]>('vela-wishlist', []));
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | Category>('all');
  const [sort, setSort] = useState<SortKey>('featured');
  const [sizeFilter, setSizeFilter] = useState('all');
  const [selected, setSelected] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [legal, setLegal] = useState<'privacy' | 'terms' | null>(null);
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [orderNumber, setOrderNumber] = useState('');
  const [orderTotal, setOrderTotal] = useState(0);
  const [form, setForm] = useState<FormState>({ name: '', email: '', address: '', city: '' });
  const [errors, setErrors] = useState<Partial<FormState>>({});

  const dict: Dict = DICTS[lang];
  const t = (key: string) => getString(dict, key);
  const productName = (id: string) => getString(dict, `products.${id}.name`);
  const productDesc = (id: string) => getString(dict, `products.${id}.desc`);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    save('vela-lang', lang);
  }, [lang]);

  useEffect(() => {
    save('vela-cart', cart);
  }, [cart]);

  useEffect(() => {
    save('vela-wishlist', wishlist);
  }, [wishlist]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => {
    const product = PRODUCTS.find((p) => p.id === item.productId);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 9.8;
  const total = subtotal + shipping;

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (sizeFilter !== 'all' && !p.sizes.includes(sizeFilter)) return false;
      if (query) {
        const hay = `${productName(p.id)} ${productDesc(p.id)}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
    if (sort === 'priceAsc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'priceDesc') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'name') list = [...list].sort((a, b) => productName(a.id).localeCompare(productName(b.id)));
    return list;
  }, [search, category, sort, sizeFilter, lang]);

  function toggleWishlist(id: string) {
    setWishlist((prev) => {
      if (prev.includes(id)) {
        setNotice(t('wishlist.removed'));
        return prev.filter((w) => w !== id);
      }
      setNotice(t('wishlist.saved'));
      return [...prev, id];
    });
  }

  function addToCart(product: Product, size: string, color: string, qty: number) {
    if (product.stock === 'out') return;
    setCart((prev) => {
      const index = prev.findIndex(
        (item) => item.productId === product.id && item.size === size && item.color === color,
      );
      if (index >= 0) {
        const next = [...prev];
        next[index] = { ...next[index], qty: next[index].qty + qty };
        return next;
      }
      return [...prev, { productId: product.id, size, color, qty }];
    });
    setNotice(t('product.addedToCart'));
  }

  function updateQty(index: number, delta: number) {
    setCart((prev) => {
      const next = [...prev];
      const item = next[index];
      const qty = item.qty + delta;
      if (qty <= 0) {
        next.splice(index, 1);
      } else {
        next[index] = { ...item, qty };
      }
      return next;
    });
  }

  function removeItem(index: number) {
    setCart((prev) => prev.filter((_, i) => i !== index));
  }

  function goToCheckout() {
    setCartOpen(false);
    setCheckoutStep(1);
    setView('checkout');
  }

  function validateForm(): boolean {
    const next: Partial<FormState> = {};
    if (!form.name.trim()) next.name = t('checkout.nameRequired');
    if (!form.email.trim()) next.email = t('checkout.emailRequired');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = t('checkout.emailInvalid');
    if (!form.address.trim()) next.address = t('checkout.addressRequired');
    if (!form.city.trim()) next.city = t('checkout.cityRequired');
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function placeOrder() {
    const number = `VELA-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderNumber(number);
    setOrderTotal(total);
    setCart([]);
    setCheckoutStep(4);
  }

  function startNewOrder() {
    setForm({ name: '', email: '', address: '', city: '' });
    setErrors({});
    setCheckoutStep(1);
    setView('shop');
  }

  function goToShop() {
    setView('shop');
  }

  const wishlistProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div className="min-h-screen bg-white text-[#181818]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#181818] focus:px-4 focus:py-2 focus:text-white"
      >
        {lang === 'ar' ? 'تخطَّ إلى المحتوى' : 'Skip to content'}
      </a>

      <header className="sticky top-0 z-40 border-b border-[#E3E3E3] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-4 sm:px-8">
          <button
            type="button"
            onClick={goToShop}
            className="motion-hover flex items-center gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
            aria-label={t('header.brand')}
          >
            <span className="title-1 font-bold">{t('header.brand')}</span>
            <span className="caption-4 rounded-full bg-[#F5F5F5] px-3 py-2 ring-1 ring-[#E3E3E3]">
              {t('header.demoBadge')}
            </span>
          </button>

          <nav className="flex items-center gap-2" aria-label={t('header.shop')}>
            <button
              type="button"
              onClick={goToShop}
              aria-current={view === 'shop' ? 'page' : undefined}
              className={`button-sm motion-hover rounded-lg px-3 py-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98] ${view === 'shop' ? 'bg-[#F5F5F5]' : ''}`}
            >
              {t('header.shop')}
            </button>
            <button
              type="button"
              onClick={() => setView('wishlist')}
              aria-current={view === 'wishlist' ? 'page' : undefined}
              className={`button-sm motion-hover flex items-center gap-2 rounded-lg px-3 py-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98] ${view === 'wishlist' ? 'bg-[#F5F5F5]' : ''}`}
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              {t('header.wishlistView')}
              {wishlist.length > 0 && (
                <span className="caption-4 rounded-full bg-[#181818] px-2 py-0.5 text-white">{wishlist.length}</span>
              )}
            </button>
          </nav>

          <div className="ms-auto flex items-center gap-2">
            <label className="relative hidden items-center sm:flex">
              <span className="sr-only">{t('header.searchLabel')}</span>
              <MagnifyingGlass className="pointer-events-none absolute start-3 h-4 w-4 text-[#181818]/50" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setView('shop');
                }}
                placeholder={t('header.searchPlaceholder')}
                className="body-6 w-48 rounded-lg border border-[#E3E3E3] bg-[#F5F5F5] py-2 pe-3 ps-8 focus:border-[#181818] focus:bg-white focus:outline-none lg:w-64"
              />
            </label>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="button-sm motion-hover rounded-lg border border-[#E3E3E3] px-3 py-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
              aria-label={t('header.language')}
            >
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="button-sm motion-hover flex items-center gap-2 rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98]"
              aria-label={`${t('header.cart')}, ${cartCount}`}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t('header.cart')}</span>
              <span className="caption-4 rounded-full bg-white px-2 py-0.5 text-[#181818]">{cartCount}</span>
            </button>
          </div>
        </div>
        <div className="border-t border-[#E3E3E3] px-4 py-2 sm:hidden">
          <label className="relative flex items-center">
            <span className="sr-only">{t('header.searchLabel')}</span>
            <MagnifyingGlass className="pointer-events-none absolute start-3 h-4 w-4 text-[#181818]/50" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setView('shop');
              }}
              placeholder={t('header.searchPlaceholder')}
              className="body-6 w-full rounded-lg border border-[#E3E3E3] bg-[#F5F5F5] py-2 pe-3 ps-8 focus:border-[#181818] focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      </header>

      {notice && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl bg-[#181818] px-4 py-3 text-center"
        >
          <p className="body-5 text-white">{notice}</p>
        </div>
      )}

      <main id="main-content">
        {view === 'shop' && (
          <>
            <section className="mx-auto max-w-6xl px-4 pb-12 pt-16 sm:px-8 sm:pt-24">
              <p className="caption-4 mb-4 text-[#181818]/60">{t('hero.note')}</p>
              <h1 className="heading-1 max-w-[680px]">{t('hero.title')}</h1>
              <p className="body-3 mt-6 max-w-[680px] text-[#181818]/70">{t('hero.subtitle')}</p>
              <a
                href="#catalog"
                className="button-md motion-hover mt-8 inline-flex items-center gap-2 rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98]"
              >
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                {t('hero.cta')}
              </a>
            </section>

            <section className="mx-auto max-w-6xl px-4 py-16 sm:px-8" aria-label={t('hero.tagline')}>
              <TaglineReveal text={t('hero.tagline')} />
            </section>

            <section id="catalog" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-24 sm:px-8">
              <h2 className="heading-5 mb-8">{t('header.shop')}</h2>

              <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-[#E3E3E3] bg-[#F5F5F5] p-4">
                <div className="flex flex-wrap gap-2" role="group" aria-label={t('filters.all')}>
                  {(['all', ...CATEGORIES] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      aria-pressed={category === cat}
                      className={`button-sm motion-hover rounded-full px-3 py-2 transition-colors active:scale-[0.98] ${
                        category === cat
                          ? 'bg-[#181818] text-white'
                          : 'bg-white text-[#181818] ring-1 ring-[#E3E3E3] hover:bg-[#E3E3E3]/50'
                      }`}
                    >
                      {cat === 'all' ? t('filters.all') : t(`filters.${cat}`)}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="flex items-center gap-2">
                    <span className="caption-4">{t('filters.sortLabel')}</span>
                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value as SortKey)}
                      className="body-6 rounded-lg border border-[#E3E3E3] bg-white px-3 py-2"
                    >
                      <option value="featured">{t('filters.all')}</option>
                      <option value="priceAsc">{t('filters.sortPriceAsc')}</option>
                      <option value="priceDesc">{t('filters.sortPriceDesc')}</option>
                      <option value="name">{t('filters.sortName')}</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-2">
                    <span className="caption-4">{t('filters.sizeLabel')}</span>
                    <select
                      value={sizeFilter}
                      onChange={(e) => setSizeFilter(e.target.value)}
                      className="body-6 rounded-lg border border-[#E3E3E3] bg-white px-3 py-2"
                    >
                      <option value="all">{t('filters.sizeAll')}</option>
                      {ALL_SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  </label>
                  <span className="caption-2 ms-auto text-[#181818]/60">
                    {filtered.length} {t('filters.results')}
                  </span>
                </div>
              </div>

              {filtered.length === 0 ? (
                <div className="rounded-2xl border border-[#E3E3E3] bg-[#F5F5F5] p-8 text-center sm:p-16">
                  <Bag className="mx-auto mb-4 h-12 w-12 text-[#181818]/40" aria-hidden="true" />
                  <h3 className="heading-6 mb-2">{t('filters.noResultsTitle')}</h3>
                  <p className="body-6 mx-auto mb-6 max-w-md text-[#181818]/70">{t('filters.noResultsBody')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setCategory('all');
                      setSizeFilter('all');
                      setSort('featured');
                    }}
                    className="button-md motion-hover rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98]"
                  >
                    {t('filters.clearFilters')}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((product) => {
                    const wished = wishlist.includes(product.id);
                    const out = product.stock === 'out';
                    return (
                      <article
                        key={product.id}
                        className="motion-hover flex flex-col rounded-2xl border border-[#E3E3E3] bg-white p-4 transition-transform hover:-translate-y-1"
                      >
                        <button
                          type="button"
                          onClick={() => setSelected(product)}
                          className="block w-full text-start"
                          aria-label={`${productName(product.id)}, ${t('product.viewDetails')}`}
                        >
                          <ProductVisual product={product} label={`${productName(product.id)}, ${productDesc(product.id)}`} />
                        </button>
                        <div className="mt-4 flex items-start justify-between gap-2">
                          <div>
                            <h3 className="title-3">{productName(product.id)}</h3>
                            <p className="caption-2 mt-1 text-[#181818]/60">{t(`filters.${product.category}`)}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(product.id)}
                            aria-pressed={wished}
                            aria-label={wished ? t('wishlist.remove') : t('wishlist.saved')}
                            className="motion-hover rounded-full p-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
                          >
                            <Heart
                              className="h-5 w-5"
                              weight={wished ? 'fill' : 'regular'}
                              color={wished ? '#181818' : '#181818'}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                        <p className="body-6 mt-2 text-[#181818]/70">{productDesc(product.id)}</p>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="title-2 font-semibold">{formatPrice(product.price)}</span>
                          <StockBadge product={product} t={t} />
                        </div>
                        <div className="mt-4 flex gap-2">
                          <button
                            type="button"
                            onClick={() => setSelected(product)}
                            className="button-sm motion-hover flex-1 rounded-lg border border-[#E3E3E3] px-3 py-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
                          >
                            {t('product.viewDetails')}
                          </button>
                          <button
                            type="button"
                            disabled={out}
                            onClick={() => addToCart(product, product.sizes[0], product.colors[0], 1)}
                            className="button-sm motion-hover flex-1 rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {t('product.addToCart')}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {view === 'wishlist' && (
          <section className="mx-auto max-w-6xl px-4 py-16 sm:px-8">
            <h1 className="heading-5 mb-8">{t('wishlist.title')}</h1>
            {wishlistProducts.length === 0 ? (
              <div className="rounded-2xl border border-[#E3E3E3] bg-[#F5F5F5] p-8 text-center sm:p-16">
                <Heart className="mx-auto mb-4 h-12 w-12 text-[#181818]/40" aria-hidden="true" />
                <h2 className="heading-6 mb-2">{t('wishlist.emptyTitle')}</h2>
                <p className="body-6 mx-auto mb-6 max-w-md text-[#181818]/70">{t('wishlist.emptyBody')}</p>
                <button
                  type="button"
                  onClick={goToShop}
                  className="button-md motion-hover rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98]"
                >
                  {t('cart.browseCollection')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {wishlistProducts.map((product) => (
                  <article key={product.id} className="flex flex-col rounded-2xl border border-[#E3E3E3] bg-white p-4">
                    <ProductVisual product={product} label={`${productName(product.id)}, ${productDesc(product.id)}`} />
                    <h2 className="title-3 mt-4">{productName(product.id)}</h2>
                    <p className="caption-2 mt-1 text-[#181818]/60">{t(`filters.${product.category}`)}</p>
                    <p className="title-2 mt-2 font-semibold">{formatPrice(product.price)}</p>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        disabled={product.stock === 'out'}
                        onClick={() => {
                          addToCart(product, product.sizes[0], product.colors[0], 1);
                          toggleWishlist(product.id);
                        }}
                        className="button-sm motion-hover flex-1 rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {t('wishlist.moveToCart')}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        className="button-sm motion-hover flex-1 rounded-lg border border-[#E3E3E3] px-3 py-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
                      >
                        {t('wishlist.remove')}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {view === 'checkout' && (
          <section className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
            <h1 className="heading-5 mb-2">{t('checkout.title')}</h1>
            <p className="body-6 mb-8 rounded-lg bg-[#F5F5F5] px-4 py-3 text-[#181818]/70">{t('checkout.demoNote')}</p>

            <ol className="mb-8 flex flex-wrap gap-2" aria-label={t('checkout.title')}>
              {[
                { step: 1, label: t('checkout.stepReview') },
                { step: 2, label: t('checkout.stepShipping') },
                { step: 3, label: t('checkout.stepConfirm') },
                { step: 4, label: t('checkout.stepDone') },
              ].map((item) => (
                <li
                  key={item.step}
                  aria-current={checkoutStep === item.step ? 'step' : undefined}
                  className={`caption-4 rounded-full px-3 py-2 ${
                    checkoutStep === item.step ? 'bg-[#181818] text-white' : 'bg-[#F5F5F5] text-[#181818] ring-1 ring-[#E3E3E3]'
                  }`}
                >
                  {item.step}. {item.label}
                </li>
              ))}
            </ol>

            {checkoutStep === 1 && (
              <div>
                {cart.length === 0 ? (
                  <div className="rounded-2xl border border-[#E3E3E3] bg-[#F5F5F5] p-8 text-center">
                    <h2 className="heading-6 mb-2">{t('cart.emptyTitle')}</h2>
                    <p className="body-6 mb-6 text-[#181818]/70">{t('cart.emptyBody')}</p>
                    <button
                      type="button"
                      onClick={goToShop}
                      className="button-md motion-hover rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98]"
                    >
                      {t('cart.browseCollection')}
                    </button>
                  </div>
                ) : (
                  <>
                    <CartLines cart={cart} t={t} productName={productName} onQty={updateQty} onRemove={removeItem} />
                    <Totals subtotal={subtotal} shipping={shipping} total={total} t={t} />
                    <div className="mt-8 flex gap-2">
                      <button
                        type="button"
                        onClick={goToShop}
                        className="button-md motion-hover rounded-lg border border-[#E3E3E3] px-3 py-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
                      >
                        {t('checkout.back')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckoutStep(2)}
                        className="button-md motion-hover flex-1 rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98]"
                      >
                        {t('checkout.continue')}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {checkoutStep === 2 && (
              <form
                className="flex flex-col gap-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (validateForm()) setCheckoutStep(3);
                }}
                noValidate
              >
                <div>
                  <label htmlFor="co-name" className="title-4 mb-2 block">{t('checkout.name')}</label>
                  <input
                    id="co-name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'co-name-error' : undefined}
                    className="body-3 w-full rounded-lg border border-[#E3E3E3] bg-white px-3 py-2 focus:border-[#181818] focus:outline-none"
                  />
                  {errors.name && <p id="co-name-error" className="caption-2 mt-2 text-[#8B2E2E]">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="co-email" className="title-4 mb-2 block">{t('checkout.email')}</label>
                  <input
                    id="co-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'co-email-error' : undefined}
                    className="body-3 w-full rounded-lg border border-[#E3E3E3] bg-white px-3 py-2 focus:border-[#181818] focus:outline-none"
                  />
                  {errors.email && <p id="co-email-error" className="caption-2 mt-2 text-[#8B2E2E]">{errors.email}</p>}
                </div>
                <div>
                  <label htmlFor="co-address" className="title-4 mb-2 block">{t('checkout.address')}</label>
                  <input
                    id="co-address"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={errors.address ? 'co-address-error' : undefined}
                    className="body-3 w-full rounded-lg border border-[#E3E3E3] bg-white px-3 py-2 focus:border-[#181818] focus:outline-none"
                  />
                  {errors.address && <p id="co-address-error" className="caption-2 mt-2 text-[#8B2E2E]">{errors.address}</p>}
                </div>
                <div>
                  <label htmlFor="co-city" className="title-4 mb-2 block">{t('checkout.city')}</label>
                  <input
                    id="co-city"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? 'co-city-error' : undefined}
                    className="body-3 w-full rounded-lg border border-[#E3E3E3] bg-white px-3 py-2 focus:border-[#181818] focus:outline-none"
                  />
                  {errors.city && <p id="co-city-error" className="caption-2 mt-2 text-[#8B2E2E]">{errors.city}</p>}
                </div>
                <p className="caption-2 text-[#181818]/60">{t('checkout.paymentNote')}</p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(1)}
                    className="button-md motion-hover rounded-lg border border-[#E3E3E3] px-3 py-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
                  >
                    {t('checkout.back')}
                  </button>
                  <button
                    type="submit"
                    className="button-md motion-hover flex-1 rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98]"
                  >
                    {t('checkout.continue')}
                  </button>
                </div>
              </form>
            )}

            {checkoutStep === 3 && (
              <div>
                <h2 className="heading-6 mb-4">{t('checkout.reviewOrder')}</h2>
                <div className="mb-4 rounded-2xl border border-[#E3E3E3] p-4">
                  <h3 className="title-4 mb-2">{t('checkout.shippingDetails')}</h3>
                  <p className="body-6">{form.name}</p>
                  <p className="body-6 text-[#181818]/70">{form.email}</p>
                  <p className="body-6 text-[#181818]/70">{form.address}, {form.city}</p>
                </div>
                <CartLines cart={cart} t={t} productName={productName} onQty={updateQty} onRemove={removeItem} />
                <Totals subtotal={subtotal} shipping={shipping} total={total} t={t} />
                <div className="mt-8 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(2)}
                    className="button-md motion-hover rounded-lg border border-[#E3E3E3] px-3 py-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
                  >
                    {t('checkout.back')}
                  </button>
                  <button
                    type="button"
                    onClick={placeOrder}
                    className="button-md motion-hover flex-1 rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98]"
                  >
                    {t('checkout.placeOrder')}
                  </button>
                </div>
              </div>
            )}

            {checkoutStep === 4 && (
              <div className="rounded-2xl border border-[#E3E3E3] bg-[#F5F5F5] p-8 text-center">
                <CheckCircle className="mx-auto mb-4 h-12 w-12 text-[#181818]" aria-hidden="true" />
                <h2 className="heading-6 mb-2">{t('checkout.confirmationTitle')}</h2>
                <p className="body-6 mx-auto mb-6 max-w-md text-[#181818]/70">{t('checkout.confirmationBody')}</p>
                <p className="caption-4 mb-1 text-[#181818]/60">{t('checkout.orderNumber')}</p>
                <p className="title-2 mb-6 font-semibold">{orderNumber}</p>
                <div className="mx-auto mb-8 max-w-sm text-start">
                  <h3 className="title-4 mb-2">{t('checkout.orderSummary')}</h3>
                  <p className="body-6">{form.name}</p>
                  <p className="body-6 text-[#181818]/70">{form.address}, {form.city}</p>
                  <p className="body-6 mt-2 font-semibold">{t('checkout.total')}: {formatPrice(orderTotal)}</p>
                </div>
                <div className="flex flex-col justify-center gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={startNewOrder}
                    className="button-md motion-hover rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98]"
                  >
                    {t('checkout.newOrder')}
                  </button>
                  <button
                    type="button"
                    onClick={goToShop}
                    className="button-md motion-hover rounded-lg border border-[#E3E3E3] bg-white px-3 py-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
                  >
                    {t('checkout.backToShop')}
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="border-t border-[#E3E3E3] bg-[#F5F5F5]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <p className="title-3 font-semibold">{t('header.brand')}</p>
            <p className="caption-2 mt-2 max-w-md text-[#181818]/60">{t('footer.demoNote')}</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLegal('privacy')}
              className="button-sm motion-hover rounded-lg bg-white px-3 py-2 ring-1 ring-[#E3E3E3] transition-colors hover:bg-[#E3E3E3]/50 active:scale-[0.98]"
            >
              {t('footer.privacy')}
            </button>
            <button
              type="button"
              onClick={() => setLegal('terms')}
              className="button-sm motion-hover rounded-lg bg-white px-3 py-2 ring-1 ring-[#E3E3E3] transition-colors hover:bg-[#E3E3E3]/50 active:scale-[0.98]"
            >
              {t('footer.terms')}
            </button>
          </div>
        </div>
      </footer>

      {selected && (
        <ProductModal
          product={selected}
          t={t}
          productName={productName}
          productDesc={productDesc}
          wished={wishlist.includes(selected.id)}
          onToggleWishlist={() => toggleWishlist(selected.id)}
          onAdd={(size, color, qty) => {
            addToCart(selected, size, color, qty);
            setSelected(null);
          }}
          onClose={() => setSelected(null)}
        />
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t('cart.title')}>
          <button
            type="button"
            aria-label={t('footer.close')}
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 cursor-default bg-[#181818]/40"
          />
          <aside className="motion-base absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-white shadow-xl transition-transform">
            <div className="flex items-center justify-between border-b border-[#E3E3E3] px-4 py-4">
              <h2 className="heading-6">{t('cart.title')}</h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label={t('footer.close')}
                className="motion-hover rounded-full p-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <Bag className="mb-4 h-12 w-12 text-[#181818]/40" aria-hidden="true" />
                  <h3 className="heading-6 mb-2">{t('cart.emptyTitle')}</h3>
                  <p className="body-6 mb-6 max-w-xs text-[#181818]/70">{t('cart.emptyBody')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      goToShop();
                    }}
                    className="button-md motion-hover rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98]"
                  >
                    {t('cart.browseCollection')}
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-4 rounded-xl bg-[#F5F5F5] px-4 py-3">
                    <p className="body-6">
                      {subtotal >= FREE_SHIPPING_THRESHOLD
                        ? t('cart.freeShippingReached')
                        : t('cart.freeShippingProgress').replace('{amount}', formatPrice(FREE_SHIPPING_THRESHOLD - subtotal))}
                    </p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E3E3E3]">
                      <div
                        className="motion-base h-full rounded-full bg-[#181818] transition-all"
                        style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
                      />
                    </div>
                    <p className="caption-5 mt-2 text-[#181818]/60">{t('cart.freeShippingThreshold')}</p>
                  </div>
                  <CartLines cart={cart} t={t} productName={productName} onQty={updateQty} onRemove={removeItem} />
                  <Totals subtotal={subtotal} shipping={shipping} total={total} t={t} />
                </>
              )}
            </div>
            {cart.length > 0 && (
              <div className="border-t border-[#E3E3E3] px-4 py-4">
                <button
                  type="button"
                  onClick={goToCheckout}
                  className="button-md motion-hover w-full rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98]"
                >
                  {t('cart.checkout')}
                </button>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="button-sm motion-hover mt-2 w-full rounded-lg px-3 py-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
                >
                  {t('cart.continueShopping')}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {legal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={legal === 'privacy' ? t('footer.privacy') : t('footer.terms')}>
          <button
            type="button"
            aria-label={t('footer.close')}
            onClick={() => setLegal(null)}
            className="absolute inset-0 cursor-default bg-[#181818]/40"
          />
          <div className="relative w-full max-w-md rounded-2xl bg-white p-8">
            <h2 className="heading-6 mb-4">{legal === 'privacy' ? t('footer.privacy') : t('footer.terms')}</h2>
            <p className="body-6 text-[#181818]/70">{legal === 'privacy' ? t('footer.privacyText') : t('footer.termsText')}</p>
            <button
              type="button"
              onClick={() => setLegal(null)}
              className="button-md motion-hover mt-6 w-full rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98]"
            >
              {t('footer.close')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CartLines({
  cart,
  t,
  productName,
  onQty,
  onRemove,
}: {
  cart: CartItem[];
  t: (k: string) => string;
  productName: (id: string) => string;
  onQty: (index: number, delta: number) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <ul className="flex flex-col gap-4">
      {cart.map((item, index) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        return (
          <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 rounded-2xl border border-[#E3E3E3] p-4">
            <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: product.panel }} aria-hidden="true">
              <span className="title-4 font-semibold">{product.monogram}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="title-4">{productName(product.id)}</p>
              <p className="caption-2 mt-1 text-[#181818]/60">
                {item.size === 'oneSize' ? t('product.oneSize') : item.size} · {t(`colors.${item.color}`)}
              </p>
              <p className="body-6 mt-1 font-semibold">{formatPrice(product.price * item.qty)}</p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onQty(index, -1)}
                  aria-label={t('cart.qtyDecrease')}
                  className="motion-hover rounded-lg border border-[#E3E3E3] p-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="body-5 min-w-6 text-center" aria-label={`${t('product.quantity')}: ${item.qty}`}>{item.qty}</span>
                <button
                  type="button"
                  onClick={() => onQty(index, 1)}
                  aria-label={t('cart.qtyIncrease')}
                  className="motion-hover rounded-lg border border-[#E3E3E3] p-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  className="motion-hover ms-auto flex items-center gap-1 rounded-lg px-2 py-2 text-[#181818]/60 transition-colors hover:bg-[#F5F5F5] hover:text-[#181818] active:scale-[0.98]"
                >
                  <Trash className="h-4 w-4" aria-hidden="true" />
                  <span className="caption-4">{t('cart.remove')}</span>
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Totals({
  subtotal,
  shipping,
  total,
  t,
}: {
  subtotal: number;
  shipping: number;
  total: number;
  t: (k: string) => string;
}) {
  return (
    <div className="mt-4 flex flex-col gap-2 rounded-2xl bg-[#F5F5F5] p-4">
      <p className="body-6 flex justify-between">
        <span>{t('cart.subtotal')}</span>
        <span>{formatPrice(subtotal)}</span>
      </p>
      <p className="body-6 flex justify-between">
        <span>{t('cart.shipping')}</span>
        <span>{shipping === 0 ? t('cart.shippingFree') : formatPrice(shipping)}</span>
      </p>
      <p className="caption-5 text-[#181818]/60">{t('cart.shippingNote')}</p>
      <p className="title-3 flex justify-between border-t border-[#E3E3E3] pt-2 font-semibold">
        <span>{t('cart.total')}</span>
        <span>{formatPrice(total)}</span>
      </p>
    </div>
  );
}

function ProductModal({
  product,
  t,
  productName,
  productDesc,
  wished,
  onToggleWishlist,
  onAdd,
  onClose,
}: {
  product: Product;
  t: (k: string) => string;
  productName: (id: string) => string;
  productDesc: (id: string) => string;
  wished: boolean;
  onToggleWishlist: () => void;
  onAdd: (size: string, color: string, qty: number) => void;
  onClose: () => void;
}) {
  const [size, setSize] = useState(product.sizes[0]);
  const [color, setColor] = useState(product.colors[0]);
  const [qty, setQty] = useState(1);
  const [sizeError, setSizeError] = useState('');
  const out = product.stock === 'out';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={productName(product.id)}>
      <button type="button" aria-label={t('footer.close')} onClick={onClose} className="absolute inset-0 cursor-default bg-[#181818]/40" />
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-4 sm:rounded-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label={t('footer.close')}
          className="motion-hover absolute end-4 top-4 rounded-full p-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="grid gap-8 sm:grid-cols-2">
          <ProductVisual product={product} label={`${productName(product.id)}, ${productDesc(product.id)}`} />
          <div>
            <p className="caption-4 text-[#181818]/60">{t(`filters.${product.category}`)}</p>
            <h2 className="heading-6 mt-2">{productName(product.id)}</h2>
            <p className="body-6 mt-2 text-[#181818]/70">{productDesc(product.id)}</p>
            <p className="title-2 mt-4 font-semibold">{formatPrice(product.price)}</p>
            <div className="mt-2">
              <StockBadge product={product} t={t} />
            </div>

            <fieldset className="mt-6">
              <legend className="title-4 mb-2">{t('product.sizes')}</legend>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSize(s);
                      setSizeError('');
                    }}
                    aria-pressed={size === s}
                    className={`button-sm motion-hover rounded-lg px-3 py-2 ring-1 transition-colors active:scale-[0.98] ${
                      size === s ? 'bg-[#181818] text-white ring-[#181818]' : 'bg-white ring-[#E3E3E3] hover:bg-[#F5F5F5]'
                    }`}
                  >
                    {s === 'oneSize' ? t('product.oneSize') : s}
                  </button>
                ))}
              </div>
              {sizeError && <p className="caption-2 mt-2 text-[#8B2E2E]">{sizeError}</p>}
            </fieldset>

            <fieldset className="mt-4">
              <legend className="title-4 mb-2">{t('product.colors')}</legend>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    aria-pressed={color === c}
                    className={`button-sm motion-hover rounded-full px-3 py-2 ring-1 transition-colors active:scale-[0.98] ${
                      color === c ? 'bg-[#181818] text-white ring-[#181818]' : 'bg-white ring-[#E3E3E3] hover:bg-[#F5F5F5]'
                    }`}
                  >
                    {t(`colors.${c}`)}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-4 flex items-center gap-2">
              <span className="title-4">{t('product.quantity')}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label={t('cart.qtyDecrease')}
                className="motion-hover rounded-lg border border-[#E3E3E3] p-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="body-5 min-w-6 text-center">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(9, q + 1))}
                aria-label={t('cart.qtyIncrease')}
                className="motion-hover rounded-lg border border-[#E3E3E3] p-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 flex gap-2">
              <button
                type="button"
                disabled={out}
                onClick={() => {
                  if (!size) {
                    setSizeError(t('product.sizeRequired'));
                    return;
                  }
                  onAdd(size, color, qty);
                }}
                className="button-md motion-hover flex-1 rounded-lg bg-[#181818] px-3 py-2 text-white transition-opacity hover:opacity-80 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t('product.addToCart')}
              </button>
              <button
                type="button"
                onClick={onToggleWishlist}
                aria-pressed={wished}
                className="button-sm motion-hover flex items-center gap-2 rounded-lg border border-[#E3E3E3] px-3 py-2 transition-colors hover:bg-[#F5F5F5] active:scale-[0.98]"
              >
                <Heart className="h-4 w-4" weight={wished ? 'fill' : 'regular'} aria-hidden="true" />
                {wished ? t('wishlist.remove') : t('wishlist.saved')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
