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
        await this.firstStatus();

        // TODO : status of the sever updating every 10min, in the channel status

        Logger.info(`${client.user?.tag} has been enabled`);
        await sendToHorus("I'M BACK BABY, READY TO WORK !");
    }

    private async firstStatus() {
        client.user?.setPresence({
            status: "idle",
            activities: [
                {
                    name: `${conf.ip} | ${conf.port}`,
                    type: ActivityType.Competing,
                }
            ]
        });

        setTimeout(() => { this.secondStatus(); }, 1000 * conf.status_time);
    }

    private async secondStatus() {
        // I don't use the fetchBedrockServer from Utils class here, due to fetching problems
        // need to fix on refactoring branch
        mcUtil.statusBedrock(conf.ip, conf.port, { enableSRV: true, timeout: 1000 * 5 }).then((res) => {
            client.user?.setPresence({
                status: "idle",
                activities: [
                    {
                        name: `${res.players.online > 0 ? res.players.online : "??"}/${res.players.max} players`,
                        type: ActivityType.Watching,
                    }
                ] 
            })
        }).catch((err) => {
            Logger.warn(err);
        });

        setTimeout(() => { this.firstStatus(); }, 1000 * conf.status_time);
    }
}