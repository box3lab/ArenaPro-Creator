import path from 'path';

type WebpackConfig = import('webpack').Configuration;

export function getWebpackConfig(
    { entry, dist, filename, mode }: 
    { entry: string, dist: string, filename: string, mode?: "none" | "development" | "production" }
): WebpackConfig {
    return {
        target: "node",
        mode: mode || "none",
        entry,
        output: {
            path: dist,
            filename,
            libraryTarget: "commonjs2"
        },
        resolve: {
            extensions: [".ts", ".js"]
        },
        module: {
            rules: [
                {
                    test: /\.ts$/,
                    exclude: /node_modules/,
                    use: "ts-loader"
                }
            ]
        },
    };
}
