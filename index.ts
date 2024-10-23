import Client from "./src/Client.ts";
import * as config from "./resources/config.json" with { type: "json" };

new Client(config.default.token);