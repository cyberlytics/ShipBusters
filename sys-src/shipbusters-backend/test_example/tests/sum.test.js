const sum = require('../sum')

test('adds 1 + 2 to equal 3', () => {
  expect(sum(1, 2)).toBe(3);
});

test('adds 1 + 2 to equal 3', () => {
  expect(sum(2, 8)).toBe(10);
});

test('adds 1 + 2 to equal 3', () => {
  expect(sum(1, 2)).toBe(5);
});