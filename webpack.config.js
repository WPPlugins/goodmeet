const path = require('path');
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const BrowserSyncPlugin = require("browser-sync-webpack-plugin");

module.exports = {
  context: __dirname,
  mode: process.env.NODE_ENV === 'production' ? 'production' : 'development',
  entry: {
    main: './assets/src/index.js',  // Renamed main to main
    block: './assets/src/block/block.js',
    frontend: './assets/src/frontend.js',  // Renamed frontend_main to frontend
  },
  output: {
    path: path.resolve(__dirname, 'assets', 'dist'),
    filename: '[name].build.js',  // Using [name] placeholder to generate different filenames
  },
  resolve: {
    alias: {
      react: path.resolve('./node_modules/react'),
      'react-dom': path.resolve('./node_modules/react-dom'),
    },
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: [
          {
            loader: 'babel-loader',
            options: {
              presets: ['@babel/preset-env', '@babel/preset-react'],
            },
          },
        ],
      },
      {
        test: /\.css$/,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader',
          'postcss-loader', // Added PostCSS loader
        ],
      },
      {
        test: /\.(sa|sc)ss$/,
        exclude: /node_modules/,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader',
          'postcss-loader', // Added PostCSS loader
          'sass-loader',
        ],
      },
      {
        test: /\.(png|jpg|gif|svg)$/,
        use: [
          {
            loader: 'file-loader',
            options: {
              name: '[path][name].[ext]',
            },
          },
        ],
      },
    ],
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: ({ chunk }) => {
        if (chunk.name === 'frontend') {
          return 'frontend.build.css';
        }
        if (chunk.name === 'main') {
          return 'main.build.css';
        }
        if (chunk.name === 'block') {
          return 'block.build.css';
        }
        return '[name].style.css';
      },
    }),
    new BrowserSyncPlugin(
      {
        host: "localhost",
        port: 4040,
        proxy: "http://testone.local/wp-admin/",
        files: ["./**/*.php", "./assets/dist/**/*.js", "./assets/dist/**/*.css"],
        injectChanges: true,
        reloadDelay: 300,
      }
    ),
  ],
  optimization: {
    minimize: true,
    minimizer: [
      new CssMinimizerPlugin(),
      new TerserPlugin({
        terserOptions: {
          format: {
            comments: false,
          },
        },
        extractComments: false,
      }),
    ],
  },
};
