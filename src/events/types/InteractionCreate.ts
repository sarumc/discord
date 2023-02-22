import { Interaction, EmbedBuilder, Colors } from "discord.js";
import Event, { EventName } from "../Event";
import * as config from "../../../resources/config.json";
import { message } from "../../utils/Utils";

export default class InteractionCreate extends Event {
    public name: EventName = "interactionCreate";
    public description: string = "";

    public async run(interaction: Interaction) : Promise<void> {
        if(!interaction.isModalSubmit() || interaction.customId !== config.id.interactions["russian-caster"]) return;

        const title = interaction.fields.getTextInputValue("title");
        const choices = interaction.fields.getTextInputValue("choices").split("\n").map(c => c.trim()).filter(c => c.length > 0);
        const choice = choices[Math.floor(Math.random() * choices.length)];

        interaction.reply({
            embeds: [new EmbedBuilder()
                .setTitle(title.length < 1 ? "" : title)
                .setDescription(message("event-interactioncreate-caster-embed", [
                    choices.map(c => `- \`${c}\``).join(" ;\n"), 
                    choice
                ]))
                .setColor(Colors.Aqua)
            ]
        });
    }
}