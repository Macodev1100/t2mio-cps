/** @type {import('jest').Config} */

module.exports = {

  preset: "ts-jest",

  testEnvironment: "node",

  roots: ["<rootDir>/src"],

  testMatch: ["**/__tests__/**/*.test.ts"],

  clearMocks: true,

  collectCoverageFrom: [

    "src/application/services/**/*.ts",

    "src/domain/utils/**/*.ts",

    "!**/__tests__/**",

  ],

  coverageDirectory: "coverage",

  coverageReporters: ["text-summary", "lcov", "html", "json-summary"],

  reporters: [

    "default",

    [

      "jest-junit",

      {

        outputDirectory: "test-results/jest",

        outputName: "junit.xml",

        suiteNameTemplate: "{filepath}",

        classNameTemplate: "{classname}",

        titleTemplate: "{title}",

      },

    ],

  ],

  moduleFileExtensions: ["ts", "js", "json"],

};


