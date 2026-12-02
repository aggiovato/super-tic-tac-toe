import { Location } from '@angular/common';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * "← Volver" for a page opened from anywhere (the pass, your rooms): back to the screen it was
 * opened from; opened straight from an address, with nothing of the app behind it, to `fallback`.
 * Call in an injection context; the returned function goes back.
 */
export function injectBack(fallback = '/'): () => void {
  const location = inject(Location);
  const router = inject(Router);
  return () => {
    const state = location.getState() as { navigationId?: number } | null;
    if ((state?.navigationId ?? 1) > 1) {
      location.back();
    } else {
      void router.navigateByUrl(fallback);
    }
  };
}
