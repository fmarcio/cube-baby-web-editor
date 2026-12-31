/**
 * Strict, self-contained W3C WebMIDI API type definitions.
 * Avoids conflicts with built-in TypeScript `lib.dom.d.ts` declarations while
 * safely handling browsers where `navigator.requestMIDIAccess` is unavailable.
 */

export type WebMidiPortType = 'input' | 'output';
export type WebMidiPortState = 'connected' | 'disconnected';
export type WebMidiPortConnectionState = 'open' | 'closed' | 'pending';

export interface WebMidiOptions {
  sysex?: boolean;
  software?: boolean;
}

export interface WebMidiPort {
  readonly id: string;
  readonly manufacturer?: string | null;
  readonly name?: string | null;
  readonly type: WebMidiPortType;
  readonly version?: string | null;
  readonly state: WebMidiPortState;
  readonly connection: WebMidiPortConnectionState;
  open(): Promise<WebMidiPort>;
  close(): Promise<WebMidiPort>;
}

export interface WebMidiMessageEvent {
  readonly data: Uint8Array | null;
  readonly timeStamp: number;
  readonly currentTarget?: unknown;
}

export interface WebMidiInput extends WebMidiPort {
  readonly type: 'input';
  onmidimessage: ((event: WebMidiMessageEvent) => void) | null;
}

export interface WebMidiOutput extends WebMidiPort {
  readonly type: 'output';
  send(data: number[] | Uint8Array, timestamp?: number): void;
  clear?: () => void;
}

export interface WebMidiConnectionEvent {
  readonly port: WebMidiPort | null;
}

export interface WebMidiPortMap<T extends WebMidiPort> {
  readonly size: number;
  get(id: string): T | undefined;
  values(): IterableIterator<T>;
  forEach(callbackfn: (value: T, key: string) => void): void;
}

export interface WebMidiAccess {
  readonly inputs: WebMidiPortMap<WebMidiInput>;
  readonly outputs: WebMidiPortMap<WebMidiOutput>;
  readonly sysexEnabled: boolean;
  onstatechange: ((event: WebMidiConnectionEvent) => void) | null;
}

interface NavigatorWithOptionalWebMidi {
  requestMIDIAccess?: (options?: WebMidiOptions) => Promise<WebMidiAccess>;
}

function getNavigatorWithMidi(): NavigatorWithOptionalWebMidi | null {
  if (typeof navigator === 'undefined') {
    return null;
  }
  return navigator as unknown as NavigatorWithOptionalWebMidi;
}

export function isWebMidiSupported(): boolean {
  const nav = getNavigatorWithMidi();
  return typeof nav?.requestMIDIAccess === 'function';
}

export async function requestBrowserMidiAccess(
  options: WebMidiOptions,
): Promise<WebMidiAccess> {
  const nav = getNavigatorWithMidi();
  if (!nav || typeof nav.requestMIDIAccess !== 'function') {
    throw new Error(
      'WebMIDI API is unavailable in this browser. Use Chrome or Brave.',
    );
  }
  return nav.requestMIDIAccess(options);
}
