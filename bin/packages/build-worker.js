const { promisify } = require( 'util' );
const fs = require( 'fs' );
const path = require( 'path' );
const babel = require( '@babel/core' );
const makeDir = require( 'make-dir' );
const sass = require( 'sass' );
const postcss = require( 'postcss' );
const nodeModuleImporter = require( 'node-sass-package-importer' );
const magicImporter = require( 'node-sass-magic-importer/dist/toolbox' );
const conditionalLoader = require( './conditional-loader' );
const kubioEnv = require( './env' );

const getBabelConfig = require( './get-babel-config' );
const {
	getJsEnvironments,
	getBuildPath,
	isTypeDeclaration,
} = require( './build-outputs' );
const crypto = require( 'crypto' );

// babel cache ( node_modules/.cache/kubio-babel ): the compiled code of a file is reused when the processed source,
// the environment, the babel options and the build scripts are the same ( e.g. after clean:packages or when switching
// between the free and the pro build ). `npm run clean` ( clean:cache ) drops it
const BABEL_CACHE_DIR = path.resolve(
	__dirname,
	'../../node_modules/.cache/kubio-babel'
);
const BUILD_SCRIPTS_HASH = crypto
	.createHash( 'md5' )
	.update(
		[ __filename, './get-babel-config.js', '../../babel.config.js' ]
			.map( ( name ) => {
				try {
					return fs.readFileSync( path.resolve( __dirname, name ) );
				} catch ( e ) {
					return '';
				}
			} )
			.join( '|' )
	)
	.update( require( '@babel/core/package.json' ).version )
	.digest( 'hex' );

