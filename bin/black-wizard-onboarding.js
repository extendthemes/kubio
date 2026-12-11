#!/usr/bin/env node
/**
 * Open the AI onboarding ( the black wizard ) on the local wp-env site, the way a new site gets it: a fresh hash in the
 * `black_wizard_onboarding_hash` flag and the Kubio editor opened with `&black-wizard-onboarding=<hash>`. Saving any
 * post deletes the flag, so a used link needs a new run.
 *
 * It still needs what the PHP side checks: the onboarding enabled ( the `kubio/is_black_wizard_onboarding_enabled`
 * filter, e.g. a Kubio theme with AI ), and in the editor the AI on and the theme AI structure.
 *
 * Usage: npm run onboarding [ -- --post=<id> ] [ -- --no-open ]
 *   --post     the page to open ( default: the front page )
 *   --no-open  only print the link
 */
const { spawnSync } = require( 'child_process' );
const crypto = require( 'crypto' );
const { resolve } = require( 'path' );

const args = process.argv.slice( 2 );
const argValue = ( name ) => {
	const found = args.find( ( arg ) => arg.startsWith( `--${ name }=` ) );
	return found ? found.split( '=' )[ 1 ] : null;
};

const wp = ( ...wpArgs ) => {
	const result = spawnSync(
		'npx',
		[
			'wp-env',
			'run',
			'cli',
			'--config=.wp-env.json',
			'--env-cwd=wp-content/plugins/kubio',
			'wp',
			...wpArgs,
		],
		{
			cwd: resolve( __dirname, '..' ),
			encoding: 'utf8',
			shell: process.platform === 'win32',
		}
	);

	if ( result.status !== 0 ) {
		// eslint-disable-next-line no-console
		console.error(
			`wp ${ wpArgs.join( ' ' ) } failed ( is wp-env running? )\n${
				result.stderr || result.stdout
			}`
		);
		process.exit( 1 );
	}

	// the wp-env lines ( "ℹ Starting …", "✔ Ran …" ) around the command output
	return result.stdout
		.split( '\n' )
		.filter( ( line ) => line.trim() && ! /^[ℹ✔✖]/.test( line.trim() ) )
		.join( '\n' )
		.trim();
};

const enabled = wp(
	'eval',
	'echo apply_filters( "kubio/is_black_wizard_onboarding_enabled", false ) ? "on" : "off";'
);
if ( enabled !== 'on' ) {
	// eslint-disable-next-line no-console
	console.warn(
		'The onboarding is off on this site ( kubio/is_black_wizard_onboarding_enabled ): the link will not open it.'
	);
}

const postId = argValue( 'post' ) || wp( 'option', 'get', 'page_on_front' );
if ( ! postId || postId === '0' ) {
	// eslint-disable-next-line no-console
	console.error(
		'No front page ( show_on_front is posts ): pass a page with --post=<id>.'
	);
	process.exit( 1 );
}

const hash = crypto.randomBytes( 16 ).toString( 'hex' );
wp(
	'eval',
	`Kubio\\Flags::set( "black_wizard_onboarding_hash", "${ hash }" );`
);

const siteUrl = wp( 'option', 'get', 'siteurl' ).replace( /\/$/, '' );
const url = `${ siteUrl }/wp-admin/admin.php?page=kubio&postId=${ postId }&postType=page&black-wizard-onboarding=${ hash }`;

// eslint-disable-next-line no-console
console.log( url );

if ( ! args.includes( '--no-open' ) ) {
	const [ command, ...commandArgs ] = {
		darwin: [ 'open', url ],
		win32: [ 'cmd', '/c', 'start', '', url ],
	}[ process.platform ] || [ 'xdg-open', url ];
	spawnSync( command, commandArgs, { stdio: 'ignore' } );
}
