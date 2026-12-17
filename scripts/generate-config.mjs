import { writeFileSync } from "node:fs";

const env = process.env;
const firebaseConfig = {
  apiKey: env.FIREBASE_API_KEY || "",
  authDomain: env.FIREBASE_AUTH_DOMAIN || "",
  projectId: env.FIREBASE_PROJECT_ID || "",
  storageBucket: env.FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID || "",
  appId: env.FIREBASE_APP_ID || "",
  ...(env.FIREBASE_MEASUREMENT_ID ? { measurementId: env.FIREBASE_MEASUREMENT_ID } : {})
};

const configured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
const output = [
  "// Generated during the Netlify build. Do not commit production credentials.",
  `window.SARDEP_FIREBASE_CONFIG = ${JSON.stringify(configured ? firebaseConfig : null)};`,
  `window.SARDEP_FIREBASE_APP_ID = ${JSON.stringify(env.SARDEP_FIREBASE_APP_ID || env.FIREBASE_PROJECT_ID || "gta-elektronik-t4")};`,
  `window.SARDEP_RUNTIME_CONFIGURED = ${JSON.stringify(configured)};`,
  ""
].join("\n");

writeFileSync("firebase-config.js", output, "utf8");
console.log(configured
  ? "SARdep: Firebase client configuration generated."
  : "SARdep: Firebase is not configured; multiplayer will remain offline until Firebase variables are added.");
