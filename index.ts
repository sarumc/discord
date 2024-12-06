import * as fs from "node:fs";
import process from "node:process";
import * as path from "path";
import Client from "./src/Client.ts";
import Logger from "./src/utils/Logger.ts";

const args = process.argv.slice(2);
const argMap: { [key: string]: string } = {};

args.forEach(arg => {
	const [key, value] = arg.split("=");
	argMap[key] = value;
});

if (Object.keys(argMap).length !== 5) {
    Logger.error("Error: Exactly two arguments are required.");
    process.exit(1);
}

const configPath = path.join(process.cwd(), "resources", "config.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));

const token = argMap.token || "default-token";
const rconPass = argMap.rconPass || "default-rcon-password";

const dbUser = argMap.dbUser || "default-database-user";
const dbPass = argMap.dbPass || "default-database-password";
const dbName = argMap.dbName || "default-database-name";

config.token = token;
config.rcon.password = rconPass;

config.database.user = dbUser;
config.database.password = dbPass;
config.database.name = dbName;

fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
new Client(config.token);