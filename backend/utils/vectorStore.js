const fs = require('fs');
const path = require('path');
const DATA_PATH = path.join(__dirname, '../data/resource.json');

function saveEmbeddings(slides) {
  const dir = path.dirname(DATA_PATH);

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_PATH, JSON.stringify(slides, null, 2));
}

module.exports = { saveEmbeddings };
