import React from 'react';
import {
  ArrowRight,
  BookMarked,
  ExternalLink,
  FileJson,
  GitMerge,
  Github,
  Layers,
  Search,
  ShieldCheck,
  Terminal,
  Upload,
  Zap,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';

const REPO_URL = 'https://github.com/Patatatat/CurateBase';
const PLANVISUAL_URL = 'https://planitvisually.com/b/curatebase-visual-direction';

const FEATURES = [
  {
    icon: Zap,
    title: 'Quick Capture & Manual Enrichment',
    body: 'Save a URL in seconds with minimal friction, then enrich it later with a title, description, source type, optional metadata, and personal notes.',
  },
  {
    icon: Layers,
    title: 'Color-Labeled Multi-Collections',
    body: 'Organize references across overlapping collections with color dots. Deleting a collection safely detaches references instead of deleting them.',
  },
  {
    icon: Search,
    title: 'Fast Full-Text Search & Filters',
    body: 'Search across titles, URLs, notes, tags, and descriptions instantly. Combine tag, collection, source type, and date filters with list or card views.',
  },
  {
    icon: GitMerge,
    title: 'Smart Duplicate Handling',
    body: 'Normalized URL detection preserves meaningful query parameters while flagging duplicates and letting you Merge, Keep Both, or Cancel.',
  },
  {
    icon: Upload,
    title: 'Browser Bookmark HTML Import',
    body: 'Import Netscape bookmark HTML exports from Chrome, Firefox, Edge, Safari, or Brave with a live preview, duplicate flags, and invalid URL report.',
  },
  {
    icon: FileJson,
    title: 'Portable JSON Backup & Restore',
    body: 'Export your whole library or individual collections as versioned JSON backups. Automatic v1 → v2 migration keeps older snapshots working.',
  },
];

const DIRECTIONS = [
  {
    id: 'B',
    name: 'Warm Research Notebook',
    tag: 'Selected Default',
    selected: true,
    bg: '#f5f0e6',
    surface: '#fffdf8',
    accent: '#2d6a58',
    text: '#2a241d',
    summary:
      'Archival parchment warmth, deep forest-green accents, terracotta note margins, and editorial serif headings.',
  },
  {
    id: 'A',
    name: 'Clean Digital Library',
    tag: 'Switchable',
    selected: false,
    bg: '#f4f6f8',
    surface: '#ffffff',
    accent: '#1f4e79',
    text: '#16202a',
    summary:
      'Crisp cool-neutral catalogue designed for rapid scanning and clean sans-serif hierarchy.',
  },
  {
    id: 'C',
    name: 'Dense Bookmark Manager',
    tag: 'Switchable',
    selected: false,
    bg: '#eef2f6',
    surface: '#ffffff',
    accent: '#364fc7',
    text: '#111827',
    summary:
      'Compact friendly spacing and crisp rules tailored for power users with larger libraries.',
  },
];

export const LandingApp: React.FC = () => {
  return (
    <div className="landing-page">
      <a href="#overview" className="landing-skip">
        Skip to content
      </a>

      <header className="landing-nav">
        <div className="landing-container nav-inner">
          <a href="./" className="nav-brand">
            <BrandMark size={28} />
            <span>CurateBase</span>
          </a>
          <nav className="nav-links" aria-label="Primary">
            <a href="#features">Features</a>
            <a href="#visual-directions">Design</a>
            <a href="#run-locally">Self-Host</a>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href="./app.html" className="lbtn lbtn-primary lbtn-sm">
              Launch App
              <ArrowRight size={14} />
            </a>
          </nav>
        </div>
      </header>

      <main id="overview">
        {/* Hero */}
        <section className="hero">
          <div className="landing-container hero-inner">
            <div className="hero-badge">
              <ShieldCheck size={14} />
              Local-First · Zero Accounts · Open-Source MIT
            </div>
            <h1 className="hero-title">
              A personal research shelf for links worth keeping.
            </h1>
            <p className="hero-subtitle">
              Save websites, documentation, articles, videos, repositories, and ideas directly in
              your browser&rsquo;s IndexedDB. Organize with multi-collections, tags, and personal
              notes — with no server, no subscription, and no tracking.
            </p>
            <div className="hero-cta">
              <a href="./app.html" className="lbtn lbtn-primary lbtn-lg">
                <BookMarked size={18} />
                Launch CurateBase App
                <ArrowRight size={16} />
              </a>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="lbtn lbtn-secondary lbtn-lg"
              >
                <Github size={18} />
                View on GitHub
              </a>
            </div>
          </div>

          <div className="landing-container screenshot-wrap">
            <figure className="screenshot-frame">
              <img
                src="./screenshots/app-notebook-view.png"
                alt="CurateBase web application in the Warm Personal Research Notebook default theme, displaying starter collections, quick capture bar, search and filters, and annotated references."
              />
              <figcaption>
                Live CurateBase interface running entirely client-side with synthetic starter
                collections in the selected Warm Personal Research Notebook theme.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="landing-section">
          <div className="landing-container">
            <div className="section-head">
              <h2>Built for fast retrieval and data ownership</h2>
              <p>
                Everything you need to tame scattered bookmarks without locking your library into a
                proprietary cloud service.
              </p>
            </div>
            <div className="features-grid">
              {FEATURES.map(({ icon: Icon, title, body }) => (
                <article key={title} className="feature-card">
                  <div className="feature-icon">
                    <Icon size={20} />
                  </div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Visual Directions */}
        <section id="visual-directions" className="landing-section section-alt">
          <div className="landing-container">
            <div className="section-head">
              <h2>Crafted as a warm research notebook</h2>
              <p>
                <strong>Direction B (Warm Personal Research Notebook)</strong> was chosen on our{' '}
                <a
                  href={PLANVISUAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-link"
                >
                  PlanVisual design board
                  <ExternalLink size={12} />
                </a>
                . Directions <strong>A</strong> and <strong>C</strong> remain switchable anytime in
                the app sidebar.
              </p>
            </div>

            <figure className="concept-frame">
              <img
                src="./assets/direction-b-concept.jpg"
                alt="Approved PlanVisual concept sheet for CurateBase Direction B — Warm Personal Research Notebook, showing the bookplate ribbon emblem, parchment color palette, and editorial interface mockup."
              />
              <figcaption>
                Approved Direction B concept sheet — Warm Personal Research Notebook (archival
                bookplate emblem, parchment paper, forest-green ink, and terracotta note rules).
              </figcaption>
            </figure>

            <div className="directions-grid">
              {DIRECTIONS.map((dir) => (
                <article
                  key={dir.id}
                  className={`direction-card ${dir.selected ? 'direction-card-selected' : ''}`}
                >
                  <div
                    className="direction-swatch"
                    style={{ background: dir.bg, borderColor: dir.accent }}
                    aria-hidden="true"
                  >
                    <div
                      className="swatch-card"
                      style={{ background: dir.surface, color: dir.text }}
                    >
                      <span className="swatch-pill" style={{ background: dir.accent }} />
                      <div className="swatch-line swatch-line-lg" />
                      <div className="swatch-line swatch-line-sm" />
                    </div>
                  </div>
                  <div className="direction-meta">
                    <div className="direction-title-row">
                      <h3>
                        {dir.id} · {dir.name}
                      </h3>
                      <span className={`direction-tag ${dir.selected ? 'direction-tag-selected' : ''}`}>
                        {dir.tag}
                      </span>
                    </div>
                    <p>{dir.summary}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Privacy Promise */}
        <section className="landing-section">
          <div className="landing-container privacy-banner">
            <ShieldCheck size={28} className="privacy-banner-icon" />
            <div>
              <h2>Explicitly local-first by design</h2>
              <p>
                CurateBase never fetches arbitrary web pages from your browser to scrape metadata,
                never sends analytics or telemetry, and requires zero API keys or logins. Your
                references live inside your browser&rsquo;s IndexedDB until you export them.
              </p>
            </div>
            <a href="./app.html" className="lbtn lbtn-primary">
              Try It Now
            </a>
          </div>
        </section>

        {/* Run Locally */}
        <section id="run-locally" className="landing-section section-alt">
          <div className="landing-container">
            <div className="section-head">
              <h2>
                <Terminal size={22} className="inline-heading-icon" />
                Run locally or self-host
              </h2>
              <p>Static Vite + React + TypeScript build. Works on GitHub Pages or any static server.</p>
            </div>
            <pre className="code-block">
              <code>{`git clone https://github.com/Patatatat/CurateBase.git
cd CurateBase
npm install
npm run dev      # Start local dev server
npm test         # Run unit, storage, and E2E tests
npm run build    # Build static site into dist/`}</code>
            </pre>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container footer-inner">
          <div className="footer-brand">
            <BrandMark size={22} />
            <span>CurateBase · Open-Source MIT License</span>
          </div>
          <div className="footer-links">
            <a href="./app.html">Open App</a>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              Source Code
            </a>
            <a href={PLANVISUAL_URL} target="_blank" rel="noopener noreferrer">
              Design Board
            </a>
            <a href={`${REPO_URL}/blob/main/docs/data-model.md`} target="_blank" rel="noopener noreferrer">
              Data Model
            </a>
            <a href={`${REPO_URL}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer">
              MIT License
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
