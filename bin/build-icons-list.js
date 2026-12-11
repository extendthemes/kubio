#!/usr/bin/env node
/**
 * Builds the editor icons lists ( the SVG of each icon, by "<library>/<icon>" ) from the SVG files in
 * static/icons/<library>/<icon>.svg, the icons PHP renders ( Kubio\Core\Icons\IconsRepository ):
 *
 * - src/packages/constants/src/svg-icons-list.js       every library ( the PRO build )
 * - src/packages/constants/src/svg-icons-list-free.js  the free libraries ( FREE_LIBRARIES )
 *
 * Run it after adding, removing or changing icons: `npm run build:icons-list`.
 *
 * The SVGs are written as the lists always had them: the <svg> tag without version / id / xmlns / xmlns:xlink, no
 * whitespace between the tags, no line breaks or tabs. The order of each list is kept ( the icon picker shows the icons
 * in this order ): the icons already listed keep their place, new icons go at the end of their library, new libraries
 * at the end; the icons without a file are dropped.
 *
 * A library that becomes free or PRO is also listed in: build.xml ( the free zip leaves the PRO folders of static/icons
 * out ) and the icon picker ( `freePacks` and the PRO libraries shown on the free build, controls icon-picker/icons ).
 */

const fs = require( 'fs' );
const path = require( 'path' );

const FREE_LIBRARIES = [ 'font-awesome', 'icons8-line-awesome', 'socicon' ];

const ROOT = path.resolve( __dirname, '..' );
const ICONS_DIR = path.join( ROOT, 'static/icons' );
const CONSTANTS_DIR = path.join( ROOT, 'src/packages/constants/src' );
const PRO_FILE = path.join( CONSTANTS_DIR, 'svg-icons-list.js' );
const FREE_FILE = path.join( CONSTANTS_DIR, 'svg-icons-list-free.js' );

// the <svg> attributes the lists leave out
const DROPPED_ATTRIBUTES = [ 'version', 'id', 'xmlns', 'xmlns:xlink' ];

const libraryOf = ( name ) => name.split( '/' )[ 0 ];

// an icon file as the lists keep it
const cleanSvg = ( svg ) =>
	svg
		.replace( /<\?xml[\s\S]*?\?>/g, '' )
		.replace( /<!--[\s\S]*?-->/g, '' )
		.replace( /<!DOCTYPE[\s\S]*?>/gi, '' )
		.replace( /<svg\b[^>]*>/, ( tag ) => {
			const attributes = [ ...tag.matchAll( /([\w:-]+)="([^"]*)"/g ) ]
				.filter(
					( [ , name ] ) => ! DROPPED_ATTRIBUTES.includes( name )
				)
				.map( ( [ , name, value ] ) => `${ name }="${ value }"` );

			return attributes.length
				? `<svg ${ attributes.join( ' ' ) }>`
				: '<svg>';
		} )
		.replace( />\s+</g, '><' )
		.replace( /[\r\n\t]+/g, '' )
		.trim();

// the icon names of a list file, in the order the editor gets them ( none when the file is missing )
const readListOrder = ( file ) => {
	if ( ! fs.existsSync( file ) ) {
		return [];
	}

	const source = fs
		.readFileSync( file, 'utf8' )
		.replace( /export\s*\{[^}]*\};?/, '' );

	// eslint-disable-next-line no-new-func
	return Object.keys( new Function( `${ source }; return svgIcons;` )() );
};

// the icons on disk, by library
const readIconFiles = () => {
	const libraries = {};

	fs.readdirSync( ICONS_DIR, { withFileTypes: true } )
		.filter( ( entry ) => entry.isDirectory() )
		.forEach( ( { name: library } ) => {
			libraries[ library ] = fs
				.readdirSync( path.join( ICONS_DIR, library ) )
				.filter( ( file ) => file.endsWith( '.svg' ) )
				.map( ( file ) => `${ library }/${ file.slice( 0, -4 ) }` )
				.sort();
		} );

	return libraries;
};

const orderNames = ( iconFiles, libraries, currentNames ) => {
	const onDisk = new Set(
		libraries.flatMap( ( library ) => iconFiles[ library ] || [] )
	);
	const listed = currentNames.filter( ( name ) => onDisk.has( name ) );

	const libraryOrder = [ ...new Set( listed.map( libraryOf ) ) ].concat(
		libraries
			.filter( ( library ) => iconFiles[ library ] )
			.filter(
				( library ) =>
					! listed.some( ( name ) => libraryOf( name ) === library )
			)
			.sort()
	);

	return libraryOrder.flatMap( ( library ) => {
		const kept = listed.filter( ( name ) => libraryOf( name ) === library );
		const added = iconFiles[ library ].filter(
			( name ) => ! kept.includes( name )
		);

		return kept.concat( added );
	} );
};

const quote = ( value ) =>
	`'${ value.replace( /\\/g, '\\\\' ).replace( /'/g, "\\'" ) }'`;

const fileContent = ( which, names ) => `/**
 * The ${ which } icons: the SVG of each icon, by "<library>/<icon>".
 *
 * Generated from static/icons by \`npm run build:icons-list\` ( bin/build-icons-list.js ): don't edit by hand.
 */
const svgIcons = {
${ names
	.map(
		( name ) =>
			`\t${ quote( name ) }:\n\t\t${ quote(
				cleanSvg(
					fs.readFileSync(
						path.join( ICONS_DIR, `${ name }.svg` ),
						'utf8'
					)
				)
			) },`
	)
	.join( '\n' ) }
};
export { svgIcons };
`;

const iconFiles = readIconFiles();
const allLibraries = Object.keys( iconFiles );

const lists = [
	[ PRO_FILE, 'PRO build', allLibraries ],
	[ FREE_FILE, 'free build', FREE_LIBRARIES ],
];

lists.forEach( ( [ file, which, libraries ] ) => {
	const names = orderNames( iconFiles, libraries, readListOrder( file ) );
	fs.writeFileSync( file, fileContent( which, names ) );

	const count = [ ...new Set( names.map( libraryOf ) ) ]
		.map(
			( library ) =>
				`${ library } ${
					names.filter( ( name ) => libraryOf( name ) === library )
						.length
				}`
		)
		.join( ', ' );

	// eslint-disable-next-line no-console
	console.log(
		`${ path.basename( file ) }: ${ names.length } icons ( ${ count } )`
	);
} );
