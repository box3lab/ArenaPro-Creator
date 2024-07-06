import { LogTest } from "../LogTest";
import { TestC } from "./TestC";

export class TestB{
   private testC = new TestC();

   public debug(){
      LogTest.Instance.log("B");
        this.testC.debug();
   }
}