import { Guild } from "discord.js";
import Event, { EventName } from "../Event";

import Client from "../../Client";
import Logger from "../../utils/Logger";

import * as config from "../../../resources/config.json"
import * as mcUtil from "minecraft-server-util";
import {sendToHorus} from "../../utils/Utils";

const client: Client = Client.instance;

export default class Ready extends Event {
    public name: EventName = "ready";
    public description: string = "";

    public once = true;

    public async run(guild: Guild) : Promise<void> {
        await client.cmdMgr.register();
        await this.firstStatus();

        // TODO : status of the sever updating every 10min, in the channel status

        Logger.info(`${client.user?.tag} has been enabled`);
        // await sendToHorus("I'M BACK BABY, READY TO WORK !");
    }

    private async firstStatus() {
        client.user?.setPresence({
            status: "idle",
            activities: [
                {
                    name: `${config.ip} | ${config.port}`,
                    type: "WATCHING",
                }
            ]
        });

        setTimeout(() => { this.secondStatus(); }, 1000 * config.status_time);
    }

    private async secondStatus() {
        // I don't use the fetchBedrockServer from Utils class here, due to fetching problems
        // need to fix on refactoring branch
        mcUtil.statusBedrock(config.ip, config.port, { enableSRV: true, timeout: 1000 * 5 }).then((res) => {
            client.user?.setPresence({
                status: "idle",
                activities: [
                    {
                        name: `${res.players.online > 0 ? res.players.online : "??"}/${res.players.max} players`,
                        type: "WATCHING",
                    }
                ] 
            })
        }).catch((err) => {
            Logger.warn(err);
        });

        setTimeout(() => { this.firstStatus(); }, 1000 * config.status_time);
    }
}