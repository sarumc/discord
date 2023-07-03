import { ActivityType, Events, Guild, Status } from "discord.js";
import { fetchBedrockServer, message } from "../../utils/Utils";
import Event, { EventName } from "../Event";

import Client from "../../Client";
import Logger from "../../utils/Logger";

import * as config from "../../../resources/config.json"
import * as mcUtil from "minecraft-server-util";

const client: Client = Client.instance;

export default class Ready extends Event {
    public name: EventName = Events.ClientReady;
    public description: string = "";

    public once = true;

    public async run(guild: Guild) : Promise<void> {
        client.cmdMgr.register();
        this.firstStatus();

        // TODO : status of the sever updating every 10min, in the channel status

        Logger.info(`${client.user?.tag} has been enabled`);
    }

    private async firstStatus() {
        client.user?.setPresence({
            status: "idle",
            activities: [
                {
                    name: `playhoku.com | ${config.port}`,
                    type: ActivityType.Watching
                }
            ]
        });

        setTimeout(() => { this.secondStatus(); }, 1000 * config.status_time);
    }

    private async secondStatus() {
        // i don't use the fetchBedrockServer from Utils class here, due to fetching problems
        // need to fix on refactoring branch
        mcUtil.statusBedrock(config.ip, config.port, { enableSRV: true, timeout: 1000 * 5 }).then((res) => {
            client.user?.setPresence({
                status: "idle",
                activities: [
                    {
                        name: `${res.players.online}/${res.players.max} players`,
                        type: ActivityType.Watching
                    }
                ] 
            })
        }).catch((err) => {
            Logger.error(message("cant-fetch-infos", ["/!\\"]));
        });

        setTimeout(() => { this.firstStatus(); }, 1000 * config.status_time);
    }
}