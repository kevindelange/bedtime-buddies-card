import { noChange } from "lit";
import { Directive, directive, type ElementPart, type PartInfo, PartType } from "lit/directive.js";

/** In CSS pixels. Further sideways than this, a touch is a swipe. */
export const SWIPE_DISTANCE = 40;

class EasyTapDirective extends Directive {
  private onTap: (() => void) | undefined;
  private element: Element | undefined;
  /** Where each finger landed, by `Touch.identifier`. */
  private readonly startX = new Map<number, number>();

  constructor(part: PartInfo) {
    super(part);
    if (part.type !== PartType.ELEMENT) throw new Error("easyTap goes on an element");
  }

  render(onTap: () => void): unknown {
    this.onTap = onTap;
    return noChange;
  }

  override update({ element }: ElementPart, [onTap]: [() => void]): unknown {
    if (this.element !== element) this.listen(element as HTMLElement);
    return this.render(onTap);
  }

  private listen(element: HTMLElement): void {
    this.element = element;
    element.addEventListener("click", () => this.onTap?.());
    element.addEventListener("touchstart", ({ changedTouches }) => {
      [...changedTouches].forEach(({ identifier, clientX }) => {
        this.startX.set(identifier, clientX);
      });
    }, { passive: true });
    element.addEventListener("touchcancel", ({ changedTouches }) => {
      [...changedTouches].forEach(({ identifier }) => {
        this.startX.delete(identifier);
      });
    });
    element.addEventListener("touchend", (event) => {
      const taps = [...event.changedTouches].filter((touch) => this.isTap(touch));
      [...event.changedTouches].forEach(({ identifier }) => {
        this.startX.delete(identifier);
      });
      if (taps.length === 0) return;
      // No click after it: that would be a second tap, on whatever is there by then.
      if (event.cancelable) event.preventDefault();
      this.onTap?.();
    });
  }

  private isTap({ identifier, clientX }: Touch): boolean {
    const startX = this.startX.get(identifier);
    return startX !== undefined && Math.abs(clientX - startX) <= SWIPE_DISTANCE;
  }
}

/**
 * A click that is easy for a small child: `<button ${easyTap(() => …)}>`. The browser's own
 * click is too strict: it gives none when the finger slides a little, or after a long press.
 *
 * Only where the page cannot scroll up or down: a touch that slides that way counts too.
 */
export const easyTap = directive(EasyTapDirective);
