import type { GuideSectionLink } from '../data/cubeBabyAcGuide';
import type { DocCatalogCard, DocId } from '../data/docsRegistry';
import type { TranslationDictionary } from '../i18n/translations';

export type AppView = 'editor' | 'library' | 'docs';

export interface AppSidebarProps {
  activeView: AppView;
  activeDocId: DocId | null;
  isExpanded: boolean;
  localPresetsCount: number;
  docCatalog: readonly DocCatalogCard[];
  docSections: readonly GuideSectionLink[];
  docsListLabel: string;
  allDocsLabel: string;
  copy: TranslationDictionary['sidebar'];
  onSelectView: (view: AppView) => void;
  onSelectDoc: (docId: DocId | null) => void;
  onToggleExpanded: () => void;
  onJumpToSection: (sectionId: string) => void;
}

export function AppSidebar({
  activeView,
  activeDocId,
  isExpanded,
  localPresetsCount,
  docCatalog,
  docSections,
  docsListLabel,
  allDocsLabel,
  copy,
  onSelectView,
  onSelectDoc,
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
          aria-label={copy.editorLabel}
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
          aria-selected={activeView === 'library'}
          aria-label={copy.libraryLabel}
          className={`app-sidebar__item ${activeView === 'library' ? 'is-active' : ''}`}
          onClick={() => onSelectView('library')}
          title={copy.libraryTitle}
        >
          <svg
            className="app-sidebar__svg"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3.5 6.2A1.7 1.7 0 0 1 5.2 4.5h3.1l1.5 1.7h5a1.7 1.7 0 0 1 1.7 1.7v6.6a1.7 1.7 0 0 1-1.7 1.7H5.2a1.7 1.7 0 0 1-1.7-1.7V6.2Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M7 11h6M7 13.5h4"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <span className="app-sidebar__item-label">{copy.libraryLabel}</span>
          {isExpanded && (
            <span className="app-sidebar__pill">{localPresetsCount}</span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'docs'}
          aria-label={copy.docsLabel}
          className={`app-sidebar__item ${activeView === 'docs' ? 'is-active' : ''}`}
          onClick={() => {
            onSelectView('docs');
            onSelectDoc(null);
          }}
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
          {isExpanded && (
            <span className="app-sidebar__pill">{docCatalog.length}</span>
          )}
        </button>
      </div>

      {isExpanded && activeView === 'docs' && (
        <div className="app-sidebar__toc">
          {activeDocId === null ? (
            <>
              <span className="app-sidebar__toc-title">{docsListLabel}</span>
              <ul className="app-sidebar__toc-list">
                {docCatalog.map((doc) => (
                  <li key={doc.id}>
                    <button
                      type="button"
                      className="app-sidebar__toc-link"
                      onClick={() => onSelectDoc(doc.id)}
                    >
                      {doc.title}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <button
                type="button"
                className="app-sidebar__toc-back"
                onClick={() => onSelectDoc(null)}
              >
                ← {allDocsLabel}
              </button>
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
            </>
          )}
        </div>
      )}
    </nav>
  );
}
