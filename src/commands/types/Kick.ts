import {
    SlashCommandBuilder,
    SlashCommandOptionsOnlyBuilder,
    SlashCommandUserOption,
    SlashCommandBooleanOption,
    SlashCommandStringOption,
    CommandInteraction,
    GuildMember,
    EmbedBuilder,
    User,
    Colors,
    CommandInteractionOptionResolver,
    TextChannel,
    ChannelType
} from "discord.js";
import { getFormattedDate, getMinecraftUsername, isServerOnline, message, sendRCONCommand, sendToHorus } from "../../utils/Utils.ts";

import Command from "../Command.ts";
import * as config from "../../../resources/config.json" with { type: "json" };
import Logger from "../../utils/Logger.ts";
import Client from "../../Client.ts";

export default class Kick extends Command {
    public readonly usage = `/${message("cmd-kick-name")} <${message("cmd-kick-options-user-name")}> [${message("cmd-kick-options-reason-name")}] [${message("cmd-kick-options-ing-name")}]`;

    protected readonly requiredRoles: string[] = [config.default.discord.roles.staff];

    public readonly slashCommand: SlashCommandOptionsOnlyBuilder = new SlashCommandBuilder()
        .setName(message("cmd-kick-name"))
        .setDescription(message("cmd-kick-desc"))
        .addUserOption((userOption: SlashCommandUserOption) =>
            userOption
            .setName(message("cmd-kick-options-user-name"))
            .setDescription(message("cmd-kick-options-user-desc"))
            .setRequired(true)
        )
        .addStringOption((reasonOption: SlashCommandStringOption) =>
            reasonOption
                .setName(message("cmd-kick-options-reason-name"))
                .setDescription(message("cmd-kick-options-reason-desc"))
                .setRequired(false)
        )
        .addBooleanOption((ingOption: SlashCommandBooleanOption) =>
            ingOption
                .setName(message("cmd-kick-options-ing-name"))
                .setDescription(message("cmd-kick-options-ing-desc"))
                .setRequired(false)
        )
    ;

    public async run(cmd: CommandInteraction): Promise<void> {
        const user: User | null = (cmd.options as CommandInteractionOptionResolver).getUser(message("cmd-kick-options-user-name"));
        const reason: string | null = (cmd.options as CommandInteractionOptionResolver).getString(message("cmd-kick-options-reason-name")) ?? "No reason provided";
        const ing: boolean | null = (cmd.options as CommandInteractionOptionResolver).getBoolean(message("cmd-kick-options-ing-name")) ?? false;

        if(!user) return;

        if (!(cmd.member instanceof GuildMember) || user.id === cmd.member?.id) {
            await cmd.reply({ content: message("self-sanctions"), ephemeral: true });
            return;
        }

        if (ing) {
            if(await isServerOnline(config.default.ip, config.default.rcon.port)) {
                await this.handleRconKick(user, reason);
            } else {
                Logger.error("The server is not online");
                await cmd.reply({ content: message("server-offline"), ephemeral: true });
            }
        } else {
            await this.handleKickAction(cmd, user, reason);
        }
    }

    private async handleKickAction(cmd: CommandInteraction, user: User, reason: string): Promise<void> {
        const horusChannel = await (await Client.instance.getStaffGuild()).channels.fetch(config.default.discord.channels.horus) as TextChannel | null;
        if (horusChannel !== null && !this.validateHorusChannel(horusChannel)) return;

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

    private validateHorusChannel(horusChannel: TextChannel | null): boolean {
        if (!horusChannel || horusChannel.type !== ChannelType.GuildText) {
            Logger.error(`${config.default.discord.channels.horus} is not a text channel of the Hoku guild`);
            return false;
        }
        return true;
    }

    private async sendKickMessageToHorus(cmd: CommandInteraction, user: User, reason: string): Promise<void> {
        if (cmd.member instanceof GuildMember && !cmd.member.partial) {
            await sendToHorus(new EmbedBuilder()
                .setTitle(message("kick-message", [user.username ?? "unknown"]))
                .addFields(
                    {name: "Reason", value: reason},
                    {name: "Mods", value: `<@${cmd.member.id}>`},
                    {name: "Platform", value: "Discord"}
                )
                .setFooter({text: `ID: ${user.id} ・ ${getFormattedDate()}`})
                .setColor(Colors.Blue)
            );
        }
    }

    private async sendKickMessageToUser(cmd: CommandInteraction, user: User, reason: string): Promise<void> {
        if (cmd.member instanceof GuildMember && !cmd.member.partial) {
            await user.send({
                embeds: [
                    new EmbedBuilder()
                        .setTitle(message("player-kick-message"))
                        .addFields(
                            {name: "Reason", value: reason},
                            {name: "Mods", value: `<@${cmd.member.id}>`},
                            {name: "Platform", value: "Discord"}
                        )
                        .setFooter({text: `ID: ${user.id} ・ ${getFormattedDate()}`})
                        .setColor(Colors.Blue)
                ]
            });
        }
    }

    private async handleRconKick(user: User, reason: string): Promise<void> {
        try {
            const minecraftUsername = getMinecraftUsername(user);
            await sendRCONCommand(`/kick ${minecraftUsername} ${reason}`);
        } catch (error) {
            Logger.error(error);
        }
    }
}
