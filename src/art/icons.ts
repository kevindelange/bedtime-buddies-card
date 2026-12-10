import { svg } from "lit";

export const closeIcon = svg`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"
  stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"></path></svg>`;

export const warningIcon = svg`<svg viewBox="0 0 24 24" aria-hidden="true"><path
  d="M12 3.5L2.5 20h19L12 3.5z" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linejoin="round"></path><path d="M12 10v4.5" stroke="currentColor" stroke-width="2.2"
  stroke-linecap="round"></path><circle cx="12" cy="17.2" r="1.3" fill="currentColor"></circle></svg>`;

export const chevronIcon = svg`<svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><path
  d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"
  stroke-linejoin="round"></path></svg>`;

/** A crescent moon with a little star: bedtime, on the dashboard card. */
export const bedtimeIcon = svg`<svg viewBox="0 0 24 24" aria-hidden="true"><path
  d="M12.6 3.6a8.2 8.2 0 1 0 8 10.4 6.6 6.6 0 0 1-8-10.4z" fill="currentColor"></path><path
  d="M17.6 3.2l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z" fill="currentColor"></path></svg>`;
