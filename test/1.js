const { Scripts, FolderReader } = require("../dist/tools/translate");
const path = require("path");
!async function () {
    const fr = FolderReader.getInstance();
    const scripts = new Scripts({
        baseDir: path.resolve(__dirname, "./project"),
        entry: path.resolve(__dirname, "../temp/index.ts"),
        output: path.resolve(__dirname, "../temp/dist/index.js"),
        tempDir: "./temp",
        folderReader: fr,
    });
    await scripts.prepare();
    await scripts.pack();
}();