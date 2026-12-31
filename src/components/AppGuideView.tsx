import { APP_EDITOR_GUIDE } from '../data/appEditorGuide';
import type { Locale } from '../i18n/translations';

export interface AppGuideViewProps {
  locale: Locale;
  onBackToHub: () => void;
  onBackToEditor: () => void;
}

export function AppGuideView({
  locale,
  onBackToHub,
  onBackToEditor,
}: AppGuideViewProps) {
  const guide = APP_EDITOR_GUIDE[locale];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main className="docs-main" aria-label={guide.heroTitle}>
      <div className="docs-container">
        <header className="docs-hero">
          <div className="docs-hero__top">
            <div className="docs-hero__nav-left">
              <button
                type="button"
                className="btn btn--xs btn--ghost"
                onClick={onBackToHub}
              >
                ← {guide.allDocsBtn}
              </button>
              <span className="docs-hero__eyebrow">{guide.heroEyebrow}</span>
            </div>
            <button
              type="button"
              className="btn btn--xs btn--ghost"
              onClick={onBackToEditor}
            >
              ← {guide.backToEditorBtn}
            </button>
          </div>
          <h2 className="docs-hero__title">{guide.heroTitle}</h2>
          <p className="docs-hero__subtitle">{guide.heroSubtitle}</p>

          <div className="docs-highlights">
            {guide.highlights.map((item) => (
              <span key={item} className="docs-highlight-chip">
                {item}
              </span>
            ))}
          </div>

          <div className="docs-jump-pills">
            {guide.sections.map((section) => (
              <button
                key={section.id}
                type="button"
                className="docs-jump-pill"
                onClick={() => scrollToSection(section.id)}
              >
                {section.label}
              </button>
            ))}
          </div>
        </header>

        {/* 1. CONNECT IN 3 STEPS */}
        <section id="app-doc-connect" className="docs-section">
          <h3 className="docs-section__title">{guide.connectTitle}</h3>
          <p className="docs-section__subtitle">{guide.connectSubtitle}</p>
          <div className="docs-steps-grid">
            {guide.connectSteps.map((step) => (
              <article key={step.number} className="docs-step-card">
                <span className="docs-step-card__num">{step.number}</span>
                <h4 className="docs-step-card__title">{step.title}</h4>
                <p className="docs-step-card__body">{step.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 2. INTERFACE MAP (OUTLINED SCHEMATIC SVG) */}
        <section id="app-doc-layout" className="docs-section">
          <h3 className="docs-section__title">{guide.layoutTitle}</h3>
          <p className="docs-section__subtitle">{guide.layoutSubtitle}</p>

          <div className="docs-diagram-card">
            <svg
              className="docs-svg"
              viewBox="0 0 760 278"
              fill="none"
              role="img"
              aria-label={guide.layoutTitle}
            >
              {/* Outer app window */}
              <rect
                x="14"
                y="12"
                width="732"
                height="254"
                rx="12"
                fill="#0f141e"
                stroke="#35415c"
                strokeWidth="2"
              />

              {/* 1. Top bar */}
              <rect
                x="24"
                y="22"
                width="712"
                height="38"
                rx="7"
                fill="rgba(245, 158, 11, 0.1)"
                stroke="#f59e0b"
                strokeWidth="1.6"
              />
              <text
                x="380"
                y="45"
                textAnchor="middle"
                fill="#fbbf24"
                fontSize="12.5"
                fontWeight="700"
              >
                {guide.layoutSvgLabels.topBar}
              </text>

              {/* Left sidebar rail */}
              <rect
                x="24"
                y="70"
                width="54"
                height="186"
                rx="7"
                fill="#141a26"
                stroke="#35415c"
                strokeWidth="1.5"
              />
              <text
                x="51"
                y="166"
                textAnchor="middle"
                fill="#98a4be"
                fontSize="11"
                fontWeight="700"
              >
                {guide.layoutSvgLabels.sidebar}
              </text>

              {/* 2. Presets + Virtual Library */}
              <rect
                x="88"
                y="70"
                width="454"
                height="56"
                rx="7"
                fill="rgba(56, 189, 248, 0.08)"
                stroke="#38bdf8"
                strokeWidth="1.6"
              />
              <text
                x="315"
                y="102"
                textAnchor="middle"
                fill="#bae6fd"
                fontSize="12.5"
                fontWeight="700"
              >
                {guide.layoutSvgLabels.presets}
              </text>

              {/* 3. Control Cards */}
              <rect
                x="88"
                y="136"
                width="454"
                height="120"
                rx="7"
                fill="rgba(34, 197, 94, 0.07)"
                stroke="#22c55e"
                strokeWidth="1.6"
              />
              {/* Subtle mini slider outlines inside Control Cards */}
              <rect x="106" y="152" width="198" height="88" rx="6" stroke="#35415c" strokeWidth="1.2" strokeDasharray="4 3" />
              <rect x="318" y="152" width="206" height="88" rx="6" stroke="#35415c" strokeWidth="1.2" strokeDasharray="4 3" />
              <text
                x="315"
                y="200"
                textAnchor="middle"
                fill="#bbf7d0"
                fontSize="12.5"
                fontWeight="700"
              >
                {guide.layoutSvgLabels.controls}
              </text>

              {/* 4. Collapsible MIDI Monitor */}
              <rect
                x="552"
                y="70"
                width="184"
                height="186"
                rx="7"
                fill="rgba(168, 85, 247, 0.08)"
                stroke="#a855f7"
                strokeWidth="1.6"
                strokeDasharray="6 4"
              />
              <text
                x="644"
                y="166"
                textAnchor="middle"
                fill="#e9d5ff"
                fontSize="12.5"
                fontWeight="700"
              >
                {guide.layoutSvgLabels.midiLog}
              </text>
            </svg>
          </div>

          <div className="docs-jacks-grid">
            {guide.layoutAreas.map((area) => (
              <div key={area.num} className="docs-jack-item">
                <span className="docs-jack-item__num">{area.num}</span>
                <div>
                  <strong>{area.name}</strong>
                  <p>{area.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. CONTROLS & EFFECTS TIPS */}
        <section id="app-doc-controls" className="docs-section">
          <h3 className="docs-section__title">{guide.controlsTitle}</h3>
          <p className="docs-section__subtitle">{guide.controlsSubtitle}</p>

          <div className="docs-effects-grid">
            {guide.controlsCards.map((card) => (
              <article key={card.title} className="docs-effect-card">
                <div className="docs-effect-card__head">
                  <h4>{card.title}</h4>
                  <span className="docs-effect-card__tag">{card.tag}</span>
                </div>
                <p className="docs-effect-card__text">{card.body}</p>
                <p className="docs-effect-card__tip">{card.tip}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 4. HARDWARE SLOTS VS VIRTUAL LIBRARY */}
        <section id="app-doc-presets" className="docs-section">
          <h3 className="docs-section__title">{guide.presetsTitle}</h3>
          <p className="docs-section__subtitle">{guide.presetsSubtitle}</p>

          <div className="docs-modes-grid">
            {guide.presetsCompare.map((item) => (
              <article key={item.title} className="docs-mode-card">
                <div className="docs-mode-card__head">
                  <h4>{item.title}</h4>
                  <span className="docs-mode-card__badge">{item.badge}</span>
                </div>
                <p className="docs-mode-card__when">{item.whenToUse}</p>
                <ul className="docs-mode-card__list">
                  {item.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <p className="docs-callout">{guide.backupCallout}</p>
        </section>

        {/* 5. QUICK TROUBLESHOOTING */}
        <section id="app-doc-troubleshoot" className="docs-section">
          <h3 className="docs-section__title">{guide.troubleshootTitle}</h3>
          <p className="docs-section__subtitle">{guide.troubleshootSubtitle}</p>

          <div className="docs-shortcuts-grid">
            {guide.troubleshootItems.map((item) => (
              <div key={item.symptom} className="docs-shortcut-card">
                <strong>{item.symptom}</strong>
                <p>{item.fix}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
