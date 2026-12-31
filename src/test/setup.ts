import '@testing-library/jest-dom';

// jsdom does not implement smooth scrolling helpers called by Docs navigation
if (typeof Element !== 'undefined') {
  Element.prototype.scrollIntoView = jest.fn();
  Element.prototype.scrollTo = jest.fn();
}

if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'undefined') {
  window.requestAnimationFrame = (callback: FrameRequestCallback) =>
    window.setTimeout(() => callback(Date.now()), 0);
}
