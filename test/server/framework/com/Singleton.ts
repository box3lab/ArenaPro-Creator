/**
 * 继承单例方法
 */
export function Singleton<T>() {

    class Singleton {

        private static _instance: Singleton | null = null;

        /** 构造函数 */
        protected constructor() { }

        /** 释放单例 */
        public static release() {
            if (Singleton._instance) {
                //@ts-ignore
                if (Singleton._instance.onRelease && typeof (Singleton._instance.onRelease) == "function") {
                    //@ts-ignore
                    Singleton._instance.onRelease();
                }
            }
            Singleton._instance = null;
        }

        /** 获取单例 */
        public static get Instance(): T {
            if (!Singleton._instance) {
                Singleton._instance = new this();
            }
            return Singleton._instance as T;
        }
    }

    return Singleton;
}