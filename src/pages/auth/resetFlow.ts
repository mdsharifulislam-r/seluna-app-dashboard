/** Session-scoped state shared by the forgot-password pages. */
const KEY = 'seluna.reset';

interface ResetFlowState {
  email?: string;
  sentAt?: number;
  token?: string;
}

export function readResetFlow(): ResetFlowState {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as ResetFlowState;
  } catch {
    return {};
  }
}

export function writeResetFlow(patch: ResetFlowState) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...readResetFlow(), ...patch }));
  } catch {
    /* storage unavailable */
  }
}

export function clearResetFlow() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}

export const OTP_TTL_SECONDS = 180;
