// Webová verze běží v podsložce (např. https://jmeno.github.io/vydaje/).
// Cestu nastavuje scripts/build-web.mjs, jinak platí beze změny app.json.
module.exports = ({ config }) => {
  const baseUrl = process.env.WEB_BASE;
  return baseUrl ? { ...config, experiments: { ...config.experiments, baseUrl } } : config;
};
