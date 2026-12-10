/** Keeps every timer, so closing the scene can stop them all. */
export class Timers {
  private readonly ids = new Set<ReturnType<typeof setTimeout>>();

  set(callback: () => void, delayMs: number): void {
    const id = setTimeout(() => {
      this.ids.delete(id);
      callback();
    }, delayMs);
    this.ids.add(id);
  }

  clearAll(): void {
    this.ids.forEach((id) => {
      clearTimeout(id);
    });
    this.ids.clear();
  }
}
