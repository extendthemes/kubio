/**
 * External dependencies
 */
const path = require( 'path' );
const glob = require( 'fast-glob' );
const ProgressBar = require( 'progress' );
const Minimist = require( 'minimist' );
const { worker, workerFarm } = require( './worker' );
const kubioEnv = require( './env' );
const { logMessage } = require( './logging' );
const fs = require( 'fs' );
const crypto = require( 'crypto' );
const { isUpToDate, getStyleDepsFile } = require( './build-outputs' );

logMessage( 'Compiling ' + ( kubioEnv.free ? 'FREE' : 'PRO' + ' version' ) );
logMessage( 'Compiling internals: ' + ( kubioEnv.internal ? 'YES' : 'NO' ) );
logMessage( 'Compiling dev: ' + ( kubioEnv.dev ? 'YES' : 'NO' ) );

const argv = Minimist( process.argv.slice( 2 ) );
const files = argv._;
// files passed on the command line ( a partial build ); a full build pushes the files it finds into `files` later
const hasExplicitFiles = files.length > 0;

// incremental builds: a full build skips the files whose outputs are newer than their sources. A stamp with the build
// settings ( free / pro / internal / dev ) and the build scripts forces a full build when one of them changes; --force
// ( or a missing stamp, e.g. after `npm run clean` ) does too
const STAMP_FILE = path.resolve(
	__dirname,
	'../../node_modules/.cache/kubio-packages-build.json'
);
const buildStamp = crypto
	.createHash( 'md5' )
	.update(
		JSON.stringify( {
			env: [ 'free', 'pro', 'internal', 'dev', 'NODE_ENV' ].map(
				( key ) => kubioEnv[ key ]
			),
			allFormats: !! process.env.KUBIO_BUILD_ALL_FORMATS,
		} )
	)
	.update(
		[
			'build-worker.js',
			'build-outputs.js',
			'get-babel-config.js',
			'conditional-loader.js',
			'../../babel.config.js',
		]
			.map( ( name ) => {
				try {
					return fs.readFileSync( path.resolve( __dirname, name ) );
				} catch ( e ) {
					return '';
				}
			} )
			.join( '|' )
	)
	.digest( 'hex' );
const readStamp = () => {
	try {
		return JSON.parse( fs.readFileSync( STAMP_FILE ) ).stamp;
	} catch ( e ) {
		return null;
	}
};
const incremental =
	! argv.force && ! hasExplicitFiles && readStamp() === buildStamp;
const skipDecisions = new Map();
const shouldBuild = ( file ) => {
	if ( ! incremental ) {
		return true;
	}
	if ( ! skipDecisions.has( file ) ) {
		skipDecisions.set( file, ! isUpToDate( file, kubioEnv ) );
	}
	return skipDecisions.get( file );
};
let skipped = 0;

const PACKAGES_DIR = path
	.resolve( __dirname, '../../src/packages' )
	.replace( /\\/gim, '/' );

// built files whose source is gone ( removed or renamed by a branch switch while the watcher was not running ) are
// deleted before a full build: webpack would still resolve imports to them, e.g. an old toolbar.js left next to a new
// toolbar/index.js wins over the folder
const SOURCE_EXTENSIONS = [ '.js', '.jsx', '.ts', '.tsx' ];
const removeOrphanOutputs = () => {
	let removed = 0;
	const outputs = glob.sync( [
		`${ PACKAGES_DIR }/*/build/**/*.js`,
		`${ PACKAGES_DIR }/*/build-module/**/*.js`,
	] );
	for ( const output of outputs ) {
		const [ , pkg, relative ] =
			output.match(
				/\/packages\/([^/]+)\/build(?:-module)?\/(.+)\.js$/
			) || [];
		const srcDir = pkg && path.join( PACKAGES_DIR, pkg, 'src' );
		// a package without sources ships its built files as they are
		if ( ! srcDir || ! fs.existsSync( srcDir ) ) {
			continue;
		}
		const source = path.join( srcDir, relative );
		if (
			SOURCE_EXTENSIONS.some( ( ext ) => fs.existsSync( source + ext ) )
		) {
			continue;
		}
		fs.rmSync( output, { force: true } );
		fs.rmSync( output + '.map', { force: true } );
		removed++;
	}
	if ( removed ) {
		logMessage( `Removed ${ removed } built files whose source is gone` );
	}
};

