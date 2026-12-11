const fs = require( 'fs' );
const { spawn } = require( 'child_process' );
const path = require( 'path' );
const chalk = require( 'chalk' );
const { sync: resolveBin } = require( 'resolve-bin' );
const chokidar = require( 'chokidar' );
const _ = require( 'lodash' );

const getPackages = require( './get-packages' );
const {
	PACKAGES_DIR,
	getStyleDepsFile,
	getBuildPath,
	isTypeDeclaration,
} = require( './build-outputs' );
const { worker } = require( './worker' );
const glob = require( 'fast-glob' );
const { logStep, logMessage, logInfo, logError } = require( './logging' );

const isSourceFile = ( filename ) => {
	return (
		! [
			/\/(benchmark|__mocks__|__tests__|test|storybook|stories)\/.+.(js|jsx|ts|tsx)$/,
			/.\.(spec|test)\.(js|jsx|ts|tsx)$/,
		].some( ( regex ) => regex.test( filename ) ) &&
		! isTypeDeclaration( filename ) &&
		/.\.(js|jsx|ts|tsx|json|scss|html)$/.test( filename )
	);
};

const getJSFiles = ( files ) => {
	return files.filter( ( file ) => file.match( /\.(js|jsx|ts|tsx)$/ ) );
};

const eslintCheck = ( files ) => {
	return new Promise( ( resolve ) => {
		const proc = spawn(
			'node',
			[
				resolveBin( 'eslint' ),
				'-c',
				path.resolve( __dirname, 'watch.eslint.js' ),
				...files,
			],
			{
				stdio: [ 0, 1, 2 ],
			}
		);

		proc.stdout = process.stdout;
		proc.stderr = process.stderr;

		proc.on( 'close', ( code ) => {
			if ( parseInt( code ) === 0 ) {
				resolve();
			} else {
				resolve();
			}
		} );
	} );
};

let isBuilding = false;
let filesToBuild = [];

const buildFiles = async ( files ) => {
	return new Promise( ( resolve, reject ) => {
		let builtFiles = 0;

		files.forEach( ( file ) =>
			worker( file, ( error, result ) => {
				// the files the stylesheet imported, so the next incremental build ( npm start ) knows when it changes
				if (
					! error &&
					file.endsWith( '.scss' ) &&
					result?.includedFiles
				) {
					try {
						fs.writeFileSync(
							getStyleDepsFile( file ),
							JSON.stringify(
								result.includedFiles.filter(
									( included ) => included !== file
								)
							)
						);
					} catch ( e ) {}
				}

				builtFiles++;

				if ( builtFiles === files.length ) {
					resolve();
				}

				if ( error ) {
					logError( 'Build worker error', error );
					reject();
				}
			} )
		);
	} );
};

const chunkFiles = 20;
const build = async () => {
	if ( isBuilding ) {
		setTimeout( build, 1000 );
		return;
	}

	const files = filesToBuild;

	if ( files.length ) {
		isBuilding = true;

		filesToBuild = [];
		const jsFiles = getJSFiles( files );
		const chunks = Math.ceil( files.length / chunkFiles );
		const startTime = Date.now();
		const builtLabel =
			files.length === 1
				? path.relative( PACKAGES_DIR, files[ 0 ] )
				: `${ files.length } files`;

		// eslint only reports ( it prints nothing when the files are clean ), so it runs next to the build instead of
		// before it. A change of many files ( a branch switch ) skips it
		if ( jsFiles.length && jsFiles.length <= 5 ) {
			eslintCheck( jsFiles );
		}

		let currentChunk = 0;
		while ( files.length ) {
			currentChunk++;
			const chunk = files.splice( 0, chunkFiles );
			try {
				await buildFiles( chunk );
			} catch ( e ) {
				isBuilding = false;
				logError(
					`Failed building chunk:  ${ currentChunk } / ${ chunks }`.toUpperCase(),
					chunk
				);
				return;
			}
		}

		logMessage(
			`Built ${ builtLabel } in ${ (
				( Date.now() - startTime ) /
				1000
			).toFixed( 2 ) }s`
		);
		isBuilding = false;
		// try another build - maybe new files were added to stack
		throttledBuild();
	}
};

const throttledBuild = _.throttle( build, 100 );

const rebuild = ( filename ) => {
	filename = filename.replace( /\\/gim, '/' );

	const index = filesToBuild.indexOf( filename );
	if ( index !== -1 ) {
		filesToBuild.splice( index, 1 );
	}
	filesToBuild.push( filename );

	throttledBuild();
};