// babel inlines the JSON a file imports ( e.g. woocommerce-styles style-types.json ): their content is part of the
// cache key, or a changed JSON kept the old code in the files importing it, a restart included
const getImportedJsonContents = ( content, filename ) => {
	const jsonImport =
		/(?:\bfrom\s*|\brequire\(\s*)['"](\.{1,2}\/[^'"]+\.json)['"]/g;
	const contents = [];
	let match;
	while ( ( match = jsonImport.exec( content ) ) ) {
		try {
			contents.push(
				fs.readFileSync(
					path.resolve( path.dirname( filename ), match[ 1 ] )
				)
			);
		} catch ( e ) {
			contents.push( match[ 1 ] );
		}
	}
	return contents.join( '|' );
};

const transformWithCache = async ( content, babelOptions, environment ) => {
	const key = crypto
		.createHash( 'md5' )
		.update( BUILD_SCRIPTS_HASH )
		.update( environment )
		.update( babelOptions.filename )
		.update( JSON.stringify( babelOptions ) )
		.update( content )
		.update( getImportedJsonContents( content, babelOptions.filename ) )
		.digest( 'hex' );
	const cacheFile = path.join( BABEL_CACHE_DIR, key + '.json' );
	try {
		return JSON.parse( await readFile( cacheFile, 'utf8' ) );
	} catch ( e ) {}

	const transformed = await babel.transformAsync( content, babelOptions );
	const result = { code: transformed.code, map: transformed.map };
	try {
		await mkdirIfNotExists( BABEL_CACHE_DIR );
		await writeFile( cacheFile, JSON.stringify( result ) );
	} catch ( e ) {}
	return result;
};
const comments = require( 'postcss-discard-comments' );

const PACKAGES_DIR = path.resolve( __dirname, '../../src/packages' );

// build-module only in dev, build-module and build in production ( see build-outputs.js )
const JS_ENVIRONMENTS = getJsEnvironments( kubioEnv );

const readFile = promisify( fs.readFile );

const writeFile = promisify( fs.writeFile );

const copyFile = promisify( fs.copyFile );

const mkdirIfNotExists = ( toCreate ) => {
	return new Promise( ( resolve ) => {
		const pathExists = fs.existsSync( toCreate );
		if ( ! pathExists ) {
			fs.mkdirSync( toCreate, { recursive: true } );
		}
		resolve();
	} );
};

const renderSass = promisify( sass.render );

function getPackageName( file ) {
	return path.relative( PACKAGES_DIR, file ).split( path.sep )[ 0 ];
}

const packageImporter = ( url ) => {
	const matchPackageUrl = /^~@kubio/gim;
	if ( ! url.match( matchPackageUrl ) ) {
		return null;
	}
	const cleanedUrl = url.replace(
		matchPackageUrl,
		path.resolve( PACKAGES_DIR )
	);

	const file = magicImporter.resolveUrl( cleanedUrl, [
		'.scss',
		'.sass',
		'.css',
	] );

	if ( ! file ) {
		return null;
	}
	if ( /\.css$/.test( file ) ) {
		return { contents: fs.readFileSync( file, 'utf-8' ) };
	}
	return { file: file.replace( /\.css$/, `` ) };
};

const BUILD_TASK_BY_EXTENSION = {
	async '.scss'( file ) {
		const outputFile = getBuildPath(
			file.replace( '.scss', '.css' ),
			'build-style'
		);
		const outputFileRTL = getBuildPath(
			file.replace( '.scss', '-rtl.css' ),
			'build-style'
		);

		const [ , contents ] = await Promise.all( [
			makeDir( path.dirname( outputFile ) ),
			readFile( file, 'utf8' ),
		] );

		const scssContent = conditionalLoader(
			contents,
			// IS_BUILDING_KUBIO_THEME is used when building a kubio exported theme to exclude some js functionalities
			{ IS_BUILDING_KUBIO_THEME: false, ...kubioEnv },
			( msg ) => {
				console.error( msg );
			}
		);

		const pkgName = getPackageName( file );

		const sourceMapRoot = `./../../src/packages/${ pkgName }/src/`;
		const builtSass = await renderSass( {
			file,
			importer: [ packageImporter, nodeModuleImporter() ],
			// node_modules: the @wordpress packages' own SCSS loads base-styles with @use "@wordpress/base-styles/…", which
			// sass resolves from its load paths ( the importers above only serve @import )
			includePaths: [
				path.join( PACKAGES_DIR, 'base-styles' ),
				path.resolve( __dirname, '../../node_modules' ),
			],
			data:
				'@use "sass:math";' +
				[ 'wordpress-imports', 'variables', 'bem', 'mixins' ]
					// Editor styles should be excluded from the default CSS vars output.
					.map( ( imported ) => `@import "${ imported }";` )
					.join( ' ' ) +
				scssContent,
			outFile: path.resolve( PACKAGES_DIR, pkgName, 'src', 'style.css' ),
			sourceMap: kubioEnv.dev,
			sourceMapEmbed: kubioEnv.dev,
			sourceMapRoot,
		} );

		const result = await postcss(
			require( '@wordpress/postcss-plugins-preset' ).concat( [
				comments( { removeAll: true } ),
			] )
		).process( builtSass.css, {
			from: 'src/app.css',
			to: 'dest/app.css',
		} );

		const resultRTL = await postcss( [ require( 'rtlcss' )() ] ).process(
			result.css,
			{
				from: 'src/app.css',
				to: 'dest/app.css',
			}
		);

		await Promise.all( [
			writeFile( outputFile, result.css ),
			writeFile( outputFileRTL, resultRTL.css ),
		] );

		// the files sass imported, so an incremental build knows when the stylesheet is out of date
		return { includedFiles: builtSass.stats?.includedFiles || [] };
	},

	async '.js'( file ) {
		for ( const [ environment, buildDir ] of Object.entries(
			JS_ENVIRONMENTS
		) ) {
			const destPath = getBuildPath( file, buildDir );
			let babelOptions = getBabelConfig(
				environment,
				file.replace( PACKAGES_DIR, '@kubio' )
			);

			babelOptions = {
				...babelOptions,
				filename: file,
			};

			if ( ! kubioEnv.dev ) {
				babelOptions = {
					...babelOptions,
					sourceMaps: false,
				};
			}

			let content = fs.readFileSync( file, 'utf-8' );
			content = conditionalLoader(
				content,
				// IS_BUILDING_KUBIO_THEME is used when building a kubio exported theme to exclude some js functionalities
				{ IS_BUILDING_KUBIO_THEME: false, ...kubioEnv },
				( msg ) => {
					console.error( msg );
				}
			);

			const [ , transformed ] = await Promise.all( [
				makeDir( path.dirname( destPath ) ),
				transformWithCache( content, babelOptions, environment ),
			] );

			await Promise.all(
				[
					kubioEnv.dev
						? writeFile(
								destPath + '.map',
								JSON.stringify( transformed.map )
						  )
						: null,
					writeFile(
						destPath,
						! kubioEnv.dev
							? transformed.code
							: transformed.code +
									'\n//# sourceMappingURL=' +
									path.basename( destPath ) +
									'.map'
					),
				].filter( Boolean )
			);
		}
	},

	async '.json'( file ) {
		for ( const [ , buildDir ] of Object.entries( JS_ENVIRONMENTS ) ) {
			const destPath = getBuildPath( file, buildDir );
			await Promise.all( [
				mkdirIfNotExists( path.dirname( destPath ) ),
				copyFile( file, destPath ),
			] );
		}
	},

	async '.html'( file ) {
		for ( const [ , buildDir ] of Object.entries( JS_ENVIRONMENTS ) ) {
			const destPath = getBuildPath( file, buildDir );
			await Promise.all( [
				mkdirIfNotExists( path.dirname( destPath ) ),
				copyFile( file, destPath ),
			] );
		}
	},

	async '.ttf'( file ) {
		for ( const [ , buildDir ] of Object.entries( JS_ENVIRONMENTS ) ) {
			const destPath = getBuildPath( file, buildDir );
			await Promise.all( [
				mkdirIfNotExists( path.dirname( destPath ) ),
				copyFile( file, destPath ),
			] );
		}
	},
	async '.woff'( file ) {
		for ( const [ , buildDir ] of Object.entries( JS_ENVIRONMENTS ) ) {
			const destPath = getBuildPath( file, buildDir );
			await Promise.all( [
				mkdirIfNotExists( path.dirname( destPath ) ),
				copyFile( file, destPath ),
			] );
		}
	},
};

// .jsx / .ts / .tsx compile like .js ( Babel strips the types, the output is .js ), .d.ts files have no output
BUILD_TASK_BY_EXTENSION[ '.jsx' ] = BUILD_TASK_BY_EXTENSION[ '.js' ];
BUILD_TASK_BY_EXTENSION[ '.ts' ] = BUILD_TASK_BY_EXTENSION[ '.js' ];
BUILD_TASK_BY_EXTENSION[ '.tsx' ] = BUILD_TASK_BY_EXTENSION[ '.js' ];

module.exports = async ( file, callback ) => {
	const extension = path.extname( file );
	const task = isTypeDeclaration( file )
		? null
		: BUILD_TASK_BY_EXTENSION[ extension ];

	if ( ! task ) {
		callback( null );
		return;
	}

	try {
		const result = await task( file );
		callback( null, result );
	} catch ( error ) {
		callback( error );
	}
};
