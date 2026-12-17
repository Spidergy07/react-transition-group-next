import { cleanup } from '@testing-library/react/pure';
import { format } from 'util';

// Any console.error or console.warn fails the test that logged it, unless the
// test takes the message with `takeConsoleCalls` and asserts on it.
const calls = [];
const original = { error: console.error, warn: console.warn };

for (const method of ['error', 'warn']) {
  console[method] = (...args) => {
    calls.push({ method, message: format(...args) });
  };
}

global.takeConsoleCalls = (method) => {
  const taken = [];
  for (let i = calls.length - 1; i >= 0; i--) {
    if (calls[i].method === method) taken.unshift(calls.splice(i, 1)[0]);
  }
  return taken.map((c) => c.message);
};

afterEach(() => {
  cleanup();
  const left = calls.splice(0);
  if (left.length) {
    for (const c of left) original[c.method](c.message);
    throw new Error(
      `Test logged ${left.length} unexpected console message(s):\n` +
        left.map((c) => `console.${c.method}: ${c.message}`).join('\n\n'),
    );
  }
});
