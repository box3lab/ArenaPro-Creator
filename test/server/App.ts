import { Singleton } from "./framework/com/Singleton";
import { TestA } from "./test/TestA";

export class App extends Singleton<App>(){
    public init(){
        console.log("App init");
        let testA = new TestA();
        testA.debug();
    }
    
    public update(){
        console.log("App update!");
    }
}