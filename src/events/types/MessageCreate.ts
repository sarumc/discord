import { ChannelType, Colors, Events, Message } from "discord.js";
import Event, { EventName } from "../Event";
import Client from "../../Client";
import { EmbedBuilder } from "@discordjs/builders";

import * as config from "../../../resources/config.json";
import { getFormattedDate } from "../../utils/Utils";

const client: Client = Client.instance;

export default class MessageCreate extends Event {
    public name: EventName = Events.MessageCreate;
    public description: string = "";

    public async run(msg: Message) : Promise<void> {
        if (msg.author.bot) return;

        if(client.user !== null) {
            if(msg.content.startsWith(`<@${client.user?.id}>`) || msg.content === `<@${client.user?.id}>`) {
                const id = config.discord.channels.cm_commands;
                const commands = await (await Client.instance.getCommunityGuild()).channels.fetch(id);
                if(commands?.type !== ChannelType.GuildText) return;

                await commands.send(`<@${msg.author.id}>`);
                await commands.send({ embeds: [
                    new EmbedBuilder()
                    //@ts-ignore err: 2322
                        .setDescription(`Someone said in my ear that you were looking for my help in the channel :\n- <#${msg.channel.id}>.\n\nTo see all commands, type: \`/help\``)
                        .setColor(Colors.Blue)
                ]})
            }
        }
    }
}