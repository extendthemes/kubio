const fs = require( 'fs' );
const path = require( 'path' );
const { spawnSync } = require( 'child_process' );
const { logStep } = require( '../packages/logging' );
const downloadWPCLI = require( '../download-wpcli' );

logStep( 'Remove existing pot file' );

const potOutputFile = path
	.resolve( __dirname, '../../languages/kubio.pot' )
	.replace( /\\/gim, '/' );

if ( fs.existsSync( potOutputFile ) ) {
	fs.unlinkSync( potOutputFile );
}

downloadWPCLI();

const source = path.resolve( __dirname, '../../' ).replace( /\\/gim, '/' );

const includeFiles = [ 'build/**/*.js', '*.php', '*.json', 'lib/**/*.php' ];
const excludeFiles = [
	'/src/packages/**/*',
	'/bin/**/*',
	'/defaults/**/*',
	'/node_modules/**/*',
	'/vendor/**/*',
	'*.asset.php',
];

const headers = {
	'Project-Id-Version': 'Kubio @@buildversion@@',
	'Report-Msgid-Bugs-To': 'support@kubiobuilder.com',
	'Last-Translator': 'Kubio <support@kubiobuilder.com>',
};

spawnSync(
	'php',
	[
		'-d',
		'memory_limit=1024M',
		'./wp-cli.phar',
		'i18n',
		'make-pot',
		source,
		potOutputFile,
		`--include=${ includeFiles.join( ',' ) }`,
		`--exclude=${ excludeFiles.join( ',' ) }`,
		'--slug=kubio',
		'--domain=kubio',
		'--headers=' + JSON.stringify( headers ),
		// '--debug',
	].filter( Boolean ),
	{
		stdio: [ 'inherit', 'inherit', 'inherit' ],
	}
);
