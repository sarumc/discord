import { message } from "../../utils/Utils.ts";
import { SlashCommandBuilder, SlashCommandOptionsOnlyBuilder } from "discord.js/builders";

import Command from "../Command.ts";
import Client from "../../Client.ts";
import { CommandInteraction, EmbedBuilder, Colors, CommandInteractionOptionResolver, SlashCommandStringOption } from "discord.js";

export default class Help extends Command {
    public readonly usage = `/${message("cmd-help-name")} [${message("cmd-help-options-cmd-name")}]`;

    protected readonly requiredRoles: string[] = [];

    public readonly slashCommand: SlashCommandOptionsOnlyBuilder = new SlashCommandBuilder()
        .setName(message("cmd-help-name"))
        .setDescription(message("cmd-help-desc"))
        .addStringOption((cmdOption: SlashCommandStringOption) => cmdOption
            .setName(message("cmd-help-options-cmd-name"))
            .setDescription(message("cmd-help-options-cmd-desc"))
            .setRequired(false)
        )
    ;

    public async run(cmd: CommandInteraction): Promise<void> {
        const commands = Client.instance.cmdMgr.commands;
        const moreInfo = (cmd.options as CommandInteractionOptionResolver).getString(message("cmd-help-options-cmd-name"));

        if (!moreInfo) {
            await this.sendCommandList(cmd, commands);
        } else {
            await this.sendCommandInfo(cmd, commands, moreInfo);
        }
    }

    private async sendCommandList(cmd: CommandInteraction, commands: Map<string, Command>): Promise<void> {
        const commandNames = Array.from(commands.keys()).map(name => `\`${name}\``).join(", ");
        const embed = new EmbedBuilder()
            .setTitle(":globe_with_meridians: Help menu")
            .setDescription(`List of commands: \n${commandNames}\n\nYou can get more information about a command by typing: \`/help [cmd]\``)
            .setColor(Colors.Blue);

        await cmd.reply({ embeds: [embed] });
    }

    private async sendCommandInfo(cmd: CommandInteraction, commands: Map<string, Command>, commandName: string): Promise<void> {
        if (!commands.has(commandName)) {
            await cmd.reply({ content: message("command-not-found"), ephemeral: true });
            return;
        }

        const command = commands.get(commandName);
        const embed = new EmbedBuilder()
            .setTitle(":globe_with_meridians: Help menu")
            .setColor(Colors.Blue)
            .setDescription(`__**Notes:**__ : \nParameters between **[ ]** are optional, those between **< >** are mandatory. \n\n**Name**: \`${command?.name}\`\n**Description**: \`${command?.description}\`\n**Usage**: \`${command?.getUsage}\``);

        await cmd.reply({ embeds: [embed] });
    }
}