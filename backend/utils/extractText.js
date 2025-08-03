const { spawn } = require('child_process');

function extractTextFromPPTBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const py = spawn('python', ['ppt_extract.py']);
    let data = '';
    let error = '';

    py.stdout.on('data', (chunk) => {
      data += chunk.toString();
    });

    py.stderr.on('data', (chunk) => {
      error += chunk.toString();
    });

    py.on('close', (code) => {
      if (code !== 0) return reject(new Error(error));
      try {
        const result = JSON.parse(data);
        resolve(result);
      } catch (err) {
        reject(err);
      }
    });

    // send buffer to python stdin
    py.stdin.write(buffer);
    py.stdin.end();
  });
}

module.exports = { extractTextFromPPTBuffer };
