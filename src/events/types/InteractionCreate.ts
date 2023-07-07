import {Interaction, MessageEmbed, TextChannel} from "discord.js";
import { message } from "../../utils/Utils";
import Event, { EventName } from "../Event";

import Client from "../../Client";
import * as config from "../../../resources/config.json";
import StringBuilder from "../../utils/StringBuilder";
import {TextTicket} from "discord-tickets/lib/src/Text/TextTicket";

const client: Client = Client.instance;

export default class InteractionCreate extends Event {
    public name: EventName = "interactionCreate";
    public description: string = "";

    public async run(interaction: Interaction) : Promise<void> {
        if(interaction.member == null) return;

        if(interaction.isButton()) {
            const channelName: StringBuilder = new StringBuilder();
            let ticket: TextTicket;

            switch(interaction.customId) {
                case config.discord.interactions["report-button"]:
                    // @ts-ignore
                    ticket = await client.ticketMgr.createTicket(interaction.guild, interaction.member);
                    channelName.append(`report-${interaction.member.user.username}`);
                    break;

                case config.discord.interactions["partner-button"]:
                    // @ts-ignore
                    ticket = await client.ticketMgr.createTicket(interaction.guild, interaction.member);
                    channelName.append(`partner-${interaction.member.user.username}`)
                    break;

                case config.discord.interactions["help-button"]:
                    // @ts-ignore
                    ticket = await client.ticketMgr.createTicket(interaction.guild, interaction.member);
                    channelName.append(`help-${interaction.member.user.username}`);
                    break;
            }

            // @ts-ignore
            if(ticket == null) return;
            await ticket.channel.setName(channelName.toString());

            return;
        } else if(interaction.isModalSubmit()) {
            switch(interaction.customId) {
                case config.discord.interactions["russian-caster"]:
                    const title = interaction.fields.getTextInputValue("title");
                    const choices = interaction.fields.getTextInputValue("choices").split("\n").map(c => c.trim()).filter(c => c.length > 0);
                    const choice = choices[Math.floor(Math.random() * choices.length)];

                    await interaction.reply({
                        embeds: [new MessageEmbed()
                            .setTitle(title.length < 1 ? "" : title)
                            .setDescription(message("event-interactioncreate-caster-embed", [
                                choices.map(c => `- \`${c}\``).join(" ;\n"),
                                choice
                            ]))
                            .setColor("BLUE")
                        ]
                    });
                    break;
            }



            return;
        }
    }
}