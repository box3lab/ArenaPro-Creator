const {Scripts, FolderReader} = require("../dist/tools/translate");
const path = require("path");
!async function (){
    const fr = FolderReader.getInstance();
    const scripts = new Scripts({
        baseDir: path.resolve(__dirname, "./project"),
        tempDir: "./temp",
        distDir: "./dist",
        folderReader: fr
    });
    await scripts.prepare();
}();