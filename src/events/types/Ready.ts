import Event, { EventName } from "../Event.ts";
import { ActivityType } from "discord.js";

import Client from "../../Client.ts";
import Logger from "../../utils/Logger.ts";

import * as config from "../../../resources/config.json" with { type: "json" }
import * as mcUtil from "minecraft-server-util";
import { sendToHorus } from "../../utils/Utils.ts";

const client: Client = Client.instance;
const conf = config.default;

export default class Ready extends Event {
    public name: EventName = "ready";
    public description: string = "";

    public override once = true;

    public async run() : Promise<void> {
        await client.cmdMgr.register();
        this.firstStatus();

        // TODO : status of the sever updating every 10min, in the channel status

        Logger.info(`${client.user?.tag} has been enabled`);
        await sendToHorus("I'M BACK BABY, READY TO WORK !");
    }

    private firstStatus() {
        client.user?.setPresence({
            status: "idle",
            activities: [
                {
                    name: `${conf.ip} | ${conf.port}`,
                    type: ActivityType.Watching,
                }
            ]
        });

        setTimeout(() => {}, 1000 * conf.status_time);
    }
}