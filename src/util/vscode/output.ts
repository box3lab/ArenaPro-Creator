
import * as vscode from 'vscode';
import { nowLog } from '../data';

export class OutputChannel {
    static name: string = 'OutputChannel';
    public static setOutputChannel(name: string) {
        this.name = name;
        return this;
    }
    static instance: OutputChannel;
    static getInstance() {
        if (!OutputChannel.instance) {
            OutputChannel.instance = new OutputChannel();
        }
        return OutputChannel.instance;
    }

    private outputChannel: vscode.OutputChannel;
    private constructor() {
        this.outputChannel = vscode.window.createOutputChannel(OutputChannel.name);
    }
    public appendLine(value: string) {
        this.outputChannel.appendLine(value);
        return this;
    }
    public show() {
        this.outputChannel.show();
        return this;
    }
    public getOutputChannel() {
        return this.outputChannel;
    }
    public clear() {
        this.outputChannel.clear();
    }
    public dispose() {
        this.outputChannel.dispose();
    }
}

export class OutputWrapper {
    static OutputType = {
        INFO: 'INFO',
        WARN: 'WARN',
        ERROR: 'ERROR',
        SUCCESS: 'SUCCESS',
        LOG: 'LOG'
    };
    constructor(private outputChannel: OutputChannel, protected prefix?: string) { }
    private generate(msg: string, type: typeof OutputWrapper.OutputType[keyof typeof OutputWrapper.OutputType]) {
        const prefix = `[${type}] ${this.prefix ? ("(" + this.prefix + ")") : ''}`;
        return msg?.toString().replace(/\x1b\[[0-9;]*m/g, '')?.split('\n').map((line) => `${prefix} ${line}`).join('\n');
    }
    public info(msg: string) {
        this.outputChannel.appendLine(this.generate(msg, OutputWrapper.OutputType.INFO));
    }
    public warn(msg: string) {
        this.outputChannel.appendLine(this.generate(msg, OutputWrapper.OutputType.WARN));
    }
    public error(msg: string) {
        this.outputChannel.appendLine(this.generate(msg, OutputWrapper.OutputType.ERROR));
    }
    public success(msg: string) {
        this.outputChannel.appendLine(this.generate(msg, OutputWrapper.OutputType.SUCCESS));
    }
    public log(msg: string) {
        this.outputChannel.appendLine(this.generate(msg, OutputWrapper.OutputType.LOG));
    }
}

