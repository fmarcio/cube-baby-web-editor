import type { TranslationDictionary } from '../i18n/translations';
import type { DeviceProfileId } from '../midi/presetTypes';
import { DEVICE_PROFILE_LIST } from '../midi/profiles';

export interface DeviceSelectorProps {
  activeProfileId: DeviceProfileId;
  translations: TranslationDictionary;
  onChange: (profileId: DeviceProfileId) => void;
}

function PedalInstrumentIcon({ profileId }: { profileId: DeviceProfileId }) {
  if (profileId === 'cube-baby-ac') {
    return (
      <svg
        className="device-selector__icon"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        {/* Hollow acoustic guitar icon */}
        <g
          transform="translate(11.6 12.4) rotate(45)"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M 0 -2.4 C 2.6 -2.4 3.9 -0.7 3.6 1.2 C 3.4 2.2 2.6 2.8 2.7 3.5 C 2.8 4.2 5.0 4.9 5.0 7.1 C 5.0 9.3 2.8 10.6 0 10.6 C -2.8 10.6 -5.0 9.3 -5.0 7.1 C -5.0 4.9 -2.8 4.2 -2.7 3.5 C -2.6 2.8 -3.4 2.2 -3.6 1.2 C -3.9 -0.7 -2.6 -2.4 0 -2.4 Z" />
          <circle cx="0" cy="1.3" r="1.15" />
          <line x1="0" y1="-2.4" x2="0" y2="-8.3" />
          <path d="M -1.1 -8.3 L -1.4 -11.0 L 1.4 -11.0 L 1.1 -8.3 Z" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      className="device-selector__icon"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      {/* Hollow electric guitar (double-cutaway) icon */}
      <g
        transform="translate(11.6 12.4) rotate(45)"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M -0.9 -2.2 C -1.4 -3.4 -3.1 -4.0 -3.6 -2.4 C -4.0 -1.2 -3.3 0.7 -2.7 2.1 C -2.5 2.8 -4.7 4.2 -4.7 6.8 C -4.7 9.1 -2.5 10.5 0.2 10.5 C 2.8 10.5 4.7 8.9 4.7 6.5 C 4.7 4.4 3.0 3.1 2.9 2.2 C 2.8 1.2 4.1 -0.6 3.3 -1.7 C 2.7 -2.5 1.4 -2.2 0.9 -2.2 Z" />
        <line x1="-1.5" y1="2.3" x2="1.5" y2="2.3" />
        <line x1="-1.5" y1="5.2" x2="1.5" y2="5.2" />
        <line x1="0" y1="-2.2" x2="0" y2="-8.2" />
        <path d="M -0.8 -8.2 L -1.7 -11.2 L 1.3 -10.3 L 0.8 -8.2 Z" />
      </g>
    </svg>
  );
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
        const selectorLabel = translations.profiles[profile.id].selectorLabel;
        return (
          <button
            key={profile.id}
            type="button"
            className={`device-selector__btn ${isActive ? 'is-active' : ''}`}
            data-accent={profile.accent}
            aria-pressed={isActive}
            onClick={() => onChange(profile.id)}
          >
            <span className="device-selector__label">{selectorLabel}</span>
            <PedalInstrumentIcon profileId={profile.id} />
          </button>
        );
      })}
    </div>
  );
}
