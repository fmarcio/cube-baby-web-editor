import type { GuideSectionLink } from '../data/cubeBabyAcGuide';
import type { TranslationDictionary } from '../i18n/translations';

export type AppView = 'editor' | 'docs';

export interface AppSidebarProps {
  activeView: AppView;
  isExpanded: boolean;
  docSections: readonly GuideSectionLink[];
  copy: TranslationDictionary['sidebar'];
  onSelectView: (view: AppView) => void;
  onToggleExpanded: () => void;
  onJumpToSection: (sectionId: string) => void;
}

export function AppSidebar({
  activeView,
  isExpanded,
  docSections,
  copy,
  onSelectView,
  onToggleExpanded,
  onJumpToSection,
}: AppSidebarProps) {
  return (
    <nav
      className={`app-sidebar ${isExpanded ? 'is-expanded' : 'is-collapsed'}`}
      aria-label={copy.ariaLabel}
    >
      <div className="app-sidebar__top">
        <button
          type="button"
          className="app-sidebar__toggle-btn"
          onClick={onToggleExpanded}
          aria-expanded={isExpanded}
          title={isExpanded ? copy.collapseTitle : copy.expandTitle}
        >
          <span className="app-sidebar__toggle-icon" aria-hidden="true">
            {isExpanded ? '«' : '»'}
          </span>
          {isExpanded && (
            <span className="app-sidebar__toggle-label">{copy.menuLabel}</span>
          )}
        </button>
      </div>

      <div className="app-sidebar__nav" role="tablist" aria-label={copy.ariaLabel}>
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'editor'}
          className={`app-sidebar__item ${activeView === 'editor' ? 'is-active' : ''}`}
          onClick={() => onSelectView('editor')}
          title={copy.editorTitle}
        >
          <svg
            className="app-sidebar__svg"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 5h12M4 10h12M4 15h12"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="7" cy="5" r="2" fill="currentColor" />
            <circle cx="13" cy="10" r="2" fill="currentColor" />
            <circle cx="9" cy="15" r="2" fill="currentColor" />
          </svg>
          <span className="app-sidebar__item-label">{copy.editorLabel}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'docs'}
          className={`app-sidebar__item ${activeView === 'docs' ? 'is-active' : ''}`}
          onClick={() => onSelectView('docs')}
          title={copy.docsTitle}
        >
          <svg
            className="app-sidebar__svg"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4.5 3.5h8.25a2.25 2.25 0 0 1 2.25 2.25v10.75H6.75A2.25 2.25 0 0 0 4.5 18.75V3.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M7.5 7h5M7.5 10h5M7.5 13h3.2"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <span className="app-sidebar__item-label">{copy.docsLabel}</span>
          {isExpanded && <span className="app-sidebar__pill">AC</span>}
        </button>
      </div>

      {isExpanded && activeView === 'docs' && (
        <div className="app-sidebar__toc">
          <span className="app-sidebar__toc-title">{copy.tocLabel}</span>
          <ul className="app-sidebar__toc-list">
            {docSections.map((section) => (
              <li key={section.id}>
                <button
                  type="button"
                  className="app-sidebar__toc-link"
                  onClick={() => onJumpToSection(section.id)}
                >
                  {section.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}
