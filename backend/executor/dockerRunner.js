//backend>executor>dockerRunner.js
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const languages = require("./languages");

const TEMP_DIR = path.join(__dirname, "temp");

if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

const runCode = (code, language) => {
  return new Promise((resolve) => {
    const config = languages[language];

    if (!config) {
      return resolve("Unsupported language");
    }

    const uniqueId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    const fileName = `${uniqueId}-${config.filename}`;

    const filePath = path.join(TEMP_DIR, fileName);

    try {
      fs.writeFileSync(filePath, code, "utf-8");
    } catch (err) {
      return resolve(`Failed to write file: ${err.message}`);
    }

    const safeTempDir = TEMP_DIR.replace(/\\/g, "/");

    // IMPORTANT SECURITY LIMITS
    const dockerCmd = `docker run --rm \
      --network none \
      --memory=128m \
      --cpus=0.5 \
      --pids-limit=64 \
      --read-only \
      --cap-drop=ALL \
      --security-opt=no-new-privileges \
      -v "${safeTempDir}:/app" \
      -w /app ${config.image} sh -c "${config.run(fileName)}"`;
       exec(
      dockerCmd,
      {
        timeout: 5000,
        maxBuffer: 1024*1024,
      },
      (error, stdout, stderr) => {
        try {
          fs.unlinkSync(filePath);
        } catch {}

        if (error) {
          if (error.killed) {
            return resolve("Execution timed out (5s limit)");
          }

          return resolve(stderr || error.message);
        }
        resolve(stdout || stderr || "No output");
      }
    );
  });
};

module.exports = runCode;