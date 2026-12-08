/** Keeps every timer, so closing the scene can stop them all. */
export class Timers {
  private readonly ids = new Set<ReturnType<typeof setTimeout>>();

  set(callback: () => void, ms: number): void {
    const id = setTimeout(() => {
      this.ids.delete(id);
      callback();
    }, ms);
    this.ids.add(id);
  }

  clearAll(): void {
    this.ids.forEach((id) => {
      clearTimeout(id);
    });
    this.ids.clear();
  }

  get size(): number {
    return this.ids.size;
  }
}
