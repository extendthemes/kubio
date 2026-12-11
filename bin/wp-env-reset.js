#!/usr/bin/env node
/**
 * Reset a local wp-env site to the test state: a fresh database, the Kubio theme then the plugin ( activated by
 * WP-CLI, so the theme's globals and templates are imported ), a demo site, then the two test pages of
 * .claude/test-pages ( after the demo: its import replaces the pages ).
 *
 *   npm run env:reset -- [ 7.2 | 7.1 | 7.0 ] [ --design accounting-free ] [ --no-pages ] [ --update ]
 *
 * --update downloads the core zip of the config again ( after bin/wp-releases-check.js --write ).
 *
 * 7.2 is the repo's own site ( .wp-env.json ), 7.0 / 7.1 the .wp-env.wp-7.x.json variants. The site is started first
 * when it is down. The test pages keep their ids ( Core blocks test 667, Kubio UI test 668 ), the demo's front page is 5.
 */
const { spawnSync } = require( 'child_process' );
const fs = require( 'fs' );
const path = require( 'path' );

const ROOT = path.resolve( __dirname, '..' );
const WP_ENV = path.join( ROOT, 'node_modules/.bin/wp-env' );
const CONFIGS = {
	'7.0': '.wp-env.wp-7.0.json',
	7.1: '.wp-env.wp-7.1.json',
	7.2: '.wp-env.json',
};
const TEST_PAGES = [
	{
		id: 667,
		title: 'Core blocks test',
		file: '.claude/test-pages/core-blocks-test.html',
	},
	{
		id: 668,
		title: 'Kubio UI test',
		file: '.claude/test-pages/kubio-ui-test.html',
	},
];

const args = process.argv.slice( 2 );
const site = args.find( ( arg ) => CONFIGS[ arg ] ) || '7.2';
const designIndex = args.indexOf( '--design' );
const design = designIndex === -1 ? 'accounting-free' : args[ designIndex + 1 ];
const withPages = ! args.includes( '--no-pages' );
const config = CONFIGS[ site ];

const wpEnv = ( ...command ) => {
	const result = spawnSync( WP_ENV, [ ...command, `--config=${ config }` ], {
		cwd: ROOT,
		stdio: 'inherit',
	} );
	if ( result.status !== 0 ) {
		console.error( `\n✖ wp-env ${ command.join( ' ' ) } failed` );
		process.exit( result.status || 1 );
	}
};
const wp = ( ...command ) =>
	wpEnv(
		'run',
		'cli',
		'--env-cwd=wp-content/plugins/kubio',
		'wp',
		...command
	);

const { port } = JSON.parse(
	fs.readFileSync( path.join( ROOT, config ), 'utf8' )
);
console.log(
	`Resetting the WP ${ site } site ( ${ config }, http://localhost:${ port } )\n`
);

wpEnv( 'start', ...( args.includes( '--update' ) ? [ '--update' ] : [] ) );
wpEnv( 'clean', 'development' );
wp( 'theme', 'activate', 'kubio' );
wp( 'plugin', 'activate', 'kubio' );
if ( design ) {
	wp( 'kubio:import-design', design );
}
if ( withPages ) {
	TEST_PAGES.forEach( ( { id, title, file } ) =>
		wp(
			'post',
			'create',
			file,
			'--post_type=page',
			'--post_status=publish',
			`--post_title=${ title }`,
			`--import_id=${ id }`,
			'--porcelain'
		)
	);
}
wp( 'core', 'version' );

console.log(
	`\n✔ WP ${ site } reset: http://localhost:${ port }/?kubio-dev-autolog=1`
);
