/** @type {import('@commitlint/types').UserConfig} */
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // type: feat, fix, docs, style, refactor, perf, test, chore, ci, build, revert
    'type-enum': [
      2,
      'always',
      [
        'feat',     // New feature
        'fix',      // Bug fix
        'docs',     // Documentation changes
        'style',    // Formatting, missing semicolons etc. (no logic change)
        'refactor', // Code change that neither fixes a bug nor adds a feature
        'perf',     // Performance improvement
        'test',     // Adding or correcting tests
        'chore',    // Maintenance tasks
        'ci',       // CI/CD configuration changes
        'build',    // Build system or dependency changes
        'revert',   // Revert a previous commit
      ],
    ],
    // scope: optional, indicates the affected area
    'scope-enum': [
      1, // warn only
      'always',
      [
        'auth', 'ride', 'pricing', 'payment', 'notification',
        'tracking', 'rating', 'support', 'analytics', 'admin',
        'passenger', 'driver', 'ui', 'types', 'config',
        'infra', 'docker', 'ci', 'deps',
      ],
    ],
    'subject-case': [2, 'always', 'lower-case'],
    'subject-max-length': [2, 'always', 100],
    'body-max-line-length': [1, 'always', 120],
  },
};
