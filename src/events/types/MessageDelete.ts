import {Message, MessageComponentInteraction} from "discord.js";
import Event, { EventName } from "../Event";
import Client from "../../Client";

import * as config from "../../../resources/config.json";
import {sendToHorus} from "../../utils/Utils";

const client: Client = Client.instance;

export default class MessageDelete extends Event {
    public name: EventName = "messageDelete";
    public description: string = "";

    public async run(msg: Message) : Promise<void> {
        // if (msg.author.bot) return;

        if(client.user !== null) {
            if(msg.channelId === config.discord.channels.tickets) {
                config.discord.tickets_setup = false;
                await sendToHorus("Ticket panel set to false");
            }
        }
    }
}