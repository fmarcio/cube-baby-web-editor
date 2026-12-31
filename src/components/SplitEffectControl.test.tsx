import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TRANSLATIONS } from '../i18n/translations';
import { DEVICE_PROFILES } from '../midi/profiles';
import { SplitEffectControl } from './SplitEffectControl';

function ModHarness({
  initialChorus = 0,
  initialTremolo = 0,
  onEmit,
}: {
  initialChorus?: number;
  initialTremolo?: number;
  onEmit?: jest.Mock;
}) {
  const [chorus, setChorus] = useState(initialChorus);
  const [tremolo, setTremolo] = useState(initialTremolo);

  const effectsGroup = DEVICE_PROFILES['cube-baby-ac'].groups.find((g) => g.id === 'effects')!;
  const modModule = effectsGroup.exclusiveModules!.find((m) => m.id === 'mod')!;
  const leftParam = effectsGroup.controls.find((c) => c.id === 'chorus')!;
  const rightParam = effectsGroup.controls.find((c) => c.id === 'tremolo')!;
  const t = TRANSLATIONS.en;

  const handleChange = (
    paramId: string,
    value: number,
    options?: { immediate?: boolean },
  ) => {
    onEmit?.(paramId, value, options);
    if (paramId === 'chorus') {
      setChorus(value);
      if (value > 0) setTremolo(0);
    } else if (paramId === 'tremolo') {
      setTremolo(value);
      if (value > 0) setChorus(0);
    }
  };

  return (
    <SplitEffectControl
      module={modModule}
      leftParam={leftParam}
      rightParam={rightParam}
      leftValue={chorus}
      rightValue={tremolo}
      profileCopy={t.profiles['cube-baby-ac']}
      parameterCopy={t.parameterControl}
      splitCopy={t.splitEffect}
      onChange={handleChange}
    />
  );
}

describe('SplitEffectControl', () => {
  test('starts disabled in Off state and activates Chorus immediately on click', async () => {
    const user = userEvent.setup();
    const onEmit = jest.fn();

    render(<ModHarness onEmit={onEmit} />);

    expect(screen.getByRole('radio', { name: 'Off' })).toBeChecked();
    expect(screen.getByRole('slider')).toBeDisabled();

    await user.click(screen.getByRole('radio', { name: 'Chorus' }));

    expect(onEmit).toHaveBeenCalledWith('chorus', 3, { immediate: true });
    expect(screen.getByRole('radio', { name: 'Chorus' })).toBeChecked();
    expect(screen.getByRole('slider')).toHaveValue('3');
  });

  test('remembers last A/B intensity when switching between Chorus and Tremolo', async () => {
    const user = userEvent.setup();
    render(<ModHarness initialChorus={5} />);

    expect(screen.getByRole('radio', { name: 'Chorus' })).toBeChecked();
    expect(screen.getByRole('slider')).toHaveValue('5');

    // Switch to Tremolo (default initialActiveValue = 3), step up to 4
    await user.click(screen.getByRole('radio', { name: 'Tremolo' }));
    expect(screen.getByRole('slider')).toHaveValue('3');

    await user.click(screen.getByRole('button', { name: 'Increase Tremolo' }));
    expect(screen.getByRole('slider')).toHaveValue('4');

    // Switch back to Chorus -> restores remembered 5
    await user.click(screen.getByRole('radio', { name: 'Chorus' }));
    expect(screen.getByRole('slider')).toHaveValue('5');

    // Switch back to Tremolo -> restores remembered 4
    await user.click(screen.getByRole('radio', { name: 'Tremolo' }));
    expect(screen.getByRole('slider')).toHaveValue('4');
  });

  test('returns to Off when stepped down to 0 or when Off button is clicked', async () => {
    const user = userEvent.setup();
    render(<ModHarness initialChorus={1} />);

    await user.click(screen.getByRole('button', { name: 'Decrease Chorus' }));
    expect(screen.getByRole('radio', { name: 'Off' })).toBeChecked();
    expect(screen.getByRole('slider')).toBeDisabled();

    await user.click(screen.getByRole('radio', { name: 'Tremolo' }));
    expect(screen.getByRole('radio', { name: 'Tremolo' })).toBeChecked();

    await user.click(screen.getByRole('radio', { name: 'Off' }));
    expect(screen.getByRole('radio', { name: 'Off' })).toBeChecked();
  });
});
