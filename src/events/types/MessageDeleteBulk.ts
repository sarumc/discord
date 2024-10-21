import {Message} from "discord.js";
import Event, { EventName } from "../Event.ts";
import Client from "../../Client.ts";

import * as config from "../../../resources/config.json" with { type: "json" };
import {sendToHorus} from "../../utils/Utils.ts";

const client: Client = Client.instance;

export default class MessageDelete extends Event {
    public name: EventName = "messageDeleteBulk";
    public description: string = "";

    public async run(msg: Message) : Promise<void> {
        // if (msg.author.bot) return;

        if(client.user !== null) {
            if(msg.channelId === config.default.discord.channels.tickets) {
                config.default.discord.tickets_setup = false;
                await sendToHorus("Ticket panel set to false");
            }
        }
    }
}