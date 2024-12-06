import { Message, EmbedBuilder, ChannelType, Colors } from "discord.js";
import Event, { EventName } from "../Event.ts";
import Client from "../../Client.ts";

import * as config from "../../../resources/config.json" with { type: "json" };

const client: Client = Client.instance;

export default class MessageCreate extends Event {
    public name: EventName = "messageCreate";
    public description: string = "";

    public async run(msg: Message) : Promise<void> {
        if (msg.author.bot) return;

        if(client.user !== null) {
            if (msg.guild?.id !== config.default.discord.community_guild) return;
            
            if(msg.content.startsWith(`<@${client.user?.id}>`) || msg.content === `<@${client.user?.id}>`) {
                const id = config.default.discord.channels.cm_commands;
                const commands = await (await Client.instance.getCommunityGuild()).channels.fetch(id);
                if(commands?.type !== ChannelType.GuildText) return;

                await commands.send(`<@${msg.author.id}>`);
                await commands.send({ embeds: [
                    new EmbedBuilder()
                        .setDescription(`Someone said in my ear that you were looking for my help in the channel :\n- <#${msg.channel.id}>.\n\nTo see all commands, type: \`/help\``)
                        .setColor(Colors.Blue)
                ]})
            }
        }
    }
}