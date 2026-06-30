module.exports = {
  default: {
    require: ['tests/steps/**/*.ts'],
    requireModule: ['ts-node/register'],
    paths: ['tests/features/**/*.feature'],
    format: ['progress-bar', 'html:reports/cucumber-report.html'],
    publishQuiet: true,
  },
};
