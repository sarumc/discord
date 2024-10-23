import { message } from "../../utils/Utils.ts";
import Client from "../../Client.ts";
import Command from "../Command.ts";
import {SlashCommandBuilder, SlashCommandOptionsOnlyBuilder} from "discord.js/builders";
import { CommandInteraction, EmbedBuilder, Colors } from "discord.js";

const client: Client = Client.instance;

export default class Ping extends Command {
    public readonly usage = `/${message("cmd-ping-name")}`;

    protected readonly requiredRoles: string[] = [];

    public readonly slashCommand: SlashCommandOptionsOnlyBuilder = new SlashCommandBuilder()
        .setName(message("cmd-ping-name"))
        .setDescription(message("cmd-ping-desc"))
    ;

    public async run(cmd: CommandInteraction): Promise<void> {
        const start = Date.now();

        const embed = new EmbedBuilder()
            .setTitle("Latencies")
            .setColor(Colors.Blue)
            .addFields(
                { name: "API", value: `${Math.round(client.ws.ping)} ms` },
                { name: "Bot", value: `${Date.now() - start} ms` },
                { name: "Uptime", value: this.formatUptime(client.uptime) }
            )
        ;

        await cmd.reply({ embeds: [embed] });
    }

    private formatUptime(uptime: number | null): string {
        if (uptime === null) return "Unknown";

        const days = Math.floor(uptime / (1000 * 60 * 60 * 24));
        const hours = Math.floor((uptime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((uptime % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((uptime % (1000 * 60)) / 1000);

        return `${days}d ${hours}h ${minutes}m ${seconds}s`;
    }
}
