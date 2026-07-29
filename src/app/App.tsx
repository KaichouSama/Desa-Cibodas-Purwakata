import React, { useState, useEffect, useRef } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";
import {
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Users,
  Home,
  GraduationCap,
  Heart,
  Phone,
  Mail,
  MessageCircle,
  ArrowDown,
  Clock,
  Navigation,
  Store,
  FileText,
  Search,
  ExternalLink,
  Sparkles,
  User,
  Play,
  Image as ImageIcon,
} from "lucide-react";

import { MapContainer, TileLayer, Marker, Popup, GeoJSON, LayersControl, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import { renderToString } from 'react-dom/server';

// ─── HOOKS ──────────────────────────────────────────────────────────────────

function useScrollY() {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const handler = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);
  return scrollY;
}

function useInView(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

function useCountUp(target: number, inView: boolean, duration = 1800) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const steps = Math.ceil(duration / 16);
    let current = 0;
    const inc = target / steps;
    const timer = setInterval(() => {
      current += inc;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target, duration]);
  return count;
}

// ─── IMAGES ──────────────────────────────────────────────────────────────────

const IMG = {
  hero: "https://images.unsplash.com/photo-1638002586640-58c116064b41?w=1920&h=1080&fit=crop&auto=format",
  villageLake: "https://images.unsplash.com/photo-1781859690654-7d9c750634c4?w=800&h=600&fit=crop&auto=format",
  greenHills: "https://images.unsplash.com/photo-1781859690315-3adc61c79975?w=800&h=600&fit=crop&auto=format",
  windingRoad: "https://images.unsplash.com/photo-1781859690459-9c18c568a926?w=800&h=600&fit=crop&auto=format",
  riceTerraces: "https://images.unsplash.com/photo-1779384584382-76ebca93f83a?w=800&h=600&fit=crop&auto=format",
  aerialView: "https://images.unsplash.com/photo-1548741395-2ac0057be631?w=800&h=600&fit=crop&auto=format",
  communityWomen: "https://images.unsplash.com/photo-1658061927500-7c55a64af6c5?w=800&h=600&fit=crop&auto=format",
  communityGroup: "https://images.unsplash.com/photo-1722252799188-87e1db708544?w=800&h=600&fit=crop&auto=format",
  greenPond: "https://images.unsplash.com/photo-1688742010517-73038ef0ddfc?w=800&h=600&fit=crop&auto=format",
  whiteBuilding: "https://images.unsplash.com/photo-1777819754504-29b6876a654c?w=800&h=600&fit=crop&auto=format",
  mountainStairs: "https://images.unsplash.com/photo-1780287529485-b4198cd69dd4?w=800&h=600&fit=crop&auto=format",
  greenMountain: "https://images.unsplash.com/photo-1568516475772-498b4379829c?w=800&h=600&fit=crop&auto=format",
  mistVillage: "https://images.unsplash.com/photo-1770122611224-3a0db751b387?w=800&h=600&fit=crop&auto=format",
};

// ─── SHARED COMPONENTS ───────────────────────────────────────────────────────

function SectionTitle({
  badge,
  title,
  subtitle,
  light = false,
}: {
  badge?: string;
  title: string;
  subtitle?: string;
  light?: boolean;
}) {
  return (
    <div className="text-center mb-12">
      {badge && (
        <span
          className="inline-block px-4 py-1 rounded-full text-sm font-semibold mb-4"
          style={{
            backgroundColor: light
              ? "rgba(232,170,61,0.2)"
              : "rgba(181,101,46,0.1)",
            color: light ? "#E8AA3D" : "#B5652E",
          }}
        >
          {badge}
        </span>
      )}
      <h2
        className="text-4xl md:text-5xl font-bold mb-4 leading-tight"
        style={{
          fontFamily: "'Fraunces', serif",
          color: light ? "#FAF6EC" : "#1F4D36",
        }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className="text-base md:text-lg max-w-2xl mx-auto leading-relaxed"
          style={{
            color: light ? "rgba(250,246,236,0.72)" : "rgba(35,43,36,0.65)",
          }}
        >
          {subtitle}
        </p>
      )}
      <div className="mt-5 flex items-center justify-center gap-2">
        <div
          className="h-px w-10"
          style={{
            backgroundColor: light ? "#E8AA3D" : "#1F4D36",
            opacity: 0.35,
          }}
        />
        <div
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: light ? "#E8AA3D" : "#B5652E" }}
        />
        <div
          className="h-px w-10"
          style={{
            backgroundColor: light ? "#E8AA3D" : "#1F4D36",
            opacity: 0.35,
          }}
        />
      </div>
    </div>
  );
}

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, inView } = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        transition: `opacity 0.65s ease ${delay}s, transform 0.65s ease ${delay}s`,
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(26px)",
      }}
    >
      {children}
    </div>
  );
}

// ─── NAVBAR ──────────────────────────────────────────────────────────────────

const NAV = [
  { label: "Beranda", href: "#beranda" },
  { label: "Profil Desa", href: "#profil" },
  { label: "Data & Statistik", href: "#statistik" },
  { label: "Pemerintahan", href: "#pemerintahan" },
  { label: "Tim KKN", href: "#timkkn" }, // 👈 DI SINI
  { label: "Wisata", href: "#wisata" },
  { label: "UMKM", href: "#umkm" },
  { label: "Berita", href: "#berita" },
  { label: "Galeri", href: "#galeri" },
  { label: "Layanan", href: "#layanan" },
];

function Navbar() {
  const scrollY = useScrollY();
  const [open, setOpen] = useState(false);
  const solid = scrollY > 60;

  const go = (href: string) => {
    setOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          backgroundColor: solid ? "rgba(250,246,236,0.97)" : "transparent",
          backdropFilter: solid ? "blur(12px)" : "none",
          boxShadow: solid ? "0 2px 24px rgba(31,77,54,0.1)" : "none",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <button
            onClick={() => go("#beranda")}
            className="flex items-center gap-3 flex-shrink-0"
          >

            <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center">
              <img
                src="/images/logo/logo1.png" // 👈 Masukkan path/URL file logomu di sini
                alt="Logo Desa Cibodas"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="leading-tight">
              <div
                className="font-bold text-sm"
                style={{
                  fontFamily: "'Fraunces', serif",
                  color: solid ? "#1F4D36" : "#FAF6EC",
                }}
              >
                Desa Cibodas
              </div>
              <div
                className="text-xs"
                style={{ color: solid ? "#B5652E" : "#E8AA3D" }}
              >
                Sukatani · Purwakarta
              </div>
            </div>
          </button>

          <div className="hidden xl:flex items-center gap-1">
            {NAV.map((item) => (
              <button
                key={item.label}
                onClick={() => go(item.href)}
                className="px-3 py-2 rounded-lg text-sm font-medium relative group transition-colors"
                style={{ color: solid ? "#232B24" : "#FAF6EC" }}
              >
                {item.label}
                <span
                  className="absolute bottom-1 left-1/2 -translate-x-1/2 h-0.5 w-0 group-hover:w-4/5 transition-all duration-300 rounded-full"
                  style={{
                    backgroundColor: solid ? "#1F4D36" : "#E8AA3D",
                  }}
                />
              </button>
            ))}
          </div>

          <div className="hidden xl:block">
            <button
              onClick={() => go("#kontak")}
              className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ backgroundColor: "#1F4D36", color: "#FAF6EC" }}
            >
              Hubungi Kami
            </button>
          </div>

          <button
            onClick={() => setOpen(true)}
            className="xl:hidden p-2 rounded-lg"
            style={{ color: solid ? "#1F4D36" : "#FAF6EC" }}
            aria-label="Buka menu navigasi"
          >
            <Menu size={24} />
          </button>
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 z-[100]">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <div
            className="absolute right-0 top-0 bottom-0 w-72 flex flex-col shadow-2xl"
            style={{ backgroundColor: "#FAF6EC" }}
          >
            <div
              className="flex items-center justify-between px-5 py-4 border-b"
              style={{ borderColor: "rgba(31,77,54,0.1)" }}
            >
              <span
                className="font-bold"
                style={{
                  fontFamily: "'Fraunces', serif",
                  color: "#1F4D36",
                }}
              >
                Menu Navigasi
              </span>
              <button
                onClick={() => setOpen(false)}
                style={{ color: "#1F4D36" }}
                aria-label="Tutup menu"
              >
                <X size={22} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-1">
              {NAV.map((item) => (
                <button
                  key={item.label}
                  onClick={() => go(item.href)}
                  className="text-left px-4 py-3 rounded-xl font-medium text-sm transition-colors hover:bg-green-50"
                  style={{ color: "#232B24" }}
                >
                  {item.label}
                </button>
              ))}
              <button
                onClick={() => go("#kontak")}
                className="mt-4 px-4 py-3 rounded-xl font-semibold text-sm text-center transition-all hover:opacity-90"
                style={{ backgroundColor: "#1F4D36", color: "#FAF6EC" }}
              >
                Hubungi Kami
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── HERO ────────────────────────────────────────────────────────────────────

