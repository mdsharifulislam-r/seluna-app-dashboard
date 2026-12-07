import type { NavigateFunction } from 'react-router-dom';

/**
 * Lets non-React code (e.g. the RTK Query base query) navigate with the router
 * instead of forcing a full page reload.
 */
let navigator: NavigateFunction | null = null;

export function registerNavigator(fn: NavigateFunction | null) {
  navigator = fn;
}

export function navigateTo(path: string, replace = true) {
  if (navigator) navigator(path, { replace });
  else window.location.assign(path);
}
