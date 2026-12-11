#!/usr/bin/env node
/**
 * The free dev build runs the plugin from source, where lib/pro exists ( the free zip leaves it out, build.xml ). This
 * sets KUBIO_SKIP_PRO in the wp-env wp-config.php so the PRO PHP stays off and the PHP matches the free plugin
 * ( e.g. lib/pro turns "Try PRO Online" off ). `--off` removes it, for the PRO dev build.
 *
 * Run by the start / dev scripts: wp-env writes wp-config.php again on every start, so it is set each time. It never
 * fails the script: without wp-env running there is nothing to change.
 *
 * Usage: node bin/wp-env-skip-pro.js [--off]
 */
const { spawnSync } = require( 'child_process' );
const { resolve } = require( 'path' );

const turnOff = process.argv.includes( '--off' );

const wpArgs = turnOff
	? [ 'config', 'delete', 'KUBIO_SKIP_PRO', '--type=constant' ]
	: [ 'config', 'set', 'KUBIO_SKIP_PRO', 'true', '--raw', '--type=constant' ];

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

const output = `${ result.stdout || '' }${ result.stderr || '' }`;

if ( result.status === 0 ) {
	// eslint-disable-next-line no-console
	console.log(
		turnOff
			? 'wp-env: KUBIO_SKIP_PRO removed ( the PRO PHP loads )'
			: 'wp-env: KUBIO_SKIP_PRO set ( the PRO PHP is off, like the free plugin )'
	);
} else if ( turnOff && /not defined|does not exist/i.test( output ) ) {
	// already off
} else {
	// eslint-disable-next-line no-console
	console.log(
		`wp-env: KUBIO_SKIP_PRO not changed ( is wp-env running? ) ${ output
			.trim()
			.split( '\n' )
			.pop() }`
	);
}
