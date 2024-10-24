import { ClientEvents } from "discord.js";

export type EventName = keyof ClientEvents;

export default abstract class Event {

    public abstract readonly name: EventName;
    public abstract readonly description: string;

    public readonly once: boolean = false;

    public abstract run(...args: unknown[]) : void;
}