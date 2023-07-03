import { fetchBedrockServer, message } from "../../utils/Utils";
import { ChannelType, ChatInputCommandInteraction, Events, GuildMember, MessageReaction } from "discord.js";
import Event, { EventName } from "../Event";

import Client from "../../Client";
import { Message } from "minecraft-server-util";
import Logger from "../../utils/Logger";

const client: Client = Client.instance;

export default class MessageReactionAdd extends Event {
    public name: EventName = Events.MessageReactionAdd;
    public description: string = "";

    public async run(reaction: MessageReaction, user: GuildMember) : Promise<void> {
        if(reaction.partial) {
            try {
                await reaction.fetch();
            } catch (ex) {
                Logger.error(String(ex));
            }
        }

        if(user.partial) await user.fetch();
        if(reaction.message.guild == null) return;

        if(reaction.message.id !== config.discord.message.tickets) return;
        await client.ticketMgr.createTicket(reaction.message.guild, user);
    }
}