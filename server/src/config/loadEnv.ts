// server/src/config/loadEnv.ts
import { config } from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Résout le dossier du projet server/ quel que soit le point d'entrée
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(__dirname, "../../../.env");

config({ path: rootEnvPath });
