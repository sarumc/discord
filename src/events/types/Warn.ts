import Event, { EventName } from "../Event.ts";

import Logger from "../../utils/Logger.ts";

export default class Warn extends Event {
    public name: EventName = "warn";
    public description: string = "";

    // deno-lint-ignore no-explicit-any
    public run(warn: any) : void {
        Logger.warn(`Client warning -> ${warn}`);
    }
}