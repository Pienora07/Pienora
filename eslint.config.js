import firebaseRulesPlugin from "@firebase/eslint-plugin-security-rules";

export default [
  {
    ignores: [
      "dist/**/*",
      "node_modules/**/*",
      "web-*.js",
      "online-sites.js",
      "seo-collections.js",
      "pienora-directory.js"
    ]
  },
  firebaseRulesPlugin.configs["flat/recommended"]
];
