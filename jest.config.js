module.exports = {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: ['src/controllers/**/*.js', 'src/services/**/*.js', '!**/node_modules/**'],
  testMatch: ['**/tests/**/*.test.js']
};
