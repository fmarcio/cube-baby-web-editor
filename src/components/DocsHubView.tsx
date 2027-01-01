import { DOCS_HUB_CONTENT, type DocCatalogCard, type DocId } from '../data/docsRegistry';
import type { Locale } from '../i18n/translations';

export interface DocsHubViewProps {
  locale: Locale;
  onSelectDoc: (docId: DocId) => void;
  onBackToEditor: () => void;
}

function DocThumbnailIcon({ icon }: { icon: DocCatalogCard['icon'] }) {
  if (icon === 'app-editor') {
    return (
      <svg
        className="docs-thumb-card__icon"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        {/* Hollow web editor window */}
        <rect
          x="8"
          y="12"
          width="48"
          height="40"
          rx="6"
          stroke="currentColor"
          strokeWidth="2"
        />
        <line
          x1="8"
          y1="22"
          x2="56"
          y2="22"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle cx="15" cy="17" r="1.4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="21" cy="17" r="1.4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="27" cy="17" r="1.4" stroke="currentColor" strokeWidth="1.5" />

        {/* Three hollow horizontal sliders */}
        <line x1="16" y1="30" x2="27" y2="30" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="35" y1="30" x2="48" y2="30" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="31" cy="30" r="3.6" stroke="currentColor" strokeWidth="2" />

        <line x1="16" y1="38" x2="36" y2="38" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="44" y1="38" x2="48" y2="38" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="40" cy="38" r="3.6" stroke="currentColor" strokeWidth="2" />

        <line x1="16" y1="46" x2="21" y2="46" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="29" y1="46" x2="48" y2="46" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="25" cy="46" r="3.6" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }

  if (icon === 'midi-monitor') {
    return (
      <svg
        className="docs-thumb-card__icon"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        {/* Hollow MIDI monitor frame */}
        <rect
          x="8"
          y="12"
          width="48"
          height="40"
          rx="6"
          stroke="currentColor"
          strokeWidth="2"
        />
        {/* Bidirectional TX -> / <- RX signal lines */}
        <path
          d="M17 26h26m-5-5 5 5-5 5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M47 39H21m5-5-5 5 5 5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      className="docs-thumb-card__icon"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      {/* Hollow acoustic guitar silhouette matching app brand */}
      <g
        transform="translate(31 33) rotate(45) scale(2.15)"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M 0 -2.4 C 2.6 -2.4 3.9 -0.7 3.6 1.2 C 3.4 2.2 2.6 2.8 2.7 3.5 C 2.8 4.2 5.0 4.9 5.0 7.1 C 5.0 9.3 2.8 10.6 0 10.6 C -2.8 10.6 -5.0 9.3 -5.0 7.1 C -5.0 4.9 -2.8 4.2 -2.7 3.5 C -2.6 2.8 -3.4 2.2 -3.6 1.2 C -3.9 -0.7 -2.6 -2.4 0 -2.4 Z" />
        <circle cx="0" cy="1.3" r="1.15" />
        <line x1="-1.5" y1="6.7" x2="1.5" y2="6.7" />
        <line x1="0" y1="-2.4" x2="0" y2="-8.3" />
        <path d="M -1.1 -8.3 L -1.4 -11.0 L 1.4 -11.0 L 1.1 -8.3 Z" />
      </g>
    </svg>
  );
}

export function DocsHubView({
  locale,
  onSelectDoc,
  onBackToEditor,
}: DocsHubViewProps) {
  const hub = DOCS_HUB_CONTENT[locale];

  return (
    <main className="docs-main" aria-label={hub.title}>
      <div className="docs-container">
        <header className="docs-hero docs-hero--hub">
          <div className="docs-hero__top">
            <span className="docs-hero__eyebrow">{hub.eyebrow}</span>
            <button
              type="button"
              className="btn btn--xs btn--ghost"
              onClick={onBackToEditor}
            >
              ← {hub.backToEditorBtn}
            </button>
          </div>
          <h2 className="docs-hero__title">{hub.title}</h2>
          <p className="docs-hero__subtitle">{hub.subtitle}</p>
        </header>

        <section className="docs-hub-grid" aria-label={hub.sidebarDocsListLabel}>
          {hub.cards.map((card) => (
            <button
              key={card.id}
              type="button"
              className="docs-thumb-card"
              onClick={() => onSelectDoc(card.id)}
            >
              <div className="docs-thumb-card__visual">
                <div className="docs-thumb-card__icon-ring">
                  <DocThumbnailIcon icon={card.icon} />
                </div>
                <span className="docs-thumb-card__badge">{card.badge}</span>
              </div>

              <div className="docs-thumb-card__body">
                <span className="docs-thumb-card__meta">{card.meta}</span>
                <h3 className="docs-thumb-card__title">{card.title}</h3>
                <p className="docs-thumb-card__summary">{card.summary}</p>
                <span className="docs-thumb-card__cta">
                  {card.openLabel} <span aria-hidden="true">→</span>
                </span>
              </div>
            </button>
          ))}
        </section>
      </div>
    </main>
  );
}
