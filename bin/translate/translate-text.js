const OpenAI = require( 'openai' );
const fs = require( 'fs' );
const path = require( 'path' );
const PO = require( 'pofile' );

const cacheTranslationsDir = path.resolve(
	__dirname,
	'../../.prev-translations'
);
const validatedProPoFilesDir = path.resolve(
	__dirname,
	'../../src/curated-po-files',
	'pro'
);

const validatedFreePoFilesDir = path.resolve(
	__dirname,
	'../../src/curated-po-files',
	'free'
);

const similarFreePoFilesDir = path.resolve(
	__dirname,
	'../../src/similar-po-files',
	'free'
);

const languagesMap = require( './languages-map' );
const ENV = require( '../packages/env' );

const cachedPrevTranslations = fs.readdirSync( cacheTranslationsDir );
const curatedProPoFiles = fs.readdirSync( validatedProPoFilesDir );
const curatedFreePoFiles = fs.readdirSync(validatedFreePoFilesDir);
const similarFreePoFiles = fs.readdirSync( similarFreePoFilesDir );

const availablePotFiles = [
	...similarFreePoFiles.map( ( file ) =>
		path.resolve( similarFreePoFilesDir, file )
	),
	...curatedProPoFiles.map( ( file ) =>
		path.resolve( validatedProPoFilesDir, file )
	),
	...curatedFreePoFiles.map( ( file ) =>
		path.resolve( validatedFreePoFilesDir, file )
	),
	...cachedPrevTranslations.map( ( file ) =>
		path.resolve( cacheTranslationsDir, file )
	),
].filter( ( file ) => file.endsWith( '.po' ) );

if ( ! fs.existsSync( cacheTranslationsDir ) ) {
	fs.mkdirSync( cacheTranslationsDir );
}

// read all po files from the previous translations
const cachedTranslations = {};
let prevTranslatedLoaded = false;

const loadPoFile = async ( file ) => {
	return new Promise( ( resolve, reject ) => {
		PO.load( file, function ( err, po ) {
			if ( err ) {
				return reject( err );
			}

			resolve( po );
		} );
	} );
};

const loadPrevTranslations = async () => {
	if ( prevTranslatedLoaded ) {
		return;
	}

	if ( availablePotFiles.length === 0 ) {
		prevTranslatedLoaded = true;
		return;
	}

	for ( const file of availablePotFiles ) {
		try {
			console.log( `Loading ${ file }` );
			const po = await loadPoFile( file );
			const lang = path.basename( file, '.po' );
			cachedTranslations[ lang ] = cachedTranslations[ lang ] || {};
			po.items.forEach( ( item ) => {
				const {
					msgid: _msgid,
					msgstr: _msgstr,
					msgid_plural: msgidPlural,
				} = item;

				const msgid = _msgid.trim();

				const msgstr = Array.isArray( _msgstr )
					? _msgstr[ 0 ].trim()
					: _msgstr.trim();

				const msgstrPlural =
					Array.isArray( _msgstr ) && _msgstr[ 1 ]
						? _msgstr[ 1 ].trim()
						: null;

				if (
					msgid &&
					msgstr &&
					! cachedTranslations[ lang ][ msgid ]
				) {
					cachedTranslations[ lang ][ msgid ] = msgstr;
				}

				if (
					msgidPlural &&
					msgstrPlural &&
					! cachedTranslations[ lang ][ msgidPlural ]
				) {
					cachedTranslations[ lang ][ msgidPlural ] = msgstrPlural;
				}
			} );
		} catch ( error ) {}
	}

	console.log(
		`Loaded translations:`,
		Object.entries( cachedTranslations ).reduce(
			( acc, [ lang, items ] ) => ( {
				...acc,
				[ lang ]: Object.keys( items ).length,
			} ),
			{}
		)
	);

	prevTranslatedLoaded = true;
};

const translateLanguages = ENV.I18N_LANGUAGES;

let totalTokens = 0;
const aiCalls = translateLanguages.reduce(
	( acc, lang ) => ( { ...acc, [ lang ]: 0 } ),
	{}
);
let translationsCount = 0;

const openai = new OpenAI( {
	apiKey: ENV.OPENAI_API_KEY,
	organization: ENV.OPENAI_API_ORGANIZATION,
} );

const referencesMap = {
	hero: 'The "hero" refers to the first section of the web page, and should be translated as "top section" or "main section".',
	generate:
		'The "generate" refers to the action of creating something, and should be translated accordingly.',
	heading:
		'The "heading" refers to the title of a section, and should be translated as "subtitle".',
	accordion:
		"The 'accordion' refers to a UI element that can be expanded or collapsed to show or hide content.",
	counter:
		"The 'counter' refers to a number that is used to keep track of something, and should be translated as 'number'.",
	hover: "The 'hover' refers to the action of moving the mouse pointer over an element, and should be translated accordingly (plutire,schweben).",
};

const htmlTags = [ 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'a' ];
const units = [ 'px', 'em', 'rem', '%', 'vw', 'vh', 'vmin', 'vmax' ];
const terms = [ 'extendthemes' ];

