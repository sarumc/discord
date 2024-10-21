import { readdirSync } from "node:fs";
import Client from "../Client.ts";
import Event from "./Event.ts";

export default class EventManager {
    constructor() {
        new Promise(async() => {
            const files = readdirSync(`${__dirname}/types`).filter(file => file.endsWith(".ts") || file.endsWith(".js"));

            for (const file of files) {
                const event: Event = new (await import(`./types/${file}`)).default();

                Client.instance[event.once ? "once" : "on"](event.name, (...args) => event.run(...args));
            }
        });
    }
}