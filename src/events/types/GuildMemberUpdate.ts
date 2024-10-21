import {GuildMember, EmbedBuilder, TextChannel} from "discord.js";
import Event, { EventName } from "../Event.ts";

import Client from "../../Client.ts";
import Logger from "../../utils/Logger.ts";

import * as config from "../../../resources/config.json" with { type: "json" };
const conf = config.default;

export default class GuildMemberAdd extends Event {
    public name: EventName = "guildMemberUpdate";
    public description: string = "";

    public async run(oldMember: GuildMember, newMember: GuildMember): Promise<void> {
        if (newMember.user.bot) return;
        if (newMember.guild.id !== conf.discord.community_guild) return;

        if (oldMember.premiumSince !== newMember.premiumSince) {
            if (newMember.premiumSince) {
                const embed = new EmbedBuilder()
                    .setTitle("Server Boost")
                    .setDescription(`${newMember.displayName} has boosted the server!`)
                    .setColor("Green")
                ;

                // ToDo : set in game role

                try {
                    const channel = await Client.instance.channels.fetch(conf.discord.channels.cm_general);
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