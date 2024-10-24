import messages from "../../resources/messages.json" with { type: "json" };
import Logger from "./Logger.ts";

import * as config from "../../resources/config.json" with { type: "json" };
import {GuildMember, EmbedBuilder, User, ChannelType} from "discord.js";
import Client from "../Client.ts";

// import { Rcon } from "https://deno.land/x/rcon_client@v2.1.0/mod.ts";

const conf = config.default;

export function message(key: keyof typeof messages, params: (string | number)[] = []) : string {
    const messageList: Record<string, string | string[]> = messages;
    
    let message = messageList[key];
    if (!message) return "No messages found (" + key + ")";

    if (Array.isArray(message)) message = message.join("\n");

    const words = message.match(/\{[^}]+\}/g);
    if (words) {
        for (let i = 0; i < words.length; i++) {
            message = message.replace(words[i], String(params[i]));
        }
    }

    return message;
}

export function getFormattedDate(): string {
    const now: Date = new Date();
    
    return `${String(now.getDate()).padStart(2, '0')}/` +
        `${String(now.getMonth() + 1).padStart(2, '0')}/` +
        `${now.getFullYear()} - ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export async function fetchBedrockServer(ip: string) {
    if (!ip) Logger.error("Minecraft Bedrock IP not supplied");

    try {
        const res = await fetch(conf.query_api + `/${ip}`);
        if(!res.ok) Logger.error("Query request failed : " + res.status);

        return await res.json();

    } catch (error) {
        Logger.error("An error occured while fetching data with server query : " + error)
    }
}

export function getMinecraftUsername(user: User | GuildMember): string {
    return user.id;
}

export async function sendToHorus(msg: EmbedBuilder | string) {
    const id = conf.discord.channels.horus;
    const horus = await (await Client.instance.getStaffGuild()).channels.fetch(id);
    if(horus?.type !== ChannelType.GuildText) return;

    if(!horus) {
        Logger.error(`${id} is not a text channel of the Hoku guild`);
        return;
    }

    if(msg instanceof EmbedBuilder) await horus.send({ embeds: [msg] });
    else await horus.send({ content: msg })
}

// deno-lint-ignore no-unused-vars
export async function sendRCONCommand(command: string, ...parameters: string[]): Promise<void> {
    /*const client = new Rcon({
        hostname: conf.ip,
        port: conf.rcon.port,
        password: conf.rcon.password
    });

    try {
        await client.connect();
        const message = await client.send(command + " " + parameters.join(" "));
        Logger.debug(message);
    } catch (error) {
        Logger.error(error);
    } finally {
        client.close();
    }*/
}