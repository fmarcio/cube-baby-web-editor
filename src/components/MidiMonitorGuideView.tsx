import { MIDI_MONITOR_GUIDE } from '../data/midiMonitorGuide';
import type { Locale } from '../i18n/translations';

export interface MidiMonitorGuideViewProps {
  locale: Locale;
  onBackToHub: () => void;
  onBackToEditor: () => void;
}

export function MidiMonitorGuideView({
  locale,
  onBackToHub,
  onBackToEditor,
}: MidiMonitorGuideViewProps) {
  const guide = MIDI_MONITOR_GUIDE[locale];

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

        {/* 1. TX / RX REQUEST-RESPONSE DIAGRAM */}
        <section id="midi-doc-what" className="docs-section">
          <h3 className="docs-section__title">{guide.whatTitle}</h3>
          <p className="docs-section__subtitle">{guide.whatSubtitle}</p>

          <div className="docs-diagram-card">
            <svg
              className="docs-svg"
              viewBox="0 0 760 156"
              fill="none"
              role="img"
              aria-label={guide.whatTitle}
            >
              {/* App box */}
              <rect
                x="18"
                y="26"
                width="178"
                height="104"
                rx="12"
                fill="#141a26"
                stroke="#f59e0b"
                strokeWidth="2"
              />
              <text
                x="107"
                y="84"
                textAnchor="middle"
                fill="#fbbf24"
                fontSize="14"
                fontWeight="700"
              >
                {guide.flowLabels.app}
              </text>

              {/* Pedal box */}
              <rect
                x="564"
                y="26"
                width="178"
                height="104"
                rx="12"
                fill="#141a26"
                stroke="#4ade80"
                strokeWidth="2"
              />
              <text
                x="653"
                y="84"
                textAnchor="middle"
                fill="#86efac"
                fontSize="14"
                fontWeight="700"
              >
                {guide.flowLabels.pedal}
              </text>

              {/* TX top arrow (App -> Pedal) */}
              <line
                x1="210"
                y1="56"
                x2="544"
                y2="56"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M 536 48 L 550 56 L 536 64"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text
                x="380"
                y="43"
                textAnchor="middle"
                fill="#7dd3fc"
                fontSize="12"
                fontWeight="700"
              >
                {guide.flowLabels.txArrow}
              </text>

              {/* RX bottom arrow (Pedal -> App) */}
              <line
                x1="550"
                y1="104"
                x2="216"
                y2="104"
                stroke="#4ade80"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M 224 96 L 210 104 L 224 112"
                stroke="#4ade80"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text
                x="380"
                y="126"
                textAnchor="middle"
                fill="#86efac"
                fontSize="12"
                fontWeight="700"
              >
                {guide.flowLabels.rxArrow}
              </text>
            </svg>
          </div>

          <div className="docs-modes-grid">
            {guide.directions.map((dir) => (
              <article key={dir.badge} className="docs-mode-card">
                <div className="docs-mode-card__head">
                  <h4>{dir.title}</h4>
                  <span className={`docs-dir-badge docs-dir-badge--${dir.tone}`}>
                    {dir.badge}
                  </span>
                </div>
                <p className="docs-step-card__body">{dir.summary}</p>
              </article>
            ))}
          </div>

          <p className="docs-callout">{guide.whatCallout}</p>
        </section>

        {/* 2. ANATOMY OF A LOG ENTRY */}
        <section id="midi-doc-anatomy" className="docs-section">
          <h3 className="docs-section__title">{guide.anatomyTitle}</h3>
          <p className="docs-section__subtitle">{guide.anatomySubtitle}</p>

          <div className="docs-diagram-card">
            <svg
              className="docs-svg"
              viewBox="0 0 760 226"
              fill="none"
              role="img"
              aria-label={guide.anatomyTitle}
            >
              {/* RX ACK sample card */}
              <rect
                x="24"
                y="24"
                width="712"
                height="52"
                rx="8"
                fill="#141a26"
                stroke="#22c55e"
                strokeWidth="1.6"
              />
              <text x="42" y="55" fill="#98a4be" fontSize="12" fontFamily="monospace">
                16:09:53.566
              </text>
              <rect x="148" y="38" width="32" height="22" rx="4" fill="rgba(74, 222, 128, 0.16)" />
              <text x="164" y="53" textAnchor="middle" fill="#4ade80" fontSize="11" fontWeight="700" fontFamily="monospace">
                RX
              </text>
              <rect x="188" y="38" width="30" height="22" rx="4" fill="#1e2638" />
              <text x="203" y="53" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="700" fontFamily="monospace">
                AC
              </text>
              <text x="234" y="55" fill="#86efac" fontSize="13" fontWeight="700">
                {guide.anatomySvg.ackExample}
              </text>

              {/* TX sample card */}
              <rect
                x="24"
                y="90"
                width="712"
                height="78"
                rx="8"
                fill="#141a26"
                stroke="#38bdf8"
                strokeWidth="1.6"
              />
              <text x="42" y="118" fill="#98a4be" fontSize="12" fontFamily="monospace">
                16:09:53.550
              </text>
              <rect x="148" y="102" width="32" height="22" rx="4" fill="rgba(56, 189, 248, 0.16)" />
              <text x="164" y="117" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="700" fontFamily="monospace">
                TX
              </text>
              <rect x="188" y="102" width="30" height="22" rx="4" fill="#1e2638" />
              <text x="203" y="117" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="700" fontFamily="monospace">
                AC
              </text>
              <text x="234" y="119" fill="#eef2f8" fontSize="13" fontWeight="700">
                {guide.anatomySvg.summaryExample}
              </text>
              <text x="42" y="150" fill="#7dd3fc" fontSize="11.5" fontFamily="monospace">
                F0 00 32 09 49 00 00 40 02 27 00 00 00 10 00 00 00 0A 10 03 F7
              </text>

              {/* Callout pointers */}
              <line x1="88" y1="172" x2="88" y2="194" stroke="#64748b" strokeWidth="1.4" />
              <text x="88" y="210" textAnchor="middle" fill="#98a4be" fontSize="11" fontWeight="600">
                {guide.anatomySvg.timeLabel}
              </text>

              <line x1="184" y1="172" x2="184" y2="194" stroke="#38bdf8" strokeWidth="1.4" />
              <text x="184" y="210" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="600">
                {guide.anatomySvg.dirLabel}
              </text>

              <line x1="355" y1="172" x2="355" y2="194" stroke="#f59e0b" strokeWidth="1.4" />
              <text x="355" y="210" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="600">
                {guide.anatomySvg.summaryLabel}
              </text>

              <line x1="600" y1="172" x2="600" y2="194" stroke="#64748b" strokeWidth="1.4" />
              <text x="600" y="210" textAnchor="middle" fill="#98a4be" fontSize="11" fontWeight="600">
                {guide.anatomySvg.hexHint}
              </text>
            </svg>
          </div>

          <p className="docs-callout">{guide.anatomySvg.goldenRule}</p>
        </section>

        {/* 3. TOOLBAR BUTTONS */}
        <section id="midi-doc-buttons" className="docs-section">
          <h3 className="docs-section__title">{guide.buttonsTitle}</h3>
          <p className="docs-section__subtitle">{guide.buttonsSubtitle}</p>

          <div className="docs-effects-grid">
            {guide.buttons.map((btn) => (
              <article key={btn.name} className="docs-effect-card">
                <div className="docs-effect-card__head">
                  <h4>{btn.name}</h4>
                  <span className="docs-effect-card__tag">{btn.tag}</span>
                </div>
                <p className="docs-effect-card__text">{btn.body}</p>
                <p className="docs-effect-card__tip">{btn.tip}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 4. 16-BYTE PRESET MAP */}
        <section id="midi-doc-memory" className="docs-section">
          <h3 className="docs-section__title">{guide.memoryTitle}</h3>
          <p className="docs-section__subtitle">{guide.memorySubtitle}</p>

          <div className="docs-memory-grid">
            {guide.memoryFields.map((field) => (
              <div key={field.offset} className="docs-memory-cell">
                <span className="docs-memory-cell__offset">{field.offset}</span>
                <strong className="docs-memory-cell__label">{field.label}</strong>
                <span className="docs-memory-cell__range">{field.range}</span>
              </div>
            ))}
          </div>

          <p className="docs-callout">{guide.memorySlotNote}</p>
        </section>

        {/* 5. WHEN TO USE IT */}
        <section id="midi-doc-when" className="docs-section">
          <h3 className="docs-section__title">{guide.whenTitle}</h3>
          <p className="docs-section__subtitle">{guide.whenSubtitle}</p>

          <div className="docs-shortcuts-grid">
            {guide.whenCases.map((item) => (
              <div key={item.title} className="docs-shortcut-card">
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
