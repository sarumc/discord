import { linearSearch, message } from "../../utils/Utils";
import { EmbedBuilder, SlashCommandBuilder } from "@discordjs/builders";

import Command from "../Command";

import * as config from "../../../resources/config.json";
import Client from "../../Client";
import {CommandInteraction, MessageEmbed} from "discord.js";

const client: Client = Client.instance;

export default class Help extends Command {
    public readonly usage = `/${message("cmd-help-name")} [${message("cmd-help-options-cmd-name")}]`;

    public readonly slashCommand = new SlashCommandBuilder()
        .setName(message("cmd-help-name"))
        .setDescription(message("cmd-help-desc"))

        .addStringOption(cmdOption => cmdOption
            .setName(message("cmd-help-options-cmd-name"))
            .setDescription(message("cmd-help-options-cmd-desc"))
            .setRequired(false)    
        )

    public async run(cmd: CommandInteraction) : Promise<void> {
        if(cmd.channelId != config.discord.channels.cm_commands) {
            await cmd.reply({ content: message("not-in-commands", [config.discord.channels.cm_commands ?? ""]), ephemeral: true });
            return;
        }

        const commands = client.cmdMgr.commands;
        const moreInfo = cmd.options.getString(message("cmd-help-options-cmd-name"));

        if(client.user !== null) {
            if(moreInfo == null) {
                await cmd.reply({ embeds: [
                    new MessageEmbed()
                        .setTitle(":globe_with_meridians: Help menu")
                        .setDescription("List of commands : \n" + commands.map(c => `\`${c.name}\``).join(", ") + "\n\nYou can get more informations about a command by typing : `/help [cmd]`")
                        .setColor("BLUE")
                ]});
            } else {
                const cmds: string[] = Array.from(commands.keys());

                if(linearSearch(cmds, moreInfo)) {
                    const c = commands.get(moreInfo);

                    await cmd.reply({ embeds: [
                        new MessageEmbed()
                        .setColor("BLUE")
                        .setTitle(":globe_with_meridians: Help menu")
                        .setDescription(`__**Notes:**__ : \nParameters between **[ ]** are optional, those between **< >** are mandatory. \n\n**Name** : \`${c?.name}\`\n**Description** : \`${c?.description}\`\n**Usage** : \`${c?.getUsage}\``)
                    ]});

                } else {
                    await cmd.reply({ content: message("command-not-found"), ephemeral: true });
                    return;
                }
            }
        }
    }
}