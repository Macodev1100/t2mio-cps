const fs = require("fs");

const path = require("path");

const chromedriver = require("chromedriver");



const E2E_RESULTS = path.join(__dirname, "..", "test-results", "e2e");

const E2E_JUNIT_DIR = path.join(E2E_RESULTS, "junit");

const E2E_SCREENSHOTS_DIR = path.join(E2E_RESULTS, "screenshots");



function ensureResultsDirs() {

  fs.mkdirSync(E2E_JUNIT_DIR, { recursive: true });

  fs.mkdirSync(E2E_SCREENSHOTS_DIR, { recursive: true });

}



/**

 * WebdriverIO + Selenium WebDriver — pruebas funcionales E2E.

 * Requiere: servidor en marcha (npm run dev) en BASE_URL.

 *

 * Resultados: test-results/e2e/junit/*.xml y test-results/e2e/screenshots/ (si falla un caso)

 */

exports.config = {

  runner: "local",

  specs: ["./specs/**/*.spec.js"],

  maxInstances: 1,

  services: [],

  hostname: "127.0.0.1",

  port: 9515,

  path: "/",

  onPrepare: () => {

    ensureResultsDirs();

    chromedriver.start();

  },

  onComplete: () => {

    chromedriver.stop();

  },

  capabilities: [

    {

      browserName: "chrome",

      "wdio:enforceWebDriverClassic": true,

      "goog:chromeOptions": {

        args:

          process.env.HEADLESS === "true"

            ? ["headless=new", "disable-gpu", "window-size=1280,900"]

            : [],

      },

    },

  ],

  logLevel: "warn",

  baseUrl: process.env.BASE_URL || "http://localhost:3000",

  waitforTimeout: 10000,

  connectionRetryTimeout: 120000,

  connectionRetryCount: 3,

  framework: "mocha",

  reporters: [

    "spec",

    [

      "junit",

      {

        outputDir: E2E_JUNIT_DIR,

        outputFileFormat: ({ cid }) => `wdio-${cid}.xml`,

      },

    ],

  ],

  mochaOpts: {

    ui: "bdd",

    timeout: 90000,

  },

  afterTest: async function (test, _context, { passed }) {

    if (passed || !global.browser) return;

    const safeTitle = test.title.replace(/[^\w.-]+/g, "_").slice(0, 80);

    const file = path.join(E2E_SCREENSHOTS_DIR, `${safeTitle}-${Date.now()}.png`);

    await browser.saveScreenshot(file);

  },

};