const rebuildFiles = ( files ) => {
	files.forEach( ( filename ) => {
		filename = filename.replace( /\\/gim, '/' );

		const index = filesToBuild.indexOf( filename );
		if ( index !== -1 ) {
			filesToBuild.splice( index, 1 );
		}
		filesToBuild.push( filename );
	} );

	throttledBuild();
};

// One-liner for current directory

const packages = getPackages();

// the shared styles ( variables and mixins imported by every package stylesheet ) are at the base-styles root, not in
// a src folder
const BASE_STYLES_DIR = packages.find(
	( p ) => path.basename( p ) === 'base-styles'
);

const watchPaths = packages
	.map( ( p ) => path.resolve( p, 'src' ) )
	.filter( ( p ) => fs.existsSync( p ) )
	.concat( BASE_STYLES_DIR ? [ BASE_STYLES_DIR ] : [] );

// the entry stylesheets ( not the partials ) at the src root of every package
const getAllPackagesStyleEntries = () =>
	packages
		.map( ( p ) => path.resolve( p, 'src' ) )
		.filter( ( src ) => fs.existsSync( src ) )
		.flatMap( ( src ) =>
			fs
				.readdirSync( src )
				.filter(
					( f ) =>
						/\.(sc|sa|c)ss$/.test( f ) && f.indexOf( '_' ) !== 0
				)
				.map( ( f ) => `${ src }${ path.sep }${ f }` )
		);

const onFileChange = async ( filePath ) => {
	if ( ! isSourceFile( filePath ) ) {
		return;
	}

	// a base-styles change ( a variable or a mixin ) changes the output of every package stylesheet
	if (
		BASE_STYLES_DIR &&
		filePath.startsWith( BASE_STYLES_DIR ) &&
		filePath.match( /\.(sc|sa|c)ss$/ )
	) {
		logInfo(
			'Base styles change detected. Prepare all packages styles rebuild.'
		);
		rebuildFiles( getAllPackagesStyleEntries() );
		return;
	}

	if ( BASE_STYLES_DIR && filePath.startsWith( BASE_STYLES_DIR ) ) {
		return;
	}
	const packageSrc = filePath
		.replace( /packages(.*)src(.*)/gim, 'packages$1src' )
		.replace( /\\/gim, '/' );

	if ( filePath.match( /\.json$/ ) ) {
		logInfo(
			'JSON File Change detected. Prepare package js files rebuild.'
		);
		const files = await glob(
			[
				`${ packageSrc }/**/*.{js,jsx,ts,tsx}`,
				`${ packageSrc }/**/*.json`,
			],
			{
				ignore: [
					`**/benchmark/**`,
					`**/{__mocks__,__tests__,test}/**`,
					`**/{storybook,stories}/**`,
					`**/package.json`,
					`**/package-lock.json`,
					`**/*.d.ts`,
				],
				onlyFiles: true,
			}
		);
		rebuildFiles( files );
	} else if ( filePath.match( /\.(sc|sa|c)ss$/ ) ) {
		logInfo( 'SCSS File Change detected. Prepare package styles rebuild.' );
		const sassFiles = fs
			.readdirSync( packageSrc )
			.filter(
				( f ) =>
					/\.(sc|sa|c)ss$/.test( f ) &&
					path.basename( f ).indexOf( '_' ) !== 0
			)
			.map( ( f ) => `${ packageSrc }${ path.sep }${ f }` );
		rebuildFiles( sassFiles );
	} else {
		rebuild( filePath );
	}
};

const onFileRemoved = ( filePath ) => {
	console.log( chalk.green( '-> Removed: ' ), filePath );

	// the outputs of every JS environment ( a .ts / .tsx / .jsx source has a .js output ) and their source maps
	const outputs = [ 'build', 'build-module' ].flatMap( ( buildDir ) => {
		const buildFile = getBuildPath( filePath, buildDir );
		return [ buildFile, buildFile + '.map' ];
	} );

	outputs.forEach( ( buildFile ) => {
		try {
			if ( fs.existsSync( buildFile ) ) {
				fs.unlinkSync( buildFile );
				logMessage( `Built file deleted: ${ buildFile }` );
			}
		} catch ( e ) {
			logError( `Built file delete failed: ${ buildFile }` );
		}
	} );
};

logStep( 'Start watcher' );
chokidar
	.watch( watchPaths, {
		interval: 100,
		ignoreInitial: true,
		awaitWriteFinish: {
			stabilityThreshold: 300,
			pollInterval: 100,
		},
	} )
	.on( 'add', onFileChange )
	.on( 'change', onFileChange )
	.on( 'unlink', onFileRemoved );
