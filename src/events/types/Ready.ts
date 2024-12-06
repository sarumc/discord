import Event, { EventName } from "../Event.ts";
import { ActivityType } from "discord.js";

import Client from "../../Client.ts";
import Logger from "../../utils/Logger.ts";

import * as config from "../../../resources/config.json" with { type: "json" }

const client: Client = Client.instance;

export default class Ready extends Event {
    public name: EventName = "ready";
    public description: string = "";

    public override once = true;

    public async run() : Promise<void> {
        await client.cmdMgr.register();

        client.user?.setPresence({
            status: "idle",
            activities: [
                {
                    name: `${config.default.ip} | ${config.default.port}`,
                    type: ActivityType.Watching,
                }
            ]
        });
        Logger.info(`${client.user?.tag} has been enabled`);
    }
}
