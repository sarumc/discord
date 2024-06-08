import { CommandInteraction, GuildMember, MessageEmbed } from "discord.js";
import { getFormattedDate, getMinecraftUsername, message, sendRCONCommand, sendToHorus } from "../../utils/Utils";
import { SlashCommandBuilder } from "@discordjs/builders";
import Command from "../Command";
import * as config from "../../../resources/config.json";
import Logger from "../../utils/Logger";
import Client from "../../Client";

export default class Ban extends Command {
    public readonly usage = `/${message("cmd-ban-name")} <${message("cmd-ban-options-user-name")}> [${message("cmd-ban-options-reason-name")}] [${message("cmd-ban-options-ing-name")}]`;

    protected readonly requiredRoles: string[] = [
        config.discord.roles.mod,
        config.discord.roles.admin,
        config.discord.roles.owner
    ];

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-ban-name"))
        .setDescription(message("cmd-ban-desc"))
        .addUserOption(userOption => userOption
            .setName(message("cmd-ban-options-user-name"))
            .setDescription(message("cmd-ban-options-user-desc"))
            .setRequired(true)
        )
        .addStringOption(reasonOption => reasonOption
            .setName(message("cmd-ban-options-reason-name"))
            .setDescription(message("cmd-ban-options-reason-desc"))
            .setRequired(false)
        )
        .addBooleanOption(ingOption => ingOption
            .setName(message("cmd-ban-options-ing-name"))
            .setDescription(message("cmd-ban-options-ing-desc"))
            .setRequired(false)
        )
    ;

    public async run(cmd: CommandInteraction): Promise<void> {
        const user = cmd.options.getUser(message("cmd-ban-options-user-name"));
        const reason = cmd.options.getString(message("cmd-ban-options-reason-name")) || "No reason provided";
        const ing = cmd.options.getBoolean(message("cmd-ban-options-ing-name")) || false;

        if (!user || !(user instanceof GuildMember)) return;

        if (!(cmd.member instanceof GuildMember) || user.id === cmd.member?.id) {
            await cmd.reply({ content: message("self-sanctions"), ephemeral: true });
            return;
        }

        if (!ing) {
            await this.handleBanAction(cmd, user, reason);
        } else {
            await this.handleRconBan(user, reason);
        }
    }

    private async handleBanAction(cmd: CommandInteraction, user: GuildMember, reason: string): Promise<void> {
        const isStaff = user.roles.cache.has(config.discord.roles.staff) || user.roles.cache.has(config.discord.roles.team);

        if (isStaff) {
            await cmd.reply({ content: message("staff-sanctions"), ephemeral: true });
            return;
        }

        const horusChannel = await (await Client.instance.getStaffGuild()).channels.fetch(config.discord.channels.horus);

        if (!horusChannel || horusChannel.type !== "GUILD_TEXT") {
            Logger.error(`${config.discord.channels.horus} is not a text channel of the Hoku guild`);
            return;
        }

        await sendToHorus(this.createBanEmbed(user, reason));
        await user.send({ embeds: [this.createBanEmbed(user, reason)] });
        await cmd.reply({ content: message("ban-message", [user.id ?? "unknown"]), ephemeral: true });

        try {
            const member = await cmd.guild?.members.fetch(user.id);
            await member?.ban({ reason: reason });
        } catch (error) {
            Logger.error(error);
        }
    }

    private async handleRconBan( user: GuildMember, reason: string): Promise<void> {
        try {
            const minecraftUsername = await getMinecraftUsername(user);
            await sendRCONCommand(`/ban ${minecraftUsername} ${reason}`);
        } catch (error) {
            Logger.error(error);
        }
    }

    private createBanEmbed(user: GuildMember, reason: string): MessageEmbed {
        return new MessageEmbed()
            .setTitle(message("ban-message", [user.id ?? "unknown"]))
            .addFields(
                { name: "Reason", value: reason || "No reason provided" },
                { name: "Mods", value: `<@${user.id}>` },
                { name: "Platform", value: "Discord" }
            )
            .setFooter({ text: `ID : ${user.id} ・ ${getFormattedDate()}` })
            .setColor("BLUE")
        ;
    }
}
