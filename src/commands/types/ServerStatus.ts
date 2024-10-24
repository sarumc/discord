import { CommandInteraction, EmbedBuilder, Colors, SlashCommandBuilder, SlashCommandOptionsOnlyBuilder } from "discord.js";
import { fetchBedrockServer, message } from "../../utils/Utils.ts";

import Command from "../Command.ts";
import * as config from "../../../resources/config.json" with { type: "json" };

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
        const serverInfo = await fetchBedrockServer(config.default.ip);

        if (serverInfo.online) {
            await this.sendServerStatus(cmd, serverInfo);
        } else {
            await cmd.reply({ content: message("server-offline"), ephemeral: true });
        }
    }

    private async sendServerStatus(cmd: CommandInteraction, serverInfo: { online: boolean; players: { online: number; max: number }; version: string }): Promise<void> {
        await cmd.reply({ embeds: [
            new EmbedBuilder()
                .setTitle("Server status")
                .setColor(Colors.Blue)
                .addFields(
                    { name: "IP", value: config.default.ip },
                    { name: "Port", value: String(config.default.port) },
                    { name: "Joueurs", value: `${serverInfo.players.online}/${serverInfo.players.max}`},
                    { name: "Version", value: serverInfo.version }
                )
        ]});
    }
}
