import type { TranslationDictionary } from '../i18n/translations';
import type { LocalPreset } from '../midi/presetTypes';

export interface PresetBarProps {
  presets: readonly LocalPreset[];
  activePresetId: string;
  isDirty: boolean;
  saveFeedback: string | null;
  copy: TranslationDictionary['presetBar'];
  onSelectPreset: (preset: LocalPreset) => void;
  onSavePreset: () => void;
  onResetDefaults: () => void;
}

export function PresetBar({
  presets,
  activePresetId,
  isDirty,
  saveFeedback,
  copy,
  onSelectPreset,
  onSavePreset,
  onResetDefaults,
}: PresetBarProps) {
  const activePreset = presets.find((preset) => preset.id === activePresetId);

  return (
    <section className="preset-bar" aria-label={copy.ariaLabel}>
      <div className="preset-bar__slots-group">
        <span className="preset-bar__eyebrow">{copy.hardwareSlotsEyebrow}</span>
        <div
          className="preset-bar__list"
          role="tablist"
          aria-label={copy.presetsListAriaLabel}
        >
          {presets.map((preset) => {
            const isActive = preset.id === activePresetId;
            const slotBadge =
              preset.shortLabel ?? preset.hardwareSlot ?? preset.name;
            return (
              <button
                key={preset.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`preset-slot-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => onSelectPreset(preset)}
                title={
                  preset.hardwareSlot
                    ? copy.loadHardwareSlotTitle(preset.hardwareSlot)
                    : copy.loadLocalPresetTitle(preset.name)
                }
              >
                <span className="preset-slot-btn__key">{slotBadge}</span>
                <span className="preset-slot-btn__name">{preset.name}</span>
                {isActive && isDirty && (
                  <span
                    className="preset-slot-btn__dirty"
                    title={copy.unsavedTitle}
                    aria-label={copy.unsavedAria}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="preset-bar__actions">
        {saveFeedback && (
          <span className="preset-bar__feedback" role="status">
            {saveFeedback}
          </span>
        )}

        <button
          type="button"
          className="btn btn--ghost"
          onClick={onResetDefaults}
          title={copy.resetControlsTitle}
        >
          {copy.resetControls}
        </button>

        <button
          type="button"
          className="btn btn--primary"
          onClick={onSavePreset}
          title={
            activePreset?.hardwareSlot
              ? copy.saveToSlotTitle(activePreset.hardwareSlot)
              : copy.saveSelectedTitle
          }
        >
          {copy.saveToPreset(activePreset?.hardwareSlot)}
        </button>
      </div>
    </section>
  );
}
