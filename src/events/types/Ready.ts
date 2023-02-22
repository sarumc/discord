import { ActivityType } from "discord.js";
import Client from "../../Client";
import Logger from "../../utils/Logger";
import Event, { EventName } from "../Event";

const client: Client = Client.instance;

export default class Ready extends Event {
    public name: EventName = "ready";
    public description: string = "";

    public once = true;

    public async run() : Promise<void> {
        client.cmdMgr.register();

        setInterval(() => {
            client.user?.setPresence({
                status: "idle",
                activities: [
                    {
                        name: `${client.user.username} - Type /help`,
                        type: ActivityType.Watching
                    }
                ]
            });
        }, 1000 * 10);

        Logger.info(`${client.user?.username} has been enabled`);
    }
}