if ( ! hasExplicitFiles ) {
	removeOrphanOutputs();
}

let onFileComplete = () => {};

let stream;

if ( files.length ) {
	const fixedPaths = files.map( ( file ) => file.replace( /\\/gim, '/' ) );
	stream = glob.stream( fixedPaths, {
		ignore: [
			`**/benchmark/**`,
			`**/{__mocks__,__tests__,test}/**`,
			`**/{storybook,stories}/**`,
			`**/package.json`,
			`**/package-lock.json`,
		],
		onlyFiles: true,
	} );
} else {
	const bar = new ProgressBar( 'Build Progress: [:bar] :percent ☕   ', {
		width: 30,
		incomplete: ' ',
		total: 1,
	} );

	bar.tick( 0 );

	const packageToBuild = '*';

	stream = glob.stream(
		[
			`${ PACKAGES_DIR }/${ packageToBuild }/src/**/*.{js,jsx,ts,tsx}`,
			`${ PACKAGES_DIR }/${ packageToBuild }/src/*.scss`,
			`${ PACKAGES_DIR }/${ packageToBuild }/src/**/*.json`,
			`${ PACKAGES_DIR }/${ packageToBuild }/src/**/*.html`,
			`${ PACKAGES_DIR }/${ packageToBuild }/src/**/*.ttf`,
			`${ PACKAGES_DIR }/${ packageToBuild }/src/**/*.woff`,
		],
		{
			ignore: [
				`**/benchmark/**`,
				`**/{__mocks__,__tests__,test}/**`,
				`**/{storybook,stories}/**`,
				`**/package.json`,
				`**/package-lock.json`,
				`**/*.d.ts`, // types only
				`**/\\_*.scss`, // ignore scss partials
			],
			onlyFiles: true,
		}
	);

	stream.pause().on( 'data', ( file ) => {
		if ( ! shouldBuild( file ) ) {
			skipped++;
			return;
		}
		bar.total = files.push( file );
	} );

	onFileComplete = () => {
		bar.tick();
	};
}

let ended = false,
	complete = 0;

const startTime = Date.now();

const finish = () => {
	workerFarm.end( worker );
	const seconds = ( ( Date.now() - startTime ) / 1000 ).toFixed( 1 );
	if ( ! process.exitCode && ! files.length ) {
		logMessage(
			`Nothing to build, every package output is up to date ( ${ seconds }s )`
		);
	} else if ( incremental ) {
		logMessage(
			`Built ${ files.length } changed files, ${ skipped } up to date ( ${ seconds }s )`
		);
	}
	// a full build that succeeded makes the next ones incremental
	if ( ! process.exitCode && ! hasExplicitFiles ) {
		fs.mkdirSync( path.dirname( STAMP_FILE ), { recursive: true } );
		fs.writeFileSync( STAMP_FILE, JSON.stringify( { stamp: buildStamp } ) );
	}
};

stream
	.on( 'data', ( file ) => {
		if ( ! shouldBuild( file ) ) {
			return;
		}
		worker( file, ( error, result ) => {
			onFileComplete();

			// the files the stylesheet imported, for the next incremental build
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

			if ( error ) {
				// If an error occurs, the process can't be ended immediately since
				// other workers are likely pending. Optimally, it would end at the
				// earliest opportunity (after the current round of workers has had
				// the chance to complete), but this is not made directly possible
				// through `worker-farm`. Instead, ensure at least that when the
				// process does exit, it exits with a non-zero code to reflect the
				// fact that an error had occurred.
				process.exitCode = 1;

				console.error( error );
			}

			complete++;
			if ( ended && complete === files.length ) {
				finish();
			}
		} );
	} )
	.on( 'end', () => {
		ended = true;
		// nothing was sent to the workers ( or they already finished )
		if ( complete === files.length ) {
			finish();
		}
	} )
	.resume();
