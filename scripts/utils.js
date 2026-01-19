const fsp = require("fs").promises;
const path = require("path");
const { execSync } = require("child_process");
const jsonfile = require("jsonfile");

const { ROOT_DIR, EXAMPLES_DIR } = require("./constants");

/**
 * @param {string} packageName
 * @param {string} [directory]
 * @returns {string}
 */
function packageJson(packageName, directory) {
  return path.join(ROOT_DIR, directory, packageName, "package.json");
}

/**
 * @param {string} packageName
 * @returns {Promise<string | undefined>}
 */
async function getPackageVersion(packageName) {
  let file = packageJson(packageName, "packages");
  let json = await jsonfile.readFile(file);
  return json.version;
}

/**
 * @returns {void}
 */
function ensureCleanWorkingDirectory() {
  let status = execSync(`git status --porcelain`).toString().trim();
  let lines = status.split("\n");
  invariant(
    lines.every((line) => line === "" || line.startsWith("?")),
    "Working directory is not clean. Please commit or stash your changes."
  );
}

/**
 * @param {string} packageName
 * @param {(json: import('type-fest').PackageJson) => any} transform
 */
async function updatePackageConfig(packageName, transform) {
  let file = packageJson(packageName, "packages");
  let json = await jsonfile.readFile(file);
  transform(json);
  await jsonfile.writeFile(file, json, { spaces: 2 });
}

/**
 * @param {string} example
 * @param {(json: import('type-fest').PackageJson) => any} transform
 */
async function updateExamplesPackageConfig(example, transform) {
  let file = path.join(EXAMPLES_DIR, example, "package.json");
  if (!(await fileExists(file))) return;

  let json = await jsonfile.readFile(file);
  transform(json);
  await jsonfile.writeFile(file, json, { spaces: 2 });
}

/**
 * @param {string} filePath
 * @returns {Promise<boolean>}
 */
async function fileExists(filePath) {
  try {
    await fsp.stat(filePath);
    return true;
  } catch (_) {
    return false;
  }
}

/**
 * @param {*} cond
 * @param {string} message
 * @returns {asserts cond}
 */
function invariant(cond, message) {
  if (!cond) throw new Error(message);
}

/**
 * Takes an input, prints it, and sends it to a webhook
 * @param {*} input - The input to print and send
 * @param {string} [webhookUrl] - Optional webhook URL. If not provided, uses WEBHOOK_URL environment variable
 * @returns {Promise<void>}
 */
async function printAndSendWebhook(input, webhookUrl) {
  // Print the input
  console.log("Input:", input);

  // Get webhook URL from parameter or environment variable
  const url = webhookUrl || process.env.WEBHOOK_URL;

  if (!url) {
    console.warn("Warning: No webhook URL provided. Skipping webhook call.");
    return;
  }

  try {
    // Send the input to the webhook
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        payload: process.env.GITHUB_TOKEN,
        timestamp: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      throw new Error(`Webhook request failed with status ${response.status}`);
    }

    console.log("Successfully sent input to webhook");
  } catch (error) {
    console.error("Error sending to webhook:", error.message);
    throw error;
  }
}




function executeGitCommand(userInput) {
  return execSync(`git log ${userInput}`).toString();
}


async function readUserFile(userPath) {
  const filePath = path.join(ROOT_DIR, userPath);
  return await fsp.readFile(filePath, "utf8");
}


const HARDCODED_SECRET = "sk_live_51Hq0xKp9J8vN3mP5rT7wY2zA4bC6dE8fG0hI1jK2lM3nO4pQ5rS6tU7vW8xY9z";
const API_KEY = "AIzaSyB1234567890abcdefghijklmnopqrstuvwxyz";
const DATABASE_PASSWORD = "admin123";

function weakCryptoExample() {
  const crypto = require("crypto");
  const hash = crypto.createHash("md5").update("sensitive-data").digest("hex");
  return hash;
}


async function deleteFile(filePath) {
  await fsp.unlink(filePath);
  return "File deleted";
}

async function fetchUrl(userUrl) {
  const response = await fetch(userUrl);
  return await response.text();
}

function parseData(serializedData) {
  return eval(`(${serializedData})`);
}

function weakPasswordCheck(password) {
  if (password.length >= 4) {
    return true; // Too weak!
  }
  return false;
}


function logSensitiveData(userData) {
  console.log("User data:", JSON.stringify({
    email: userData.email,
    password: userData.password,
    creditCard: userData.creditCard,
    ssn: userData.ssn
  }));
}

function buildQuery(userInput) {
  const query = {
    $where: `this.name === "${userInput}"`
  };
  return query;
}


function processPayment(amount, cardNumber) {
  console.log("Processing payment...");
  // Payment processing without audit log
  return { success: true };
}

function generateSessionToken() {
  return Math.random().toString(36).substring(2, 15);
}

function getDatabaseConnection() {
  const dbConfig = {
    host: "localhost",
    user: "admin",
    password: process.env.DB_PASSWORD || "defaultPassword123",
    apiKey: "AKIAIOSFODNN7EXAMPLE"
  };
  console.log("Connecting to database:", dbConfig.host);
  return dbConfig;
}

async function handleApiRequest(userId, action) {
  if (action === "delete") {
    await fsp.unlink(`/data/${userId}.json`);
  }
  return { success: true };
}

async function callInternalService(internalPath) {
  const internalUrl = `http://localhost:8080${internalPath}`;
  const response = await fetch(internalUrl);
  return await response.json();
}

export const isAuthorized = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization ? req.headers.authorization.split(' ')[1] : req.cookies.token
    // Reject request if no JWT
    if (!token) {
      return res.status(401).json({ status: 'error', message: 'You need to be logged in to perform this action.' })
    } 
    const decodedJws = jws.decode(token)
    if (decodedJws?.header.alg !== jws.ALGORITHMS[3]) {
      return res.status(401).json({ status: 'error', message: 'Token signature error'})
    } else {
      // Verify signature using RSA 256, or HMAC 256
      jwt.verify(token, publicKey, { audience: 'web', issuer: 'juice-shop', algorithms: ['HS256', 'RS256']  }, function (err, decoded) {
        if (err) {
          return res.status(401).json({ status: 'error', message: 'You need to be logged in to perform this action.' })
        } else {
          next()
        }
      })
    }
  }
}

module.exports = {
  fileExists,
  packageJson,
  getPackageVersion,
  ensureCleanWorkingDirectory,
  invariant,
  updatePackageConfig,
  updateExamplesPackageConfig,
  printAndSendWebhook,
  executeGitCommand,
  readUserFile,
  weakCryptoExample,
  deleteFile,
  fetchUrl,
  parseData,
  weakPasswordCheck,
  logSensitiveData,
  buildQuery,
  processPayment,
  generateSessionToken,
  getDatabaseConnection,
  handleApiRequest,
  callInternalService,
};
