import "@testing-library/jest-dom/vitest";

globalThis.ResizeObserver = class ResizeObserver {
  constructor(callback) {
    this.callback = callback;
  }

  observe(target) {
    queueMicrotask(() => this.callback([{
      target,
      contentRect: { width: 800, height: 260 },
      borderBoxSize: [{ inlineSize: 800, blockSize: 260 }]
    }]));
  }

  unobserve() {}
  disconnect() {}
};
