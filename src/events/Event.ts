import { ClientEvents } from "discord.js";

export type EventName = keyof ClientEvents;

export default abstract class Event {

    public abstract readonly name: EventName;
    public abstract readonly description: string;

    public readonly once: boolean = false;

    // deno-lint-ignore no-explicit-any
    public abstract run(...args: any[]) : void;
}