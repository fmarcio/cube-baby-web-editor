import { useMemo, useState } from 'react';
import type { TranslationDictionary } from '../i18n/translations';
import type { DeviceProfileId } from '../midi/presetTypes';
import type { DeviceProfile } from '../midi/profiles';
import type { ProtocolTransportMode } from '../midi/protocol';

export type MidiLogDirection = 'TX' | 'RX';

export interface MidiLogEntry {
  id: number;
  timestamp: string;
  direction: MidiLogDirection;
  profileId: DeviceProfileId;
  hex: string;
  summary: string;
  decodedDetail?: string;
  simulated?: boolean;
}

export interface MidiLogPanelProps {
  isOpen: boolean;
  isExpanded: boolean;
  maxEntries: number;
  entries: readonly MidiLogEntry[];
  activeProfile: DeviceProfile;
  filterByActiveProfile: boolean;
  protocolMode: ProtocolTransportMode;
  simulateOfflineTx: boolean;
  isConnected: boolean;
  copy: TranslationDictionary['midiLog'];
  onToggleOpen: () => void;
  onToggleExpanded: () => void;
  onToggleFilterByActiveProfile: () => void;
  onChangeProtocolMode: (mode: ProtocolTransportMode) => void;
  onToggleSimulateOfflineTx: () => void;
  onSendIdentify: () => void;
  onReadPresets: () => void;
  onReadLiveRam: () => void;
  onProbeExtraRegions: () => void;
  onClear: () => void;
}

function formatLogEntryLine(entry: MidiLogEntry): string {
  const dirLabel = entry.simulated ? `${entry.direction}(SIM)` : entry.direction;
  const modelTag = entry.profileId === 'cube-baby-ac' ? 'AC' : 'GTR';
  const base = `[${entry.timestamp}] [${dirLabel}] [${modelTag}] ${entry.hex}  // ${entry.summary}`;
  return entry.decodedDetail ? `${base}\n  -> ${entry.decodedDetail}` : base;
}

function countHexBytes(hex: string): number {
  const trimmed = hex.trim();
  if (!trimmed) {
    return 0;
  }
  return trimmed.split(/\s+/).length;
}

