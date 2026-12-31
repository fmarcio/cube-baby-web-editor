import { useRef, useState, type FormEvent } from 'react';
import type { TranslationDictionary } from '../i18n/translations';
import type { HardwareSlot, LocalPreset } from '../midi/presetTypes';

export interface LocalPresetLibraryProps {
  presets: readonly LocalPreset[];
  totalPresetsCount: number;
  activeLocalPresetId: string | null;
  targetHardwareSlot: HardwareSlot;
  modelDisplayName: string;
  copy: TranslationDictionary['localLibrary'];
  libraryNotice: { kind: 'ok' | 'error'; text: string } | null;
  onSaveNew: (name: string) => void;
  onApplyPreset: (preset: LocalPreset) => void;
  onUpdatePreset: (preset: LocalPreset) => void;
  onRenamePreset: (presetId: string, nextName: string) => void;
  onDeletePreset: (preset: LocalPreset) => void;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
}

function summarizePreset(preset: LocalPreset): string {
  const v = preset.values;
  const parts: string[] = [];

  if (preset.deviceProfileId === 'cube-baby-ac') {
    const ir = v.ir_cab ?? 0;
    parts.push(ir === 0 ? 'IR OFF' : `IR ${ir}`);
    if ((v.reverb ?? 0) > 0) parts.push(`Rev ${v.reverb}`);
    if ((v.delay ?? 0) > 0) parts.push(`Dly ${v.delay}`);
    if ((v.chorus ?? 0) > 0) parts.push(`Cho ${v.chorus}`);
    if ((v.tremolo ?? 0) > 0) parts.push(`Trm ${v.tremolo}`);
  } else {
    if ((v.preamp_type ?? 0) > 0) parts.push(`Amp ${v.preamp_type}`);
    const ir = v.ir_cab ?? 0;
    parts.push(ir === 0 ? 'IR OFF' : `IR ${ir}`);
    if ((v.reverb ?? 0) > 0) parts.push(`Rev ${v.reverb}`);
  }

  return parts.join(' · ');
}

