import { CommandInteraction, GuildMember, MessageEmbed } from "discord.js";
import { getFormattedDate, getMinecraftUsername, message, sendRCONCommand, sendToHorus } from "../../utils/Utils";
import { SlashCommandBuilder } from "@discordjs/builders";
import Command from "../Command";
import * as config from "../../../resources/config.json";
import Logger from "../../utils/Logger";
import ms from "ms";

export default class Timeout extends Command {
    public readonly usage = `/${message("cmd-timeout-name")} <${message("cmd-timeout-options-user-name")}> [${message("cmd-timeout-options-duration-name")}] [${message("cmd-timeout-options-reason-name")}] [${message("cmd-timeout-options-ing-name")}]`;
    public readonly requiredRoles: string[] = [config.discord.roles.staff];

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-timeout-name"))
        .setDescription(message("cmd-timeout-desc"))
        .addUserOption(userOption =>
            userOption
                .setName(message("cmd-timeout-options-user-name"))
                .setDescription(message("cmd-timeout-options-user-desc"))
                .setRequired(true)
        )
        .addStringOption(durationOption =>
            durationOption
                .setName(message("cmd-timeout-options-duration-name"))
                .setDescription(message("cmd-timeout-options-duration-desc"))
                .setRequired(true)
        )
        .addStringOption(reasonOption =>
            reasonOption
                .setName(message("cmd-timeout-options-reason-name"))
                .setDescription(message("cmd-timeout-options-reason-desc"))
                .setRequired(false)
        )
        .addBooleanOption(ingOption =>
            ingOption
                .setName(message("cmd-timeout-options-ing-name"))
                .setDescription(message("cmd-timeout-options-ing-desc"))
                .setRequired(false)
        );

    public async run(cmd: CommandInteraction): Promise<void> {
        const user = cmd.options.getUser(message("cmd-timeout-options-user-name"));
        const duration = cmd.options.getString(message("cmd-timeout-options-duration-name")) ?? "10m";
        const reason = cmd.options.getString(message("cmd-timeout-options-reason-name")) ?? "No reason provided";
        const isMinecraftTimeout = cmd.options.getBoolean(message("cmd-timeout-options-ing-name")) ?? false;

        if (!user || !(user instanceof GuildMember)) return;

        if (user.roles.cache.has(config.discord.roles.staff) || !(cmd.member instanceof GuildMember) || user.id === cmd.member.id) {
            await cmd.reply({ content: message("staff-sanctions") || message("self-sanctions"), ephemeral: true });
            return;
        }

        if (!isMinecraftTimeout) {
            await this.handleDiscordTimeout(cmd, user, duration, reason);
        } else {
            await this.handleMinecraftTimeout(user, duration, reason);
        }
    }

    private async handleDiscordTimeout(cmd: CommandInteraction, user: GuildMember, duration: string, reason: string): Promise<void> {
        try {
            await sendToHorus(new MessageEmbed()
                .setTitle(message("timeout-message", [user.id ?? "unknown"]))
                .addFields(
                    { name: "Reason", value: reason },
                    { name: "Duration", value: duration },
                    { name: "Platform", value: "Discord" }
                )
                .setFooter({ text: `ID : ${user.id} ・ ${getFormattedDate()}` })
                .setColor("BLUE")
            );

            if (cmd.member instanceof GuildMember && !cmd.member.partial) {
                await user.send({
                    embeds: [
                        new MessageEmbed()
                            .setTitle(message("player-timeout-message"))
                            .setImage(user.avatarURL() ?? "")
                            .addFields(
                                { name: "Reason", value: reason },
                                { name: "Mods", value: `<@${cmd.member.id}>` },
                                { name: "Platform", value: "Discord" }
                            )
                            .setFooter({ text: `ID : ${user.id} ・ ${getFormattedDate()}` })
                            .setColor("BLUE")
                    ],
                });
            }

            await cmd.reply({ content: message("timeout-message", [user.id ?? "unknown"]), ephemeral: true });

            const member = await cmd.guild?.members.fetch(user.id);
            if (member) await member.timeout(ms(duration), reason);
        } catch (error) {
            Logger.error(error);
        }
    }

    private async handleMinecraftTimeout(user: GuildMember, duration: string, reason: string): Promise<void> {
        try {
            const minecraftUsername = await getMinecraftUsername(user);
            await sendRCONCommand(`/mute ${minecraftUsername} ${duration} ${reason}`);
        } catch (error) {
            Logger.error(error);
        }
    }
}