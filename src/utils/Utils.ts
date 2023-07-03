import messages from "../../resources/messages.json";
import Logger from "./Logger";

import * as config from "../../resources/config.json";
import { User } from "discord.js";

export function linearSearch(arr: string[], value: any) : boolean {
    for(let i: number = 0; i < arr.length; i++) {
        if(arr[i] == value) {
            return true;
        }
    }

    return false;
}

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
        const res = await fetch(config.query_api + `/${ip}`);
        if(!res.ok) Logger.error("Query request failed : " + res.status);

        return await res.json();

    } catch (error) {
        Logger.error("An error occured while fetching data with server query : " + error)
    }
}

export async function getMinecraftUsername(user: User) {
    return "oui";
}