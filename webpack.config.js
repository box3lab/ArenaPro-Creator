//@ts-check

'use strict';

const path = require('path');

//@ts-check
/** @typedef {import('webpack').Configuration} WebpackConfig **/

/** @type WebpackConfig */
const extensionConfig = {
  target: 'node', // VS Code extensions run in a Node.js-context 📖 -> https://webpack.js.org/configuration/node/
  mode: 'none', // this leaves the source code as close as possible to the original (when packaging we set this to 'production')

  entry: './src/extension.ts', // the entry point of this extension, 📖 -> https://webpack.js.org/configuration/entry-context/
  output: {
    // the bundle is stored in the 'dist' folder (check dao3.config.json), 📖 -> https://webpack.js.org/configuration/output/
    path: path.resolve(__dirname, 'dist'),
    filename: 'extension.js',
    libraryTarget: 'commonjs2'
  },
  externals: {
    vscode: 'commonjs vscode', // the vscode-module is created on-the-fly and must be excluded. Add other modules that cannot be webpack'ed, 📖 -> https://webpack.js.org/configuration/externals/
    // modules added here also need to be added in the .vscodeignore file
    'velocityjs': 'commonjs velocityjs',
    'tinyliquid': 'commonjs tinyliquid',
    'liquid-node': 'commonjs liquid-node',
    'jade': 'commonjs jade',
    'then-jade': 'commonjs then-jade',
    'dust': 'commonjs dust',
    'dustjs-helpers': 'commonjs dustjs-helpers',
    'dustjs-linkedin': 'commonjs dustjs-linkedin',
    'swig': 'commonjs swig',
    'swig-templates': 'commonjs swig-templates',
    'razor-tmpl': 'commonjs razor-tmpl',
    'atpl': 'commonjs atpl',
    'liquor': 'commonjs liquor',
    'twig': 'commonjs twig',
    'ejs': 'commonjs ejs',
    'eco': 'commonjs eco',
    'jazz': 'commonjs jazz',
    'jqtpl': 'commonjs jqtpl',
    'hamljs': 'commonjs hamljs',
    'hamlet': 'commonjs hamlet',
    'whiskers': 'commonjs whiskers',
    'haml-coffee': 'commonjs haml-coffee',
    'hogan.js': 'commonjs hogan.js',
    'templayed': 'commonjs templayed',
    'handlebars': 'commonjs handlebars',
    'underscore': 'commonjs underscore',
    'lodash': 'commonjs lodash',
    'walrus': 'commonjs walrus',
    'mustache': 'commonjs mustache',
    'just': 'commonjs just',
    'ect': 'commonjs ect',
    'mote': 'commonjs mote',
    'toffee': 'commonjs toffee',
    'dot': 'commonjs dot',
    'bracket-template': 'commonjs bracket-template',
    'ractive': 'commonjs ractive',
    'htmling': 'commonjs htmling',
    'babel-core': 'commonjs babel-core',
    'plates': 'commonjs plates',
    'react-dom/server': 'commonjs react-dom/server',
    'react': 'commonjs react',
    'vash': 'commonjs vash',
    'slm': 'commonjs slm',
    'marko': 'commonjs marko',
    'teacup/lib/express': 'commonjs teacup/lib/express',
    'coffee-script': 'commonjs coffee-script',
    'squirrelly': 'commonjs squirrelly',
    'twing': 'commonjs twing',
    'pug': 'commonjs pug',
    'then-pug': 'commonjs then-pug',
    'qejs': 'commonjs qejs',
    'nunjucks': 'commonjs nunjucks',
    'arc-templates/dist/es5': 'commonjs arc-templates/dist/es5'
  },
  resolve: {
    // support reading TypeScript and JavaScript files, 📖 -> https://github.com/TypeStrong/ts-loader
    extensions: ['.ts', '.js'],
    alias: {
      '@ap': path.resolve(__dirname, 'src'),
    }
  },

  module: {
    rules: [
      {
        test: /\.ts$/,
        exclude: /node_modules/,
        use: [
          {
            loader: 'ts-loader'
          }
        ]
      }
    ]
  },
  devtool: 'nosources-source-map',
  infrastructureLogging: {
    level: "log", // enables logging required for problem matchers
  },
};
module.exports = [extensionConfig];