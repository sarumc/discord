import { CommandInteraction, MessageEmbed } from "discord.js";
import { fetchBedrockServer, message } from "../../utils/Utils";
import {SlashCommandBuilder, SlashCommandOptionsOnlyBuilder} from "@discordjs/builders";

import Command from "../Command";
import Client from "../../Client";
import * as config from "../../../resources/config.json";

export default class ServerStatus extends Command {
    public readonly usage = `/${message("cmd-serverstatus-name")}`;

    protected readonly requiredRoles: string[] = [];

    public readonly slashCommand: SlashCommandOptionsOnlyBuilder = new SlashCommandBuilder()
        .setName(message("cmd-serverstatus-name"))
        .setDescription(message("cmd-serverstatus-desc"))
    ;

    public async run(cmd: CommandInteraction): Promise<void> {
        try {
            await this.fetchAndSendServerStatus(cmd);
        } catch (error) {
            console.error(`Failed to fetch server status: ${error}`);
            await cmd.reply({ content: message("server-offline"), ephemeral: true });
        }
    }

    private async fetchAndSendServerStatus(cmd: CommandInteraction): Promise<void> {
        const serverInfo = await fetchBedrockServer(config.ip);

        if (serverInfo.online) {
            await this.sendServerStatus(cmd, serverInfo);
        } else {
            await cmd.reply({ content: message("server-offline"), ephemeral: true });
        }
    }

    private async sendServerStatus(cmd: CommandInteraction, serverInfo: any): Promise<void> {
        await cmd.reply({ embeds: [
            new MessageEmbed()
                .setTitle("Server status")
                .setColor("BLUE")
                .addFields(
                    { name: "IP", value: config.ip },
                    { name: "Port", value: String(config.port) },
                    { name: "Joueurs", value: `${serverInfo.players.online}/${serverInfo.players.max}`},
                    { name: "Version", value: serverInfo.version }
                )
        ]});
    }
}
