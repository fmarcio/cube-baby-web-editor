import type { TranslationDictionary } from '../i18n/translations';
import type { DeviceProfileId } from '../midi/presetTypes';
import { DEVICE_PROFILE_LIST } from '../midi/profiles';

export interface DeviceSelectorProps {
  activeProfileId: DeviceProfileId;
  translations: TranslationDictionary;
  onChange: (profileId: DeviceProfileId) => void;
}

export function DeviceSelector({
  activeProfileId,
  translations,
  onChange,
}: DeviceSelectorProps) {
  return (
    <div
      className="device-selector"
      role="group"
      aria-label={translations.deviceSelectorAriaLabel}
    >
      {DEVICE_PROFILE_LIST.map((profile) => {
        const isActive = profile.id === activeProfileId;
        const localizedName = translations.profiles[profile.id].name;
        return (
          <button
            key={profile.id}
            type="button"
            className={`device-selector__btn ${isActive ? 'is-active' : ''}`}
            data-accent={profile.accent}
            aria-pressed={isActive}
            onClick={() => onChange(profile.id)}
          >
            <span className="device-selector__badge">{profile.badge}</span>
            <span className="device-selector__label">{localizedName}</span>
          </button>
        );
      })}
    </div>
  );
}
