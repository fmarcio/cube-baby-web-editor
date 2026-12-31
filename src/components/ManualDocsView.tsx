import {
  CUBE_BABY_AC_GUIDE,
  type GuideRecipe,
} from '../data/cubeBabyAcGuide';
import { DOCS_HUB_CONTENT } from '../data/docsRegistry';
import type { Locale } from '../i18n/translations';
import type { HardwareSlot } from '../midi/presetTypes';

export interface ManualDocsViewProps {
  locale: Locale;
  targetHardwareSlot: HardwareSlot;
  onLoadRecipe: (recipe: GuideRecipe) => void;
  onBackToHub: () => void;
  onBackToEditor: () => void;
}

export function ManualDocsView({
  locale,
  targetHardwareSlot,
  onLoadRecipe,
  onBackToHub,
  onBackToEditor,
}: ManualDocsViewProps) {
  const guide = CUBE_BABY_AC_GUIDE[locale];
  const hubCopy = DOCS_HUB_CONTENT[locale];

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
                ← {hubCopy.allDocsBtn}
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

        {/* 1. QUICK START */}
        <section id="doc-start" className="docs-section">
          <h3 className="docs-section__title">{guide.quickStartTitle}</h3>
          <p className="docs-section__subtitle">{guide.quickStartSubtitle}</p>
          <div className="docs-steps-grid">
            {guide.quickStartSteps.map((step) => (
              <article key={step.number} className="docs-step-card">
                <span className="docs-step-card__num">{step.number}</span>
                <h4 className="docs-step-card__title">{step.title}</h4>
                <p className="docs-step-card__body">{step.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 2. REAR PANEL CONNECTIONS (SVG) */}
        <section id="doc-panel" className="docs-section">
          <h3 className="docs-section__title">{guide.rearPanelTitle}</h3>
          <p className="docs-section__subtitle">{guide.rearPanelSubtitle}</p>

          <div className="docs-diagram-card">
            <svg
              className="docs-svg"
              viewBox="0 0 760 175"
              role="img"
              aria-label={guide.rearPanelTitle}
            >
              <rect
                x="24"
                y="34"
                width="712"
                height="86"
                rx="14"
                fill="#141a26"
                stroke="#35415c"
                strokeWidth="2"
              />
              {/* 1 IN */}
              <circle cx="90" cy="77" r="22" fill="#1e2638" stroke="#f59e0b" strokeWidth="2.5" />
              <circle cx="90" cy="77" r="10" fill="#0b0e14" />
              <text x="90" y="142" textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="700">
                1 · IN
              </text>

              {/* 2 Power */}
              <rect x="190" y="67" width="38" height="20" rx="5" fill="#1e2638" stroke="#98a4be" strokeWidth="2" />
              <rect x="210" y="70" width="14" height="14" rx="3" fill="#22c55e" />
              <text x="209" y="142" textAnchor="middle" fill="#eef2f8" fontSize="13" fontWeight="700">
                2 · Power
              </text>

              {/* 3 USB */}
              <rect x="300" y="69" width="46" height="16" rx="8" fill="#0b0e14" stroke="#38bdf8" strokeWidth="2.5" />
              <line x1="311" y1="77" x2="335" y2="77" stroke="#38bdf8" strokeWidth="2" />
              <text x="323" y="142" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontWeight="700">
                3 · USB
              </text>

              {/* 4 REC */}
              <rect x="424" y="69" width="46" height="16" rx="8" fill="#0b0e14" stroke="#98a4be" strokeWidth="2" />
              <line x1="435" y1="77" x2="459" y2="77" stroke="#98a4be" strokeWidth="2" />
              <text x="447" y="142" textAnchor="middle" fill="#eef2f8" fontSize="13" fontWeight="700">
                4 · REC
              </text>

              {/* 5 Phones */}
              <circle cx="560" cy="77" r="14" fill="#1e2638" stroke="#4ade80" strokeWidth="2.5" />
              <circle cx="560" cy="77" r="6" fill="#0b0e14" />
              <text x="560" y="142" textAnchor="middle" fill="#86efac" fontSize="13" fontWeight="700">
                {locale === 'pt-BR' ? '5 · Fones' : '5 · Phones'}
              </text>

              {/* 6 OUT */}
              <circle cx="670" cy="77" r="22" fill="#1e2638" stroke="#f59e0b" strokeWidth="2.5" />
              <circle cx="670" cy="77" r="10" fill="#0b0e14" />
              <text x="670" y="142" textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="700">
                6 · OUT
              </text>
            </svg>
          </div>

          <div className="docs-jacks-grid">
            {guide.rearPanelJacks.map((jack) => (
              <div key={jack.num} className="docs-jack-item">
                <span className="docs-jack-item__num">{jack.num}</span>
                <div>
                  <strong>{jack.name}</strong>
                  <p>{jack.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. SIGNAL CHAIN (SVG) */}
        <section id="doc-chain" className="docs-section">
          <h3 className="docs-section__title">{guide.signalChainTitle}</h3>
          <p className="docs-section__subtitle">{guide.signalChainSubtitle}</p>

          <div className="docs-chain-flow">
            {[
              { label: guide.chainLabels.input, kind: 'io' },
              { label: guide.chainLabels.tuner, kind: 'util' },
              { label: guide.chainLabels.eq, kind: 'tone' },
              { label: guide.chainLabels.comp, kind: 'tone' },
              { label: guide.chainLabels.antiFb, kind: 'tone' },
              { label: guide.chainLabels.mod, kind: 'fx' },
              { label: guide.chainLabels.space, kind: 'fx' },
              { label: guide.chainLabels.ir, kind: 'ir' },
              { label: guide.chainLabels.output, kind: 'io' },
            ].map((node, index, arr) => (
              <div key={node.label} className="docs-chain-node-wrap">
                <div className={`docs-chain-node docs-chain-node--${node.kind}`}>
                  {node.label}
                </div>
                {index < arr.length - 1 && (
                  <span className="docs-chain-arrow" aria-hidden="true">
                    →
                  </span>
                )}
              </div>
            ))}
          </div>

          <p className="docs-callout">{guide.signalChainNote}</p>
        </section>

        {/* 4. EFFECTS & SPLIT KNOBS */}
        <section id="doc-effects" className="docs-section">
          <h3 className="docs-section__title">{guide.splitKnobsTitle}</h3>
          <p className="docs-section__subtitle">{guide.splitKnobsSubtitle}</p>

          <div className="docs-split-knobs">
            {[guide.modDiagram, guide.spaceDiagram].map((dial) => (
              <div key={dial.title} className="docs-dial-card">
                <h4 className="docs-dial-card__title">{dial.title}</h4>
                <svg
                  className="docs-dial-svg"
                  viewBox="0 0 320 155"
                  role="img"
                  aria-label={dial.title}
                >
                  {/* Left arc */}
                  <path
                    d="M 88 122 A 72 72 0 0 1 142 36"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  {/* Center deadzone arc */}
                  <path
                    d="M 149 34 A 72 72 0 0 1 171 34"
                    fill="none"
                    stroke="#64748b"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  {/* Right arc */}
                  <path
                    d="M 178 36 A 72 72 0 0 1 232 122"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  {/* Knob body */}
                  <circle cx="160" cy="105" r="34" fill="#181f2d" stroke="#475569" strokeWidth="2.5" />
                  <line x1="160" y1="105" x2="160" y2="76" stroke="#eef2f8" strokeWidth="3.5" strokeLinecap="round" />

                  {/* Labels */}
                  <text x="160" y="18" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="700">
                    {dial.centerLabel} · {dial.centerRange}
                  </text>
                  <text x="58" y="82" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="700">
                    {dial.leftLabel}
                  </text>
                  <text x="58" y="98" textAnchor="middle" fill="#98a4be" fontSize="10">
                    {dial.leftRange}
                  </text>
                  <text x="262" y="82" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="700">
                    {dial.rightLabel}
                  </text>
                  <text x="262" y="98" textAnchor="middle" fill="#98a4be" fontSize="10">
                    {dial.rightRange}
                  </text>
                </svg>
                <p className="docs-dial-card__caption">{dial.caption}</p>
              </div>
            ))}
          </div>

          <h3 className="docs-section__title docs-section__title--spaced">
            {guide.effectsTitle}
          </h3>
          <p className="docs-section__subtitle">{guide.effectsSubtitle}</p>

          <div className="docs-effects-grid">
            {guide.effectsCards.map((fx) => (
              <article key={fx.name} className="docs-effect-card">
                <div className="docs-effect-card__head">
                  <h4>{fx.name}</h4>
                  <span className="docs-effect-card__tag">{fx.tag}</span>
                </div>
                <span className="docs-effect-card__knob">{fx.knob}</span>
                <p className="docs-effect-card__text">{fx.plainExplanation}</p>
                <p className="docs-effect-card__tip">{fx.tip}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 5. MODES & SHORTCUTS */}
        <section id="doc-modes" className="docs-section">
          <h3 className="docs-section__title">{guide.modesTitle}</h3>
          <p className="docs-section__subtitle">{guide.modesSubtitle}</p>

          <div className="docs-modes-grid">
            {guide.modes.map((mode) => (
              <article key={mode.name} className="docs-mode-card">
                <div className="docs-mode-card__head">
                  <h4>{mode.name}</h4>
                  <span className="docs-mode-card__badge">{mode.badge}</span>
                </div>
                <code className="docs-mode-card__shortcut">{mode.shortcut}</code>
                <p className="docs-mode-card__when">{mode.whenToUse}</p>
                <ul className="docs-mode-card__list">
                  {mode.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <h4 className="docs-subsection-title">{guide.shortcutsTitle}</h4>
          <div className="docs-shortcuts-grid">
            {guide.shortcuts.map((item) => (
              <div key={item.combo} className="docs-shortcut-card">
                <code className="docs-shortcut-card__combo">{item.combo}</code>
                <strong>{item.action}</strong>
                <p>{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. BUILT-IN TUNER (SVG) */}
        <section id="doc-tuner" className="docs-section">
          <h3 className="docs-section__title">{guide.tunerTitle}</h3>
          <p className="docs-section__subtitle">{guide.tunerSubtitle}</p>

          <div className="docs-tuner-card">
            <span className="docs-tuner-card__hint">{guide.tunerHoldHint}</span>
            <svg
              className="docs-svg"
              viewBox="0 0 760 148"
              role="img"
              aria-label={guide.tunerTitle}
            >
              {/* Left box: 6 strings */}
              <rect x="16" y="14" width="468" height="118" rx="12" fill="#141a26" stroke="#35415c" strokeWidth="1.5" />
              {[
                { x: 64, note: 'E', knob: 'IR CAB' },
                { x: 140, note: 'A', knob: 'TIME' },
                { x: 216, note: 'D', knob: 'SPACE' },
                { x: 292, note: 'G', knob: 'MOD' },
                { x: 368, note: 'B', knob: 'ANTI FB' },
                { x: 444, note: 'E', knob: 'COMP' },
              ].map((item, idx) => (
                <g key={item.knob}>
                  <text x={item.x} y="42" textAnchor="middle" fill={idx === 2 ? '#fbbf24' : '#eef2f8'} fontSize="16" fontWeight="700">
                    {item.note}
                  </text>
                  <circle
                    cx={item.x}
                    cy="76"
                    r="18"
                    fill="#1e2638"
                    stroke={idx === 2 ? '#f59e0b' : '#475569'}
                    strokeWidth={idx === 2 ? '3' : '2'}
                  />
                  <text x={item.x} y="114" textAnchor="middle" fill="#8f9bb3" fontSize="10" fontWeight="600">
                    {item.knob}
                  </text>
                </g>
              ))}

              {/* Right box: 3 pitch indicators */}
              <rect x="502" y="14" width="242" height="118" rx="12" fill="#141a26" stroke="#35415c" strokeWidth="1.5" />
              <text x="546" y="42" textAnchor="middle" fill="#f59e0b" fontSize="16" fontWeight="700">
                ▶
              </text>
              <circle cx="546" cy="76" r="18" fill="#1e2638" stroke="#f59e0b" strokeWidth="2" />
              <text x="546" y="114" textAnchor="middle" fill="#8f9bb3" fontSize="10" fontWeight="600">
                BASS
              </text>

              <text x="623" y="42" textAnchor="middle" fill="#22c55e" fontSize="16" fontWeight="700">
                ■
              </text>
              <circle cx="623" cy="76" r="18" fill="rgba(34,197,94,0.18)" stroke="#22c55e" strokeWidth="3" />
              <text x="623" y="114" textAnchor="middle" fill="#86efac" fontSize="10" fontWeight="700">
                MID
              </text>

              <text x="700" y="42" textAnchor="middle" fill="#f43f5e" fontSize="16" fontWeight="700">
                ◀
              </text>
              <circle cx="700" cy="76" r="18" fill="#1e2638" stroke="#f43f5e" strokeWidth="2" />
              <text x="700" y="114" textAnchor="middle" fill="#8f9bb3" fontSize="10" fontWeight="600">
                TREB
              </text>
            </svg>

            <div className="docs-tuner-legend">
              <p>{guide.tunerLeftExplain}</p>
              <p>{guide.tunerRightExplain}</p>
              <div className="docs-tuner-pills">
                <span className="docs-tuner-pill docs-tuner-pill--low">{guide.tunerLow}</span>
                <span className="docs-tuner-pill docs-tuner-pill--ok">{guide.tunerOk}</span>
                <span className="docs-tuner-pill docs-tuner-pill--high">{guide.tunerHigh}</span>
              </div>
            </div>
          </div>
        </section>

        {/* 7. FACTORY IRS & STARTER RECIPES */}
        <section id="doc-irs" className="docs-section">
          <h3 className="docs-section__title">{guide.irsTitle}</h3>
          <p className="docs-section__subtitle">{guide.irsSubtitle}</p>

          <div className="docs-table-wrap">
            <table className="docs-table">
              <thead>
                <tr>
                  <th>{guide.irsTableHeaders.appSlot}</th>
                  <th>{guide.irsTableHeaders.knobPos}</th>
                  <th>{guide.irsTableHeaders.factoryIr}</th>
                  <th>{guide.irsTableHeaders.note}</th>
                </tr>
              </thead>
              <tbody>
                {guide.factoryIrs.map((ir) => (
                  <tr key={ir.slot}>
                    <td>
                      <code className="docs-code-pill">
                        {ir.slot === 0 ? 'OFF' : `IR ${ir.slot}`}
                      </code>
                    </td>
                    <td>{ir.knobSlot}</td>
                    <td>
                      <strong>{ir.name}</strong>
                    </td>
                    <td>{ir.character}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="docs-callout">{guide.irsNote}</p>

          <h3 className="docs-section__title docs-section__title--spaced">
            {guide.recipesTitle}
          </h3>
          <p className="docs-section__subtitle">{guide.recipesSubtitle}</p>

          <div className="docs-recipes-grid">
            {guide.recipes.map((recipe) => (
              <article key={recipe.id} className="docs-recipe-card">
                <h4>{recipe.title}</h4>
                <span className="docs-recipe-card__sub">{recipe.subtitle}</span>
                <p>{recipe.description}</p>
                <button
                  type="button"
                  className="btn btn--xs btn--primary"
                  onClick={() => onLoadRecipe(recipe)}
                >
                  {guide.loadRecipeBtn} (Slot {targetHardwareSlot})
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* 8. BATTERY & TECHNICAL SPECS */}
        <section id="doc-specs" className="docs-section">
          <div className="docs-two-col">
            <div className="docs-info-box">
              <h3 className="docs-section__title">{guide.specsTitle}</h3>
              <dl className="docs-specs-list">
                {guide.specs.map((spec) => (
                  <div key={spec.label} className="docs-specs-row">
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="docs-info-box">
              <h3 className="docs-section__title">{guide.batteryTipsTitle}</h3>
              <ul className="docs-tips-list">
                {guide.batteryTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
