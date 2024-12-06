import messages from "../../resources/messages.json" with { type: "json" };
import Logger from "./Logger.ts";

import * as config from "../../resources/config.json" with { type: "json" };
import {GuildMember, EmbedBuilder, User, ChannelType} from "discord.js";
import Client from "../Client.ts";

import { Rcon } from "rcon-client";
import Database from "../utils/Database.ts";
import ping from 'ping';

export function message(key: keyof typeof messages, params: (string | number)[] = []) : string {
    const messageList: Record<string, string | string[]> = messages;
    
    let message = messageList[key];
    if (!message) return "No messages found (" + key + ")";

    if (Array.isArray(message)) message = message.join("\n");

    const words = message.match(/\{[^}]+\}/g);
    if (words) {
        for (let i = 0; i < words.length; i++) {
			if (typeof message === "string") {
				message = message.replace(words[i], String(params[i]));
			}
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
        const res = await fetch(config.default.query_api + `/${ip}`);
        if(!res.ok) Logger.error("Query request failed : " + res.status);

        return await res.json();

    } catch (error) {
        Logger.error("An error occured while fetching data with server query : " + error)
    }
}

export async function getMinecraftUsername(user: User | GuildMember): Promise<string> {
    const db = new Database();

    try {
        const result = await db.getPlayerLinkInfo(user.id);

        if (result.length > 0) {
            return result[0].name;
        }
    } catch (error) {
        Logger.error("An error occurred while fetching the in-game username: " + error);
    }
}

export async function sendToHorus(msg: EmbedBuilder | string) {
    const id = config.default.discord.channels.horus;
    const horus = await (await Client.instance.getStaffGuild()).channels.fetch(id);
    if(horus?.type !== ChannelType.GuildText) return;

    if(!horus) {
        Logger.error(`${id} is not a text channel of the Hoku guild`);
        return;
    }

    if(msg instanceof EmbedBuilder) await horus.send({ embeds: [msg] });
    else await horus.send({ content: msg })
}

export async function isServerOnline(ip: string, port: string): Promise<boolean> {
    try {
        const result = await ping.promise.probe(`${ip}:${port}`);
        return result.alive;
    } catch {
        return false;
    }
}

export async function sendRCONCommand(command: string): Promise<void> {
	const rcon = await Rcon.connect({
		host: config.default.ip,
		port: config.default.rcon.port,
		password: config.default.rcon.password
	});

	Logger.debug(await rcon.send(command));
	rcon.end();
}
