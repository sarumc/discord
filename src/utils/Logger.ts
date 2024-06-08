import chalk from "chalk"
import moment from "moment"

export default {
    timestamp: function(thread: string) {
        return `[${moment().format('HH:mm:ss')}] [${thread} Thread]`;
    },

    info: function (content: string | any, thread = "Discord") {
        if (typeof content === 'string') {
            content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
            console.log(`${this.timestamp(thread)} ${chalk.green('[INFO]')} : ${content}`);
        } else {
            console.log(`${this.timestamp(thread)} ${chalk.green('[INFO]')} : ${content}`);
        }
    },

    error: function (content: string | any, thread = "Discord") {
        if (typeof content === 'string') {
            content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
            console.log(`${this.timestamp(thread)} ${chalk.red('[ERROR]')} : ${content}`);
        } else {
            console.log(`${this.timestamp(thread)} ${chalk.red('[ERROR]')} : ${content}`);
        }
    },

    warn: function (content: string | any, thread = "Discord") {
        if (typeof content === 'string') {
            content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
            console.log(`${this.timestamp(thread)} ${chalk.redBright('[WARNING]')} : ${content}`);
        } else {
            console.log(`${this.timestamp(thread)} ${chalk.redBright('[WARNING]')} : ${content}`);
        }
    },

    debug: function (content: string | any, thread = "Discord") {
        if (typeof content === 'string') {
            content = content.replace(new RegExp(`${__dirname}/`, 'g'), './');
            console.log(`${this.timestamp(thread)} ${chalk.yellow('[DEBUG]')} : ${content}`);
        } else {
            console.log(`${this.timestamp(thread)} ${chalk.yellow('[DEBUG]')} : ${content}`);
        }
    }
}
