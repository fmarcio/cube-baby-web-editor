import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

describe('Cube Baby Web Editor core user flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test('initializes in Brazilian Portuguese and switches dynamically to English', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('M-Vave Cube Baby AC (Violão)')).toBeInTheDocument();
    expect(screen.getByText('Dinâmica / EQ')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'PT' })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'EN' }));

    expect(screen.getByText('M-Vave Cube Baby AC (Acoustic)')).toBeInTheDocument();
    expect(screen.getByText('Dynamics / EQ')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('switches between Cube Baby AC and Guitar profiles keeping state isolated', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Default IR-CAB label shows only the IR name (no "IR 1 · " prefix)
    expect(screen.getByText('Mart 45 Piezo 3C')).toBeInTheDocument();

    // Activate Chorus on AC profile
    const modGroup = screen.getByRole('radiogroup', { name: /MOD/i });
    await user.click(within(modGroup).getByRole('radio', { name: 'Chorus' }));
    expect(within(modGroup).getByRole('radio', { name: 'Chorus' })).toBeChecked();

    // Switch to Guitar profile -> renders Preamp / Drive controls
    await user.click(screen.getByRole('button', { name: /Pedal Guitarra/i }));
    expect(screen.getByText('Pré-amplificador / Drive')).toBeInTheDocument();
    expect(screen.getByText('Preamp / Type')).toBeInTheDocument();

    // Return to AC profile -> Chorus selection is still intact
    await user.click(screen.getByRole('button', { name: /Pedal Violão/i }));
    const modGroupAgain = screen.getByRole('radiogroup', { name: /MOD/i });
    expect(within(modGroupAgain).getByRole('radio', { name: 'Chorus' })).toBeChecked();
  });

  test('starts with MIDI Monitor collapsed and logs simulated SysEx TX packets when opened', async () => {
    const user = userEvent.setup();
    render(<App />);

    const midiLogToggle = screen.getByRole('button', { name: /Log MIDI/i });
    expect(midiLogToggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(midiLogToggle);
    expect(midiLogToggle).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByLabelText(/Simular TX/i));
    await user.click(screen.getByRole('radio', { name: 'IR 7' }));

    expect(screen.getByText(/Slot A · Slot IR-CAB = IR 7/i)).toBeInTheDocument();
    expect(screen.getByText(/F0 00 32/)).toBeInTheDocument();
  });

  test('manages virtual presets in Library tab without losing unsaved Editor tweaks', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Make unsaved edits in Editor: IR 7 + Chorus on
    await user.click(screen.getByRole('radio', { name: 'IR 7' }));
    const modGroup = screen.getByRole('radiogroup', { name: /MOD/i });
    await user.click(within(modGroup).getByRole('radio', { name: 'Chorus' }));

    // Open dedicated Library tab in sidebar
    await user.click(screen.getByRole('tab', { name: 'Biblioteca' }));
    expect(screen.getByRole('heading', { name: 'Biblioteca Virtual' })).toBeInTheDocument();
    expect(screen.getByText(/IR 7 · Rev 1 · Cho 3/)).toBeInTheDocument();

    // Switching target slot (Preset B) must NOT overwrite unsaved Editor snapshot
    await user.click(screen.getByRole('radio', { name: 'Preset B' }));
    expect(screen.getByText(/IR 7 · Rev 1 · Cho 3/)).toBeInTheDocument();

    // Save current tone as a new virtual preset
    await user.type(
      screen.getByPlaceholderText(/Nome do novo preset/i),
      'Dedilhado Folk',
    );
    await user.click(screen.getByRole('button', { name: /\+ Salvar Atual/i }));

    expect(screen.getByText('Dedilhado Folk')).toBeInTheDocument();

    // Rename saved preset
    await user.click(screen.getByRole('button', { name: 'Renomear preset' }));
    const renameInput = screen.getByDisplayValue('Dedilhado Folk');
    await user.clear(renameInput);
    await user.type(renameInput, 'Folk Acústico');
    await user.click(screen.getByRole('button', { name: 'OK' }));

    expect(screen.getByText('Folk Acústico')).toBeInTheDocument();

    // Apply preset to target slot B
    await user.click(screen.getByText('Folk Acústico'));
    expect(screen.getByText(/"Folk Acústico" carregado no Slot B/i)).toBeInTheDocument();

    // Two-click delete confirmation
    const deleteBtn = screen.getByRole('button', { name: 'Excluir preset' });
    await user.click(deleteBtn);
    expect(screen.getByText('Confirmar?')).toBeInTheDocument();
    await user.click(deleteBtn);

    expect(screen.queryByText('Folk Acústico')).not.toBeInTheDocument();
  });

  test('navigates Docs Hub thumbnails to App Guide, Pedal Guide, and MIDI Monitor Guide', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: 'Docs' }));

    // Docs Hub shows all three clickable thumbnail cards
    const appGuideCard = screen.getByRole('button', {
      name: /Manual do App — Cube Baby Editor/i,
    });
    const pedalGuideCard = screen.getByRole('button', {
      name: /Guia Visual — M-Vave Cube Baby AC/i,
    });
    const midiMonitorCard = screen.getByRole('button', {
      name: /Como Funciona o Monitor MIDI/i,
    });
    expect(appGuideCard).toBeInTheDocument();
    expect(pedalGuideCard).toBeInTheDocument();
    expect(midiMonitorCard).toBeInTheDocument();

    // Open App Guide
    await user.click(appGuideCard);
    expect(
      screen.getByRole('heading', { name: 'Como Usar o Cube Baby Editor' }),
    ).toBeInTheDocument();

    // Back to Docs Hub -> Open Pedal Visual Guide
    await user.click(screen.getByRole('button', { name: /Todos os Docs/i }));
    await user.click(
      screen.getByRole('button', { name: /Guia Visual — M-Vave Cube Baby AC/i }),
    );
    expect(
      screen.getByRole('heading', { name: 'M-Vave Cube Baby AC — Sem Complicação' }),
    ).toBeInTheDocument();

    // Back to Docs Hub -> Open MIDI Monitor Guide
    await user.click(screen.getByRole('button', { name: /Todos os Docs/i }));
    await user.click(
      screen.getByRole('button', { name: /Como Funciona o Monitor MIDI/i }),
    );
    expect(
      screen.getByRole('heading', { name: 'Como Funciona o Monitor MIDI' }),
    ).toBeInTheDocument();

    // Back to Editor
    await user.click(screen.getByRole('button', { name: /Voltar para o Editor/i }));
    expect(screen.getByText('Dinâmica / EQ')).toBeInTheDocument();
  });
});
