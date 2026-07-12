//backend>executor>languages.js
module.exports = {
  javascript: {
    image: "node:18",
    run: (file) => `node ${file}`,
  },

  python: {
    image: "python:3.10",
    run: (file) => `python ${file}`,
  },
};