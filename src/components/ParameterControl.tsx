import type { CSSProperties } from 'react';
import type { LocalizedProfileCopy, TranslationDictionary } from '../i18n/translations';
import {
  formatParameterValue,
  type ParameterDefinition,
} from '../midi/profiles';

export interface ParameterControlProps {
  parameter: ParameterDefinition;
  value: number;
  profileCopy: LocalizedProfileCopy;
  copy: TranslationDictionary['parameterControl'];
  hintOverride?: string;
  dimmed?: boolean;
  onChange: (paramId: string, value: number) => void;
}

export function ParameterControl({
  parameter,
  value,
  profileCopy,
  copy,
  hintOverride,
  dimmed = false,
  onChange,
}: ParameterControlProps) {
  const paramCopy = profileCopy.params[parameter.id];
  const label = paramCopy?.label ?? parameter.label;
  const shortHint = hintOverride ?? paramCopy?.shortHint ?? parameter.shortHint;
  const formattedValue = formatParameterValue(parameter, value);

  if (parameter.kind === 'select' && parameter.options) {
    const activeOption = parameter.options.find((opt) => opt.value === value);
    const optionCopy = profileCopy.optionDescriptions;
    const formatOptionDesc = (optValue: number, fallback: string): string => {
      if (!optionCopy) {
        return fallback;
      }
      if (optValue === 0) {
        return optionCopy.bypass;
      }
      if (parameter.id === 'ir_cab') {
        if (fallback.includes('·')) {
          return fallback;
        }
        return `${optionCopy.irPrefix} ${optValue}`;
      }
      if (parameter.id === 'preamp_type') {
        return `${optionCopy.preampPrefix} ${optValue}`;
      }
      return fallback;
    };

    const activeDesc = activeOption
      ? formatOptionDesc(activeOption.value, activeOption.description ?? activeOption.label)
      : formattedValue;

    return (
      <div className="param-control param-control--select">
        <div className="param-control__header">
          <div className="param-control__title-wrap">
            <span className="param-control__label">{label}</span>
            {shortHint && (
              <span className="param-control__hint">{shortHint}</span>
            )}
          </div>
          <span
            className={`param-control__value ${value === 0 ? 'is-zero' : ''}`}
            title={activeDesc}
          >
            {activeDesc}
          </span>
        </div>

        <div
          className="slot-grid"
          role="radiogroup"
          aria-label={label}
        >
          {parameter.options.map((option) => {
            const isSelected = option.value === value;
            const desc = formatOptionDesc(
              option.value,
              option.description ?? option.label,
            );
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`slot-pill ${isSelected ? 'is-active' : ''} ${
                  option.value === 0 ? 'is-bypass' : ''
                }`}
                title={desc}
                onClick={() => onChange(parameter.id, option.value)}
              >
                <span className="slot-pill__label">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const step = parameter.step ?? 1;
  const range = Math.max(1, parameter.max - parameter.min);
  const percent = Math.min(
    100,
    Math.max(0, ((value - parameter.min) / range) * 100),
  );
  const sliderStyle = {
    '--fill-percent': `${percent}%`,
  } as CSSProperties;

  const handleReset = () => {
    if (value !== parameter.defaultValue) {
      onChange(parameter.id, parameter.defaultValue);
    }
  };

  const handleStep = (delta: number) => {
    const next = Math.min(parameter.max, Math.max(parameter.min, value + delta));
    if (next !== value) {
      onChange(parameter.id, next);
    }
  };

  return (
    <div
      className={`param-control param-control--slider ${
        dimmed ? 'param-control--dimmed' : ''
      }`}
    >
      <div className="param-control__header">
        <div className="param-control__title-wrap">
          <label
            htmlFor={`param-${parameter.id}`}
            className="param-control__label"
            onDoubleClick={handleReset}
            title={copy.doubleClickResetTitle(parameter.defaultValue)}
          >
            {label}
          </label>
          {shortHint && (
            <span className="param-control__hint">{shortHint}</span>
          )}
        </div>
        <button
          type="button"
          className={`param-control__value param-control__value--btn ${
            value === 0 && parameter.zeroLabel ? 'is-zero' : ''
          }`}
          onDoubleClick={handleReset}
          title={copy.valueButtonTitle(formattedValue, parameter.defaultValue)}
        >
          {formattedValue}
        </button>
      </div>

      <div className="slider-row">
        <button
          type="button"
          className="stepper-btn"
          onClick={() => handleStep(-step)}
          disabled={value <= parameter.min}
          aria-label={copy.decreaseAria(label)}
          title={`${copy.decreaseAria(label)} (-${step})`}
        >
          −
        </button>

        <div className="slider-wrap">
          {parameter.centerDetent && (
            <span className="slider-wrap__center-mark" aria-hidden="true" />
          )}
          <input
            id={`param-${parameter.id}`}
            type="range"
            className="param-slider"
            style={sliderStyle}
            min={parameter.min}
            max={parameter.max}
            step={step}
            value={value}
            onChange={(event) => onChange(parameter.id, Number(event.target.value))}
          />
        </div>

        <button
          type="button"
          className="stepper-btn"
          onClick={() => handleStep(step)}
          disabled={value >= parameter.max}
          aria-label={copy.increaseAria(label)}
          title={`${copy.increaseAria(label)} (+${step})`}
        >
          +
        </button>
      </div>

      <div className="param-control__scale param-control__scale--inset">
        <span>{parameter.zeroLabel ?? parameter.min}</span>
        {parameter.centerDetent && <span>50%</span>}
        <span>{parameter.max}</span>
      </div>
    </div>
  );
}
