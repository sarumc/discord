import { readdirSync } from "node:fs";
import Client from "../Client.ts";
import Event from "./Event.ts";
import Logger from "../utils/Logger.ts";

import path from "node:path";
import { fileURLToPath } from "node:url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default class EventManager {
    constructor() {
        // Todo : Refactor

        // deno-lint-ignore no-async-promise-executor
        new Promise(async () => {
            const files = readdirSync(`${__dirname}/types`).filter(file => file.endsWith(".ts") || file.endsWith(".js"));

            for (const file of files) {
                const event: Event = new (await import(`./types/${file}`)).default();

                Client.instance[event.once ? "once" : "on"](event.name, (...args) => event.run(...args));
            }
        }).then(r => Logger.info(r));
    }
}