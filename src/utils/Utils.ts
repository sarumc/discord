import messages from "../../resources/messages.json";

export function linearSearch(arr: string[], value: any) : boolean {
    for(let i: number = 0; i < arr.length; i++) {
        if(arr[i] === value) {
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