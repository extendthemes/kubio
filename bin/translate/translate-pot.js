const PO = require( 'pofile' );
const path = require( 'path' );
const fs = require( 'fs' );
const {
	translateText,
	getUsedTokens,
	copyPoToCache,
	getTotalAICalls,
	getTranslationsCount,
	loadPrevTranslations,
} = require( './translate-text' );
const ENV = require( '../packages/env' );

const textDomain = 'kubio';
const languagesFolder = path.resolve( __dirname, '../../languages' );
const rootPoFile = path.resolve( languagesFolder, `${ textDomain }.pot` );

if ( ! fs.existsSync( languagesFolder ) ) {
	require( './make-pot' );
}

const translateLanguages = ENV.I18N_LANGUAGES;

console.log( 'Translating to:', translateLanguages.join() );

if ( translateLanguages.length === 0 ) {
	console.error(
		'No languages to translate to. Please set the I18N_LANGUAGES environment variable.'
	);
	process.exit( 1 );
}

// keyed by msgctxt + msgid: an _x() string is its own entry
const translationMap = new Map();
const itemKey = ( { msgctxt, msgid } ) =>
	msgctxt ? `${ msgctxt }\u0004${ msgid }` : msgid;

async function translatePOItem( item ) {
	const {
		msgid,
		msgctxt,
		extractedComments,
		msgid_plural: pluralMessageId,
	} = item;
	// every site's translators: comment ( make-pot merges them per msgid ), not only the first
	const comment =
		extractedComments
			.filter( ( c ) => c.startsWith( 'translators:' ) )
			.map( ( c ) => c.replace( /^translators:\s*/, '' ) )
			.join( ' / ' ) || null;

	try {
		const translations = await translateText( msgid, comment, 3, msgctxt );

		if ( pluralMessageId ) {
			const pluralTranslations = await translateText(
				pluralMessageId,
				comment,
				3,
				msgctxt
			);

			Object.entries( pluralTranslations ).forEach(
				( [ lang, text ] ) => {
					translations[ lang ] = [ translations[ lang ], text ];
				}
			);
		}

		translationMap.set( itemKey( item ), translations );
	} catch ( error ) {
		console.error( 'Error translating:', error );
	}
}

async function translatePO( po ) {
	const batchSize = 10;
	const batches = [];
	for ( let i = 0; i < po.items.length; i += batchSize ) {
		batches.push( po.items.slice( i, i + batchSize ) );
	}

	for ( let batchIndex = 0; batchIndex < batches.length; batchIndex++ ) {
		const size = batches[ batchIndex ].length;
		const batchOf = `${ batchIndex + 1 }/${ batches.length }`;
		console.log( `Translating batch ${ batchOf } - size: ${ size } items` );
		const batch = batches[ batchIndex ];
		await Promise.all( batch.map( ( item ) => translatePOItem( item ) ) );
	}
}

function afterTranslate() {
	for ( const lang of translateLanguages ) {
		fs.copyFileSync(
			rootPoFile,
			path.resolve( languagesFolder, `${ textDomain }-${ lang }.po` )
		);
		PO.load(
			path.resolve( languagesFolder, `${ textDomain }-${ lang }.po` ),
			function ( err, po ) {
				for ( const item of po.items ) {
					if ( translationMap.has( itemKey( item ) ) ) {
						const translations = translationMap.get(
							itemKey( item )
						);
						item.msgstr = Array.isArray( translations[ lang ] )
							? translations[ lang ]
							: [ translations[ lang ] ];
					}
				}
				const outPath = path.resolve(
					languagesFolder,
					`${ textDomain }-${ lang }.po`
				);
				po.save( outPath, function ( saveError ) {
					if ( saveError ) {
						console.error( saveError );
					} else {
						copyPoToCache( outPath, lang );
					}
				} );
			}
		);
	}

	console.log( 'Translations:', getTranslationsCount() );
	console.log(
		`Total AI calls:\n`,
		Object.entries( getTotalAICalls() )
			.map( ( [ lang, calls ] ) => `  ${ lang }: ${ calls }` )
			.join( `\n` )
	);
	console.log( 'Total tokens used:', getUsedTokens() );
}

PO.load( rootPoFile, async function ( err, po ) {
	await loadPrevTranslations();
	await translatePO( po );
	afterTranslate();
} );
