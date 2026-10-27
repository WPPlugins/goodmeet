/**
 * Standalone build for the Get Started page.
 *
 * Deliberately its own config rather than a fifth entry in webpack.config.js.
 *
 * Two reasons. The shared config carries a BrowserSync plugin pointed at a
 * developer's local site, so running it starts a proxy server and rewrites
 * every bundle in assets/dist - a page that is self-contained has no business
 * forcing a rebuild of main.build.js to change a headline. And this
 * page shares no code with the admin app: no router, no context provider, no
 * settings state. Bundling it alongside them would only make both larger.
 *
 * Output lands beside the other bundles in assets/dist, so the enqueue path is
 * the same shape as every other bundle this plugin registers.
 *
 *   npm run build:getstarted
 */

const path = require( 'path' );
const MiniCssExtractPlugin = require( 'mini-css-extract-plugin' );
const CssMinimizerPlugin = require( 'css-minimizer-webpack-plugin' );
const TerserPlugin = require( 'terser-webpack-plugin' );

module.exports = {
	context: __dirname,
	mode: process.env.NODE_ENV === 'development' ? 'development' : 'production',
	entry: {
		getstarted: './assets/src/get-started/index.js',
	},
	output: {
		path: path.resolve( __dirname, 'assets', 'dist' ),
		filename: '[name].build.js',
	},
	resolve: {
		alias: {
			react: path.resolve( './node_modules/react' ),
			'react-dom': path.resolve( './node_modules/react-dom' ),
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
							presets: [ '@babel/preset-env', '@babel/preset-react' ],
						},
					},
				],
			},
			{
				test: /\.css$/,
				use: [ MiniCssExtractPlugin.loader, 'css-loader', 'postcss-loader' ],
			},
		],
	},
	plugins: [
		new MiniCssExtractPlugin( { filename: 'getstarted.style.css' } ),
	],
	optimization: {
		minimize: true,
		minimizer: [
			new CssMinimizerPlugin(),
			new TerserPlugin( {
				terserOptions: { format: { comments: false } },
				extractComments: false,
			} ),
		],
	},
};
