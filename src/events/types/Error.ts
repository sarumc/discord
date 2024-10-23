import Event, { EventName } from "../Event.ts";

import Logger from "../../utils/Logger.ts";

export default class Error extends Event {
    public name: EventName = "error";
    public description: string = "";

    // deno-lint-ignore no-explicit-any
    public run(err: any) : void {
        Logger.error(`Client error -> ${err}`);
    }
}