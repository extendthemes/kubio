const path = require( 'path' );
const fs = require( 'fs' );

const PACKAGES_DIR = path
	.resolve( __dirname, '../../src/packages' )
	.replace( /\\/gim, '/' );

const { dependencies } = require( '../../package.json' );

Object.keys( dependencies ).forEach( async ( pack ) => {
	const folder = pack.replace( '@kubio/', '' );

	const packPackage = require( `${ PACKAGES_DIR }/${ folder }/package.json` );
	const { dependencies: _, devDependencies: _2, ...rest } = packPackage;

	fs.writeFileSync(
		`${ PACKAGES_DIR }/${ folder }/package.json`,
		JSON.stringify( rest, undefined, 4 )
	);
} );
