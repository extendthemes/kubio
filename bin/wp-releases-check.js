#!/usr/bin/env node
/**
 * Check for new WordPress releases against the local wp-env sites: the latest stable of each branch ( the
 * version-check API ) and the betas / RCs of the next branch ( probed on wordpress.org, they are not in the API ).
 *
 *   npm run env:releases [ -- --write ]
 *
 * --write points the .wp-env*.json files that pin a core zip at the newest zip of their branch; then reset the site
 * with `npm run env:reset -- <7.x> --update`. A site with "core": null runs the latest stable when it is created.
 */
const fs = require( 'fs' );
const path = require( 'path' );

const ROOT = path.resolve( __dirname, '..' );
const CONFIGS = [
	'.wp-env.json',
	'.wp-env.wp-7.0.json',
	'.wp-env.wp-7.1.json',
];
const MAX_PRERELEASE = 9;

const zipUrl = ( version ) =>
	`https://wordpress.org/wordpress-${ version }.zip`;
const exists = async ( url ) =>
	( await fetch( url, { method: 'HEAD', redirect: 'follow' } ) ).ok;
const branchOf = ( version ) =>
	version.split( /[.-]/ ).slice( 0, 2 ).join( '.' );

// the betas then the RCs then the release of a branch, the newest that is out
async function newestOfNextBranch( branch ) {
	if ( await exists( zipUrl( branch ) ) ) {
		return branch;
	}
	let newest = null;
	for ( const kind of [ 'beta', 'RC' ] ) {
		for ( let n = 1; n <= MAX_PRERELEASE; n++ ) {
			const version = `${ branch }-${ kind }${ n }`;
			if ( ! ( await exists( zipUrl( version ) ) ) ) {
				break;
			}
			newest = version;
		}
	}
	return newest;
}

( async () => {
	const { offers } = await (
		await fetch( 'https://api.wordpress.org/core/version-check/1.7/' )
	).json();
	const latestStable = offers[ 0 ].version;
	const stableByBranch = {};
	offers.forEach( ( { version } ) => {
		stableByBranch[ branchOf( version ) ] ??= version;
	} );

	const [ major, minor ] = branchOf( latestStable )
		.split( '.' )
		.map( Number );
	const nextBranch = `${ major }.${ minor + 1 }`;
	const nextNewest = await newestOfNextBranch( nextBranch );

	console.log( `Latest stable: ${ latestStable }` );
	console.log(
		`Next ( ${ nextBranch } ): ${ nextNewest || 'nothing out yet' }\n`
	);

	let outdated = 0;
	for ( const file of CONFIGS ) {
		const configPath = path.join( ROOT, file );
		if ( ! fs.existsSync( configPath ) ) {
			continue;
		}
		const config = JSON.parse( fs.readFileSync( configPath, 'utf8' ) );
		const pinned = config.core?.match( /wordpress-(.+)\.zip$/ )?.[ 1 ];
		const label = `${ file } ( :${ config.port } )`;
		if ( ! pinned ) {
			console.log(
				`${ label }: latest stable ( ${ latestStable } when created )`
			);
			continue;
		}

		const branch = branchOf( pinned );
		const newest =
			branch === nextBranch
				? nextNewest
				: stableByBranch[ branch ] || pinned;
		if ( ! newest || newest === pinned ) {
			console.log( `${ label }: ${ pinned }, up to date` );
			continue;
		}

		outdated++;
		console.log( `${ label }: ${ pinned } → ${ newest } is out` );
		if ( process.argv.includes( '--write' ) ) {
			const content = fs.readFileSync( configPath, 'utf8' );
			fs.writeFileSync(
				configPath,
				content.replace( config.core, zipUrl( newest ) )
			);
			console.log(
				`  written; then: npm run env:reset -- ${ branch } --update`
			);
		}
	}

	if ( outdated && ! process.argv.includes( '--write' ) ) {
		console.log(
			'\nnpm run env:releases -- --write to update the configs'
		);
	}
} )();
