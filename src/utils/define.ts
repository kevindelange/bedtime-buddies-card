/** Loading the resource twice (e.g. with another `?v=`) must not throw. */
export const defineOnce = (tag: string, element: CustomElementConstructor): void => {
  if (!customElements.get(tag)) customElements.define(tag, element);
};
