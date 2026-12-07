import { Grid } from 'antd';

/** True below the `md` breakpoint (768px): use card lists instead of wide tables. */
export function useIsMobile() {
  const screens = Grid.useBreakpoint();
  // Before the first measurement `screens` is empty; assume desktop.
  if (Object.keys(screens).length === 0) return false;
  return !screens.md;
}
