import { LogTest } from "../LogTest";
import { TestB } from "./TestB";

export class TestA{
    private testB = new TestB();

   public debug(){
        LogTest.Instance.log("A");
        this.testB.debug();
   }
}