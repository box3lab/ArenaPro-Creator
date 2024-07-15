
const AppConfig = {
    extension: {
        compile: {
            typescript: {
                allowParallel: true,
            },
            requirements: ["webpack", "webpack-cli", "acorn", "terser-webpack-plugin", "typescript"],
            excludedFiles: ["GameAPI.d.ts", "ClientAPI.d.ts"],
            tscOutputDir: "javascript",
        }
    }
};

export default AppConfig;

