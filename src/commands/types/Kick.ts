import { CommandInteraction, GuildMember, MessageEmbed } from "discord.js";
import { getFormattedDate, getMinecraftUsername, message, sendRCONCommand, sendToHorus } from "../../utils/Utils";
import {SlashCommandBuilder, SlashCommandOptionsOnlyBuilder} from "@discordjs/builders";

import Command from "../Command";
import * as config from "../../../resources/config.json";
import Logger from "../../utils/Logger";
import Client from "../../Client";

export default class Kick extends Command {
    public readonly usage = `/${message("cmd-kick-name")} <${message("cmd-kick-options-user-name")}> [${message("cmd-kick-options-reason-name")}] [${message("cmd-kick-options-ing-name")}]`;

    protected readonly requiredRoles: string[] = [config.discord.roles.staff];

    public readonly slashCommand: SlashCommandOptionsOnlyBuilder = new SlashCommandBuilder()
        .setName(message("cmd-kick-name"))
        .setDescription(message("cmd-kick-desc"))
        .addUserOption(userOption => userOption
            .setName(message("cmd-kick-options-user-name"))
            .setDescription(message("cmd-kick-options-user-desc"))
            .setRequired(true)
        )
        .addStringOption(reasonOption => reasonOption
            .setName(message("cmd-kick-options-reason-name"))
            .setDescription(message("cmd-kick-options-reason-desc"))
            .setRequired(false)
        )
        .addBooleanOption(ingOption => ingOption
            .setName(message("cmd-kick-options-ing-name"))
            .setDescription(message("cmd-kick-options-ing-desc"))
            .setRequired(false)
        )
    ;

    public async run(cmd: CommandInteraction): Promise<void> {
        const user = cmd.options.getUser(message("cmd-kick-options-user-name"));
        const reason = cmd.options.getString(message("cmd-kick-options-reason-name")) ?? "No reason provided";
        const ing = cmd.options.getBoolean(message("cmd-kick-options-ing-name")) ?? false;

        if (!user || !(user instanceof GuildMember)) return;

        if (user.roles.cache.has(config.discord.roles.staff) || !(cmd.member instanceof GuildMember) || user.id === cmd.member.id) {
            await cmd.reply({ content: ("staff-sanctions") || message("self-sanctions"), ephemeral: true});
            return;
        }

        if (!ing) {
            await this.handleKickAction(cmd, user, reason);
        } else {
            await this.handleRconKick(cmd, user, reason);
        }
    }

    private async handleKickAction(cmd: CommandInteraction, user: GuildMember, reason: string): Promise<void> {
        const horusChannel = await (await Client.instance.getStaffGuild()).channels.fetch(config.discord.channels.horus);
        if (!this.validateHorusChannel(horusChannel)) return;

        await this.sendKickMessageToHorus(cmd, user, reason);
        await this.sendKickMessageToUser(cmd, user, reason);
        await cmd.reply({ content: message("kick-message", [user.id ?? "unknown"]), ephemeral: true });

        try {
            const member = await cmd.guild?.members.fetch(user.id);
            if (member) await member.kick(reason);
        } catch (error) {
            Logger.error(error);
        }
    }

    private validateHorusChannel(horusChannel: any): boolean {
        if (!horusChannel || horusChannel.type !== "GUILD_TEXT") {
            Logger.error(`${config.discord.channels.horus} is not a text channel of the Hoku guild`);
            return false;
        }
        return true;
    }

    private async sendKickMessageToHorus(cmd: CommandInteraction, user: GuildMember, reason: string): Promise<void> {
        if (cmd.member instanceof GuildMember && !cmd.member.partial) {
            await sendToHorus(new MessageEmbed()
                .setTitle(message("kick-message", [user.id ?? "unknown"]))
                .addFields(
                    {name: "Reason", value: reason},
                    {name: "Mods", value: `<@${cmd.member.id}>`},
                    {name: "Platform", value: "Discord"}
                )
                .setFooter({text: `ID: ${user.id} ・ ${getFormattedDate()}`})
                .setColor("BLUE")
            );
        }
    }

    private async sendKickMessageToUser(cmd: CommandInteraction, user: GuildMember, reason: string): Promise<void> {
        if (cmd.member instanceof GuildMember && !cmd.member.partial) {
            await user.send({
                embeds: [
                    new MessageEmbed()
                        .setTitle(message("player-kick-message"))
                        .setImage(user.avatarURL() ?? "")
                        .addFields(
                            {name: "Reason", value: reason},
                            {name: "Mods", value: `<@${cmd.member.id}>`},
                            {name: "Platform", value: "Discord"}
                        )
                        .setFooter({text: `ID: ${user.id} ・ ${getFormattedDate()}`})
                        .setColor("BLUE")
                ]
            });
        }
    }

    private async handleRconKick(cmd: CommandInteraction, user: GuildMember, reason: string): Promise<void> {
        try {
            const minecraftUsername = await getMinecraftUsername(user);
            await sendRCONCommand(`/kick ${minecraftUsername} ${reason}`);
        } catch (error) {
            Logger.error(error);
        }
    }
}