function Hero() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 80);
    return () => clearTimeout(t);
  }, []);

  const goTo = (href: string) =>
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section
      id="beranda"
      className="relative flex flex-col"
      style={{ minHeight: "92vh" }}
    >
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "#1a3d2b" }}
      >
        <img
          src={IMG.hero}
          alt="Pemandangan perbukitan hijau Desa Cibodas yang asri"
          className="w-full h-full object-cover"
          style={{ opacity: 0.65, objectPosition: "center 35%" }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, #1F4D36 0%, rgba(31,77,54,0.55) 45%, rgba(10,20,14,0.25) 100%)",
          }}
        />
      </div>

      <div className="relative flex-1 flex flex-col items-center justify-center text-center px-4 pt-20">
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium mb-6"
          style={{
            backgroundColor: "rgba(232,170,61,0.18)",
            color: "#E8AA3D",
            border: "1px solid rgba(232,170,61,0.32)",
            opacity: loaded ? 1 : 0,
            transition: "opacity 0.8s ease 0.05s",
          }}
        >
          <MapPin size={13} />
          Kecamatan Sukatani, Kabupaten Purwakarta, Jawa Barat 41167
        </div>

        <h1
          className="text-5xl md:text-6xl lg:text-7xl font-bold mb-5 leading-tight max-w-4xl"
          style={{
            fontFamily: "'Fraunces', serif",
            color: "#FAF6EC",
            opacity: loaded ? 1 : 0,
            transform: loaded ? "translateY(0)" : "translateY(22px)",
            transition: "opacity 0.85s ease 0.15s, transform 0.85s ease 0.15s",
          }}
        >
          Selamat Datang di{" "}
          <span style={{ color: "#E8AA3D" }}>Desa Cibodas</span>
        </h1>

        <p
          className="text-lg md:text-xl mb-10 max-w-2xl leading-relaxed"
          style={{
            color: "rgba(250,246,236,0.82)",
            opacity: loaded ? 1 : 0,
            transform: loaded ? "translateY(0)" : "translateY(18px)",
            transition: "opacity 0.85s ease 0.3s, transform 0.85s ease 0.3s",
          }}
        >
          Desa Wisata di Kaki Bukit Sukatani, Purwakarta — Sejuk, Asri, dan
          Penuh Cerita
        </p>

        <div
          className="flex flex-wrap justify-center gap-4"
          style={{
            opacity: loaded ? 1 : 0,
            transform: loaded ? "translateY(0)" : "translateY(14px)",
            transition: "opacity 0.85s ease 0.45s, transform 0.85s ease 0.45s",
          }}
        >
          <button
            onClick={() => goTo("#profil")}
            className="px-7 py-3.5 rounded-full font-semibold text-sm transition-all duration-200 hover:scale-105 active:scale-95"
            style={{
              backgroundColor: "rgba(250,246,236,0.12)",
              color: "#FAF6EC",
              border: "2px solid rgba(250,246,236,0.45)",
              backdropFilter: "blur(8px)",
            }}
          >
            Jelajahi Desa
          </button>
          <button
            onClick={() => goTo("#wisata")}
            className="px-7 py-3.5 rounded-full font-semibold text-sm transition-all duration-200 hover:scale-105 active:scale-95"
            style={{ backgroundColor: "#E8AA3D", color: "#1F4D36" }}
          >
            Kunjungi Hidden Valley Hills
          </button>
        </div>
      </div>

      <div className="relative z-10 px-4 pb-8 mt-8">
        <div
          className="max-w-3xl mx-auto rounded-2xl overflow-hidden"
          style={{
            backgroundColor: "rgba(10,26,17,0.7)",
            backdropFilter: "blur(14px)",
            border: "1px solid rgba(232,170,61,0.22)",
          }}
        >
          {/* Mengubah grid agar lebih fleksibel di mobile */}
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-[#E8AA3D]/10">
            {[
              { label: "Total Penduduk", value: "4.143", unit: "jiwa" },
              { label: "Kepala Keluarga", value: "1.499", unit: "KK" },
              { label: "Kepadatan", value: "1.120", unit: "jiwa/km²" },
              { label: "Masa Jabatan", value: "2021–2029", unit: "" },
            ].map((s, i) => (
              <div
                key={i}
                className="flex flex-col items-center justify-center py-4 px-3 text-center min-h-[100px]"
              >
                <span
                  className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    color: "#E8AA3D",
                    lineHeight: 1.1,
                  }}
                >
                  {s.value}
                </span>

                {s.unit && (
                  <span
                    className="text-[11px] sm:text-xs md:text-sm mt-0.5 font-medium"
                    style={{
                      color: "#E8AA3D",
                      opacity: 0.9,
                    }}
                  >
                    {s.unit}
                  </span>
                )}

                <span
                  className="text-[10px] sm:text-xs mt-1.5 leading-tight max-w-[110px] sm:max-w-none"
                  style={{ color: "rgba(250,246,236,0.6)" }}
                >
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── PROFIL DESA ─────────────────────────────────────────────────────────────

function ProfilDesa() {
  const [tab, setTab] = useState(0);
  const tabs = ["Sejarah Singkat", "Letak Geografis", "Visi & Misi", "Batas Wilayah"];

  const placeholder = (title: string, hint: string) => (
    <div
      className="rounded-2xl p-5 border-2 border-dashed mb-5"
      style={{
        borderColor: "#B5652E",
        backgroundColor: "rgba(181,101,46,0.05)",
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-white text-xs font-bold"
          style={{ backgroundColor: "#B5652E" }}
        >
          !
        </div>
        <div>
          <p className="font-semibold text-sm mb-1" style={{ color: "#B5652E" }}>
            {title}
          </p>
          <p
            className="text-sm leading-relaxed"
            style={{ color: "rgba(35,43,36,0.65)" }}
          >
            {hint}
          </p>
        </div>
      </div>
    </div>
  );

  const contents = [
    <div key="sejarah" className="space-y-6">
      {/* 1. KARTU ASAL-USUL & NAMA DESA */}
      <div
        className="rounded-2xl p-5 border-l-4"
        style={{
          backgroundColor: "rgba(31,77,54,0.06)",
          borderColor: "#1F4D36",
        }}
      >
        <h3
          className="font-bold text-base mb-2 flex items-center gap-2"
          style={{ fontFamily: "'Fraunces', serif", color: "#1F4D36" }}
        >
          <span>🌊</span> Asal-Usul Nama Cibodas
        </h3>
        <p className="text-sm leading-relaxed mb-3" style={{ color: "rgba(35,43,36,0.8)" }}>
          Desa Cibodas merupakan desa hasil pemekaran dari <strong>Desa Pasirmunjul</strong> pada tahun 1982. Proses pemekaran diusulkan oleh panitia pemekaran yang terdiri dari tokoh setempat: <em>M. Jakaria (Naib), M. Jakaria (Sekretaris Desa Pasirmunjul), Abas L (Menggambar Peta Induk Pasirmunjul)., Dudung Hr, S.Pd (Menggambar Peta Pasirmunjul).,</em> dan <em>U. Mamat (Menggambar Peta Desa Cibodas)</em>.
        </p>
        <p className="text-sm leading-relaxed" style={{ color: "rgba(35,43,36,0.8)" }}>
          Nama <strong>Cibodas</strong> diambil dari nama Kampung Cibodas yang berasal dari Sungai Cibodas. Menurut cerita masyarakat, air dari hulu sungai tersebut berwarna putih jernih. Dalam bahasa Sunda, <em>"Cai"</em> berarti air dan <em>"Bodas"</em> berarti putih, sehingga wilayah tersebut dinamai <strong>Cibodas</strong>.
        </p>
      </div>

      {/* 2. TIMELINE JEJAK PEMERINTAHAN DESA */}
      <div>
        <h3
          className="font-bold text-lg mb-4"
          style={{ fontFamily: "'Fraunces', serif", color: "#1F4D36" }}
        >
          🏛️ Rejasa & Perjalanan Pemerintahan Desa
        </h3>

        <div className="relative border-l-2 border-emerald-800/20 ml-3 space-y-6 pl-5">
          {/* --- ERA 0: Pjs Awal (1982–1986) --- */}
          <div className="relative">
            <span className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-[#1F4D36] ring-4 ring-[#FAF6EC]" />
            <span className="text-xs font-bold px-2 py-0.5 rounded text-white bg-[#B5652E]">
              1982 – 1986
            </span>
            <h4 className="font-semibold text-sm mt-1" style={{ color: "#232B24" }}>
              Pjs. Kepala Desa Pertama — H. Jakaria
            </h4>
            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
              Pemerintahan awal setelah resmi menjadi desa definitif. Pembangunan Balai Desa Cibodas pertama di Kampung Curug RT 07 RW 02 sebagai pusat pelayanan warga.
            </p>
          </div>

          {/* --- ERA 1: Samsudin (1986–1994) --- */}
          <div className="relative">
            <span className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-[#1F4D36] ring-4 ring-[#FAF6EC]" />
            <span className="text-xs font-bold px-2 py-0.5 rounded text-white bg-[#1F4D36]">
              1986 – 1994
            </span>
            <h4 className="font-semibold text-sm mt-1" style={{ color: "#232B24" }}>
              Periode I — Kades Samsudin
            </h4>
            <p className="text-xs text-gray-500 mb-1">
              Calon Pilkades: Samsudin (terpilih), Sabi, Darus
            </p>
            <ul className="text-xs text-gray-600 list-disc list-inside space-y-1 leading-relaxed">
              <li>Pengajuan listrik ke PLN sejak 1986 hingga disetujui pada 1991.</li>
              <li>Tahun 1992, aliran listrik resmi pertama kali menyala di Desa Cibodas.</li>
            </ul>
          </div>

          {/* --- ERA 2: Transisi & Hanapi (1994–2003) --- */}
          <div className="relative">
            <span className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-[#1F4D36] ring-4 ring-[#FAF6EC]" />
            <span className="text-xs font-bold px-2 py-0.5 rounded text-white bg-[#1F4D36]">
              1994 – 2003
            </span>
            <h4 className="font-semibold text-sm mt-1" style={{ color: "#232B24" }}>
              Periode II — Kades Hanapi
            </h4>
            <p className="text-xs text-gray-500 mb-1">
              Pjs. Ridwan Taupan (1994–1995) → Kades Hanapi (1995–2003)
            </p>
            <ul className="text-xs text-gray-600 list-disc list-inside space-y-1 leading-relaxed">
              <li>Pembayaran ganti rugi tanah dampak jalan tol (1994–1995).</li>
              <li>Pemindahan Kantor Desa Cibodas ke lokasi strategis saat ini.</li>
              <li>Program pemutihan administrasi pertanahan & pembukaan jalan desa (1997).</li>
            </ul>
          </div>

          {/* --- ERA 3: Asep Lomi (2003–2008) --- */}
          <div className="relative">
            <span className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-[#1F4D36] ring-4 ring-[#FAF6EC]" />
            <span className="text-xs font-bold px-2 py-0.5 rounded text-white bg-[#1F4D36]">
              2003 – 2008
            </span>
            <h4 className="font-semibold text-sm mt-1" style={{ color: "#232B24" }}>
              Periode III — Kades Asep Lomi
            </h4>
            <p className="text-xs text-gray-500 mb-1">
              Pjs. Mahmad → Kades Asep Lomi (terpilih vs Hanapi)
            </p>
            <ul className="text-xs text-gray-600 list-disc list-inside space-y-1 leading-relaxed">
              <li>Pengerasan akses jalan utama desa & pembelian tanah untuk kas desa.</li>
              <li>Kerja sama dengan PT Telkom untuk jaringan telepon rumah warga.</li>
            </ul>
          </div>

          {/* --- ERA 4: Hanapi Kembali (2008–2014) --- */}
          <div className="relative">
            <span className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-[#1F4D36] ring-4 ring-[#FAF6EC]" />
            <span className="text-xs font-bold px-2 py-0.5 rounded text-white bg-[#1F4D36]">
              2008 – 2014
            </span>
            <h4 className="font-semibold text-sm mt-1" style={{ color: "#232B24" }}>
              Periode IV — Kades Hanapi (Periode Kedua)
            </h4>
            <p className="text-xs text-gray-500 mb-1">
              Pjs. S. Hassan → Kades Hanapi (terpilih vs Asep Lomi & Cep Supriatna)
            </p>
            <ul className="text-xs text-gray-600 list-disc list-inside space-y-1 leading-relaxed">
              <li>Pengusulan dan perluasan jalan lingkungan berbasis <em>paving block</em>.</li>
              <li>Lanjutan kepemimpinan Pjs. H. Uen Saprudin (2014–2015).</li>
            </ul>
          </div>

          {/* --- ERA 5: Cep Supriatna (2015–Sekarang) --- */}
          <div className="relative">
            <span className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-[#E8AA3D] ring-4 ring-[#FAF6EC]" />
            <span className="text-xs font-bold px-2 py-0.5 rounded text-white bg-[#B5652E]">
              2015 – Sekarang
            </span>
            <h4 className="font-semibold text-sm mt-1" style={{ color: "#232B24" }}>
              Periode V & VI — Kades Cep Supriatna
            </h4>
            <p className="text-xs text-gray-500 mb-1">
              Terpilih kembali pada Pilkades 2021 dengan raihan 1.446 suara.
            </p>
            <div className="bg-white/60 p-3 rounded-xl border border-emerald-900/10 mt-2">
              <p className="text-xs font-semibold text-emerald-900 mb-1">Pencapaian & Pembangunan:</p>
              <ul className="text-xs text-gray-600 list-disc list-inside space-y-1 leading-relaxed">
                <li>Pengaspalan jalan Babakan & Batu Datar, jalan paving block & bronjong.</li>
                <li>Program ketersediaan air bersih desa & pemagaran kantor desa.</li>
                <li>Penertiban aparatur, peningkatan kapasitas BPD, & pemilihan RT/RW.</li>
                <li>Pengajian rutin Kamis, Hari Santri, dan kegiatan kemasyarakatan.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 3. KARTU PENUTUP / KONDISI SAAT INI */}
      <div className="p-4 rounded-xl text-center bg-emerald-900/5 border border-emerald-900/10">
        <p className="text-xs font-medium italic text-emerald-900">
          "Dari desa pemekaran pada tahun 1982, Desa Cibodas terus berkembang melalui perbaikan infrastruktur, tata kelola pemerintahan yang baik, serta semangat gotong royong warga."
        </p>
      </div>
    </div>,


    <div key="geo" className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          { e: "📍", l: "Kecamatan", v: "Sukatani" },
          { e: "🏛️", l: "Kabupaten", v: "Purwakarta" },
          { e: "🌐", l: "Provinsi", v: "Jawa Barat" },
          { e: "📮", l: "Kode Pos", v: "41167" },
          { e: "⛰️", l: "Topografi", v: "Berbukit (±333 mdpl)" },
          { e: "🚗", l: "Tol Jatiluhur", v: "±13 km" },
          { e: "🚗", l: "Tol Sadang", v: "±22 km" },
          { e: "🏔️", l: "Gunung Terdekat", v: "Bongkok, Parang, Lembu, Cupu" },
        ].map((r) => (
          <div
            key={r.l}
            className="flex items-center gap-3 p-4 rounded-xl"
            style={{ backgroundColor: "rgba(31,77,54,0.06)" }}
          >
            <span className="text-2xl leading-none">{r.e}</span>
            <div>
              <p
                className="text-xs font-semibold"
                style={{ color: "#B5652E" }}
              >
                {r.l}
              </p>
              <p className="text-sm font-medium" style={{ color: "#232B24" }}>
                {r.v}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div
        className="rounded-2xl overflow-hidden h-44 relative"
        style={{ backgroundColor: "#7ba88a" }}
      >
        <img
          src={IMG.villageLake}
          alt="Pemandangan desa dan danau di perbukitan Cibodas"
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(31,77,54,0.65) 0%, transparent 55%)",
          }}
        />
        <div
          className="absolute bottom-3 left-4 text-sm font-medium"
          style={{ color: "#FAF6EC" }}
        >
          Kawasan Desa Cibodas & Waduk Jatiluhur
        </div>
      </div>
    </div>,

    <div key="visi-misi" className="space-y-6">
      {/* 1. KARTU VISI DESA */}
      <div
        className="rounded-2xl p-6 border-l-4 shadow-sm"
        style={{
          backgroundColor: "rgba(31,77,54,0.06)",
          borderColor: "#1F4D36",
        }}
      >
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-bold px-2.5 py-1 rounded text-white bg-[#1F4D36]">
            VISI DESA CIBODAS
          </span>
          <span className="text-xs text-gray-500 font-medium">Periode Jabatan</span>
        </div>

        <h3
          className="font-bold text-xl sm:text-2xl leading-snug mb-3"
          style={{ fontFamily: "'Fraunces', serif", color: "#1F4D36" }}
        >
          "Terwujudnya Desa Cibodas yang Maju, Mandiri, Sejahtera, dan Berkelanjutan Berlandaskan Nilai Agama dan Gotong Royong."
        </h3>

        <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "rgba(35,43,36,0.75)" }}>
          Komitmen Pemerintah Desa Cibodas di bawah kepemimpinan Kepala Desa <strong>Cep Supriatna</strong> dalam mendorong percepatan pembangunan infrastruktur, tata kelola yang transparan, serta peningkatan kualitas hidup seluruh warga desa.
        </p>
      </div>

      {/* 2. DAFTAR MISI DESA */}
      <div>
        <h3
          className="font-bold text-lg mb-4 flex items-center gap-2"
          style={{ fontFamily: "'Fraunces', serif", color: "#1F4D36" }}
        >
          🎯 Misi Pembangunan Desa
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* MISI 1 */}
          <div className="bg-white/70 rounded-2xl p-4 border border-emerald-900/10 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-xs"
                style={{ backgroundColor: "#1F4D36" }}
              >
                01
              </div>
              <h4 className="font-semibold text-sm" style={{ color: "#232B24" }}>
                Pemerintahan & Pelayanan Publik
              </h4>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed pl-11">
              Mewujudkan tata kelola pemerintahan desa yang jujur, transparan, akuntabel, dan responsif terhadap kebutuhan serta pelayanan masyarakat secara adil.
            </p>
          </div>

          {/* MISI 2 */}
          <div className="bg-white/70 rounded-2xl p-4 border border-emerald-900/10 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-xs"
                style={{ backgroundColor: "#B5652E" }}
              >
                02
              </div>
              <h4 className="font-semibold text-sm" style={{ color: "#232B24" }}>
                Infrastruktur & Sarana Lingkungan
              </h4>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed pl-11">
              Meningkatkan kualitas infrastruktur jalan desa, sarana air bersih, jaringan drainase/bronjong, serta pemeliharaan fasilitas umum di setiap wilayah RT/RW.
            </p>
          </div>

          {/* MISI 3 */}
          <div className="bg-white/70 rounded-2xl p-4 border border-emerald-900/10 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-xs"
                style={{ backgroundColor: "#B5652E" }}
              >
                03
              </div>
              <h4 className="font-semibold text-sm" style={{ color: "#232B24" }}>
                Pemberdayaan Ekonomi Lokal
              </h4>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed pl-11">
              Mendorong kemandirian ekonomi warga melalui penguatan UMKM, optimalisasi potensi sektor pertanian/perkebunan, dan pengembangan BUMDes.
            </p>
          </div>

          {/* MISI 4 */}
          <div className="bg-white/70 rounded-2xl p-4 border border-emerald-900/10 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-xs"
                style={{ backgroundColor: "#1F4D36" }}
              >
                04
              </div>
              <h4 className="font-semibold text-sm" style={{ color: "#232B24" }}>
                Sosial, Agama & Kebudayaan
              </h4>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed pl-11">
              Meningkatkan kegiatan keagamaan, pembinaan generasi muda dan santri, serta merawat tradisi kebudayaan lokal dan semangat gotong royong antarwarga.
            </p>
          </div>
        </div>
      </div>

      {/* 3. KARTU SLOGAN / CATATAN */}
      <div className="p-4 rounded-xl text-center bg-emerald-900/5 border border-emerald-900/10">
        <p className="text-xs font-medium italic text-emerald-900">
          "Bersama Membangun Desa Cibodas: Transparan dalam Pelayanan, Nyata dalam Pembangunan."
        </p>
      </div>
    </div>,

    <div key="batas" className="space-y-3">
      {[
        { dir: "Utara", v: "Berbatasan dengan desa Sukatani" },
        { dir: "Selatan", v: "Berbatasan dengan desa Cianting Utara dan Cianting Induk" },
        { dir: "Timur", v: "Berbatasan dengan desa Pasir Munjul" },
        { dir: "Barat", v: "Berbatasan dengan desa Cianting Utara" },

      ].map((b) => (
        <div
          key={b.dir}
          className="flex items-start gap-4 p-4 rounded-xl"
          style={{ backgroundColor: "rgba(31,77,54,0.06)" }}
        >
          <span
            className="text-sm font-bold w-20 flex-shrink-0 pt-0.5"
            style={{ color: "#1F4D36" }}
          >
            {b.dir}
          </span>
          <span className="text-sm" style={{ color: "rgba(35,43,36,0.7)" }}>
            {b.v}{" "}
          </span>
        </div>
      ))}
      <div
        className="rounded-2xl overflow-hidden h-44 mt-3"
        style={{ backgroundColor: "#9dc4a8" }}
      >
        <img
          src={IMG.aerialView}
          alt="Pemandangan aerial kawasan Desa Cibodas"
          className="w-full h-full object-cover"
        />
      </div>
    </div>,
  ];

  return (
    <section
      id="profil"
      className="py-20 px-4"
      style={{ backgroundColor: "#FAF6EC" }}
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionTitle
            badge="Mengenal Desa"
            title="Profil Desa Cibodas"
            subtitle="Desa berbukit yang sejuk di kaki Gunung Bongkok dan Gunung Parang, dikelilingi alam yang kaya dan budaya Sunda yang hangat."
          />
        </Reveal>

        <Reveal delay={0.1}>
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex flex-row lg:flex-col gap-2 lg:w-52 flex-shrink-0 overflow-x-auto">
              {tabs.map((t, i) => (
                <button
                  key={t}
                  onClick={() => setTab(i)}
                  className="text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 flex-shrink-0"
                  style={{
                    backgroundColor:
                      tab === i ? "#1F4D36" : "rgba(31,77,54,0.06)",
                    color: tab === i ? "#FAF6EC" : "#232B24",
                    borderLeft:
                      tab === i
                        ? "4px solid #E8AA3D"
                        : "4px solid transparent",
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex-1">
              <div
                key={tab}
                style={{ animation: "fadeSlideIn 0.3s ease" }}
              >
                {contents[tab]}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ─── STATISTIK ────────────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  target,
  suffix = "",
  color,
}: {
  icon: React.ReactNode;
  label: string;
  target: number;
  suffix?: string;
  color: string;
}) {
  const { ref, inView } = useInView();
  const count = useCountUp(target, inView);
  return (
    <div
      ref={ref}
      className="rounded-2xl p-5 flex flex-col items-center text-center transition-all duration-300 hover:-translate-y-1.5"
      style={{
        backgroundColor: "#fff",
        boxShadow: "0 4px 20px rgba(31,77,54,0.08)",
        border: "1px solid rgba(31,77,54,0.07)",
      }}
    >
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center mb-3"
        style={{ backgroundColor: `${color}18`, color }}
      >
        {icon}
      </div>
      <div
        className="text-3xl md:text-4xl font-bold mb-1.5"
        style={{ fontFamily: "'Fraunces', serif", color }}
      >
        {count.toLocaleString("id")}
        {suffix}
      </div>
      <div
        className="text-xs leading-tight"
        style={{ color: "rgba(35,43,36,0.55)" }}
      >
        {label}
      </div>
    </div>
  );
}

function Statistik() {
  const { ref: chartRef, inView: chartIn } = useInView();

  const genderData = [
    { name: "Laki-laki", value: 2064, color: "#1F4D36" },
    { name: "Perempuan", value: 2079, color: "#B5652E" },
  ];
  const eduData = [
    { name: "PAUD/TK", murid: 330 },
    { name: "SD/MI", murid: 432 },
  ];

  return (
    <section
      id="statistik"
      className="py-20 px-4"
      style={{ backgroundColor: "#F0EBE0" }}
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionTitle
            badge="Data & Statistik"
            title="Desa Cibodas dalam Angka"
            subtitle="Kependudukan, pendidikan, dan fasilitas kesehatan berdasarkan data Prodeskel Kemendagri."
          />
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <StatCard
            icon={<Users size={20} />}
            label="Total Penduduk"
            target={4143}
            suffix=" jiwa"
            color="#1F4D36"
          />
          <StatCard
            icon={<Home size={20} />}
            label="Kepala Keluarga"
            target={1499}
            suffix=" KK"
            color="#B5652E"
          />
          <StatCard
            icon={<Users size={20} />}
            label="Penduduk Laki-laki"
            target={2064}
            suffix=" jiwa"
            color="#1F4D36"
          />
          <StatCard
            icon={<Users size={20} />}
            label="Penduduk Perempuan"
            target={2079}
            suffix=" jiwa"
            color="#B5652E"
          />
          <StatCard
            icon={<GraduationCap size={20} />}
            label="Murid SD"
            target={432}
            color="#E8AA3D"
          />
          <StatCard
            icon={<Heart size={20} />}
            label="Unit Posyandu"
            target={5}
            color="#4F84A8"
          />
        </div>

        <div ref={chartRef} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className="rounded-2xl p-6"
            style={{
              backgroundColor: "#fff",
              boxShadow: "0 4px 20px rgba(31,77,54,0.08)",
            }}
          >
            <h3
              className="font-bold mb-1 text-lg"
              style={{ fontFamily: "'Fraunces', serif", color: "#1F4D36" }}
            >
              Rasio Penduduk
            </h3>
            <p
              className="text-xs mb-4"
              style={{ color: "rgba(35,43,36,0.5)" }}
            >
              Laki-laki vs Perempuan
            </p>
            <div className="h-48">
              {chartIn && (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={genderData}
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {genderData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v: number) => [
                        `${v.toLocaleString("id")} jiwa`,
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="flex justify-center gap-6 mt-2">
              {genderData.map((d) => (
                <div key={d.name} className="flex items-center gap-2 text-xs">
                  <div
                    className="w-3 h-3 rounded-sm"
                    style={{ backgroundColor: d.color }}
                  />
                  <span style={{ color: "rgba(35,43,36,0.65)" }}>
                    {d.name}: {d.value.toLocaleString("id")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-2xl p-6"
            style={{
              backgroundColor: "#fff",
              boxShadow: "0 4px 20px rgba(31,77,54,0.08)",
            }}
          >
            <h3
              className="font-bold mb-1 text-lg"
              style={{ fontFamily: "'Fraunces', serif", color: "#1F4D36" }}
            >
              Jumlah Murid
            </h3>
            <p
              className="text-xs mb-4"
              style={{ color: "rgba(35,43,36,0.5)" }}
            >
              Per jenjang pendidikan
            </p>
            <div className="h-48">
              {chartIn && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={eduData} barSize={48}>
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: "rgba(35,43,36,0.55)" }}
                    />
                    <YAxis tick={{ fontSize: 11, fill: "rgba(35,43,36,0.55)" }} />
                    <Tooltip
                      formatter={(v: number) => [`${v} murid`]}
                    />
                    <Bar dataKey="murid" fill="#1F4D36" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        <p
          className="text-center text-xs mt-5"
          style={{ color: "rgba(35,43,36,0.4)" }}
        >
          Data per Tahun 2025 — Sumber: Kuesioner Pengukuran Data Indeks Desa Tahun 2025, Kementerian Desa dan Pembangunan Daerah Tertinggal (Kemendes PDT)..{" "}
          <button
            onClick={() =>
              document
                .querySelector("#kontak")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="underline"
            style={{ color: "#B5652E" }}
          >
            Perlu data terbaru? Hubungi kantor desa.
          </button>
        </p>
      </div>
    </section>
  );
}

// ─── PETA WILAYAH ───────────────────────────────────────────

interface Pin {
  id: string;
  lat: number;
  lng: number;
  label: string;
  cat: string;
  color: string;
  image?: string;    // Foto lokasi/UMKM (opsional)
  gmapUrl?: string;  // Link Google Maps spesifik titik tersebut
}

// ─── KOMPONEN PEMBANTU UNTUK FLY TO ──────────────────────────────────────────
// Komponen ini harus berada di dalam <MapContainer> agar bisa menggunakan useMap()
function MapFlyTo({ activePin }: { activePin: Pin | null }) {
  const map = useMap();

  React.useEffect(() => {
    if (activePin) {
      // Pindahkan fokus peta secara halus ke lokasi pin yang diklik
      map.flyTo([activePin.lat, activePin.lng], 16, {
        duration: 1.5,
      });
    }
  }, [activePin, map]);

  return null;
}

// Generator Ikon Dinamis
const createCustomIcon = (color: string) => {
  const iconHtml = renderToString(
    <div className="relative flex items-center justify-center" style={{ width: '32px', height: '32px' }}>
      <div
        className="absolute inset-0 rounded-full animate-ping opacity-25"
        style={{ backgroundColor: color }}
      />
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-[2.5px] border-[#FAF6EC]"
        style={{ backgroundColor: color }}
      >
        <MapPin size={14} color="#FAF6EC" />
      </div>
    </div>
  );

  return L.divIcon({
    html: iconHtml,
    className: 'custom-leaflet-pin',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

export function PetaWilayah() {
  const centerPosition: [number, number] = [-6.626925, 107.41820079];
  const [activePin, setActivePin] = useState<Pin | null>(null);

  // Reference ke setiap Marker untuk membuka Popup secara terprogram saat item list diklik
  const markerRefs = useRef<{ [key: string]: L.Marker | null }>({});

  const geojsonData = {
    type: "FeatureCollection",
    name: "idn_admin4",
    features: [{
      type: "Feature",
      properties: { adm4_name: "Cibodas", center_lat: -6.626925, center_lon: 107.41820079 },
      geometry: {
        type: "Polygon",
        coordinates: [[[107.427030100000195, -6.62978], [107.427258400000085, -6.629581099999882], [107.42734, -6.629509999999868], [107.42758, -6.62915], [107.42775, -6.62848], [107.427820000000168, -6.62825], [107.42787, -6.62734], [107.4288600000001, -6.62642], [107.430280000000153, -6.625269999999887], [107.43017, -6.625], [107.43, -6.62467], [107.42971, -6.62425], [107.42933, -6.62375], [107.42902, -6.623339999999814], [107.42854, -6.62278], [107.42824000000013, -6.622389999999882], [107.42772, -6.62184], [107.427570000000117, -6.62171], [107.42728000000011, -6.621649999999875], [107.427090000000192, -6.621689999999887], [107.426740000000166, -6.621759999999824], [107.42626, -6.62197], [107.42567, -6.622259999999869], [107.42524, -6.622429999999838], [107.424850000000106, -6.6225], [107.424350000000118, -6.622549999999819], [107.42384, -6.622549999999819], [107.423450000000116, -6.62253], [107.422860000000128, -6.6225], [107.42234, -6.622519999999895], [107.421920000000171, -6.62258], [107.42159, -6.62265], [107.421300000000201, -6.622769999999889], [107.421010000000194, -6.62285], [107.42069, -6.62287], [107.42036, -6.62282], [107.419960000000174, -6.62266], [107.419820000000129, -6.6226], [107.419370000000185, -6.6226], [107.419140000000198, -6.62265], [107.419050000000198, -6.62262], [107.418760000000191, -6.6227], [107.41861, -6.62271], [107.41843, -6.62265], [107.418160000000114, -6.6225], [107.41743, -6.622139999999888], [107.41677, -6.62188], [107.416679100000124, -6.621869499999889], [107.4163448, -6.621689999999887], [107.415720400000055, -6.621713899999918], [107.415298300000131, -6.62178629999994], [107.41509, -6.62174], [107.414760000000172, -6.62175], [107.414380000000165, -6.6218], [107.414090000000158, -6.62175], [107.41393, -6.62168], [107.413800000000151, -6.62158], [107.41368000000017, -6.62154], [107.413210000000163, -6.62149], [107.41281, -6.62143], [107.41255, -6.62134], [107.41227, -6.62111], [107.412080000000117, -6.620899999999892], [107.41177, -6.619849999999872], [107.41164, -6.61908], [107.41159, -6.61891], [107.41121, -6.61869], [107.41097, -6.61857], [107.410020000000202, -6.617819999999881], [107.409670000000176, -6.61756], [107.40949, -6.61755], [107.40913, -6.61758], [107.408568600000194, -6.617649099999937], [107.408503, -6.61873049999997], [107.408383500000127, -6.619855199999961], [107.408015900000123, -6.62131409999995], [107.407825500000172, -6.622949699999936], [107.4079, -6.62326], [107.40797, -6.62357], [107.407968200000084, -6.623874699999931], [107.408062200000188, -6.624225599999818], [107.407653700000139, -6.62481779999996], [107.407318100000111, -6.625677799999892], [107.406961100000046, -6.625804799999912], [107.406995400000199, -6.626530899999864], [107.407600000000173, -6.62662], [107.407840000000135, -6.62667], [107.40802, -6.62675], [107.408090000000186, -6.626849999999877], [107.40808, -6.627], [107.407980000000123, -6.62722], [107.407840000000135, -6.627389999999878], [107.407540000000154, -6.628059999999891], [107.40694, -6.62886], [107.40682, -6.62903], [107.4068, -6.62922], [107.40682, -6.6294], [107.407010000000184, -6.62969], [107.407190000000128, -6.62988], [107.407370000000128, -6.62994], [107.40762, -6.629929999999888], [107.40781, -6.62984], [107.40902, -6.62975], [107.409030000000143, -6.63001], [107.409060000000181, -6.63057], [107.409060000000181, -6.630639999999858], [107.409440000000131, -6.632059899999945], [107.409828400000151, -6.6332167999999], [107.40989, -6.633399899999972], [107.409927100000118, -6.633643099999915], [107.410461400000088, -6.633619199999885], [107.410796100000084, -6.633281299999908], [107.411103700000126, -6.633139599999822], [107.411720600000194, -6.633220699999868], [107.4121722000001, -6.633890899999813], [107.412538200000199, -6.634199899999885], [107.4132, -6.63454], [107.4141, -6.63558], [107.414180000000101, -6.63568], [107.414410000000146, -6.6359], [107.41466, -6.636099999999885], [107.4148, -6.636169999999822], [107.41557, -6.63628], [107.41604000000018, -6.63632], [107.41655, -6.63634], [107.41682, -6.63632], [107.41715, -6.63634], [107.417450000000144, -6.636349999999879], [107.41756, -6.63636], [107.417980000000114, -6.63638], [107.41844, -6.636389999999892], [107.41922, -6.63643], [107.41966, -6.63643], [107.420109900000114, -6.636419999999816], [107.420267800000033, -6.636419899999964], [107.420376000000147, -6.636217299999828], [107.42100830000004, -6.63507049999987], [107.421448900000087, -6.635200299999951], [107.4227254, -6.635348], [107.423031700000138, -6.635016599999972], [107.423229800000172, -6.635037599999919], [107.423558500000183, -6.634794099999908], [107.424718400000074, -6.633578799999896], [107.424672100000123, -6.633117099999822], [107.424648100000127, -6.632699299999956], [107.424999400000047, -6.632565599999907], [107.425131400000112, -6.632564999999886], [107.425286100000164, -6.632718199999942], [107.426164700000186, -6.632471999999893], [107.426692900000035, -6.63234999999986], [107.42679, -6.63069], [107.427030100000195, -6.62978]]]
      }
    }]
  };

  const pins: Pin[] = [
    { id: "Keripik Simanalagi", lat: -6.629891, lng: 107.407697, label: "Keripik Simanalagi", cat: "UMKM", color: "#FF7F50", gmapUrl: "https://maps.app.goo.gl/eM9daLeaCQqW3r4x6" },
    { id: "Peyeum Ibu Haryati", lat: -6.636299, lng: 107.417679, label: "Peyeum Ibu Haryati", cat: "UMKM", color: "#FF7F50", gmapUrl: "https://maps.app.goo.gl/S2wA5EjYz1ADQ4G79?g_st=ac" },
    { id: "Tape Teh Oneng", lat: -6.627090, lng: 107.419256, label: "Tape Teh Oneng", cat: "UMKM", color: "#FF7F50", gmapUrl: "https://maps.app.goo.gl/Qmn6AxS5fWcAWsig8?g_st=ac" },
    { id: "Peyeum Haji Bajang", lat: -6.627262, lng: 107.418458, label: "Peyeum Haji Bajang", cat: "UMKM", color: "#FF7F50", gmapUrl: "https://maps.app.goo.gl/8njrBtTXDV7qYZ1j6?g_st=ac" },
    { id: "Gaplek Ngabret", lat: -6.636178, lng: 107.415497, label: "Gaplek Ngabret", cat: "UMKM", color: "#FF7F50", gmapUrl: "https://maps.app.goo.gl/VhKHxeUGgZDuj1fF9" },
    { id: "Tape Bapak Adi", lat: -6.627592, lng: 107.416070, label: "Tape Bapak Adi", cat: "UMKM", color: "#FF7F50", gmapUrl: "https://maps.app.goo.gl/WQ5eXBMGcYPMaHnS8?g_st=ac" },
  ];

  const legendItems = [
    { color: "#FF7F50", label: "UMKM" },
    { color: "#007BFF", label: "Pendidikan" },
    { color: "#E83E8C", label: "Kesehatan/Ekonomi" },
    { color: "#FFD700", label: "Wisata" },
    { color: "#9370DB", label: "Fasilitas" },
  ];

  // Handler saat item dari list diklik
  const handleSelectPin = (pin: Pin) => {
    setActivePin(pin);
    const marker = markerRefs.current[pin.id];
    if (marker) {
      marker.openPopup();
    }
  };

  // Komponen Pembantu untuk Tombol Close
  function ClosePopupButton() {
    const map = useMap();
    return (
      <button
        onClick={() => map.closePopup()}
        type="button"
        className="absolute top-2.5 right-2.5 z-20 w-6 h-6 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all duration-200 active:scale-95"
        aria-label="Tutup Popup"
      >
        <X size={13} />
      </button>
    );
  }

  return (
    <section id="peta" className="py-20 px-4" style={{ backgroundColor: "#FAF6EC" }}>
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionTitle
            badge="Peta Wilayah"
            title="Peta Desa Cibodas Interaktif"
            subtitle="Titik-titik penting di wilayah Desa Cibodas — klik pin untuk informasi detail."
          />
        </Reveal>

        {/* CONTAINER UTAMA: GRID RESPONSIVE (1 kolom di HP, 3 kolom di Desktop) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* SIDEBAR / LIST LOKASI */}
          <div
            className="lg:col-span-1 rounded-3xl p-4 shadow-md bg-white border border-[#1F4D36]/10 max-h-[480px] overflow-y-auto flex flex-col gap-2 order-2 lg:order-2"
          >
            <div className="pb-2 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-[#1F4D36] text-sm">Daftar Lokasi ({pins.length})</h3>
              <span className="text-[11px] text-gray-400">Klik untuk melihat</span>
            </div>

            {pins.map((pin) => {
              const isSelected = activePin?.id === pin.id;
              return (
                <div
                  key={pin.id}
                  onClick={() => handleSelectPin(pin)}
                  className={`w-full text-left p-2.5 rounded-2xl transition-all duration-200 flex items-center justify-between border cursor-pointer ${isSelected
                    ? "bg-[#1F4D36]/5 border-[#1F4D36] shadow-sm"
                    : "bg-[#FAF6EC]/50 border-transparent hover:bg-[#FAF6EC] hover:border-gray-200"
                    }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    {/* Thumbnail Foto / Icon fallback */}
                    {pin.image ? (
                      <img
                        src={pin.image}
                        alt={pin.label}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 border border-black/5"
                      />
                    ) : (
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${pin.color}20`, color: pin.color }}
                      >
                        <MapPin size={18} />
                      </div>
                    )}

                    <div className="truncate">
                      <h4 className="font-semibold text-xs text-[#1F4D36] truncate">{pin.label}</h4>
                      <span className="text-[10px] text-gray-500">{pin.cat}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {/* Shortcut Link GMap */}
                    <a
                      href={pin.gmapUrl || `https://maps.google.com/?q=${pin.lat},${pin.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()} // Supaya klik link tidak menitrigger handleSelectPin
                      className="p-1.5 hover:bg-gray-200/60 rounded-lg text-gray-500 hover:text-[#1F4D36] transition-colors"
                      title="Buka di Google Maps"
                    >
                      <ExternalLink size={14} />
                    </a>

                    <ChevronRight
                      size={16}
                      className={`text-gray-400 transition-transform ${isSelected ? "rotate-90 text-[#1F4D36]" : ""
                        }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* AREA PETA */}
          <div
            className="lg:col-span-2 rounded-3xl overflow-hidden relative shadow-md z-0 order-1 lg:order-1"
            style={{
              border: "2px solid rgba(31,77,54,0.12)",
              height: "480px",
            }}
          >
            <MapContainer
              center={centerPosition}
              zoom={14}
              scrollWheelZoom={true}
              style={{ width: "100%", height: "100%" }}
            >
              {/* Controller animasi gerakan kamera peta */}
              <MapFlyTo activePin={activePin} />

              <LayersControl position="topright">
                <LayersControl.BaseLayer checked name="Peta Jalan">
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                </LayersControl.BaseLayer>

                <LayersControl.BaseLayer name="Peta Satelit">
                  <TileLayer
                    attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  />
                </LayersControl.BaseLayer>
              </LayersControl>

              <GeoJSON
                data={geojsonData as any}
                style={{
                  color: "#ffffff",
                  weight: 2,
                  fillColor: "#1F4D36",
                  fillOpacity: 0.4
                }}
              />

              {pins.map((pin) => (
                <Marker
                  key={pin.id}
                  position={[pin.lat, pin.lng]}
                  icon={createCustomIcon(pin.color)}
                  ref={(ref) => {
                    markerRefs.current[pin.id] = ref;
                  }}
                  eventHandlers={{
                    click: () => setActivePin(pin),
                  }}
                >
                  <Popup closeButton={false}> {/* Set closeButton={false} agar tombol asli Leaflet hilang */}
                    <div className="w-[220px] overflow-hidden rounded-2xl bg-white shadow-xl border border-gray-100/80 font-sans group relative">

                      {/* Tombol Close Kustom (Di dalam area teratas) */}
                      <ClosePopupButton />

                      {/* Foto Lokasi / Header Visual */}
                      {pin.image ? (
                        <div className="w-full h-32 overflow-hidden bg-gray-100 relative">
                          <img
                            src={pin.image}
                            alt={pin.label}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          {/* Soft Dark Gradient Overlay */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

                          {/* Badge Kategori Modern */}
                          <span
                            className="absolute top-2.5 left-2.5 text-[9px] font-bold tracking-wide uppercase px-2.5 py-1 rounded-full backdrop-blur-md shadow-sm border border-white/20 z-10"
                            style={{
                              backgroundColor: `${pin.color}CC`,
                              color: "#FFFFFF",
                            }}
                          >
                            {pin.cat}
                          </span>
                        </div>
                      ) : (
                        <div className="pt-3 px-3.5 pb-0 flex items-center justify-between">
                          <span
                            className="text-[10px] font-bold tracking-wide uppercase px-2.5 py-1 rounded-full inline-block"
                            style={{
                              backgroundColor: `${pin.color}1A`,
                              color: pin.color,
                            }}
                          >
                            {pin.cat}
                          </span>
                        </div>
                      )}

                      {/* Detail Info & Body */}
                      <div className="p-3.5 bg-white">
                        <h4 className="font-bold text-sm text-[#1F4D36] leading-snug tracking-tight mb-3 line-clamp-2 pr-2">
                          {pin.label}
                        </h4>

                        {/* Tombol Google Maps / Petunjuk Arah */}
                        <a
                          href={pin.gmapUrl || `https://www.google.com/maps/search/?api=1&query=${pin.lat},${pin.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2 px-3 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-2 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
                          style={{
                            backgroundColor: "#1F4D36",
                            color: "#FAF6EC",
                          }}
                        >
                          <Navigation size={13} className="shrink-0 transition-transform duration-300 group-hover:rotate-12" />
                          <span>Petunjuk Arah</span>
                        </a>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>

            {/* BOX LEGENDA MAPS */}
            <div
              className="absolute bottom-4 left-4 rounded-xl p-3 shadow-lg max-w-[180px] sm:max-w-[200px]"
              style={{
                backgroundColor: "rgba(250,246,236,0.95)",
                zIndex: 400,
                border: "1px solid rgba(31,77,54,0.1)"
              }}
            >
              <p className="text-xs font-bold mb-2 text-[#1F4D36]">Keterangan</p>
              {legendItems.map((l) => (
                <div key={l.label} className="flex items-center gap-2 text-xs mb-1.5 last:mb-0">
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: l.color }}
                  />
                  <span className="text-[#232B24] font-medium text-[11px]">{l.label}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* TOMBOL GOOGLE MAPS */}
        <div className="mt-8 text-center">
          <a
            href="https://maps.google.com/?q=Desa+Cibodas+Sukatani+Purwakarta"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all hover:scale-105 shadow-sm"
            style={{ backgroundColor: "#1F4D36", color: "#FAF6EC" }}
          >
            <Navigation size={16} />
            Buka di Google Maps
          </a>
        </div>
      </div>
    </section>
  );
}

// ─── PEMERINTAHAN DESA ───────────────────────────────────────────────────────

interface Official {
  id: string;
  name: string;
  role: string;
  level: number;
  note?: string; // Kita gunakan "dusun1" atau "dusun2" untuk mapping relasi RW
  photo: string;
  phone?: string; // <-- 1. Tambahkan properti ini
}

const OFFICIALS: Official[] = [
  { id: "bpd", name: "Nanang", role: "Ketua BPD", level: 0, photo: "/images/perangkat/bpd.png" },
  { id: "kades", name: "Cep Supriatna", role: "Kepala Desa", level: 0, photo: "/images/perangkat/kades.png" },
  { id: "sekdes", name: "Gian Rizky Ramadhan", role: "Sekretaris Desa", level: 1, photo: "/images/perangkat/sekdes.png" },
  { id: "kaur-umum", name: "Netty Nuraidah", role: "Kaur Tata Usaha dan Umum", level: 2, photo: "/images/perangkat/kaur-umum.png" },
  { id: "kaur-keuangan", name: "Muhamad Firmansah", role: "Kaur Keuangan", level: 2, photo: "/images/perangkat/kaur-keuangan.png" },
  { id: "kaur-perencanaan", name: "Siti Fatimah", role: "Kaur Perencanaan", level: 2, photo: "/images/perangkat/kaur-perencanaan.png" },
  { id: "kasi-pemerintahan", name: "Ina Sukma Rinika", role: "Kasi Pemerintahan", level: 2, photo: "/images/perangkat/kasi-pemerintahan.png" },
  { id: "kasi-kesejahteraan", name: "Maman Lukmanul Hakim", role: "Kasi Kesejahteraan", level: 2, photo: "/images/perangkat/kasi-kesejahteraan.png" },
  { id: "kasi-pelayanan", name: "Isri Damayanti", role: "Kasi Pelayanan", level: 2, photo: "/images/perangkat/kasi-pelayanan.png" },

  // LEVEL 3: KEPALA DUSUN
  { id: "kadus1", name: "Triyana", role: "Kepala Dusun 01", level: 3, photo: "/images/perangkat/dusun_1.png" },
  { id: "kadus2", name: "Maman", role: "Kepala Dusun 02", level: 3, photo: "/images/perangkat/dusun_02.png" },

  // LEVEL 4: KETUA RW (Baru dimasukkan)
  { id: "rw1", name: "Asep Mulya", role: "Ketua RW 01", level: 4, note: "dusun1", photo: "/images/perangkat/rw1.png" },
  { id: "rw2", name: "Ujen", role: "Ketua RW 02", level: 4, note: "dusun1", photo: "/images/perangkat/rw2.png" },
  { id: "rw3", name: "Iwan", role: "Ketua RW 03", level: 4, note: "dusun2", photo: "/images/perangkat/rw3.png" },
  { id: "rw4", name: "Adang", role: "Ketua RW 04", level: 4, note: "dusun2", photo: "/images/perangkat/rw4.png" },
];

function OfficialCard({
  official,
  size = "md",
  onClick,
}: {
  official: Official;
  size?: "lg" | "md" | "sm";
  onClick?: () => void;
}) {
  const isPlaceholder = official.note === "placeholder";
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center text-center transition-all duration-200 hover:-translate-y-1 rounded-2xl p-4"
      style={{
        backgroundColor: "rgba(250,246,236,0.1)",
        border: "1px solid rgba(232,170,61,0.2)",
        minWidth: size === "lg" ? "200px" : size === "md" ? "160px" : "130px",
      }}
    >
      <div
        className={`rounded-full overflow-hidden mb-3 ${size === "lg" ? "w-20 h-20" : size === "md" ? "w-14 h-14" : "w-11 h-11"
          }`}
        style={{
          border: "2px solid rgba(232,170,61,0.3)",
        }}
      >
        <img
          src={official.photo}
          alt={official.name}
          className="w-full h-full object-cover"
        />
      </div>

      <div
        className={`font-semibold mb-0.5 ${size === "lg" ? "text-base" : "text-sm"}`}
        style={{ color: "#FAF6EC" }}
      >
        {official.name}
      </div>
      <div
        className="text-xs"
        style={{ color: isPlaceholder ? "rgba(232,170,61,0.6)" : "#E8AA3D" }}
      >
        {official.role}
      </div>
    </button>
  );
}

function Pemerintahan() {
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [modal, setModal] = useState<Official | null>(null);

  // Ambil semua perangkat selain Kepala Desa untuk dimasukkan ke Carousel
  const carouselOfficials = OFFICIALS.slice(2);

  // 🟢 1. Tambahkan state ini untuk pergantian otomatis BPD & Kades di Mobile
  const [mobileLevel0Idx, setMobileLevel0Idx] = useState(0);

  // Data khusus Level 0 (BPD & Kades)
  const bpdData = OFFICIALS.find((o) => o.id === "bpd") || {
    id: "bpd",
    name: "Ketua BPD",
    role: "Badan Permusyawaratan Desa",
    level: 0,
    photo: "/images/perangkat/bpd.png",
  };
  const kadesData = OFFICIALS.find((o) => o.id === "kades") || OFFICIALS[0];

  // Array pasangan BPD & Kades
  const level0Officials = [kadesData, bpdData];

  // 🟢 2. Timer untuk berganti otomatis setiap 3.5 detik di Mobile
  useEffect(() => {
    const timer = setInterval(() => {
      setMobileLevel0Idx((prev) => (prev + 1) % level0Officials.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [level0Officials.length]);


  useEffect(() => {
    if (hovered) return;
    const t = setInterval(() => {
      setCarouselIdx((i) => (i + 1) % carouselOfficials.length);
    }, 4000);
    return () => clearInterval(t);
  }, [hovered, carouselOfficials.length]);

  const visible =
    carouselOfficials.length > 0
      ? Array.from(
        { length: Math.min(3, carouselOfficials.length) },
        (_, i) => carouselOfficials[(carouselIdx + i) % carouselOfficials.length]
      )
      : [];

  return (
    <section
      id="pemerintahan"
      className="py-20 px-4"
      style={{ backgroundColor: "#1F4D36" }}
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionTitle
            badge="Pemerintahan Desa"
            title="Struktur Pemerintahan Desa Cibodas"
            subtitle="Masa Jabatan 2021–2029"
            light
          />
        </Reveal>

        {/* ─── DESKTOP STRUCTURE WITH CONNECTING LINES ─── */}
        <div className="hidden md:block mb-16 overflow-x-auto">
          <div className="flex flex-col items-center w-full" style={{ minWidth: "950px" }}>

            {/* ─── Level 0: BPD & Kepala Desa ─── */}
            <div className="relative flex flex-col items-center pt-1">
              {/* Flex Row Sejajar Antara BPD dan Kades */}
              <div className="relative flex items-center justify-center">

                {/* Kartu BPD (Sisi Kiri) */}
                <div className="relative">
                  {(() => {
                    const bpdData = OFFICIALS.find((o) => o.id === "bpd") || {
                      id: "bpd",
                      name: "Ketua BPD",
                      role: "Badan Permusyawaratan Desa",
                      level: 0,
                      photo: "/images/perangkat/bpd.png",
                    };
                    return (
                      <OfficialCard
                        official={bpdData}
                        size="lg"
                        onClick={() => setModal(bpdData)}
                      />
                    );
                  })()}
                </div>

                {/* GARIS TERPUTUS-PUTUS HORIZONTAL (Koordinasi BPD ke Kades) */}
                <div className="w-16 border-t-2 border-dashed border-[#E8AA3D]/60 my-auto"></div>

                {/* Kartu Utama Kepala Desa (Sisi Kanan) */}
                <div className="relative">
                  <OfficialCard
                    official={OFFICIALS.find((o) => o.id === "kades") || OFFICIALS[0]}
                    size="lg"
                    onClick={() => setModal(OFFICIALS.find((o) => o.id === "kades") || OFFICIALS[0])}
                  />
                </div>
              </div>

              {/* ─── GARIS VERTIKAL LURUS: Dari Bawah Kades ke Atas Sekdes ─── */}
              <div className="relative w-full h-8">
                {/* Garis Lurus Vertikal tepat di sumbu Kades (geser kanan setara setengah lebar BPD + gap) */}
                <div className="absolute top-0 right-[calc(50%-132px)] w-0.5 h-full bg-[#E8AA3D]/40"></div>
              </div>
            </div>

            {/* Level 1: Sekretaris Desa (Posisi diselaraskan tepat di bawah Kades) */}
            <div className="relative flex flex-col items-center w-full">
              <div className="flex justify-center gap-4 w-full relative">
                {OFFICIALS.filter((o) => o.level === 1).map((o) => (
                  <div
                    key={o.id}
                    className="flex flex-col items-center relative"
                    style={{ transform: "translateX(132px)" }} /* Menyejajarkan posisi dengan Kades */
                  >
                    <button
                      onClick={() => setModal(o)}
                      className="rounded-xl px-5 py-3 text-center text-sm transition-all hover:scale-105 z-10"
                      style={{
                        backgroundColor: "rgba(250,246,236,0.1)",
                        border: "1px solid rgba(232,170,61,0.25)",
                        minWidth: "180px",
                      }}
                    >
                      <div className="text-xs mb-1" style={{ color: "#E8AA3D" }}>
                        {o.role}
                      </div>
                      <div className="text-xs opacity-60" style={{ color: "#FAF6EC" }}>
                        {o.name}
                      </div>
                    </button>

                    {/* Garis Vertikal dari Sekdes Turun ke Level KAUR/KASI */}
                    <div className="w-0.5 h-8 bg-[#E8AA3D]/40"></div>
                  </div>
                ))}
              </div>
            </div>

            {/* Level 2: KAUR & KASI */}
            <div className="relative w-full flex flex-col items-center">
              <div className="grid grid-cols-6 gap-0 w-full relative">
                {OFFICIALS.filter((o) => o.level === 2).map((o, idx, arr) => (
                  <div key={o.id} className="relative flex flex-col items-center pt-4 pb-6 px-2">
                    {idx > 0 && (
                      <div className="absolute top-0 left-0 right-1/2 h-0.5 bg-[#E8AA3D]/40"></div>
                    )}
                    {idx < arr.length - 1 && (
                      <div className="absolute top-0 left-1/2 right-0 h-0.5 bg-[#E8AA3D]/40"></div>
                    )}
                    <div className="absolute top-0 w-0.5 h-4 bg-[#E8AA3D]/40"></div>

                    <button
                      onClick={() => setModal(o)}
                      className="rounded-xl px-2 py-2.5 text-center text-xs transition-all hover:scale-105 z-10 w-full"
                      style={{
                        backgroundColor: "rgba(250,246,236,0.07)",
                        border: "1px solid rgba(250,246,236,0.1)",
                        minWidth: "130px",
                      }}
                    >
                      <div className="text-[11px] mb-0.5 font-medium truncate" style={{ color: "#E8AA3D" }}>
                        {o.role}
                      </div>
                      <div className="opacity-55 text-[11px] truncate" style={{ color: "#FAF6EC" }}>
                        {o.name}
                      </div>
                    </button>

                    <div className="absolute bottom-0 w-0.5 h-6 bg-[#E8AA3D]/40"></div>
                    {idx > 0 && (
                      <div className="absolute bottom-0 left-0 right-1/2 h-0.5 bg-[#E8AA3D]/40"></div>
                    )}
                    {idx < arr.length - 1 && (
                      <div className="absolute bottom-0 left-1/2 right-0 h-0.5 bg-[#E8AA3D]/40"></div>
                    )}
                  </div>
                ))}
              </div>
              <div className="w-0.5 h-8 bg-[#E8AA3D]/40"></div>
            </div>

            {/* ─── BLOCK UTAMA BAWAH (DUSUN & RW DIBAGI 2 BAGIAN BESAR SECARA SIMETRIS) ─── */}
            <div className="w-full max-w-[850px] grid grid-cols-2 gap-16 relative">

              {/* HAPUS garis absolute luar yang lama di sini, kita pindahkan ke dalam kolom masing-masing di bawah */}

              {/* AREA DUSUN 01 & RW 1-2 (SISI KIRI) */}
              <div className="flex flex-col items-center relative">

                {/* GARIS BARU: Menarik garis horizontal dari TENGAH Dusun 1 ke arah KANAN (menembus gap-16) */}
                <div className="absolute top-0 left-1/2 -right-[33px] h-0.5 bg-[#E8AA3D]/40"></div>

                {/* Garis Vertikal Kecil ke Atas Kepala Dusun 1 */}
                <div className="absolute top-0 w-0.5 h-4 bg-[#E8AA3D]/40"></div>

                <div className="pt-4 w-full max-w-[240px]">
                  <button
                    onClick={() => setModal(OFFICIALS.find(o => o.id === "kadus1")!)}
                    className="rounded-xl px-4 py-2.5 text-center text-xs transition-all hover:scale-105 z-10 w-full"
                    style={{
                      backgroundColor: "rgba(250,246,236,0.05)",
                      border: "1px solid rgba(79,132,168,0.3)",
                    }}
                  >
                    <div className="text-xs mb-0.5" style={{ color: "#E8AA3D" }}>
                      {OFFICIALS.find(o => o.id === "kadus1")?.role}
                    </div>
                    <div className="opacity-55" style={{ color: "#FAF6EC" }}>
                      {OFFICIALS.find(o => o.id === "kadus1")?.name}
                    </div>
                  </button>
                </div>

                {/* Line Vertikal dari Dusun 1 turun ke Blok RW 1 & 2 */}
                <div className="w-0.5 h-8 bg-[#E8AA3D]/40"></div>

                {/* SUB GRID RW 01 & 02 */}
                <div className="w-full grid grid-cols-2 gap-4 relative">
                  {OFFICIALS.filter((o) => o.level === 4 && o.note === "dusun1").map((rw, idx, arr) => (
                    <div key={rw.id} className="relative flex flex-col items-center pt-4">
                      {idx > 0 && (
                        <div className="absolute top-0 -left-2 right-1/2 h-0.5 bg-[#E8AA3D]/40"></div>
                      )}
                      {idx < arr.length - 1 && (
                        <div className="absolute top-0 left-1/2 -right-2 h-0.5 bg-[#E8AA3D]/40"></div>
                      )}
                      <div className="absolute top-0 w-0.5 h-4 bg-[#E8AA3D]/40"></div>

                      <button
                        onClick={() => setModal(rw)}
                        className="rounded-lg px-2 py-2 text-center text-[11px] transition-all hover:scale-105 z-10 w-full"
                        style={{
                          backgroundColor: "rgba(250,246,236,0.03)",
                          border: "1px solid rgba(232,170,61,0.15)",
                        }}
                      >
                        <div className="font-medium mb-0.5" style={{ color: "#E8AA3D" }}>{rw.role}</div>
                        <div className="opacity-50 truncate" style={{ color: "#FAF6EC" }}>{rw.name}</div>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* AREA DUSUN 02 & RW 3-4 (SISI KANAN) */}
              <div className="flex flex-col items-center relative">

                {/* GARIS BARU: Menarik garis horizontal dari TENGAH Dusun 2 ke arah KIRI (menembus gap-16) */}
                <div className="absolute top-0 -left-[33px] right-1/2 h-0.5 bg-[#E8AA3D]/40"></div>

                {/* Garis Vertikal Kecil ke Atas Kepala Dusun 2 */}
                <div className="absolute top-0 w-0.5 h-4 bg-[#E8AA3D]/40"></div>

                <div className="pt-4 w-full max-w-[240px]">
                  <button
                    onClick={() => setModal(OFFICIALS.find(o => o.id === "kadus2")!)}
                    className="rounded-xl px-4 py-2.5 text-center text-xs transition-all hover:scale-105 z-10 w-full"
                    style={{
                      backgroundColor: "rgba(250,246,236,0.05)",
                      border: "1px solid rgba(79,132,168,0.3)",
                    }}
                  >
                    <div className="text-xs mb-0.5" style={{ color: "#E8AA3D" }}>
                      {OFFICIALS.find(o => o.id === "kadus2")?.role}
                    </div>
                    <div className="opacity-55" style={{ color: "#FAF6EC" }}>
                      {OFFICIALS.find(o => o.id === "kadus2")?.name}
                    </div>
                  </button>
                </div>

                {/* Line Vertikal dari Dusun 2 turun ke Blok RW 3 & 4 */}
                <div className="w-0.5 h-8 bg-[#E8AA3D]/40"></div>

                {/* SUB GRID RW 03 & 04 */}
                <div className="w-full grid grid-cols-2 gap-4 relative">
                  {OFFICIALS.filter((o) => o.level === 4 && o.note === "dusun2").map((rw, idx, arr) => (
                    <div key={rw.id} className="relative flex flex-col items-center pt-4">
                      {idx > 0 && (
                        <div className="absolute top-0 -left-2 right-1/2 h-0.5 bg-[#E8AA3D]/40"></div>
                      )}
                      {idx < arr.length - 1 && (
                        <div className="absolute top-0 left-1/2 -right-2 h-0.5 bg-[#E8AA3D]/40"></div>
                      )}
                      <div className="absolute top-0 w-0.5 h-4 bg-[#E8AA3D]/40"></div>

                      <button
                        onClick={() => setModal(rw)}
                        className="rounded-lg px-2 py-2 text-center text-[11px] transition-all hover:scale-105 z-10 w-full"
                        style={{
                          backgroundColor: "rgba(250,246,236,0.03)",
                          border: "1px solid rgba(232,170,61,0.15)",
                        }}
                      >
                        <div className="font-medium mb-0.5" style={{ color: "#E8AA3D" }}>{rw.role}</div>
                        <div className="opacity-50 truncate" style={{ color: "#FAF6EC" }}>{rw.name}</div>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>


          </div>
        </div>

        {/* ─── MOBILE HEADSHOT (Kades & BPD berganti otomatis) ─── */}
        <div className="block md:hidden">
          <Reveal delay={0.08}>
            <div className="flex flex-col items-center justify-center mb-10">

              {/* Kartu Berganti Otomatis */}
              <div className="relative min-h-[220px] flex items-center justify-center transition-all duration-500">
                <OfficialCard
                  key={level0Officials[mobileLevel0Idx].id}
                  official={level0Officials[mobileLevel0Idx]}
                  size="lg"
                  onClick={() => setModal(level0Officials[mobileLevel0Idx])}
                />
              </div>

              {/* Indikator Titik (Dots) di Bawah Kartu */}
              <div className="flex gap-2 mt-3">
                {level0Officials.map((item, idx) => (
                  <button
                    key={item.id}
                    onClick={() => setMobileLevel0Idx(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${mobileLevel0Idx === idx
                      ? "w-6 bg-[#E8AA3D]"
                      : "w-2 bg-[#E8AA3D]/30"
                      }`}
                    aria-label={`Lihat ${item.role}`}
                  />
                ))}
              </div>

            </div>
          </Reveal>
        </div>

        {/* ─── SLIDER/CAROUSEL PERANGKAT DESA (BERHIMPITAN & PERSEGI PANJANG) ─── */}
        <Reveal delay={0.16}>
          <h3
            className="text-center font-bold text-xl mb-8"
            style={{ fontFamily: "'Fraunces', serif", color: "#FAF6EC" }}
          >
            Galeri Perangkat Desa
          </h3>
          <div
            className="relative max-w-4xl mx-auto px-4"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <div
              className="grid grid-cols-1 sm:grid-cols-3 gap-0 overflow-hidden rounded-2xl shadow-xl"
              style={{
                borderTop: "1px solid rgba(250,246,236,0.15)",
                borderLeft: "1px solid rgba(250,246,236,0.15)"
              }}
            >
              {/* ─── SLIDER/CAROUSEL PERANGKAT DESA (BERHIMPITAN & PERSEGI PANJANG) ─── */}
              {visible.map((o, i) => (
                <button
                  key={`${o.id}-${i}`}
                  onClick={() => setModal(o)}
                  className="flex items-center gap-4 p-5 text-left transition-all hover:bg-white/5 group relative"
                  style={{
                    backgroundColor: "rgba(250,246,236,0.06)",
                    borderRight: "1px solid rgba(250,246,236,0.15)",
                    borderBottom: "1px solid rgba(250,246,236,0.15)",
                    minHeight: "110px", // <-- Sedikit dinaikkan minHeight-nya agar teks tidak terpotong
                  }}
                >
                  <div className="relative shrink-0">
                    <img
                      src={o.photo}
                      alt={o.name}
                      className="w-14 h-14 rounded-full object-cover border-2 border-[#E8AA3D]/40 transition-transform group-hover:scale-105"
                    />
                  </div>

                  <div className="overflow-hidden flex-1">
                    <div
                      className="text-xs font-semibold tracking-wider uppercase mb-1 truncate"
                      style={{ color: "#E8AA3D" }}
                    >
                      {o.role}
                    </div>
                    <div
                      className="text-sm font-medium transition-colors group-hover:text-white truncate"
                      style={{ color: "#FAF6EC" }}
                    >
                      {o.name}
                    </div>

                    {/* ─── TAMBAHKAN KODE INI UNTUK NOMOR TELEPON ─── */}
                    {o.phone && (
                      <div
                        className="inline-flex items-center gap-1.5 text-[11px] mt-1.5 px-2 py-0.5 rounded-md bg-white/5 border border-white/10 opacity-70 transition-all duration-300 group-hover:opacity-100 group-hover:bg-[#E8AA3D]/10 group-hover:border-[#E8AA3D]/30 group-hover:text-[#E8AA3D]"
                        style={{ color: "#FAF6EC" }}
                      >
                        {/* Ikon Telepon SVG yang Clean */}
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                          className="w-3 h-3 text-[#E8AA3D]"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-1.514 2.02a11.542 11.542 0 01-7.017-7.017l2.02-1.514c.361-.272.527-.733.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                        </svg>
                        <span className="font-medium tracking-wide truncate max-w-[120px]">
                          {o.phone}
                        </span>
                      </div>
                    )}

                  </div>
                </button>
              ))}
            </div>

            {/* Tombol navigasi slide dan indikator dot */}
            <div className="flex justify-center items-center gap-4 mt-8">
              <button
                onClick={() =>
                  setCarouselIdx(
                    (i) => (i - 1 + carouselOfficials.length) % carouselOfficials.length
                  )
                }
                className="w-9 h-9 rounded-full flex items-center justify-center transition-colors hover:bg-white/10 shrink-0"
                style={{ border: "1px solid rgba(250,246,236,0.25)", color: "#FAF6EC" }}
                aria-label="Sebelumnya"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="flex gap-1.5 flex-wrap justify-center max-w-[200px]">
                {carouselOfficials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCarouselIdx(i)}
                    className="w-2 h-2 rounded-full transition-all"
                    style={{
                      backgroundColor:
                        i === carouselIdx ? "#E8AA3D" : "rgba(250,246,236,0.25)",
                    }}
                    aria-label={`Slide ${i + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={() =>
                  setCarouselIdx((i) => (i + 1) % carouselOfficials.length)
                }
                className="w-9 h-9 rounded-full flex items-center justify-center transition-colors hover:bg-white/10 shrink-0"
                style={{ border: "1px solid rgba(250,246,236,0.25)", color: "#FAF6EC" }}
                aria-label="Selanjutnya"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </Reveal>

      </div>

      {/* ─── MODAL DIALOG ─── */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={() => setModal(null)}
        >
          <div
            className="rounded-2xl p-8 max-w-xs w-full text-center shadow-2xl"
            style={{ backgroundColor: "#FAF6EC" }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={modal.photo}
              alt={modal.name}
              className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-4 border-[#1F4D36]/10"
            />
            <h3
              className="text-xl font-bold mb-1"
              style={{ fontFamily: "'Fraunces', serif", color: "#1F4D36" }}
            >
              {modal.name}
            </h3>
            <p className="text-sm mb-4" style={{ color: "#B5652E" }}>
              {modal.role}
            </p>

            {/* ─── TAMBAHAN: BAGIAN NOMOR TELEPON & HUBUNGI WHATSAPP ─── */}
            {modal.phone && (
              <div className="mb-6 pt-3 border-t border-[#1F4D36]/10 flex flex-col items-center gap-1 w-full">
                <span className="text-[10px] uppercase tracking-widest opacity-50 font-bold" style={{ color: "#1F4D36" }}>
                  Kontak Perangkat
                </span>
                <a
                  href={`https://wa.me/${modal.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold hover:text-[#B5652E] flex items-center gap-1.5 transition-colors group"
                  style={{ color: "#1F4D36" }}
                  title="Klik untuk chat via WhatsApp"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-3.5 h-3.5 opacity-80 group-hover:animate-pulse"
                  >
                    <path fillRule="evenodd" d="M1.5 4.5a3 3 0 013-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 01-.694 1.955l-1.293.97c1.353 2.8 3.597 5.043 6.397 6.397l.97-1.293a1.875 1.875 0 011.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 01-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5z" clipRule="evenodd" />
                  </svg>
                  <span className="underline underline-offset-4 decoration-[#1F4D36]/30 group-hover:decoration-[#B5652E]/50">
                    {modal.phone}
                  </span>
                </a>
              </div>
            )}

            <button
              onClick={() => setModal(null)}
              className="px-5 py-2 rounded-full text-sm font-medium w-full"
              style={{ backgroundColor: "#1F4D36", color: "#FAF6EC" }}
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </section>
  );
}


// ─── TIM KKN ─────────────────────────────────────────────────────────────────

// ─── INTERFACE & DATA TIM KKN ────────────────────────────────────────────────
interface KKNMember {
  id: string;
  nama: string;
  jabatan: string;
  fakultas: string;
  prodi: string;
  foto?: string;
}

const KKN_TEAM: KKNMember[] = [
  {
    id: "1",
    nama: "Albarqi Surosentono",
    jabatan: "Ketua",
    fakultas: "Agama Islam",
    prodi: "Pendidikan Agama Islam",
    foto: "images/tim/barqi.jpg",
  },
  {
    id: "2",
    nama: "Elyona Ganis Azka",
    jabatan: "Sekretaris 1",
    fakultas: "Ilmu Kesehatan",
    prodi: "Farmasi",
    foto: "images/tim/elyona.png",
  },
  {
    id: "3",
    nama: "Nania Azzahra",
    jabatan: "Sekretaris 2",
    fakultas: "Ilmu Komputer",
    prodi: "Informatika",
    foto: "images/tim/nania.png",
  },
  {
    id: "4",
    nama: "Nasywa Nur Assifa",
    jabatan: "Bendahara",
    fakultas: "Ekonomi dan Bisnis",
    prodi: "Akuntansi",
    foto: "images/tim/nasywa.png",
  },
  {
    id: "5",
    nama: "Muhammad Faisal Al-Ghifari",
    jabatan: "Divisi Acara",
    fakultas: "Ekonomi dan Bisnis",
    prodi: "Manajemen",
    foto: "images/tim/faishal.jpg",
  },
  {
    id: "6",
    nama: "Muhammad Thoriq Syah Gumay",
    jabatan: "Divisi Acara",
    fakultas: "Teknik",
    prodi: "Teknik Elektro",
    foto: "images/tim/thoriq.jpg",
  },
  {
    id: "7",
    nama: "Vina Virnalia",
    jabatan: "Divisi Acara",
    fakultas: "Teknik",
    prodi: "Teknik Industri",
    foto: "images/tim/vina.png",
  },
  {
    id: "8",
    nama: "Kayla Agianisa Halim",
    jabatan: "Divisi Humas",
    fakultas: "Agama Islam",
    prodi: "Manajemen Pendidikan Islam",
    foto: "images/tim/kayla.JPG",
  },
  {
    id: "9",
    nama: "Rosiana Gita Safitri",
    jabatan: "Divisi Humas",
    fakultas: "Ilmu Sosial dan Politik",
    prodi: "Ilmu Pemerintahan",
    foto: "images/tim/gita.JPG",
  },
  {
    id: "10",
    nama: "Khairunnisa Lubis",
    jabatan: "Divisi Logistik & Konsumsi",
    fakultas: "Ekonomi dan Bisnis",
    prodi: "Manajemen",
    foto: "images/tim/nisa.JPG",
  },
  {
    id: "11",
    nama: "Yogi Dwi Saputra",
    jabatan: "Divisi Logistik & Konsumsi",
    fakultas: "Teknik",
    prodi: "Teknik Industri",
    foto: "images/tim/yogi.jpg",
  },
  {
    id: "12",
    nama: "Mukendi",
    jabatan: "Divisi PDD",
    fakultas: "Ilmu Sosial dan Politik",
    prodi: "Ilmu Komunikasi",
    foto: "images/tim/endi.jpg",
  },
  {
    id: "13",
    nama: "Sulthan Fauzan Fachkri",
    jabatan: "Divisi PDD",
    fakultas: "Ilmu Komputer",
    prodi: "Informatika",
    foto: "images/tim/sulthan.jpeg",
  },
];

// Helper Style Jabatan secara Otomatis
function getJabatanStyle(jabatan: string) {
  const lower = jabatan.toLowerCase();
  if (lower.includes("ketua")) return { bg: "#702360", text: "#FFFFFF", border: "#972d80" };
  if (lower.includes("sekretaris")) return { bg: "#B5652E", text: "#FFFFFF", border: "#D87938" };
  if (lower.includes("bendahara")) return { bg: "#2E6B4F", text: "#FFFFFF", border: "#3E7A56" };
  if (lower.includes("acara")) return { bg: "#3B6978", text: "#FFFFFF", border: "#4F84A8" };
  if (lower.includes("humas")) return { bg: "#8C5027", text: "#FFFFFF", border: "#A05C28" };

  return { bg: "#1F4D36", text: "#FAF6EC", border: "rgba(31,77,54,0.3)" };
}

function getInitials(nama: string) {
  return nama
    .split(" ")
    .filter((w) => w.length > 0)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

const AVATAR_PALETTES = [
  "#1F4D36", "#3E7A56", "#B5652E", "#4F84A8", "#7A5230",
  "#2E6B4F", "#A05C28", "#1A3D5C", "#2D5E40",
];

// ─── KOMPONEN UTAMA ──────────────────────────────────────────────────────────

export function ProfilTimKKN() {
  const [active, setActive] = useState<KKNMember | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<string>("Semua");
  // 1. Tambahkan state ini di dalam fungsi komponen (misal: function App() { ... })
  const [activeMediaType, setActiveMediaType] = useState<"photo" | "video">("photo");

  // Link Youtube Embed dengan autoplay
  const AFTER_MOVIE_YOUTUBE_URL = "https://www.youtube.com/embed/w3-KvrbuTLA?autoplay=1";

  // GANTI LINK FOTO DI BAWAH INI DENGAN FOTO BARENG-BAREG KAMU
  const FOTO_BERSAMA_URL = "/images/tim/tim.jpeg";

  const filterOptions = ["Semua", "BPH", "Divisi Acara", "Divisi Humas", "Divisi Logistik & Konsumsi", "Divisi PDD"];

  const filteredTeam = KKN_TEAM.filter((member) => {
    if (selectedFilter === "Semua") return true;
    if (selectedFilter === "BPH") {
      const j = member.jabatan.toLowerCase();
      return j.includes("ketua") || j.includes("sekretaris") || j.includes("bendahara");
    }
    return member.jabatan.toLowerCase().includes(selectedFilter.toLowerCase().replace("divisi ", ""));
  });

  return (
    <section
      id="timkkn"
      className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 transition-colors duration-300"
      style={{ backgroundColor: "#F0EBE0" }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Title Header */}
        <Reveal>
          <SectionTitle
            badge="Tim KKN 2026"
            title="Profil Tim KKN Desa Cibodas"
            subtitle="Mahasiswa Kuliah Kerja Nyata yang berdedikasi membangun bersama masyarakat Desa Cibodas."
          />
        </Reveal>

        {/* ─── BANNER FOTO BERSAMA & AFTER MOVIE TIM ─── */}
        <Reveal delay={0.05}>
          <div className="mb-10 sm:mb-14 relative group">
            <div
              className="relative w-full aspect-[4/5] sm:aspect-auto sm:h-[420px] md:h-[520px] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border-2 sm:border-4 flex items-center justify-center bg-black/95 transition-all duration-300"
              style={{ borderColor: "#FAF6EC" }}
            >
              {/* ─── MODE 1: FOTO BERSAMA ─── */}
              {activeMediaType === "photo" && (
                <>
                  {/* Background Blur */}
                  <img
                    src={FOTO_BERSAMA_URL}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-40 scale-110 select-none pointer-events-none"
                  />

                  {/* Foto Utama */}
                  <img
                    src={FOTO_BERSAMA_URL}
                    alt="Foto Bersama Tim KKN Desa Cibodas"
                    className="relative z-10 max-w-full max-h-full object-contain group-hover:scale-[1.01] transition-transform duration-500 ease-out"
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/95 via-black/20 to-black/60 pointer-events-none" />
                </>
              )}

              {/* TAMPILAN 2: VIDEO AFTER MOVIE (YOUTUBE EMBED) */}
              {activeMediaType === "video" && (
                <div className="relative z-10 w-full h-full flex items-center justify-center bg-black">
                  <iframe
                    src={AFTER_MOVIE_YOUTUBE_URL}
                    title="After Movie KKN Desa Cibodas"
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              )}

              {/* ─── HEADER BAR DENGAN JUSTIFY-BETWEEN (Mencegah Tabrakan) ─── */}
              <div className="absolute top-2.5 inset-x-2.5 sm:top-4 sm:inset-x-4 z-30 flex items-center justify-between gap-2 pointer-events-none">
                {/* Badge Tag Kiri (Sembunyi di HP kecil 320px agar tombol kanan tidak ketutup) */}
                <div className="flex items-center gap-1.5">
                  <span
                    className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-semibold backdrop-blur-md shadow-md"
                    style={{ backgroundColor: "rgba(250, 246, 236, 0.92)", color: "#1F4D36" }}
                  >
                    <Users size={12} /> Keakraban KKN
                  </span>
                  <span
                    className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md shadow-md text-white"
                    style={{ backgroundColor: "rgba(31, 77, 54, 0.8)" }}
                  >
                    <MapPin size={13} /> Desa Cibodas
                  </span>
                </div>

                {/* Toggle Media Switcher Kanan (Diprioritaskan di HP) */}
                <div className="ml-auto pointer-events-auto flex items-center p-0.5 sm:p-1 rounded-full bg-black/75 backdrop-blur-md border border-white/20 shadow-lg">
                  <button
                    onClick={() => setActiveMediaType("photo")}
                    className={`flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-semibold transition-all duration-300 ${activeMediaType === "photo"
                      ? "bg-[#FAF6EC] text-[#1F4D36] shadow-sm"
                      : "text-gray-300 hover:text-white"
                      }`}
                  >
                    <ImageIcon size={12} className="sm:w-3.5 sm:h-3.5" />
                    <span>Foto</span>
                  </button>
                  <button
                    onClick={() => setActiveMediaType("video")}
                    className={`flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-semibold transition-all duration-300 ${activeMediaType === "video"
                      ? "bg-[#B5652E] text-white shadow-sm"
                      : "text-gray-300 hover:text-white"
                      }`}
                  >
                    <Play size={12} className="sm:w-3.5 sm:h-3.5 fill-current" />
                    <span>After Movie</span>
                  </button>
                </div>
              </div>

              {/* ─── CAPTION & STATS (Bawah - Mode Foto Only) ─── */}
              {activeMediaType === "photo" && (
                <div className="absolute bottom-0 inset-x-0 p-3 sm:p-6 md:p-8 z-30 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 pointer-events-none">
                  <div className="max-w-xl">
                    <p className="text-[9px] sm:text-xs font-semibold text-[#E2D8C3] uppercase tracking-wider mb-0.5 flex items-center gap-1">
                      <Heart size={11} className="text-rose-400 fill-rose-400 shrink-0" /> Satu Pengabdian, Seribu Kenangan
                    </p>
                    <h3 className="text-sm sm:text-2xl md:text-3xl font-bold leading-tight drop-shadow-md" style={{ fontFamily: "'Fraunces', serif" }}>
                      Kebersamaan Tim KKN Desa Cibodas
                    </h3>
                  </div>

                  {/* Stat Badges */}
                  <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
                    <div className="px-2 py-1 sm:px-4 sm:py-2 rounded-lg sm:rounded-2xl bg-black/60 backdrop-blur-md border border-white/20 text-center">
                      <p className="text-xs sm:text-lg font-bold leading-none">13</p>
                      <p className="text-[8px] sm:text-[10px] text-gray-200 mt-0.5 uppercase tracking-wider">Anggota</p>
                    </div>
                    <div className="px-2 py-1 sm:px-4 sm:py-2 rounded-lg sm:rounded-2xl bg-black/60 backdrop-blur-md border border-white/20 text-center">
                      <p className="text-xs sm:text-lg font-bold leading-none">5</p>
                      <p className="text-[8px] sm:text-[10px] text-gray-200 mt-0.5 uppercase tracking-wider">Divisi</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Reveal>

        {/* Filter Navigation */}
        <Reveal delay={0.08}>
          <div className="flex items-center gap-2 overflow-x-auto pb-4 pt-2 mb-8 no-scrollbar justify-start md:justify-center">
            {filterOptions.map((filter) => {
              const isSelected = selectedFilter === filter;
              return (
                <button
                  key={filter}
                  onClick={() => setSelectedFilter(filter)}
                  className="shrink-0 px-4 py-2 rounded-full text-xs md:text-sm font-semibold transition-all duration-200"
                  style={{
                    backgroundColor: isSelected ? "#1F4D36" : "rgba(31,77,54,0.08)",
                    color: isSelected ? "#FAF6EC" : "#1F4D36",
                    boxShadow: isSelected ? "0 4px 14px rgba(31,77,54,0.25)" : "none",
                  }}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Member Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTeam.map((member, i) => {
            const avatarColor = AVATAR_PALETTES[i % AVATAR_PALETTES.length];
            const jabStyle = getJabatanStyle(member.jabatan);

            return (
              <Reveal key={member.id} delay={i * 0.04}>
                <button
                  onClick={() => setActive(member)}
                  className="w-full text-left rounded-2xl overflow-hidden group transition-all duration-300 hover:-translate-y-1.5 focus:outline-none focus:ring-2 focus:ring-[#1F4D36]/40 flex flex-col h-full"
                  style={{
                    backgroundColor: "#FFFFFF",
                    boxShadow: "0 4px 20px rgba(31,77,54,0.06)",
                    border: "1px solid rgba(31,77,54,0.08)",
                  }}
                >
                  {/* Header Banner */}
                  <div
                    className="h-24 w-full relative overflow-hidden shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${avatarColor} 0%, ${avatarColor}dd 100%)`,
                    }}
                  >
                    <div
                      className="absolute inset-0 opacity-15"
                      style={{
                        backgroundImage: "radial-gradient(circle at 50% 50%, #fff 1px, transparent 1px)",
                        backgroundSize: "16px 16px",
                      }}
                    />

                    {/* Jabatan Badge */}
                    <div className="absolute top-3 right-3 z-10">
                      <span
                        className="px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide shadow-sm backdrop-blur-md"
                        style={{
                          backgroundColor: jabStyle.bg,
                          color: jabStyle.text,
                          border: `1px solid ${jabStyle.border}`,
                        }}
                      >
                        {member.jabatan}
                      </span>
                    </div>
                  </div>

                  {/* Body Info & Avatar / Foto */}
                  <div className="px-5 pb-5 pt-0 relative flex-1 flex flex-col">
                    <div className="-mt-10 mb-3 flex items-end justify-between">
                      {/* KOMPONEN FOTO / AVATAR */}
                      {member.foto ? (
                        <div className="w-20 h-20 rounded-2xl overflow-hidden border-4 border-white shadow-md shrink-0 bg-gray-100 group-hover:scale-105 transition-transform duration-300">
                          <img
                            src={member.foto}
                            alt={member.nama}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div
                          className="w-20 h-20 rounded-2xl flex items-center justify-center text-xl font-bold shadow-md transition-transform duration-300 group-hover:scale-105"
                          style={{
                            backgroundColor: avatarColor,
                            border: "4px solid #FFFFFF",
                            color: "#FFFFFF",
                            fontFamily: "'Fraunces', serif",
                          }}
                        >
                          {getInitials(member.nama)}
                        </div>
                      )}

                      <span className="text-[11px] font-medium text-[#1F4D36]/60 group-hover:text-[#1F4D36] transition-colors pb-1">
                        Detail &rarr;
                      </span>
                    </div>

                    {/* Nama Member */}
                    <h3
                      className="font-bold text-base mb-3 leading-snug line-clamp-1 group-hover:text-[#1F4D36] transition-colors"
                      style={{ fontFamily: "'Fraunces', serif", color: "#1F4D36" }}
                    >
                      {member.nama}
                    </h3>

                    <hr className="mb-3 border-gray-100" />

                    {/* Detail Kampus */}
                    <div className="space-y-2 text-xs mt-auto">
                      <div className="flex items-start gap-2.5">
                        <GraduationCap
                          size={15}
                          className="shrink-0 mt-0.5"
                          style={{ color: "#B5652E" }}
                        />
                        <span className="line-clamp-1 font-medium" style={{ color: "rgba(35,43,36,0.75)" }}>
                          {member.fakultas}
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <FileText
                          size={15}
                          className="shrink-0 mt-0.5"
                          style={{ color: "#1F4D36" }}
                        />
                        <span className="line-clamp-1 font-semibold" style={{ color: "#232B24" }}>
                          {member.prodi}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* ─── MODAL DETAIL TERPERBAIKI ─── */}
      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
          onClick={() => setActive(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl transition-all transform duration-300 animate-in fade-in zoom-in-95 flex flex-col relative"
            style={{ backgroundColor: "#FAF6EC" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 1. Banner Header Modal */}
            <div
              className="h-32 w-full relative shrink-0"
              style={{
                background: `linear-gradient(135deg, ${AVATAR_PALETTES[KKN_TEAM.findIndex((m) => m.id === active.id) % AVATAR_PALETTES.length]
                  } 0%, ${AVATAR_PALETTES[KKN_TEAM.findIndex((m) => m.id === active.id) % AVATAR_PALETTES.length]
                  }cc 100%)`,
              }}
            >
              <button
                onClick={() => setActive(null)}
                className="absolute top-3.5 right-3.5 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white transition-colors z-30"
                aria-label="Tutup Modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* 2. Foto / Avatar */}
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20">
              {active.foto ? (
                <div className="w-28 h-28 rounded-2xl overflow-hidden border-4 border-[#FAF6EC] shadow-xl bg-gray-100">
                  <img
                    src={active.foto}
                    alt={active.nama}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div
                  className="w-28 h-28 rounded-2xl flex items-center justify-center text-3xl font-bold shadow-xl border-4 border-[#FAF6EC]"
                  style={{
                    backgroundColor:
                      AVATAR_PALETTES[KKN_TEAM.findIndex((m) => m.id === active.id) % AVATAR_PALETTES.length],
                    color: "#FFFFFF",
                    fontFamily: "'Fraunces', serif",
                  }}
                >
                  {getInitials(active.nama)}
                </div>
              )}
            </div>

            {/* 3. Content Detail */}
            <div className="p-6 pt-16 text-center overflow-y-auto max-h-[calc(85vh-8rem)]">
              <h3
                className="text-xl font-bold mb-1.5 leading-snug"
                style={{ fontFamily: "'Fraunces', serif", color: "#1F4D36" }}
              >
                {active.nama}
              </h3>

              <div className="mb-5 flex justify-center">
                <span
                  className="inline-block px-3.5 py-1 rounded-full text-xs font-bold shadow-sm"
                  style={{
                    backgroundColor: getJabatanStyle(active.jabatan).bg,
                    color: getJabatanStyle(active.jabatan).text,
                  }}
                >
                  {active.jabatan}
                </span>
              </div>

              {/* Info Fakultas & Prodi */}
              <div
                className="rounded-2xl p-4 text-left space-y-4 mb-6 border"
                style={{
                  backgroundColor: "rgba(31,77,54,0.04)",
                  borderColor: "rgba(31,77,54,0.08)",
                }}
              >
                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-xl bg-white shadow-xs shrink-0">
                    <GraduationCap size={18} style={{ color: "#B5652E" }} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#B5652E]">
                      Fakultas
                    </p>
                    <p className="text-sm font-semibold text-[#232B24]">{active.fakultas}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-xl bg-white shadow-xs shrink-0">
                    <FileText size={18} style={{ color: "#1F4D36" }} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1F4D36]">
                      Program Studi
                    </p>
                    <p className="text-sm font-semibold text-[#232B24]">{active.prodi}</p>
                  </div>
                </div>
              </div>

              {/* Tombol Tutup */}
              <button
                onClick={() => setActive(null)}
                className="w-full py-3 rounded-xl text-sm font-semibold transition-all hover:opacity-95 shadow-md active:scale-98"
                style={{ backgroundColor: "#1F4D36", color: "#FAF6EC" }}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// ─── WISATA ───────────────────────────────────────────────────────────────────

const HVH_SLIDES = [
  { src: IMG.whiteBuilding, alt: "Arsitektur bergaya Eropa di Hidden Valley Hills" },
  { src: IMG.greenPond, alt: "Area taman dan kolam di Hidden Valley Hills" },
  { src: IMG.mountainStairs, alt: "Tangga batu menuju area wisata Hidden Valley Hills" },
  { src: IMG.greenHills, alt: "Pemandangan perbukitan sekitar Hidden Valley Hills" },
];

function WisataPotensi() {
  const [hvhIdx, setHvhIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (hovered) return;
    const t = setInterval(
      () => setHvhIdx((i) => (i + 1) % HVH_SLIDES.length),
      4500
    );
    return () => clearInterval(t);
  }, [hovered]);

  return (
    <section
      id="wisata"
      className="py-20 px-4"
      style={{ backgroundColor: "#FAF6EC" }}
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionTitle
            badge="Potensi & Wisata"
            title="Destinasi Unggulan Cibodas"
            subtitle="Hidden Valley Hills dan kekayaan alam desa yang menanti untuk dijelajahi."
          />
        </Reveal>

        <Reveal delay={0.08}>
          <div
            className="rounded-3xl overflow-hidden mb-10"
            style={{ border: "2px solid rgba(31,77,54,0.1)" }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div
                className="relative h-80 lg:h-auto"
                style={{ backgroundColor: "#2d5e40", minHeight: "320px" }}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
              >
                <img
                  src={HVH_SLIDES[hvhIdx].src}
                  alt={HVH_SLIDES[hvhIdx].alt}
                  className="w-full h-full object-cover transition-opacity duration-500"
                />
                <div
                  className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold"
                  style={{ backgroundColor: "#E8AA3D", color: "#1F4D36" }}
                >
                  ★ Wisata Unggulan Desa
                </div>
                <button
                  onClick={() =>
                    setHvhIdx(
                      (i) => (i - 1 + HVH_SLIDES.length) % HVH_SLIDES.length
                    )
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-white transition-colors hover:bg-black/40"
                  style={{ backgroundColor: "rgba(0,0,0,0.35)" }}
                  aria-label="Foto sebelumnya"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={() =>
                    setHvhIdx((i) => (i + 1) % HVH_SLIDES.length)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-white transition-colors hover:bg-black/40"
                  style={{ backgroundColor: "rgba(0,0,0,0.35)" }}
                  aria-label="Foto selanjutnya"
                >
                  <ChevronRight size={18} />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {HVH_SLIDES.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setHvhIdx(i)}
                      className="w-2 h-2 rounded-full transition-all"
                      style={{
                        backgroundColor:
                          i === hvhIdx
                            ? "#E8AA3D"
                            : "rgba(255,255,255,0.45)",
                      }}
                      aria-label={`Foto ${i + 1}`}
                    />
                  ))}
                </div>
              </div>

              <div className="p-7 md:p-9" style={{ backgroundColor: "#fff" }}>
                <h3
                  className="text-3xl font-bold mb-3"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    color: "#1F4D36",
                  }}
                >
                  Hidden Valley Hills
                </h3>
                <p
                  className="text-sm leading-relaxed mb-5"
                  style={{ color: "rgba(35,43,36,0.68)" }}
                >
                  Resort & taman wisata alam bernuansa Eropa di ketinggian ±333
                  mdpl. Dikelilingi Gunung Bongkok, Parang, Lembu, dan Cupu
                  dengan pemandangan Waduk Jatiluhur yang memukau. Digagas sejak
                  2014 dan dibuka untuk umum sejak 2019.
                </p>
                <div className="grid grid-cols-2 gap-2 mb-5">
                  {[
                    { e: "🏛️", t: "7 Pilar Bersejarah (Kisah Prabu Siliwangi)" },
                    { e: "🏊", t: "Kolam Renang & Spot Sunset" },
                    { e: "🏨", t: "Resort Menginap" },
                    { e: "💍", t: "Venue Outdoor Wedding" }
                  ].map((f) => (
                    <div
                      key={f.t}
                      className="flex items-start gap-2 text-xs"
                      style={{ color: "rgba(35,43,36,0.75)" }}
                    >
                      <span className="text-base leading-none flex-shrink-0">
                        {f.e}
                      </span>
                      <span>{f.t}</span>
                    </div>
                  ))}
                </div>
                <div
                  className="rounded-xl p-4 mb-5"
                  style={{ backgroundColor: "rgba(232,170,61,0.08)" }}
                >
                  <p
                    className="text-xs font-semibold mb-1"
                    style={{ color: "#B5652E" }}
                  >
                    Info Akses
                  </p>
                  <p className="text-xs" style={{ color: "rgba(35,43,36,0.7)" }}>
                    ±13 km dari Pintu Tol Jatiluhur &nbsp;·&nbsp; ±22 km dari
                    Pintu Tol Sadang
                  </p>
                  <p
                    className="text-xs mt-1.5 italic"
                    style={{ color: "rgba(35,43,36,0.45)" }}
                  >
                    Harga tiket & jam operasional dapat berubah. Cek info
                    terbaru sebelum berkunjung.
                  </p>
                </div>
                <button
                  onClick={() => {
                    const nomorWa = "6285959672424"; // Ganti dengan nomor WA tujuan (Gunakan awalan 62, bukan 0)
                    const pesan = encodeURIComponent("Halo, saya ingin merencanakan kunjungan ke Hidden Valley Hills di Desa Cibodas.");
                    window.open(`https://wa.me/${nomorWa}?text=${pesan}`, "_blank");
                  }}
                  className="w-full py-3 rounded-xl font-semibold text-sm transition-all hover:opacity-90 active:scale-95 flex items-center justify-center gap-2 shadow-sm"
                  style={{ backgroundColor: "#1F4D36", color: "#FAF6EC" }}
                >
                  Rencanakan Kunjungan →
                </button>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              e: "🌾",
              title: "Pertanian",
              desc: "Padi sawah dan kebun warga yang menjadi tulang punggung ketahanan pangan dan sumber penghidupan utama masyarakat Cibodas.",
              img: IMG.riceTerraces,
              alt: "Sawah padi di kawasan Desa Cibodas",
            },
            {
              e: "🐄",
              title: "Peternakan",
              desc: "Usaha peternakan skala rumahan yang digeluti warga sebagai sumber penghasilan tambahan keluarga.",
              img: IMG.communityGroup,
              alt: "Kegiatan warga Desa Cibodas",
            },
            {
              e: "🎨",
              title: "Kerajinan & UMKM",
              desc: "Produk lokal hasil kreativitas warga yang siap dipasarkan dan dikembangkan bersama BUMDes Desa Cibodas.",
              img: IMG.communityWomen,
              alt: "Warga desa dengan produk kerajinan lokal",
            },
          ].map((item, i) => (
            <Reveal key={item.title} delay={i * 0.07}>
              <div
                className="rounded-2xl overflow-hidden group transition-all duration-300 hover:-translate-y-2"
                style={{
                  boxShadow: "0 4px 24px rgba(31,77,54,0.09)",
                  border: "1px solid rgba(31,77,54,0.07)",
                }}
              >
                <div
                  className="relative h-44 overflow-hidden"
                  style={{ backgroundColor: "#7ba88a" }}
                >
                  <img
                    src={item.img}
                    alt={item.alt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(31,77,54,0.5), transparent 60%)",
                    }}
                  />
                  <div className="absolute top-3 left-3 text-2xl">{item.e}</div>
                </div>
                <div className="p-5" style={{ backgroundColor: "#fff" }}>
                  <h4
                    className="font-bold mb-2"
                    style={{
                      fontFamily: "'Fraunces', serif",
                      color: "#1F4D36",
                    }}
                  >
                    {item.title}
                  </h4>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "rgba(35,43,36,0.65)" }}
                  >
                    {item.desc}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── UMKM & BUMDes ────────────────────────────────────────────────────────────

const CATS = [
  "Semua", 
  "Peuyeum & Olahan Singkong", 
  "Camilan & Keripik", 
  "Hasil Peternakan", 
  "Perkakas & Alat Kerja"
];

const PRODUCTS = [
  {
    id: 1,
    name: "Telur Ayam Segar BUMDes",
    cat: "Hasil Peternakan",
    price: "Rp 25.000/kg",
    phone: "6283816162737",
    hasWhatsapp: true,
    img: "images/produk/telur-ayam.jpg",
  },
  {
    id: 2,
    name: "Keripik Simanalagi",
    cat: "Camilan & Keripik",
    price: "Rp 5.000 – Rp 15.000",
    phone: "6285211150500",
    hasWhatsapp: true,
    img: "images/produk/simanalagi.jpg",
  },
  {
    id: 3,
    name: "Peyeum Ibu Haryati",
    cat: "Peuyeum & Olahan Singkong",
    price: "Rp 18.000/kg",
    phone: "085780027631",
    hasWhatsapp: false,
    img: "images/produk/tape.jpg",
  },
  {
    id: 4,
    name: "Tape Teh Oneng",
    cat: "Peuyeum & Olahan Singkong",
    price: "Rp 3.000/butir",
    phone: "6283168029224",
    hasWhatsapp: true,
    img: "images/produk/tape.jpg",
  },
  {
    id: 5,
    name: "Peyeum Haji Bajang",
    cat: "Peuyeum & Olahan Singkong",
    price: "Rp 20.000 – Rp 45.000",
    phone: "6283820675054",
    hasWhatsapp: true,
    img: "images/produk/tape.jpg",
  },
  {
    id: 6,
    name: "Gaplek Ngabret",
    cat: "Peuyeum & Olahan Singkong",
    price: "Rp 3.700/kg",
    phone: "6283100607359",
    hasWhatsapp: true,
    img: IMG.greenPond
  },
  {
    id: 7,
    name: "Tape Bapak Adi",
    cat: "Peuyeum & Olahan Singkong",
    price: "Rp 80.000/250ml",
    phone: "6283871288131",
    hasWhatsapp: true,
    img: IMG.windingRoad
  },
  {
    id: 8,
    name: "Alat Jaya Pak Acuh",
    cat: "Perkakas & Alat Kerja",
    price: "Rp 80.000/unit",
    phone: "083152675507",
    hasWhatsapp: false,
    img: IMG.windingRoad
  },
];

function UMKM() {
  const [filter, setFilter] = useState("Semua");
  const filtered =
    filter === "Semua" ? PRODUCTS : PRODUCTS.filter((p) => p.cat === filter);

  return (
    <section
      id="umkm"
      className="py-12 md:py-20 px-3 sm:px-4"
      style={{ backgroundColor: "#F0EBE0" }}
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionTitle
            badge="UMKM & Usaha Desa"
            title="Produk Unggulan Desa Cibodas"
            subtitle="Dukung usaha lokal warga dan produk BUMDes Desa Cibodas."
          />
        </Reveal>

        {/* 📱 Filter Kategori: Scrollable di HP (bebas sumpek) */}
        <Reveal delay={0.05}>
          <div className="flex overflow-x-auto no-scrollbar justify-start md:justify-center gap-2 mb-6 pb-2 -mx-3 px-3 sm:mx-0 sm:px-0">
            {CATS.map((c) => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className="px-3.5 py-1.5 rounded-full text-xs md:text-sm font-medium whitespace-nowrap transition-all duration-200 flex-shrink-0"
                style={{
                  backgroundColor: filter === c ? "#1F4D36" : "#fff",
                  color: filter === c ? "#FAF6EC" : "#232B24",
                  border: `1px solid ${filter === c ? "#1F4D36" : "rgba(31,77,54,0.15)"}`,
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </Reveal>

        {/* 📱 Product Grid: Gap disesuaikan, responsif dari HP sampai Laptop */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {filtered.map((p, i) => {
            const waDirectMsg = encodeURIComponent(
              `Halo, saya ingin memesan produk ${p.name}:\n*Harga:* ${p.price}\n\nApakah stok masih tersedia?`
            );
            const waDirectUrl = `https://wa.me/${p.phone}?text=${waDirectMsg}`;

            return (
              <Reveal key={p.id} delay={i * 0.03}>
                <div
                  className="rounded-xl sm:rounded-2xl overflow-hidden group transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between h-full"
                  style={{
                    backgroundColor: "#fff",
                    boxShadow: "0 2px 12px rgba(31,77,54,0.06)",
                    border: "1px solid rgba(31,77,54,0.08)",
                  }}
                >
                  <div>
                    {/* Aspect ratio dinamis agar gambar fleksibel di semua layar HP */}
                    <div
                      className="relative h-28 sm:h-36 md:h-40 overflow-hidden"
                      style={{ backgroundColor: "#9dc4a8" }}
                    >
                      <img
                        src={p.img}
                        alt={`Produk: ${p.name}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium max-w-[85%] truncate"
                        style={{
                          backgroundColor: "rgba(31,77,54,0.9)",
                          color: "#FAF6EC",
                        }}
                      >
                        {p.cat}
                      </div>
                    </div>

                    <div className="p-2.5 sm:p-4 pb-1">
                      <h4
                        className="font-bold mb-1 text-xs sm:text-sm line-clamp-2 leading-tight"
                        style={{ color: "#1F4D36" }}
                      >
                        {p.name}
                      </h4>
                      <p
                        className="text-xs sm:text-sm font-semibold"
                        style={{
                          color: "#B5652E",
                          fontFamily: "'Fraunces', serif",
                        }}
                      >
                        {p.price}
                      </p>
                    </div>
                  </div>

                  {/* 📱 Tombol Kontak HP-friendly */}
                  <div className="p-2.5 sm:p-4 pt-1 sm:pt-0">
                    {p.hasWhatsapp ? (
                      <a
                        href={waDirectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center gap-1.5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-all hover:opacity-90 active:scale-95"
                        style={{ backgroundColor: "#25D366", color: "#fff" }}
                      >
                        <MessageCircle size={14} className="flex-shrink-0" />
                        <span className="truncate">Pesan WA</span>
                      </a>
                    ) : (
                      <a
                        href={`tel:${p.phone}`}
                        className="w-full flex items-center justify-center gap-1.5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-all hover:opacity-90 active:scale-95"
                        style={{ backgroundColor: "#1F4D36", color: "#fff" }}
                      >
                        <span className="text-xs">📞</span>
                        <span className="truncate">Telepon</span>
                      </a>
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── BERITA ───────────────────────────────────────────────────────────────────

const TAG_COLOR: Record<string, string> = {
  Kebersihan: "#10B981",
  Edukasi: "#059669",
  Pendidikan: "#3B82F6",
  Hiburan: "#8B5CF6",
  Olahraga: "#EF4444",
  Musyawarah: "#6B7280",
  UMKM: "#F59E0B",
};

const NEWS = [
  {
    id: 1,
    title: "Gotong Royong Bersih Lingkungan Bersama Warga dan Perangkat Desa",
    date: "2 Juli 2026",
    tag: "Kebersihan",
    excerpt:
      "Mahasiswa Kuliah Kerja Nyata (KKN) UNSIKA bersama warga Desa Cibodas melaksanakan kegiatan gotong royong membersihkan sampah di lingkungan setiap RW sebagai bentuk kepedulian terhadap kebersihan dan kenyamanan lingkungan desa. Kegiatan ini dilakukan secara bersama-sama dengan melibatkan masyarakat di setiap RW untuk membersihkan berbagai area lingkungan dari sampah serta menjaga kondisi lingkungan agar tetap bersih dan tertata. Semangat gotong royong dan partisipasi warga terlihat dalam pelaksanaan kegiatan tersebut. Melalui kegiatan ini, mahasiswa KKN UNSIKA bersama masyarakat Desa Cibodas berupaya mendorong kesadaran akan pentingnya menjaga kebersihan lingkungan serta memperkuat budaya gotong royong dalam menciptakan lingkungan desa yang bersih, sehat, dan nyaman.",
    img: "/images/berita/gotong_royong.jpeg",
  },
  {
    id: 2,
    title: "Sosialisasi Sampah",
    date: "15 Juli 2026",
    tag: "Edukasi",
    excerpt:
      "Sebagai bagian dari upaya mendukung peningkatan kualitas pengelolaan lingkungan di Desa Cibodas, mahasiswa KKN UNSIKA melaksanakan kegiatan sosialisasi mengenai pengelolaan sampah dengan menghadirkan pemateri dari Dinas Lingkungan Hidup. Kegiatan ini dihadiri oleh seluruh aparatur Desa Cibodas serta warga Desa Cibodas.Kegiatan ini menjadi wadah edukasi dan berbagi pengetahuan mengenai penerapan pengelolaan sampah yang lebih efektif, mulai dari pemilahan hingga pengelolaan sampah secara berkelanjutan. Melalui kegiatan ini, diharapkan dapat meningkatkan pemahaman dan partisipasi seluruh elemen masyarakat dalam mendukung terciptanya sistem pengelolaan lingkungan yang lebih baik, berkelanjutan, dan selaras dengan potensi Desa Cibodas.",
    img: "/images/berita/sosialisasi_sampah.jpeg",
  },
  {
    id: 3,
    title: "Mengajar di Dusun 01",
    date: "6-10 Juli 2026",
    tag: "Pendidikan",
    excerpt:
      "Sebagai bentuk kontribusi dalam mendukung pendidikan di Desa Cibodas, mahasiswa KKN UNSIKA melaksanakan kegiatan pembelajaran bagi anak-anak melalui program Mengajar. Kegiatan ini mencakup pembelajaran umum dan pengajaran mengaji yang dikemas secara edukatif dan menyenangkan. Melalui kegiatan ini, mahasiswa KKN UNSIKA turut berperan dalam mendampingi anak-anak untuk meningkatkan pengetahuan, mengembangkan potensi diri, serta memperkuat pemahaman keagamaan. Program ini diharapkan dapat menjadi salah satu upaya dalam menciptakan lingkungan belajar yang positif dan mendukung tumbuh kembang anak-anak di Desa Cibodas.",

    img: "/images/berita/mengajar_1.JPG",
  },
  {
    id: 4,
    title: "Nonton Bareng",
    date: "5 Juli 2026",
    tag: "Hiburan",
    excerpt:
      "Mahasiswa Kuliah Kerja Nyata (KKN) UNSIKA mengadakan kegiatan nonton bareng bersama warga Desa Cibodas sebagai salah satu upaya untuk mempererat tali silaturahmi dan membangun kebersamaan dengan masyarakat. Kegiatan ini berlangsung dalam suasana yang hangat, santai, dan penuh antusiasme. Melalui kegiatan nonton bareng, mahasiswa KKN UNSIKA bersama warga dapat menikmati waktu bersama sekaligus menciptakan ruang interaksi yang lebih dekat antara mahasiswa dan masyarakat Desa Cibodas. Kegiatan ini diharapkan dapat memperkuat hubungan kekeluargaan serta meningkatkan rasa kebersamaan selama pelaksanaan program KKN di Desa Cibodas. Kegiatan tersebut diikuti dengan antusias oleh warga Desa Cibodas dan menjadi salah satu momen kebersamaan yang menyenangkan antara mahasiswa KKN UNSIKA dan masyarakat.",
    img: "/images/berita/nobar.jpeg",
  },
  {
    id: 5,
    title: "Senam",
    date: "5 Juli 2026",
    tag: "Olahraga",
    excerpt:
      "Mahasiswa Kuliah Kerja Nyata (KKN) UNSIKA bersama warga Desa Cibodas melaksanakan kegiatan senam bersama sebagai salah satu upaya untuk meningkatkan kebugaran sekaligus mempererat tali silaturahmi dengan masyarakat. Kegiatan senam berlangsung dalam suasana yang penuh semangat dan antusiasme. Melalui kegiatan ini, mahasiswa KKN UNSIKA dan warga dapat berolahraga bersama serta menciptakan interaksi yang lebih dekat dan menyenangkan. Selain mendukung pola hidup sehat dan aktif, kegiatan senam bersama ini juga menjadi sarana untuk memperkuat kebersamaan dan hubungan kekeluargaan antara mahasiswa KKN UNSIKA dengan masyarakat Desa Cibodas.",
    img: "/images/berita/senam.jpeg",
  },
  {
    id: 6,
    title: "Minggon",
    date: "22 Juli 2026",
    tag: "Musyawarah",
    excerpt:
      "Rapat Minggon Desa Cibodas adalah wadah komunikasi dan evaluasi berkala yang melibatkan Pemerintah Desa Cibodas beserta seluruh elemen kelembagaan desa, termasuk unsur Babinsa, Bhabinkamtibmas, serta para Ketua RT dan RW. Melalui kegiatan ini, Pemerintah Desa Cibodas meninjau ketercapaian program kerja, mengevaluasi efektivitas pelayanan warga, serta mengidentifikasi isu-isu sosial, keamanan, dan kebersihan lingkungan yang berkembang di masyarakat. Rapat ini menjadi sarana krusial untuk memastikan setiap kebijakan desa berjalan transparan, terarah, dan menjawab kebutuhan warga Desa Cibodas.",
    img: "/images/berita/minggon.jpeg",
  },
  {
    id: 7,
    title: "Ngosrek",
    date: "Setiap hari selasa dan jumat",
    tag: "Kebersihan",
    excerpt:
      "Program Ngosrek Desa Cibodas merupakan kegiatan gotong royong kebersihan lingkungan yang dilaksanakan secara rutin setiap hari Selasa dan Jumat. Kegiatan ini melibatkan jajaran Pemerintah Desa Cibodas, lembaga kemasyarakatan, serta seluruh warga di lingkungan RT dan RW. Berfokus pada pembersihan saluran air, jalan lingkungan, dan fasilitas umum, aksi Ngosrek bertujuan untuk menciptakan lingkungan desa yang bersih, sehat, serta asri. Selain untuk mencegah timbulnya sarang penyakit dan genangan air, kegiatan berkala ini juga menjadi sarana efektif dalam membudayakan kembali semangat gotong royong serta mempererat tali silaturahmi antarwarga Desa Cibodas.",
    img: "/images/berita/ngosrek.jpeg",
  },
  {
    id: 8,
    title: "Survei UMKM Keripik Simanalagi",
    date: "4 Juli 2026",
    tag: "UMKM",
    excerpt:
      "Dalam rangka mendukung pengembangan potensi ekonomi masyarakat, mahasiswa Kuliah Kerja Nyata (KKN) Universitas Singaperbangsa Karawang (UNSIKA) melaksanakan kegiatan survei ke salah satu pelaku Usaha Mikro, Kecil, dan Menengah (UMKM) di Desa Cibodas, Kecamatan Sukatani, Kabupaten Purwakarta, yaitu UMKM Keripik Simanalagi. Kegiatan survei ini bertujuan untuk mengenal lebih dekat proses produksi, pengemasan, hingga pemasaran produk keripik yang telah menjadi salah satu hasil olahan unggulan masyarakat Desa Cibodas. Mahasiswa juga berdialog langsung dengan pemilik UMKM untuk menggali informasi mengenai potensi usaha, tantangan yang dihadapi, serta peluang pengembangan produk agar mampu menjangkau pasar yang lebih luas. Melalui kegiatan ini, mahasiswa KKN memperoleh pemahaman mengenai pentingnya peran UMKM sebagai penggerak perekonomian desa. Di sisi lain, hasil survei akan menjadi dasar dalam menyusun program kerja yang dapat mendukung pengembangan usaha, baik melalui promosi digital, peningkatan kualitas branding produk, maupun pemberian rekomendasi strategi pemasaran yang lebih efektif. Kegiatan berlangsung dengan penuh antusias dan mendapat sambutan hangat dari pemilik UMKM Keripik Simanalagi. Mahasiswa turut mengapresiasi semangat pelaku usaha dalam mempertahankan kualitas produk lokal yang memiliki cita rasa khas serta berpotensi menjadi salah satu ikon kuliner Desa Cibodas. Melalui kolaborasi antara mahasiswa KKN dan pelaku UMKM, diharapkan potensi usaha lokal di Desa Cibodas dapat terus berkembang, semakin dikenal masyarakat luas, serta mampu memberikan kontribusi positif terhadap peningkatan perekonomian dan kesejahteraan masyarakat desa.",
    img: "/images/berita/simanalagi.JPG",
  },
  {
    id: 9,
    title: "Survei UMKM Peyeum Ibu Haryati",
    date: "4 Juli 2026",
    tag: "UMKM",
    excerpt:
      "Sebagai upaya mendukung pemberdayaan ekonomi masyarakat desa, mahasiswa Kuliah Kerja Nyata (KKN) Universitas Singaperbangsa Karawang (UNSIKA) melaksanakan kegiatan survei ke UMKM Peyeum milik Ibu Haryati yang berlokasi di Desa Cibodas, Kecamatan Sukatani, Kabupaten Purwakarta. Kegiatan survei ini bertujuan untuk mengenal secara langsung proses produksi peyeum, mulai dari pemilihan bahan baku, proses fermentasi, hingga pengemasan produk. Selain itu, mahasiswa juga melakukan diskusi bersama Ibu Haryati mengenai perjalanan usaha, strategi pemasaran yang telah diterapkan, serta berbagai tantangan yang dihadapi dalam mengembangkan usahanya. Melalui kegiatan ini, mahasiswa KKN memperoleh wawasan mengenai potensi besar UMKM berbasis pangan lokal sebagai salah satu penggerak perekonomian masyarakat Desa Cibodas. Informasi yang diperoleh dari hasil survei akan menjadi dasar dalam penyusunan program pendampingan yang berfokus pada penguatan promosi digital, peningkatan branding produk, serta perluasan jangkauan pemasaran agar produk peyeum dapat semakin dikenal oleh masyarakat yang lebih luas. Kegiatan berlangsung dengan suasana yang hangat dan penuh kekeluargaan. Mahasiswa KKN disambut dengan baik oleh Ibu Haryati beserta keluarga, yang dengan terbuka berbagi pengalaman dan proses pengembangan usahanya. Semangat pelaku UMKM dalam mempertahankan kualitas produk menjadi inspirasi bagi mahasiswa untuk terus mendukung kemajuan usaha lokal. Melalui sinergi antara mahasiswa KKN UNSIKA dan pelaku UMKM, diharapkan UMKM Peyeum Ibu Haryati dapat terus berkembang, meningkatkan daya saing produk lokal, serta memberikan kontribusi nyata terhadap pertumbuhan ekonomi dan kesejahteraan masyarakat Desa Cibodas, Kecamatan Sukatani, Kabupaten Purwakarta.",
    img: "/images/berita/peyem_haryati.JPG",
  },
  {
    id: 10,
    title: "Survei UMKM Peyeum Haji Bajang",
    date: "4 Juli 2026",
    tag: "UMKM",
    excerpt:
      "Mahasiswa Kuliah Kerja Nyata (KKN) Universitas Singaperbangsa Karawang (UNSIKA) melaksanakan kegiatan survei ke UMKM Peyeum Haji Bajang sebagai salah satu bentuk dukungan terhadap pengembangan usaha mikro di Desa Cibodas, Kecamatan Sukatani, Kabupaten Purwakarta. Kegiatan ini merupakan bagian dari program kerja mahasiswa dalam mengidentifikasi potensi ekonomi lokal yang dapat dikembangkan melalui inovasi dan pendampingan. Dalam kunjungan tersebut, mahasiswa berkesempatan mengamati secara langsung proses produksi peyeum, mulai dari pemilihan bahan baku singkong, proses fermentasi, hingga tahapan pengemasan produk. Selain itu, mahasiswa juga berdiskusi bersama pemilik usaha mengenai perjalanan UMKM, strategi pemasaran yang telah dilakukan, serta peluang pengembangan usaha agar mampu menjangkau pasar yang lebih luas. Survei ini menjadi langkah awal bagi mahasiswa KKN dalam menyusun program pendampingan yang sesuai dengan kebutuhan pelaku UMKM. Hasil observasi diharapkan dapat menjadi dasar dalam memberikan kontribusi berupa penguatan branding produk, pemanfaatan media digital sebagai sarana promosi, serta rekomendasi strategi pemasaran yang dapat meningkatkan daya saing UMKM di era digital. Kegiatan berlangsung dengan penuh keakraban dan mendapat sambutan hangat dari Haji Bajang beserta keluarga. Melalui sesi diskusi dan berbagi pengalaman, mahasiswa memperoleh banyak wawasan mengenai pentingnya menjaga kualitas produk serta mempertahankan kepercayaan konsumen sebagai kunci keberlangsungan usaha. Melalui sinergi antara mahasiswa KKN UNSIKA dan pelaku UMKM, diharapkan UMKM Peyeum Haji Bajang dapat terus berkembang, semakin dikenal oleh masyarakat luas, serta menjadi salah satu produk unggulan yang mampu mendukung pertumbuhan ekonomi dan meningkatkan kesejahteraan masyarakat Desa Cibodas, Kecamatan Sukatani, Kabupaten Purwakarta",
    img: "/images/berita/peyem_bajang.JPG",
  },
  {
    id: 11,
    title: "Survei UMKM Gaplek Ngabret",
    date: "21 Juli 2026",
    tag: "UMKM",
    excerpt:
      "Dalam rangka mendukung pengembangan potensi ekonomi lokal, mahasiswa Kuliah Kerja Nyata (KKN) Universitas Singaperbangsa Karawang (UNSIKA) melaksanakan kegiatan survei ke salah satu Usaha Mikro, Kecil, dan Menengah (UMKM) unggulan Desa Cibodas, yaitu UMKM Gaplek Ngabret. Kegiatan survei ini bertujuan untuk mengenal lebih dekat proses produksi, pengelolaan usaha, serta potensi pengembangan produk lokal yang dimiliki oleh UMKM tersebut. Selama kegiatan berlangsung, mahasiswa melakukan observasi langsung terhadap proses penjemuran bahan baku gaplek, berdiskusi dengan pemilik usaha mengenai alur produksi, hingga mengidentifikasi berbagai tantangan yang dihadapi dalam menjalankan usaha. Melalui kegiatan ini, mahasiswa memperoleh pemahaman mengenai bagaimana Gaplek Ngabret diproduksi sebagai salah satu produk olahan khas yang memiliki nilai ekonomi bagi masyarakat Desa Cibodas. Selain itu, survei ini juga menjadi langkah awal dalam menyusun program kerja yang dapat mendukung peningkatan kualitas promosi, pemasaran, serta pengembangan UMKM berbasis digital. Koordinator KKN menyampaikan bahwa kegiatan survei merupakan bagian dari upaya pemetaan potensi desa sehingga program kerja yang akan dilaksanakan benar-benar sesuai dengan kebutuhan masyarakat. Dengan adanya kolaborasi antara mahasiswa KKN UNSIKA dan pelaku UMKM, diharapkan Gaplek Ngabret dapat semakin dikenal oleh masyarakat luas serta mampu meningkatkan daya saing produk lokal Desa Cibodas, Kecamatan Sukatani, Kabupaten Purwakarta",
    img: "/images/berita/gaplek.jpeg",
  },
  {
    id: 12,
    title: "Sosialisasi Pengembangan UMKM",
    date: "25 Juli 2026",
    tag: "Edukasi",
    excerpt:
      "Mahasiswa Kuliah Kerja Nyata (KKN) Universitas Singaperbangsa Karawang (UNSIKA) menggelar kegiatan Sosialisasi Pengembangan Usaha Mikro, Kecil, dan Menengah (UMKM) di Desa Cibodas, Kecamatan Sukatani, Kabupaten Purwakarta. Kegiatan ini merupakan salah satu program kerja yang bertujuan untuk meningkatkan pengetahuan dan kapasitas para pelaku UMKM dalam mengembangkan usaha di tengah perkembangan teknologi dan persaingan pasar. Sosialisasi dihadiri oleh para pelaku UMKM, aparatur desa, serta masyarakat Desa Cibodas yang memiliki minat untuk mengembangkan usaha. Dalam kegiatan ini, peserta memperoleh berbagai materi mengenai pentingnya inovasi produk, peningkatan kualitas kemasan, strategi pemasaran, serta pemanfaatan media digital sebagai sarana promosi untuk memperluas jangkauan pasar. Melalui sesi penyampaian materi dan diskusi interaktif, peserta diberikan kesempatan untuk berbagi pengalaman, menyampaikan kendala yang dihadapi dalam menjalankan usaha, serta memperoleh masukan mengenai langkah-langkah yang dapat diterapkan untuk meningkatkan daya saing produk lokal. Antusiasme peserta terlihat dari aktifnya diskusi dan berbagai pertanyaan yang disampaikan selama kegiatan berlangsung. Mahasiswa KKN UNSIKA berharap kegiatan ini dapat memberikan manfaat nyata bagi para pelaku UMKM di Desa Cibodas, sehingga mampu mendorong lahirnya inovasi, meningkatkan nilai tambah produk, serta memperkuat keberadaan UMKM sebagai salah satu penggerak perekonomian desa. Melalui kolaborasi antara mahasiswa, pemerintah desa, dan masyarakat, diharapkan UMKM di Desa Cibodas dapat terus berkembang, memiliki daya saing yang lebih baik, serta mampu memberikan kontribusi positif terhadap peningkatan kesejahteraan masyarakat dan pertumbuhan ekonomi desa secara berkelanjutan.",
    img: "/images/berita/sumkm.jpg",
  },
];


function Berita() {
  const [shown, setShown] = useState(4);
  const [modal, setModal] = useState<typeof NEWS[0] | null>(null);

  // Kunci batas awal berita yang ditampilkan
  const INITIAL_COUNT = 4;

  return (
    <section
      id="berita"
      className="py-20 px-4"
      style={{ backgroundColor: "#FAF6EC" }}
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionTitle
            badge="Catatan KKN dan Kegiatan Desa"
            title="Kabar Pengabdian dan Kegiatan Desa"
            subtitle="Dokumentasi program kerja KKN, kolaborasi bersama warga, dan ragam kegiatan Desa Cibodas."
          />
        </Reveal>

        {/* LIST KARTU BERITA */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {NEWS.slice(0, shown).map((n, i) => (
            <Reveal key={n.id} delay={i * 0.04}>
              <button
                className="w-full text-left rounded-2xl overflow-hidden group transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl flex flex-col sm:flex-row h-full sm:h-52"
                style={{
                  backgroundColor: "#fff",
                  boxShadow: "0 4px 20px rgba(31,77,54,0.06)",
                  border: "1px solid rgba(31,77,54,0.08)",
                }}
                onClick={() => setModal(n)}
              >
                {/* GAMBAR KARTU (KIRI) */}
                <div className="relative w-full sm:w-2/5 shrink-0 h-48 sm:h-full overflow-hidden bg-emerald-900/10">
                  <img
                    src={n.img}
                    alt={n.title}
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-black/20 via-transparent to-transparent pointer-events-none" />

                  <div
                    className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide z-10 backdrop-blur-md shadow-sm"
                    style={{
                      backgroundColor: TAG_COLOR[n.tag] || "#1F4D36",
                      color: n.tag === "UMKM" ? "#1F4D36" : "#FAF6EC",
                    }}
                  >
                    {n.tag}
                  </div>
                </div>

                {/* PENJELASAN KARTU (KANAN) */}
                <div className="p-5 flex flex-col justify-between w-full sm:w-3/5 h-full">
                  <div>
                    <div
                      className="flex items-center gap-1.5 text-xs mb-1.5 font-medium"
                      style={{ color: "#B5652E" }}
                    >
                      <span>📅</span>
                      <span>{n.date}</span>
                    </div>

                    <h4
                      className="font-bold mb-2 leading-snug text-base sm:text-lg line-clamp-2 group-hover:text-emerald-700 transition-colors"
                      style={{
                        fontFamily: "'Fraunces', serif",
                        color: "#1F4D36",
                      }}
                    >
                      {n.title}
                    </h4>

                    <p
                      className="text-xs sm:text-sm leading-relaxed line-clamp-2"
                      style={{ color: "rgba(35,43,36,0.68)" }}
                    >
                      {n.excerpt}
                    </p>
                  </div>

                  <div className="pt-3 mt-auto flex items-center justify-between border-t border-emerald-900/5">
                    <span
                      className="text-xs font-bold inline-flex items-center gap-1 group-hover:translate-x-1.5 transition-transform"
                      style={{ color: "#1F4D36" }}
                    >
                      Baca Selengkapnya
                      <span className="text-sm">→</span>
                    </span>
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>

        {/* ─── AREA TOMBOL NAVIGASI DUA ARAH (BANYAK / SEDIKIT) ─── */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
          {shown < NEWS.length && (
            <button
              onClick={() => setShown((s) => s + 4)}
              className="px-7 py-3 rounded-full text-sm font-semibold transition-all hover:scale-105 active:scale-95 flex items-center gap-2 shadow-sm"
              style={{
                border: "2px solid #1F4D36",
                color: "#FAF6EC",
                backgroundColor: "#1F4D36",
              }}
            >
              <span>Muat Lebih Banyak</span>
              <span>↓</span>
            </button>
          )}

          {shown > INITIAL_COUNT && (
            <button
              onClick={() => {
                setShown(INITIAL_COUNT);
                document
                  .getElementById("berita")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="px-7 py-3 rounded-full text-sm font-semibold transition-all hover:scale-105 active:scale-95 flex items-center gap-2 shadow-sm"
              style={{
                border: "2px solid #1F4D36",
                color: "#1F4D36",
                backgroundColor: "transparent",
              }}
            >
              <span>Tampilkan Lebih Sedikit</span>
              <span>↑</span>
            </button>
          )}
        </div>
      </div>

      {/* ─── MODAL BERITA (RESPONSIF HP & DESKTOP) ─── */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-md"
          onClick={() => setModal(null)}
        >
          <div
            className="relative rounded-3xl max-w-4xl w-full shadow-2xl flex flex-col md:flex-row bg-[#FAF6EC] max-h-[85vh] md:max-h-[80vh] border border-emerald-900/10 overflow-y-auto md:overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* TOMBOL TUTUP MODAL */}
            <button
              onClick={() => setModal(null)}
              className="absolute top-3 right-3 w-8 h-8 md:top-4 md:right-4 md:w-9 md:h-9 rounded-full flex items-center justify-center text-white transition-all hover:bg-black/80 hover:scale-105 active:scale-95 z-30 shadow-md"
              style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
              aria-label="Tutup"
            >
              <X size={18} />
            </button>

            {/* GAMBAR MODAL (Tinggi Dikecilkan Khusus Layar HP) */}
            <div className="relative w-full md:w-1/2 shrink-0 h-44 sm:h-56 md:h-auto overflow-hidden">
              <img
                src={modal.img}
                alt={modal.title}
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* PENJELASAN MODAL */}
            <div className="p-5 sm:p-8 w-full md:w-1/2 flex flex-col justify-between md:overflow-hidden">
              {/* HEADER MODAL */}
              <div className="border-b border-emerald-900/10 pb-3 mb-3 md:pb-4 md:mb-4 shrink-0 pr-6">
                <div className="flex items-center gap-2.5 mb-2 flex-wrap">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-bold tracking-wide shadow-sm"
                    style={{
                      backgroundColor: TAG_COLOR[modal.tag] || "#1F4D36",
                      color: modal.tag === "UMKM" ? "#1F4D36" : "#FAF6EC",
                    }}
                  >
                    {modal.tag}
                  </span>
                  <span
                    className="text-xs font-semibold flex items-center gap-1"
                    style={{ color: "#B5652E" }}
                  >
                    <span>📅</span>
                    <span>{modal.date}</span>
                  </span>
                </div>

                <h3
                  className="text-lg sm:text-2xl font-bold leading-snug"
                  style={{ fontFamily: "'Fraunces', serif", color: "#1F4D36" }}
                >
                  {modal.title}
                </h3>
              </div>

              {/* BODY TEXT MODAL (Otomatis Tampil & Rata Kanan-Kiri) */}
              <div className="md:overflow-y-auto md:pr-2 flex-1 mb-4">
                <p
                  className="text-xs sm:text-base leading-relaxed text-justify"
                  style={{ color: "rgba(35,43,36,0.85)" }}
                >
                  {modal.excerpt}
                </p>
              </div>

              {/* FOOTER MODAL */}
              <div className="pt-3 border-t border-emerald-900/10 shrink-0 flex items-center justify-between text-xs text-gray-500">
                <span>Kegiatan KKN UNSIKA • Desa Cibodas</span>
                <button
                  onClick={() => setModal(null)}
                  className="px-4 py-1.5 rounded-full font-semibold transition-colors hover:bg-emerald-900/10"
                  style={{ color: "#1F4D36" }}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// ─── GALERI KKN ──────────────────────────────────────────────────────────────

const GALLERY_KKN = [
  { id: 1, img: "/images/galeri/gotong_royong.jpeg", tab: "Kebersihan" },
  { id: 2, img: "/images/galeri/sosialisasi_sampah.jpeg", tab: "Edukasi" },
  { id: 3, img: "/images/galeri/mengajar_1.JPG", tab: "Pendidikan" },
  { id: 4, img: "/images/galeri/nobar.jpeg", tab: "Hiburan" },
  { id: 5, img: "/images/galeri/senam.jpeg", tab: "Olahraga" },
  { id: 6, img: "/images/galeri/minggon.jpeg", tab: "Musyawarah" },
  { id: 7, img: "/images/galeri/simanalagi.JPG", tab: "UMKM" },
  { id: 8, img: "/images/galeri/peyem_haryati.JPG", tab: "UMKM" },
  { id: 9, img: "/images/galeri/peyem_bajang.JPG", tab: "UMKM" },
  { id: 10, img: "/images/galeri/ngosrek.jpeg", tab: "Kebersihan" },
  { id: 11, img: "/images/galeri/posyandu.JPG", tab: "Kesehatan" },
  { id: 12, img: "/images/galeri/sumkm.jpg", tab: "Edukasi" },
  { id: 13, img: "/images/galeri/gaplek.jpeg", tab: "UMKM" },
  { id: 14, img: "/images/galeri/1.JPG", tab: "Kebersamaan" },
  { id: 15, img: "/images/galeri/2.JPG", tab: "Kebersamaan" },
  { id: 16, img: "/images/galeri/3.JPG", tab: "Kebersamaan" },
  { id: 17, img: "/images/galeri/4.JPG", tab: "Kebersamaan" },
  { id: 18, img: "/images/galeri/5.JPG", tab: "Kebersamaan" },
  { id: 19, img: "/images/galeri/6.JPG", tab: "Kebersamaan" },
  { id: 20, img: "/images/galeri/7.JPG", tab: "Kebersamaan" },
  { id: 21, img: "/images/galeri/8.JPG", tab: "UMKM" },
  { id: 22, img: "/images/galeri/9.JPG", tab: "UMKM" },
  { id: 23, img: "/images/galeri/10.JPG", tab: "Kebersamaan" },
  { id: 24, img: "/images/galeri/11.JPG", tab: "Kebersamaan" },
  { id: 25, img: "/images/galeri/12.JPG", tab: "Kebersamaan" },
  { id: 26, img: "/images/galeri/13.JPG", tab: "Kebersamaan" },
  { id: 27, img: "/images/galeri/14.JPG", tab: "Kebersamaan" },
  { id: 28, img: "/images/galeri/15.JPG", tab: "Kebersamaan" },
];

function Galeri() {
  const [activeTab, setActiveTab] = useState("Semua");
  const [lightbox, setLightbox] = useState<number | null>(null);

  const INITIAL_COUNT = 6;
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_COUNT);

  const tabs = [
    "Semua",
    "Kebersihan",
    "Kesehatan",
    "Edukasi",
    "Pendidikan",
    "Hiburan",
    "Olahraga",
    "Musyawarah",
    "UMKM",
    "Kebersamaan",
  ];

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setVisibleCount(INITIAL_COUNT);
  };

  // 💡 Fungsi untuk memperkecil tampilan dan scroll halus balik ke bagian atas galeri
  const handleShowLess = () => {
    setVisibleCount(INITIAL_COUNT);
    document.getElementById("galeri")?.scrollIntoView({ behavior: "smooth" });
  };

  const filtered =
    activeTab === "Semua"
      ? GALLERY_KKN
      : GALLERY_KKN.filter((g) => g.tab === activeTab);

  const displayedGallery = filtered.slice(0, visibleCount);

  const nav = (dir: number) => {
    if (lightbox === null) return;
    const idx = filtered.findIndex((g) => g.id === lightbox);
    setLightbox(
      filtered[(idx + dir + filtered.length) % filtered.length].id
    );
  };

  const lightboxItem = filtered.find((g) => g.id === lightbox);

  return (
    <section
      id="galeri"
      className="py-20 px-4"
      style={{ backgroundColor: "#F0EBE0" }}
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionTitle
            badge="Dokumentasi KKN"
            title="Galeri Kenangan KKN"
            subtitle="Potret momen pengabdian, program kerja, dan kebersamaan mahasiswa KKN UNSIKA di Desa Cibodas."
          />
        </Reveal>

        <Reveal delay={0.04}>
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => handleTabChange(t)}
                className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200"
                style={{
                  backgroundColor: activeTab === t ? "#1F4D36" : "#fff",
                  color: activeTab === t ? "#FAF6EC" : "#232B24",
                  border: `1px solid ${activeTab === t ? "#1F4D36" : "rgba(31,77,54,0.15)"
                    }`,
                  boxShadow:
                    activeTab === t ? "0 4px 12px rgba(31,77,54,0.2)" : "none",
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {displayedGallery.map((item, i) => (
            <Reveal key={item.id} delay={i * 0.03}>
              <button
                className="w-full rounded-2xl overflow-hidden group relative aspect-square transition-all duration-300 hover:shadow-xl hover:-translate-y-1 focus:outline-none"
                style={{ backgroundColor: "#1F4D36" }}
                onClick={() => setLightbox(item.id)}
              >
                <img
                  src={item.img}
                  alt="Dokumentasi KKN"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ backgroundColor: "rgba(31,77,54,0.75)" }}
                >
                  <Search size={26} color="#FAF6EC" className="mb-2" />
                  <span className="text-white text-xs font-medium px-2">
                    {item.tab}
                  </span>
                </div>
              </button>
            </Reveal>
          ))}
        </div>

        {/* 💡 Aksi Tombol */}
        {filtered.length > INITIAL_COUNT && (
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {visibleCount < filtered.length && (
              <button
                onClick={() => setVisibleCount((prev) => prev + 9)}
                className="px-6 py-3 rounded-full text-sm font-semibold transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-95"
                style={{
                  backgroundColor: "#1F4D36",
                  color: "#FAF6EC",
                }}
              >
                Tampilkan Lebih Banyak ({filtered.length - visibleCount} Lagi)
              </button>
            )}

            {visibleCount > INITIAL_COUNT && (
              <button
                onClick={handleShowLess}
                className="px-6 py-3 rounded-full text-sm font-semibold transition-all duration-300 border hover:bg-white/50 active:scale-95"
                style={{
                  borderColor: "#1F4D36",
                  color: "#1F4D36",
                }}
              >
                Tampilkan Lebih Sedikit
              </button>
            )}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightbox !== null && lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 backdrop-blur-xs p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 text-white opacity-70 hover:opacity-100 transition-opacity p-2 rounded-full bg-white/10"
            aria-label="Tutup galeri"
          >
            <X size={24} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              nav(-1);
            }}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-white transition-colors hover:bg-white/20 z-10"
            style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
            aria-label="Foto sebelumnya"
          >
            <ChevronLeft size={24} />
          </button>

          <div
            className="max-h-[80vh] max-w-[90vw] flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxItem.img}
              alt="Dokumentasi KKN"
              className="max-h-[75vh] max-w-[90vw] object-contain rounded-xl shadow-2xl"
            />
            <p className="mt-3 text-xs sm:text-sm text-center font-medium text-gray-200 bg-black/50 px-4 py-1.5 rounded-full backdrop-blur-md">
              {lightboxItem.tab}
            </p>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              nav(1);
            }}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-white transition-colors hover:bg-white/20 z-10"
            style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
            aria-label="Foto selanjutnya"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}
    </section>
  );
}

// ─── LAYANAN PUBLIK ───────────────────────────────────────────────────────────

function LayananPublik() {
  const services = [
    { Icon: FileText, label: "Surat-Menyurat Online", desc: "Pengajuan surat keterangan, domisili, dan dokumen resmi lainnya secara digital.", href: "#kontak" },
    { Icon: MessageCircle, label: "Pengaduan Warga", desc: "Sampaikan keluhan atau masukan untuk kemajuan dan pembangunan desa.", href: "#kontak" },
    { Icon: Heart, label: "Info Bantuan Sosial", desc: "Informasi program BLT, PKH, dan bantuan sosial lainnya dari pemerintah.", href: "#kontak" },
    { Icon: Clock, label: "Jadwal Posyandu", desc: "Cek jadwal 5 unit Posyandu aktif di lingkungan Anda.", href: "#kontak" },
    { Icon: Store, label: "Info BUMDes", desc: "Produk, layanan, dan informasi seputar BUMDes Desa Cibodas.", href: "#umkm" },
    { Icon: Phone, label: "Hotline WhatsApp", desc: "Hubungi langsung kantor desa via WhatsApp untuk respons cepat.", href: "https://wa.me/6281234567890" },
  ];

  return (
    <section
      id="layanan"
      className="py-20 px-4"
      style={{ backgroundColor: "#1F4D36" }}
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionTitle
            badge="Layanan Publik"
            title="Akses Layanan Desa"
            subtitle="Semua layanan pemerintahan desa kini lebih mudah dan cepat diakses oleh warga."
            light
          />
        </Reveal>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {services.map(({ Icon, label, desc, href }, i) => (
            <Reveal key={label} delay={i * 0.05}>
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="flex flex-col p-5 md:p-6 rounded-2xl transition-all duration-300 hover:-translate-y-2 group"
                style={{
                  backgroundColor: "rgba(250,246,236,0.07)",
                  border: "1px solid rgba(232,170,61,0.15)",
                }}
                onClick={
                  href.startsWith("#")
                    ? (e) => {
                      e.preventDefault();
                      document
                        .querySelector(href)
                        ?.scrollIntoView({ behavior: "smooth" });
                    }
                    : undefined
                }
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                  style={{
                    backgroundColor: "rgba(232,170,61,0.14)",
                    color: "#E8AA3D",
                  }}
                >
                  <Icon size={22} />
                </div>
                <h4
                  className="font-bold text-sm mb-2"
                  style={{ color: "#FAF6EC" }}
                >
                  {label}
                </h4>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: "rgba(250,246,236,0.55)" }}
                >
                  {desc}
                </p>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── KONTAK & FOOTER ─────────────────────────────────────────────────────────

function KontakFooter() {
  const year = new Date().getFullYear();

  return (
    <>
      <section
        id="kontak"
        className="py-20 px-4"
        style={{ backgroundColor: "#FAF6EC" }}
      >
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <SectionTitle
              badge="Kontak & Lokasi"
              title="Hubungi Kami"
              subtitle="Kantor Desa Cibodas siap melayani warga dan menjawab pertanyaan Anda."
            />
          </Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Reveal delay={0.08}>
              <div className="space-y-4">
                <div
                  className="rounded-2xl p-6"
                  style={{
                    backgroundColor: "#fff",
                    boxShadow: "0 4px 20px rgba(31,77,54,0.08)",
                  }}
                >
                  <h3
                    className="text-lg font-bold mb-4"
                    style={{
                      fontFamily: "'Fraunces', serif",
                      color: "#1F4D36",
                    }}
                  >
                    Kantor Desa Cibodas
                  </h3>
                  {[
                    {
                      Icon: MapPin,
                      text: "Desa Cibodas, Kecamatan Sukatani, Kabupaten Purwakarta, Jawa Barat 41167",
                    },
                    // {
                    //   Icon: Phone,
                    //   text: "+62 [Nomor Telepon Kantor Desa]",
                    // },
                    {
                      Icon: Mail,
                      text: "desacibodas@purwakartakab.go.id",
                    },
                    // {
                    //   Icon: MessageCircle,
                    //   text: "WhatsApp: +62 [Nomor WA Desa]",
                    // },
                  ].map(({ Icon, text }) => (
                    <div
                      key={text}
                      className="flex items-start gap-3 mb-3.5"
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{
                          backgroundColor: "rgba(31,77,54,0.08)",
                          color: "#1F4D36",
                        }}
                      >
                        <Icon size={15} />
                      </div>
                      <p
                        className="text-sm leading-relaxed"
                        style={{ color: "rgba(35,43,36,0.7)" }}
                      >
                        {text}
                      </p>
                    </div>
                  ))}
                </div>
                <div
                  className="rounded-2xl p-5"
                  style={{ backgroundColor: "#1F4D36" }}
                >
                  <p
                    className="text-sm font-semibold mb-3"
                    style={{ color: "#E8AA3D" }}
                  >
                    Ikuti Kami di Media Sosial
                  </p>
                  <div className="flex gap-2">
                    {["Facebook", "Instagram", "YouTube"].map((s) => (
                      <div
                        key={s}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium"
                        style={{
                          backgroundColor: "rgba(250,246,236,0.1)",
                          color: "#FAF6EC",
                        }}
                      >
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <div
                className="rounded-2xl overflow-hidden h-80 lg:h-full relative"
                style={{
                  backgroundColor: "#7ba88a",
                  border: "2px solid rgba(31,77,54,0.1)",
                  minHeight: "320px",
                }}
              >
                <img
                  src={IMG.mistVillage}
                  alt="Suasana desa Cibodas yang berkabut di pagi hari"
                  className="w-full h-full object-cover opacity-55"
                />
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center text-center p-6"
                  style={{ backgroundColor: "rgba(31,77,54,0.52)" }}
                >
                  <MapPin size={34} color="#E8AA3D" className="mb-3" />
                  <p
                    className="font-bold text-lg mb-1"
                    style={{
                      fontFamily: "'Fraunces', serif",
                      color: "#FAF6EC",
                    }}
                  >
                    Kantor Desa Cibodas
                  </p>
                  <p
                    className="text-sm mb-5"
                    style={{ color: "rgba(250,246,236,0.78)" }}
                  >
                    Kecamatan Sukatani, Purwakarta 41167
                  </p>
                  <a
                    href="https://maps.google.com/?q=Desa+Cibodas+Sukatani+Purwakarta"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all hover:scale-105"
                    style={{ backgroundColor: "#E8AA3D", color: "#1F4D36" }}
                  >
                    <Navigation size={15} />
                    Buka di Google Maps
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <footer style={{ backgroundColor: "#111C14" }}>
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    background:
                      "linear-gradient(135deg, #1F4D36 0%, #3E7A56 100%)",
                  }}
                >
                  <svg
                    viewBox="0 0 32 32"
                    className="w-5 h-5"
                    fill="none"
                    stroke="#FAF6EC"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M16 4 L6 18 H26 Z" />
                    <path d="M10 18 L6 26 H26 L22 18" />
                    <ellipse cx="16" cy="11" rx="2.5" ry="1.5" fill="#E8AA3D" stroke="none" />
                  </svg>
                </div>
                <div>
                  <div
                    className="font-bold text-sm"
                    style={{
                      fontFamily: "'Fraunces', serif",
                      color: "#FAF6EC",
                    }}
                  >
                    Desa Cibodas
                  </div>
                  <div className="text-xs" style={{ color: "#E8AA3D" }}>
                    Sukatani · Purwakarta
                  </div>
                </div>
              </div>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "rgba(250,246,236,0.42)" }}
              >
                Portal resmi Pemerintah Desa Cibodas — melayani warga,
                mempromosikan potensi desa, dan mewujudkan transparansi
                pemerintahan.
              </p>
            </div>
            <div>
              <h4
                className="text-sm font-semibold mb-3"
                style={{ color: "#E8AA3D" }}
              >
                Menu
              </h4>
              {[
                "Profil Desa",
                "Pemerintahan",
                "Wisata",
                "UMKM",
                "Berita",
                "Galeri",
                "Layanan",
              ].map((m) => (
                <div
                  key={m}
                  className="text-sm mb-1.5"
                  style={{ color: "rgba(250,246,236,0.38)" }}
                >
                  {m}
                </div>
              ))}
            </div>
            <div>
              <h4
                className="text-sm font-semibold mb-3"
                style={{ color: "#E8AA3D" }}
              >
                Kontak
              </h4>
              <p
                className="text-sm mb-1.5 leading-relaxed"
                style={{ color: "rgba(250,246,236,0.38)" }}
              >
                Kec. Sukatani, Kab. Purwakarta
              </p>
              <p
                className="text-sm mb-1.5"
                style={{ color: "rgba(250,246,236,0.38)" }}
              >
                Jawa Barat 41167
              </p>
              <p
                className="text-sm"
                style={{ color: "rgba(250,246,236,0.38)" }}
              >
                desacibodas@purwakartakab.go.id
              </p>
            </div>
          </div>
          <div
            className="pt-6 border-t flex flex-col md:flex-row items-center justify-between gap-3"
            style={{ borderColor: "rgba(250,246,236,0.07)" }}
          >
            <p
              className="text-xs text-center md:text-left"
              style={{ color: "rgba(250,246,236,0.28)" }}
            >
              © {year} Pemerintah Desa Cibodas, Kecamatan Sukatani, Kabupaten
              Purwakarta. Hak cipta dilindungi.
            </p>
            <p className="text-xs" style={{ color: "rgba(250,246,236,0.18)" }}>
              Portal Resmi Desa · Dikelola Tim IT Desa Cibodas
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}



// ─── APP ─────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <div
      style={{
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        backgroundColor: "#FAF6EC",
        color: "#232B24",
      }}
    >
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        html { scroll-behavior: smooth; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(31,77,54,0.28); border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(31,77,54,0.48); }
      `}</style>
      <Navbar />
      <Hero />
      <ProfilDesa />
      <Statistik />
      <PetaWilayah />
      <Pemerintahan />
      <ProfilTimKKN />
      <WisataPotensi />
      <UMKM />
      <Berita />
      <Galeri />
      <LayananPublik />
      <KontakFooter />
    </div>
  );
}
