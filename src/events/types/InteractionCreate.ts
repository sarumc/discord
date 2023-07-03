import {Interaction, EmbedBuilder, Colors, Events} from "discord.js";
import { message } from "../../utils/Utils";
import Event, { EventName } from "../Event";

import * as config from "../../../resources/config.json";

export default class InteractionCreate extends Event {
    public name: EventName = Events.InteractionCreate;
    public description: string = "";

    public async run(interaction: Interaction) : Promise<void> {
        if(!interaction.isModalSubmit() || interaction.customId !== config.discord.interactions["russian-caster"]) return;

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
                .setColor(Colors.Blue)
            ]
        });
    }
}