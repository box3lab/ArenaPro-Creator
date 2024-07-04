import { Singleton } from "./framework/com/Singleton";

export class LogTest extends Singleton<LogTest>(){
    public log(str:string){
        console.log(str);
    }
}