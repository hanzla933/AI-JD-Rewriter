import "@testing-library/jest-dom/vitest";

const clipboard = {
  writeText: async () => undefined,
};

Object.assign(navigator, {
  clipboard,
});