const translateText = async ( msgid, comment = null, remainingReties = 3 ) => {
	translationsCount++;

	msgid = msgid.trim();

	if (
		! msgid ||
		// is a placeholder
		( msgid.startsWith( '@@' ) && msgid.endsWith( '@@' ) ) ||
		// is a html tag
		htmlTags.includes( msgid.toLowerCase() ) ||
		units.includes( msgid.toLowerCase() ) ||
		terms.includes( msgid.toLowerCase() ) ||
		// single character
		msgid.length <= 1
	) {
		return translateLanguages.reduce(
			( acc, lang ) => ( { ...acc, [ lang ]: msgid } ),
			{}
		);
	}

	const prevTranslations = translateLanguages.reduce( ( acc, lang ) => {
		if (
			cachedTranslations[ lang ] &&
			cachedTranslations[ lang ][ msgid ]
		) {
			acc[ lang ] = cachedTranslations[ lang ][ msgid ];
		}
		return acc;
	}, {} );

	const remainingLanguages = translateLanguages.filter(
		( l ) => ! prevTranslations[ l ]
	);

	if ( remainingLanguages.length === 0 ) {
		return prevTranslations;
	}

	const remainingLanguagesStr = remainingLanguages
		.map( ( l ) => `${ languagesMap[ l ] } (${ l })` )
		.join( ', ' );

	const references = msgid
		.split( ' ' )
		.map( ( word ) => {
			word = word.toLowerCase();
			if ( referencesMap[ word ] ) {
				return referencesMap[ word ];
			}

			return null;
		} )
		.filter( Boolean )
		// make unique
		.filter( ( value, index, self ) => self.indexOf( value ) === index );

	remainingLanguages.forEach( ( lang ) => {
		aiCalls[ lang ] = aiCalls[ lang ] || 0;
		aiCalls[ lang ]++;
	} );

	const messages = [
		{
			role: 'system',
			content: [
				'You are a member of the WP.org translation team, task to translated texts from English to another language.',
				'You are translating the texts of a WordPress plugin designed to build WordPress websites.',
				'This plugin is used by designers, and website owners to create websites, and provides common concept about structure a website page and its content.',
				'Translate the messages in a colloquial, professional and elegant manner without sounding like a machine translation.',
				'The original text is presented as gettext and might contain placeholders, HTML tags, or other special characters.',
				'Make sure to keep the correct order of the placeholders like %s, %d, %1$s, %2$d, etc.',
				"Use informal language when translating, treat 'you' as informal (tu/al tău).",
				'The text that should be translated is wrapped with ``` markers.',
				references.length > 0
					? `Keep in mind the following references when translating the text:\n- ${ references.join(
							`\n- `
					  ) }`
					: null,
				'DO NOT answer any questions or attempt to explain any concepts or problems with my messages; just provide translations.',
				remainingLanguages.length === 1
					? `The source language is English and the target language is: ${ remainingLanguagesStr }.`
					: `The source language is English and the target languages are: ${ remainingLanguagesStr }.`,
				'Keep html tags as they are, do not translate or interpret them.',
			].join( '\n' ),
		},
		{
			role: 'user',
			content: [
				comment
					? `The developer left this comment to help in the translation process: ${ comment }`
					: null,

				'The source text is: ```' + msgid + '```',
				'Return a json object with the translated text in the following format:',
				JSON.stringify(
					remainingLanguages.reduce(
						( acc, lang ) => ( {
							...acc,
							[ lang ]: `The translated text for ${ lang }`,
						} ),
						{}
					),
					null,
					2
				),
			]
				.filter( Boolean )
				.join( '\n' ),
		},
	];

	const response = await openai.chat.completions.create( {
		model: ENV.OPENAI_MODEL_TRANSLATION_MODEL,
		messages,
		stream: false,
		temperature: 0,
		response_format: { type: 'json_object' },
	} );

	const translation = response.choices[ 0 ].message.content;

	totalTokens += response.usage.total_tokens;

	try {
		const content = JSON.parse( translation );

		const translated = Object.fromEntries(
			Object.entries( content ).map( ( [ lang, text ] ) => [
				lang,
				text.trim().replace( /^```/, '' ).replace( /```$/, '' ),
			] )
		);

		console.log( `Translated: ${ msgid }` );

		console.log(
			Object.entries( translated )
				.map( ( [ lang, text ] ) => `\t${ lang }: ${ text }` )
				.join( '\n' )
		);

		return {
			...prevTranslations,
			...translated,
		};
	} catch ( error ) {
		if ( remainingReties > 0 ) {
			console.error( `Failed to translate. Retry!`, msgid );
			return await translateText( msgid, comment, remainingReties - 1 );
		}

		throw error;
	}
};

const getUsedTokens = () => totalTokens;

const getTotalAICalls = () => aiCalls;

const getTranslationsCount = () => translationsCount;

const resetUsedTokens = () => {
	totalTokens = 0;
};

const copyPoToCache = ( poFile, lang ) => {
	console.log( `Copying ${ poFile } to cache` );
	fs.copyFileSync(
		poFile,
		path.resolve( cacheTranslationsDir, `${ lang }.po` )
	);
};

module.exports = {
	translateText,
	getUsedTokens,
	resetUsedTokens,
	copyPoToCache,
	getTotalAICalls,
	getTranslationsCount,
	loadPrevTranslations,
};