export function MidiLogPanel({
  isOpen,
  isExpanded,
  maxEntries,
  entries,
  activeProfile,
  filterByActiveProfile,
  protocolMode,
  simulateOfflineTx,
  isConnected,
  copy,
  onToggleOpen,
  onToggleExpanded,
  onToggleFilterByActiveProfile,
  onChangeProtocolMode,
  onToggleSimulateOfflineTx,
  onSendIdentify,
  onReadPresets,
  onReadLiveRam,
  onProbeExtraRegions,
  onClear,
}: MidiLogPanelProps) {
  const [copied, setCopied] = useState(false);

  const visibleEntries = useMemo(() => {
    if (!filterByActiveProfile) {
      return entries;
    }
    return entries.filter((entry) => entry.profileId === activeProfile.id);
  }, [entries, filterByActiveProfile, activeProfile.id]);

  const handleCopy = async () => {
    if (visibleEntries.length === 0) {
      return;
    }
    const text = visibleEntries.map(formatLogEntryLine).join('\n');

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <aside className="midi-log-panel" aria-label={copy.panelAriaLabel}>
      <div className="midi-log-panel__header">
        <div className="midi-log-panel__title-group">
          <h2 className="midi-log-panel__title">{copy.title}</h2>
          <span className="midi-log-panel__count">
            {visibleEntries.length}
            {filterByActiveProfile && entries.length !== visibleEntries.length
              ? `/${entries.length}`
              : ''}
          </span>
        </div>

        <div className="midi-log-panel__header-actions">
          <button
            type="button"
            className="btn btn--xs btn--ghost midi-log-panel__expand-btn"
            onClick={onToggleExpanded}
            title={isExpanded ? copy.compactTitle : copy.expandTitle}
          >
            {isExpanded ? copy.compact : copy.expand}
          </button>
          <button
            type="button"
            className="btn btn--icon"
            onClick={onToggleOpen}
            title={copy.collapseTitle}
            aria-label={copy.collapseTitle}
          >
            ×
          </button>
        </div>
      </div>

      <div className="midi-log-panel__toolbar">
        <label className="checkbox-pill">
          <input
            type="checkbox"
            checked={filterByActiveProfile}
            onChange={onToggleFilterByActiveProfile}
          />
          <span>
            {copy.filterPrefix}: {activeProfile.shortName}
          </span>
        </label>

        <div className="midi-log-panel__toolbar-actions">
          <button
            type="button"
            className="btn btn--xs btn--ghost"
            onClick={() => void handleCopy()}
            disabled={visibleEntries.length === 0}
          >
            {copied ? copy.copied : copy.copy}
          </button>
          <button
            type="button"
            className="btn btn--xs btn--ghost"
            onClick={onClear}
            disabled={entries.length === 0}
          >
            {copy.clear}
          </button>
        </div>
      </div>

      <div className="midi-log-panel__debug-bar">
        <div className="protocol-switch" role="group" aria-label={copy.txFormatAria}>
          <button
            type="button"
            className={`protocol-switch__btn ${protocolMode === 'sysex' ? 'is-active' : ''}`}
            onClick={() => onChangeProtocolMode('sysex')}
          >
            SysEx
          </button>
          <button
            type="button"
            className={`protocol-switch__btn ${protocolMode === 'cc' ? 'is-active' : ''}`}
            onClick={() => onChangeProtocolMode('cc')}
          >
            CC / PC
          </button>
        </div>

        <button
          type="button"
          className="btn btn--xs btn--secondary"
          onClick={onSendIdentify}
          disabled={!isConnected && !simulateOfflineTx}
          title={copy.pingIdTitle}
        >
          {copy.pingId}
        </button>

        <button
          type="button"
          className="btn btn--xs btn--secondary"
          onClick={onReadPresets}
          disabled={!isConnected && !simulateOfflineTx}
          title={copy.readPresetsTitle}
        >
          {copy.readPresets}
        </button>

        <button
          type="button"
          className="btn btn--xs btn--secondary"
          onClick={onReadLiveRam}
          disabled={!isConnected && !simulateOfflineTx}
          title={copy.readRamTitle}
        >
          {copy.readRam}
        </button>

        <button
          type="button"
          className="btn btn--xs btn--secondary"
          onClick={onProbeExtraRegions}
          disabled={!isConnected && !simulateOfflineTx}
          title={copy.readExtraTitle}
        >
          {copy.readExtra}
        </button>

        <label className="checkbox-pill checkbox-pill--compact" title={copy.simulateTxTitle}>
          <input
            type="checkbox"
            checked={simulateOfflineTx}
            onChange={onToggleSimulateOfflineTx}
          />
          <span>{copy.simulateTx}</span>
        </label>
      </div>

      <div className="midi-log-panel__list" role="log" aria-live="polite">
        {visibleEntries.length === 0 ? (
          <div className="midi-log-panel__empty">
            <p>{copy.emptyTitle}</p>
            <span>{isConnected ? copy.emptyConnected : copy.emptyDisconnected}</span>
          </div>
        ) : (
          visibleEntries.map((entry) => (
            <div
              key={entry.id}
              className={`midi-log-entry midi-log-entry--${entry.direction.toLowerCase()} ${
                entry.simulated ? 'is-simulated' : ''
              }`}
            >
              <div className="midi-log-entry__meta">
                <span className="midi-log-entry__time">{entry.timestamp}</span>
                <span
                  className={`midi-log-entry__dir midi-log-entry__dir--${entry.direction.toLowerCase()}`}
                >
                  {entry.simulated ? `${entry.direction}·SIM` : entry.direction}
                </span>
                <span className="midi-log-entry__model">
                  {entry.profileId === 'cube-baby-ac' ? 'AC' : 'GTR'}
                </span>
                <span className="midi-log-entry__summary" title={entry.summary}>
                  {entry.summary}
                </span>
              </div>

              {entry.decodedDetail ? (
                <>
                  <code className="midi-log-entry__decoded">{entry.decodedDetail}</code>
                  <details className="midi-log-entry__raw">
                    <summary>{copy.rawSysEx(countHexBytes(entry.hex))}</summary>
                    <code className="midi-log-entry__hex">{entry.hex}</code>
                  </details>
                </>
              ) : (
                <code className="midi-log-entry__hex">{entry.hex}</code>
              )}
            </div>
          ))
        )}
      </div>

      <div className="midi-log-panel__footer">
        <span>{copy.footerCount(visibleEntries.length, maxEntries)}</span>
        <span>{copy.footerHint}</span>
      </div>
    </aside>
  );
}
