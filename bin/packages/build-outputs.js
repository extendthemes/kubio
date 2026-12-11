/**
 * The outputs of a package source file and the "is it up to date" check used to skip unchanged files.
 *
 * - js / json / html / fonts: one output per JS environment ( build-module, and build when not module only ). Up to
 *   date when every output exists and is newer than the source.
 * - scss: build-style/<name>.css. The worker returns the files the stylesheet imported ( its partials and the
 *   base-styles ), build.js saves them next to the css in <name>.deps.json. Up to date when the css is newer than the
 *   entry and every one of them.
 */
const fs = require( 'fs' );
const path = require( 'path' );

const PACKAGES_DIR = path
	.resolve( __dirname, '../../src/packages' )
	.replace( /\\/gim, '/' );

// webpack reads the packages through their "module" field ( build-module ), so the dev builds only compile that
// output; the production build ( and KUBIO_BUILD_ALL_FORMATS=1 ) also compiles the commonjs one ( build )
const getJsEnvironments = ( env ) =>
	env.dev && ! process.env.KUBIO_BUILD_ALL_FORMATS
		? { module: 'build-module' }
		: { main: 'build', module: 'build-module' };

function getPackageName( file ) {
	return path.relative( PACKAGES_DIR, file ).split( path.sep )[ 0 ];
}

// the script sources Babel compiles: .jsx / .ts / .tsx come out as .js ( the forked block-editor follows upstream's
// file names ); .d.ts files hold only types and have no output
const SCRIPT_SOURCE = /\.(jsx?|tsx?)$/;
const isTypeDeclaration = ( file ) => /\.d\.ts$/.test( file );

function getBuildPath( file, buildFolder ) {
	const pkgName = getPackageName( file );
	const pkgSrcPath = path.resolve( PACKAGES_DIR, pkgName, 'src' );
	const pkgBuildPath = path.resolve( PACKAGES_DIR, pkgName, buildFolder );
	return path.resolve(
		pkgBuildPath,
		path.relative( pkgSrcPath, file ).replace( SCRIPT_SOURCE, '.js' )
	);
}

const getStyleOutput = ( file ) =>
	getBuildPath( file.replace( /\.scss$/, '.css' ), 'build-style' );

const getStyleDepsFile = ( file ) =>
	getStyleOutput( file ).replace( /\.css$/, '.deps.json' );

const mtime = ( file ) => {
	try {
		return fs.statSync( file ).mtimeMs;
	} catch ( e ) {
		return null;
	}
};

function isUpToDate( file, env ) {
	const sourceTime = mtime( file );
	if ( sourceTime === null ) {
		return false;
	}

	if ( file.endsWith( '.scss' ) ) {
		const outputTime = mtime( getStyleOutput( file ) );
		if ( outputTime === null ) {
			return false;
		}
		let deps;
		try {
			deps = JSON.parse( fs.readFileSync( getStyleDepsFile( file ) ) );
		} catch ( e ) {
			return false;
		}
		return [ file, ...deps ].every( ( dep ) => {
			const depTime = mtime( dep );
			return depTime !== null && depTime <= outputTime;
		} );
	}

	return Object.values( getJsEnvironments( env ) ).every( ( buildDir ) => {
		const outputTime = mtime( getBuildPath( file, buildDir ) );
		return outputTime !== null && outputTime >= sourceTime;
	} );
}

module.exports = {
	PACKAGES_DIR,
	getJsEnvironments,
	getPackageName,
	getBuildPath,
	isTypeDeclaration,
	getStyleOutput,
	getStyleDepsFile,
	isUpToDate,
};
