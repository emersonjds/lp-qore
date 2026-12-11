// is-crawlable only counts once the site is launched: before QORE_LAUNCH=true the build ships noindex on purpose.
const launched = process.env.QORE_LAUNCH === "true";

module.exports = {
  ci: {
    collect: {
      staticDistDir: "./out",
      url: [
        "http://localhost/",
        "http://localhost/contato/",
        "http://localhost/privacidade/",
        "http://localhost/edital/",
        "http://localhost/carreiras/",
        "http://localhost/carreiras/forward-deployed-engineer/",
      ],
      numberOfRuns: 3,
      settings: {
        skipAudits: launched ? [] : ["is-crawlable"],
        preset: "desktop",
        chromeFlags: "--headless=new --no-sandbox",
      },
    },
    assert: {
      assertMatrix: [
        {
          matchingUrlPattern: "^(?!.*/edital/).*$",
          assertions: {
            "categories:performance": [
              "error",
              {
                minScore: 1,
              },
            ],
            "categories:accessibility": [
              "error",
              {
                minScore: 1,
              },
            ],
            "categories:best-practices": [
              "error",
              {
                minScore: 1,
              },
            ],
            "categories:seo": [
              "error",
              {
                minScore: 1,
              },
            ],
          },
        },
        {
          matchingUrlPattern: ".*/edital/.*",
          assertions: {
            "categories:performance": [
              "error",
              {
                minScore: 0.98,
              },
            ],
            "categories:accessibility": [
              "error",
              {
                minScore: 1,
              },
            ],
            "categories:best-practices": [
              "error",
              {
                minScore: 1,
              },
            ],
            "categories:seo": "off",
          },
        },
      ],
    },
    upload: {
      target: "filesystem",
      outputDir: "./.lighthouseci/desktop",
    },
  },
};
