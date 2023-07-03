export default class StringBuilder {
    private parts: string[];

    constructor() {
        this.parts = [];
    }

    append(value: string): void {
        this.parts.push(value);
    }

    appendLine(value: string = ""): void {
        this.parts.push(value + "\n");
    }

    appendMultiple(values: string[], delimiter: string = ""): void {
        this.parts.push(values.join(delimiter));
    }

    insert(index: number, value: string): void {
        if (index >= 0 && index <= this.parts.length) {
            this.parts.splice(index, 0, value);
        }
    }

    remove(startIndex: number, length: number): void {
        if (startIndex >= 0 && startIndex < this.parts.length) {
            this.parts.splice(startIndex, length);
        }
    }

    replace(oldValue: string, newValue: string): void {
        this.parts = this.parts.map(part => part.replace(oldValue, newValue));
    }

    countCharacters(): number {
        let count = 0;
        for (const part of this.parts) {
            count += part.length;
        }
        return count;
    }

    indexOf(substring: string, startIndex: number = 0): number {
        for (let i = startIndex; i < this.parts.length; i++) {
            const index = this.parts[i].indexOf(substring);
                if (index !== -1) {
                    return index;
                }
            }
        return -1;
    }

    reverse(): void {
        this.parts = this.parts.map(part => part.split("").reverse().join(""));
        this.parts.reverse();
    }

    format(...args: any[]): void {
        for (let i = 0; i < args.length; i++) {
            const placeholder = `{${i}}`;
            this.replace(placeholder, args[i].toString());
        }
    }

    padStart(targetLength: number, padString: string = " "): void {
        this.parts = this.parts.map(part => part.padStart(targetLength, padString));
    }

    padEnd(targetLength: number, padString: string = " "): void {
        this.parts = this.parts.map(part => part.padEnd(targetLength, padString));
    }

    trim(): void {
        this.parts = this.parts.map(part => part.trim());
    }

    alignLeft(width: number): void {
        this.parts = this.parts.map(part => part.padEnd(width));
    }

    alignRight(width: number): void {
        this.parts = this.parts.map(part => part.padStart(width));
    }

    alignCenter(width: number): void {
        this.parts = this.parts.map(part => {
            const padding = width - part.length;
            const leftPadding = Math.floor(padding / 2);
            const rightPadding = Math.ceil(padding / 2);
            return " ".repeat(leftPadding) + part + " ".repeat(rightPadding);
        });
    }

    wordWrap(width: number, breakChar: string = " "): void {
        const wrappedParts: string[] = [];
        for (const part of this.parts) {
            const words = part.split(breakChar);
            let line = words.shift()!;
            for (const word of words) {
                if (line.length + word.length + 1 <= width) {
                    line += breakChar + word;
                } else {
                    wrappedParts.push(line);
                    line = word;
                }
            }
            wrappedParts.push(line);
        }
        this.parts = wrappedParts;
    }

    substring(startIndex: number, length: number): StringBuilder {
        const result = new StringBuilder();
        for (const part of this.parts) {
            result.append(part.substring(startIndex, startIndex + length));
        }
        return result;
    }

    encode(encoding: "base64" | "hex"): void {
        if (encoding === "base64") {
            this.parts = this.parts.map(part => Buffer.from(part).toString("base64"));
        } else if (encoding === "hex") {
            this.parts = this.parts.map(part => Buffer.from(part).toString("hex"));
        }
    }

    decode(encoding: "base64" | "hex"): void {
        if (encoding === "base64") {
            this.parts = this.parts.map(part => Buffer.from(part, "base64").toString());
        } else if (encoding === "hex") {
            this.parts = this.parts.map(part => Buffer.from(part, "hex").toString());
        }
    }

    clear(): void {
        this.parts = [];
    }

    toString(): string {
        return this.parts.join("");
    }
}