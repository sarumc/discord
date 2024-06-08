import {GuildMember, MessageEmbed, TextChannel} from "discord.js";
import { message } from "../../utils/Utils";
import Event, { EventName } from "../Event";

import Client from "../../Client";
import Logger from "../../utils/Logger";

import * as config from "../../../resources/config.json";

export default class GuildMemberAdd extends Event {
    public name: EventName = "guildMemberUpdate";
    public description: string = "";

    public async run(oldMember: GuildMember, newMember: GuildMember): Promise<void> {
        if (newMember.user.bot) return;
        if (newMember.guild.id !== config.discord.community_guild) return;

        if (oldMember.premiumSince !== newMember.premiumSince) {
            if (newMember.premiumSince) {
                const embed = new MessageEmbed()
                    .setTitle("Server Boost")
                    .setDescription(`${newMember.displayName} has boosted the server!`)
                    .setColor("GREEN")
                ;

                // ToDo : set ing role

                try {
                    const channel = await Client.instance.channels.fetch(config.discord.channels.cm_general);
                    if (!(channel instanceof TextChannel)) return;

                    await channel.send({ embeds: [embed] });
                } catch (error) {
                    Logger.error(`Failed to fetch channel: ${error}`);
                }
            } else {
                Logger.info(`${newMember.displayName} has stopped boosting the server.`);
            }
        }
    }
}