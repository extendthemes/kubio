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

const translationMap = new Map();

async function translatePOItem( item ) {
	const { msgid, extractedComments, msgid_plural: pluralMessageId } = item;
	const comment = extractedComments.find( ( c ) =>
		c.startsWith( 'translators:' )
	);

	try {
		const translations = await translateText( msgid, comment );

		if ( pluralMessageId ) {
			const pluralTranslations = await translateText(
				pluralMessageId,
				comment
			);

			Object.entries( pluralTranslations ).map( ( [ lang, text ] ) => {
				translations[ lang ] = [ translations[ lang ], text ];
			} );
		}

		translationMap.set( msgid, translations );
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
					const { msgid } = item;
					if ( translationMap.has( msgid ) ) {
						const translations = translationMap.get( msgid );
						item.msgstr = Array.isArray( translations[ lang ] )
							? translations[ lang ]
							: [ translations[ lang ] ];
					}
				}
				const outPath = path.resolve(
					languagesFolder,
					`${ textDomain }-${ lang }.po`
				);
				po.save( outPath, function ( err ) {
					if ( err ) {
						console.error( err );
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
