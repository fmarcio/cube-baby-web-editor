import { useEffect, useRef, type CSSProperties } from 'react';
import type {
  LocalizedProfileCopy,
  TranslationDictionary,
} from '../i18n/translations';
import {
  formatParameterValue,
  type ExclusiveEffectModuleDefinition,
  type ParameterDefinition,
} from '../midi/profiles';

type SplitMode = 'off' | 'left' | 'right';

export interface SplitEffectControlProps {
  module: ExclusiveEffectModuleDefinition;
  leftParam: ParameterDefinition;
  rightParam: ParameterDefinition;
  leftValue: number;
  rightValue: number;
  profileCopy: LocalizedProfileCopy;
  parameterCopy: TranslationDictionary['parameterControl'];
  splitCopy: TranslationDictionary['splitEffect'];
  onChange: (
    paramId: string,
    value: number,
    options?: { immediate?: boolean },
  ) => void;
}

export function SplitEffectControl({
  module,
  leftParam,
  rightParam,
  leftValue,
  rightValue,
  profileCopy,
  parameterCopy,
  splitCopy,
  onChange,
}: SplitEffectControlProps) {
  const activeMode: SplitMode =
    leftValue > 0 ? 'left' : rightValue > 0 ? 'right' : 'off';

  const lastValuesRef = useRef<{ left: number; right: number }>({
    left: Math.min(leftParam.max, Math.max(1, module.initialActiveValue)),
    right: Math.min(rightParam.max, Math.max(1, module.initialActiveValue)),
  });

  useEffect(() => {
    if (leftValue > 0) {
      lastValuesRef.current.left = leftValue;
    }
  }, [leftValue]);

  useEffect(() => {
    if (rightValue > 0) {
      lastValuesRef.current.right = rightValue;
    }
  }, [rightValue]);

  const moduleCopy = profileCopy.exclusiveModules?.[module.id];
  const moduleTitle = moduleCopy?.title ?? module.label;
  const moduleBadge = moduleCopy?.badge;

  const leftCopy = profileCopy.params[leftParam.id];
  const rightCopy = profileCopy.params[rightParam.id];
  const leftLabel = leftCopy?.label ?? leftParam.label;
  const rightLabel = rightCopy?.label ?? rightParam.label;

  const activeParam =
    activeMode === 'left'
      ? leftParam
      : activeMode === 'right'
        ? rightParam
        : null;
  const activeLabel =
    activeMode === 'left'
      ? leftLabel
      : activeMode === 'right'
        ? rightLabel
        : moduleTitle;
  const activeValue =
    activeMode === 'left'
      ? leftValue
      : activeMode === 'right'
        ? rightValue
        : 0;

  const sliderMax = activeParam
    ? activeParam.max
    : Math.max(leftParam.max, rightParam.max);
  const sliderStep = activeParam?.step ?? 1;
  const percent =
    activeMode === 'off'
      ? 0
      : Math.min(100, Math.max(0, (activeValue / Math.max(1, sliderMax)) * 100));
  const sliderStyle = {
    '--fill-percent': `${percent}%`,
  } as CSSProperties;

  const formattedValue = activeParam
    ? formatParameterValue(activeParam, activeValue)
    : `0 (${splitCopy.offLabel})`;

  const sliderHeading = activeParam
    ? splitCopy.intensityLabel(activeLabel)
    : splitCopy.intensityIdleLabel(module.id.toUpperCase());

  const sliderHint =
    activeMode === 'left'
      ? (leftCopy?.shortHint ?? leftParam.shortHint)
      : activeMode === 'right'
        ? (rightCopy?.shortHint ?? rightParam.shortHint)
        : splitCopy.selectToEnableHint(leftLabel, rightLabel);

  const handleSelectMode = (nextMode: SplitMode) => {
    if (nextMode === activeMode) {
      return;
    }

    if (nextMode === 'off') {
      if (activeParam) {
        onChange(activeParam.id, 0, { immediate: true });
      }
      return;
    }

    if (nextMode === 'left') {
      const target = Math.min(
        leftParam.max,
        Math.max(1, lastValuesRef.current.left),
      );
      onChange(leftParam.id, target, { immediate: true });
      return;
    }

    const target = Math.min(
      rightParam.max,
      Math.max(1, lastValuesRef.current.right),
    );
    onChange(rightParam.id, target, { immediate: true });
  };

  const handleStep = (delta: number) => {
    if (!activeParam) {
      return;
    }
    const next = Math.min(
      activeParam.max,
      Math.max(0, activeValue + delta),
    );
    if (next !== activeValue) {
      onChange(activeParam.id, next);
    }
  };

  const handleReset = () => {
    if (!activeParam) {
      return;
    }
    if (activeValue !== activeParam.defaultValue) {
      onChange(activeParam.id, activeParam.defaultValue, { immediate: true });
    }
  };

  const sliderId = `split-param-${module.id}`;

  return (
    <div className="split-module">
      <div className="split-module__header">
        <span className="split-module__title">{moduleTitle}</span>
        {moduleBadge && (
          <span className="split-module__badge">{moduleBadge}</span>
        )}
      </div>

      <div
        className="split-segmented"
        role="radiogroup"
        aria-label={splitCopy.modeAriaLabel(moduleTitle)}
      >
        <button
          type="button"
          role="radio"
          aria-checked={activeMode === 'off'}
          className={`split-segmented__btn split-segmented__btn--off ${
            activeMode === 'off' ? 'is-active' : ''
          }`}
          onClick={() => handleSelectMode('off')}
        >
          {splitCopy.offLabel}
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={activeMode === 'left'}
          className={`split-segmented__btn ${
            activeMode === 'left' ? 'is-active' : ''
          }`}
          onClick={() => handleSelectMode('left')}
        >
          {leftLabel}
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={activeMode === 'right'}
          className={`split-segmented__btn ${
            activeMode === 'right' ? 'is-active' : ''
          }`}
          onClick={() => handleSelectMode('right')}
        >
          {rightLabel}
        </button>
      </div>

      <div
        className={`param-control param-control--slider ${
          activeMode === 'off' ? 'param-control--dimmed' : ''
        }`}
      >
        <div className="param-control__header">
          <div className="param-control__title-wrap">
            <label
              htmlFor={sliderId}
              className="param-control__label"
              onDoubleClick={handleReset}
              title={
                activeParam
                  ? parameterCopy.doubleClickResetTitle(activeParam.defaultValue)
                  : undefined
              }
            >
              {sliderHeading}
            </label>
            {sliderHint && (
              <span className="param-control__hint">{sliderHint}</span>
            )}
          </div>

          <button
            type="button"
            className={`param-control__value param-control__value--btn ${
              activeMode === 'off' ? 'is-zero' : ''
            }`}
            disabled={activeMode === 'off'}
            onDoubleClick={handleReset}
            title={
              activeParam
                ? parameterCopy.valueButtonTitle(
                    formattedValue,
                    activeParam.defaultValue,
                  )
                : undefined
            }
          >
            {formattedValue}
          </button>
        </div>

        <div className="slider-row">
          <button
            type="button"
            className="stepper-btn"
            onClick={() => handleStep(-sliderStep)}
            disabled={activeMode === 'off' || activeValue <= 0}
            aria-label={parameterCopy.decreaseAria(activeLabel)}
            title={`${parameterCopy.decreaseAria(activeLabel)} (-${sliderStep})`}
          >
            −
          </button>

          <div className="slider-wrap">
            <input
              id={sliderId}
              type="range"
              className="param-slider"
              style={sliderStyle}
              min={0}
              max={sliderMax}
              step={sliderStep}
              value={activeValue}
              disabled={activeMode === 'off'}
              onChange={(event) => {
                if (activeParam) {
                  onChange(activeParam.id, Number(event.target.value));
                }
              }}
            />
          </div>

          <button
            type="button"
            className="stepper-btn"
            onClick={() => handleStep(sliderStep)}
            disabled={activeMode === 'off' || activeValue >= sliderMax}
            aria-label={parameterCopy.increaseAria(activeLabel)}
            title={`${parameterCopy.increaseAria(activeLabel)} (+${sliderStep})`}
          >
            +
          </button>
        </div>

        <div className="param-control__scale param-control__scale--inset">
          <span>{splitCopy.offLabel}</span>
          <span>{sliderMax}</span>
        </div>
      </div>
    </div>
  );
}
