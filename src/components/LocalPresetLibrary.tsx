import { useRef, useState, type FormEvent } from 'react';
import type { TranslationDictionary } from '../i18n/translations';
import type {
  DeviceProfileId,
  HardwareSlot,
  LocalPreset,
  PresetValues,
} from '../midi/presetTypes';

export interface LocalPresetLibraryProps {
  profileId: DeviceProfileId;
  profileBadge: 'AC' | 'GTR';
  currentValues: PresetValues;
  presets: readonly LocalPreset[];
  totalPresetsCount: number;
  activeLocalPresetId: string | null;
  targetHardwareSlot: HardwareSlot;
  hardwarePresets: readonly LocalPreset[];
  modelDisplayName: string;
  copy: TranslationDictionary['localLibrary'];
  libraryNotice: { kind: 'ok' | 'error'; text: string } | null;
  onSelectTargetSlot: (preset: LocalPreset) => void;
  onSaveNew: (name: string) => void;
  onApplyPreset: (preset: LocalPreset) => void;
  onUpdatePreset: (preset: LocalPreset) => void;
  onRenamePreset: (presetId: string, nextName: string) => void;
  onDeletePreset: (preset: LocalPreset) => void;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
  onBackToEditor: () => void;
}

function summarizeValues(
  profileId: DeviceProfileId,
  values: PresetValues,
): string {
  const parts: string[] = [];

  if (profileId === 'cube-baby-ac') {
    const ir = values.ir_cab ?? 0;
    parts.push(ir === 0 ? 'IR OFF' : `IR ${ir}`);
    if ((values.reverb ?? 0) > 0) parts.push(`Rev ${values.reverb}`);
    if ((values.delay ?? 0) > 0) parts.push(`Dly ${values.delay}`);
    if ((values.chorus ?? 0) > 0) parts.push(`Cho ${values.chorus}`);
    if ((values.tremolo ?? 0) > 0) parts.push(`Trm ${values.tremolo}`);
    if ((values.compressor ?? 0) > 0) parts.push(`Comp ${values.compressor}`);
  } else {
    if ((values.preamp_type ?? 0) > 0) parts.push(`Amp ${values.preamp_type}`);
    const ir = values.ir_cab ?? 0;
    parts.push(ir === 0 ? 'IR OFF' : `IR ${ir}`);
    if ((values.reverb ?? 0) > 0) parts.push(`Rev ${values.reverb}`);
  }

  return parts.join(' · ');
}

export function LocalPresetLibrary({
  profileId,
  profileBadge,
  currentValues,
  presets,
  totalPresetsCount,
  activeLocalPresetId,
  targetHardwareSlot,
  hardwarePresets,
  modelDisplayName,
  copy,
  libraryNotice,
  onSelectTargetSlot,
  onSaveNew,
  onApplyPreset,
  onUpdatePreset,
  onRenamePreset,
  onDeletePreset,
  onExportJson,
  onImportJsonFile,
  onBackToEditor,
}: LocalPresetLibraryProps) {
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

  const currentSummary = summarizeValues(profileId, currentValues);

  return (
    <main className="library-main" aria-label={copy.ariaLabel}>
      <div className="library-container">
        <header className="library-hero">
          <div className="library-hero__top">
            <div className="profile-banner__heading">
              <span className="profile-banner__badge">{profileBadge}</span>
              <h2 className="profile-banner__title">{copy.title}</h2>
              <span className="count-chip">{presets.length}</span>
            </div>

            <div className="library-hero__actions">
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

              <button
                type="button"
                className="btn btn--xs btn--ghost"
                onClick={onBackToEditor}
              >
                ← {copy.backToEditor}
              </button>
            </div>
          </div>

          <p className="library-hero__subtitle">
            {copy.subtitle(modelDisplayName)}
          </p>

          <div className="library-hero__bar">
            <div className="library-target-group">
              <span className="library-target-group__label">
                {copy.targetSlotLabel}
              </span>
              <div className="library-slot-pills" role="radiogroup" aria-label={copy.targetSlotLabel}>
                {hardwarePresets.map((slotPreset) => {
                  const slot = slotPreset.hardwareSlot;
                  if (!slot) {
                    return null;
                  }
                  const isSelected = slot === targetHardwareSlot;
                  return (
                    <button
                      key={slotPreset.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`library-slot-pill ${isSelected ? 'is-active' : ''}`}
                      onClick={() => onSelectTargetSlot(slotPreset)}
                    >
                      Preset {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            {libraryNotice && (
              <span
                className={`local-library__notice local-library__notice--${libraryNotice.kind}`}
                role="status"
              >
                {libraryNotice.text}
              </span>
            )}
          </div>
        </header>

        <section className="local-library local-library--standalone">
          <div className="local-library__body">
            <div className="library-snapshot-bar">
              <span className="library-snapshot-bar__label">
                {copy.currentSnapshotLabel}:
              </span>
              <span className="library-snapshot-bar__meta">{currentSummary}</span>
            </div>

            <form
              className="local-library__create-form"
              onSubmit={handleCreateSubmit}
            >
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
              <p className="local-library__empty">
                {copy.emptyState(modelDisplayName)}
              </p>
            ) : (
              <div className="local-preset-grid local-preset-grid--standalone">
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
                            <span className="local-preset-card__name">
                              {preset.name}
                            </span>
                            <span className="local-preset-card__meta">
                              {summarizeValues(
                                preset.deviceProfileId,
                                preset.values,
                              )}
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
                                isConfirmingDelete
                                  ? 'is-danger-confirm'
                                  : 'is-danger'
                              }`}
                              onClick={() => handleDeleteClick(preset)}
                              onBlur={() => {
                                if (isConfirmingDelete) {
                                  window.setTimeout(
                                    () => setConfirmDeleteId(null),
                                    180,
                                  );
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
        </section>

        <p className="docs-callout">{copy.backupHint}</p>
      </div>
    </main>
  );
}