export function LocalPresetLibrary({
  presets,
  totalPresetsCount,
  activeLocalPresetId,
  targetHardwareSlot,
  modelDisplayName,
  copy,
  libraryNotice,
  onSaveNew,
  onApplyPreset,
  onUpdatePreset,
  onRenamePreset,
  onDeletePreset,
  onExportJson,
  onImportJsonFile,
}: LocalPresetLibraryProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [newName, setNewName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCreateSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = newName.trim();
    if (!cleaned) {
      return;
    }
    onSaveNew(cleaned);
    setNewName('');
  };

  const startRename = (preset: LocalPreset) => {
    setConfirmDeleteId(null);
    setRenamingId(preset.id);
    setRenameDraft(preset.name);
  };

  const submitRename = (presetId: string) => {
    const cleaned = renameDraft.trim();
    if (cleaned) {
      onRenamePreset(presetId, cleaned);
    }
    setRenamingId(null);
    setRenameDraft('');
  };

  const handleDeleteClick = (preset: LocalPreset) => {
    if (confirmDeleteId === preset.id) {
      setConfirmDeleteId(null);
      onDeletePreset(preset);
    } else {
      setRenamingId(null);
      setConfirmDeleteId(preset.id);
    }
  };

  return (
    <section className="local-library" aria-label={copy.ariaLabel}>
      <div className="local-library__header">
        <div className="local-library__title-wrap">
          <button
            type="button"
            className="local-library__toggle"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            title={isOpen ? copy.collapseTitle : copy.expandTitle}
          >
            <span className="local-library__caret" aria-hidden="true">
              {isOpen ? '▾' : '▸'}
            </span>
            <span className="local-library__title">{copy.title}</span>
            <span className="count-chip">{presets.length}</span>
          </button>
          <span className="local-library__target-pill">
            {copy.targetSlotHint(targetHardwareSlot)}
          </span>
        </div>

        <div className="local-library__header-actions">
          {libraryNotice && (
            <span
              className={`local-library__notice local-library__notice--${libraryNotice.kind}`}
              role="status"
            >
              {libraryNotice.text}
            </span>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                onImportJsonFile(file);
              }
              event.target.value = '';
            }}
          />

          <button
            type="button"
            className="btn btn--xs btn--ghost"
            onClick={() => fileInputRef.current?.click()}
            title={copy.importJsonTitle}
          >
            {copy.importJson}
          </button>

          <button
            type="button"
            className="btn btn--xs btn--ghost"
            onClick={onExportJson}
            disabled={totalPresetsCount === 0}
            title={copy.exportJsonTitle(totalPresetsCount)}
          >
            {copy.exportJson}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="local-library__body">
          <form className="local-library__create-form" onSubmit={handleCreateSubmit}>
            <input
              type="text"
              className="local-library__input"
              maxLength={60}
              placeholder={copy.namePlaceholder}
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
            />
            <button
              type="submit"
              className="btn btn--xs btn--primary local-library__save-btn"
              disabled={newName.trim().length === 0}
            >
              {copy.saveCurrentBtn}
            </button>
          </form>

          {presets.length === 0 ? (
            <p className="local-library__empty">{copy.emptyState(modelDisplayName)}</p>
          ) : (
            <div className="local-preset-grid">
              {presets.map((preset) => {
                const isActive = preset.id === activeLocalPresetId;
                const isRenaming = renamingId === preset.id;
                const isConfirmingDelete = confirmDeleteId === preset.id;

                return (
                  <div
                    key={preset.id}
                    className={`local-preset-card ${isActive ? 'is-active' : ''}`}
                  >
                    {isRenaming ? (
                      <form
                        className="local-preset-card__rename-form"
                        onSubmit={(event) => {
                          event.preventDefault();
                          submitRename(preset.id);
                        }}
                      >
                        <input
                          type="text"
                          className="local-library__input local-library__input--inline"
                          maxLength={60}
                          autoFocus
                          value={renameDraft}
                          onChange={(event) => setRenameDraft(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Escape') {
                              setRenamingId(null);
                              setRenameDraft('');
                            }
                          }}
                        />
                        <button
                          type="submit"
                          className="btn btn--xs btn--primary"
                          disabled={renameDraft.trim().length === 0}
                        >
                          {copy.confirmSave}
                        </button>
                        <button
                          type="button"
                          className="btn btn--xs btn--ghost"
                          onClick={() => {
                            setRenamingId(null);
                            setRenameDraft('');
                          }}
                        >
                          {copy.cancel}
                        </button>
                      </form>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="local-preset-card__main"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onApplyPreset(preset);
                          }}
                          title={copy.applyTitle(preset.name, targetHardwareSlot)}
                        >
                          <span className="local-preset-card__name">{preset.name}</span>
                          <span className="local-preset-card__meta">
                            {summarizePreset(preset)}
                          </span>
                        </button>

                        <div className="local-preset-card__actions">
                          <button
                            type="button"
                            className="local-preset-card__icon-btn"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              onUpdatePreset(preset);
                            }}
                            title={copy.updateBtnTitle}
                            aria-label={copy.updateBtnTitle}
                          >
                            ↻
                          </button>
                          <button
                            type="button"
                            className="local-preset-card__icon-btn"
                            onClick={() => startRename(preset)}
                            title={copy.renameBtnTitle}
                            aria-label={copy.renameBtnTitle}
                          >
                            ✎
                          </button>
                          <button
                            type="button"
                            className={`local-preset-card__icon-btn ${
                              isConfirmingDelete ? 'is-danger-confirm' : 'is-danger'
                            }`}
                            onClick={() => handleDeleteClick(preset)}
                            onBlur={() => {
                              if (isConfirmingDelete) {
                                window.setTimeout(() => setConfirmDeleteId(null), 180);
                              }
                            }}
                            title={copy.deleteBtnTitle}
                            aria-label={copy.deleteBtnTitle}
                          >
                            {isConfirmingDelete ? copy.confirmDelete : '✕'}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
