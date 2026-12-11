const OpenAI = require( 'openai' );
const fs = require( 'fs' );
const path = require( 'path' );
const PO = require( 'pofile' );

const languagesMap = require( './languages-map' );
const ENV = require( '../packages/env' );

const cacheTranslationsDir = path.resolve(
	__dirname,
	'../../.prev-translations'
);
// Each build's strings, reviewed: curated-po-files/free for the free build ( FREE=true in the Jenkins job, or
// --free ), curated-po-files/pro for the PRO one
const isFreeBuild = ENV.free || process.env.FREE === 'true';
const curatedPoFilesDir = path.resolve(
	__dirname,
	'../../src/curated-po-files',
	isFreeBuild ? 'free' : 'pro'
);

if ( ! fs.existsSync( cacheTranslationsDir ) ) {
	fs.mkdirSync( cacheTranslationsDir );
}

const cachedPrevTranslations = fs.readdirSync( cacheTranslationsDir );
const curatedPoFiles = fs.readdirSync( curatedPoFilesDir );

// The first file that has a string wins: the curated files, then the cache
// of the last build ( new strings, translated but not reviewed yet ).
const availablePotFiles = [
	...curatedPoFiles.map( ( file ) =>
		path.resolve( curatedPoFilesDir, file )
	),
	...cachedPrevTranslations.map( ( file ) =>
		path.resolve( cacheTranslationsDir, file )
	),
].filter( ( file ) => file.endsWith( '.po' ) );

// read all po files from the previous translations
const cachedTranslations = {};

// _x() strings: the same msgid in another msgctxt is another entry, with its own translation
const contextKey = ( context, msgid ) =>
	context ? `${ context }\u0004${ msgid }` : msgid;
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
					msgctxt,
				} = item;

				const msgid = contextKey( msgctxt, _msgid.trim() );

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

				const pluralKey =
					msgidPlural && contextKey( msgctxt, msgidPlural.trim() );
				if (
					pluralKey &&
					msgstrPlural &&
					! cachedTranslations[ lang ][ pluralKey ]
				) {
					cachedTranslations[ lang ][ pluralKey ] = msgstrPlural;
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
	hero: 'The "hero" is the large first section at the top of a page ( a title, a short text, a call to action ). Use the term web designers use for it in this language, never a word for a heroic person.',
	generate:
		'The "generate" refers to the action of creating something, and should be translated accordingly.',
	heading:
		'A "heading" is a title in the content ( h1 to h6 ): translate it as heading / title ( Überschrift, titre, título… ), not as subtitle.',
	accordion:
		"The 'accordion' refers to a UI element that can be expanded or collapsed to show or hide content.",
	counter:
		"The 'Counter' block shows a number that counts up ( animated ) to a value: translate it as counter ( Romanian 'contor' ), never a shop counter.",
	hover: "'hover' is the state while the mouse pointer is over an element: use this language's WordPress term ( Brazilian Portuguese 'ao passar o mouse' ).",
	// The decisions of the curated files that no model found on its own
	// ( tested 2026-11-19 ).
	across: "In a position label of a numbered shape ( 'Spot 1 across', 'Ring 2 across', 'Second center across' ) 'across' is the horizontal position: use the word for horizontal ( horizontal, pe orizontală, horisontellt… ), never 'opposite' or 'through'.",
	down: "In a position label of a numbered shape ( 'Spot 2 down', 'Ring 1 down', 'Square 2 down' ) 'down' is the vertical position: use the word for vertical ( vertikal, vertical, pe verticală… ), never 'downward'. Elsewhere ( 'Fade In Down', 'Slide down' ) it keeps its usual meaning.",
	blob: "A 'blob' is a soft, rounded decorative shape in a background gradient. Translate it as one short noun, not a phrase.",
	still: "'still' can mean motionless ( 'stays still in the editor' ), not 'yet'. Pick the meaning from the sentence.",
	store: "In 'Store settings' and similar, 'store' is the shop ( WooCommerce ), not the verb 'save'.",
	ai: "'Kubio AI' is a product name: keep it exactly as 'Kubio AI'. Elsewhere 'AI' is artificial intelligence: Romanian keeps 'AI' ( never 'IA' ), German writes 'KI'.",
};

const htmlTags = [ 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'a' ];
const units = [ 'px', 'em', 'rem', '%', 'vw', 'vh', 'vmin', 'vmax' ];
const terms = [ 'extendthemes' ];

const translateText = async (
	msgid,
	comment = null,
	remainingReties = 3,
	context = null
) => {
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

	const cacheKey = contextKey( context, msgid );
	const prevTranslations = translateLanguages.reduce( ( acc, lang ) => {
		if (
			cachedTranslations[ lang ] &&
			cachedTranslations[ lang ][ cacheKey ]
		) {
			acc[ lang ] = cachedTranslations[ lang ][ cacheKey ];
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
				// The register each language's WordPress translation uses: the
				// curated files follow it.
				"Address the user as WordPress does in each language: informal 'you' (du, tu, tú, tu, você, du) for German, Romanian, Spanish, Italian, Brazilian Portuguese and Swedish; formal 'vous' for French; formal 'вы' for Russian; polite neutral style for Japanese.",
				// The terms the curated files settled on ( wp.org conventions, 2026-11-23 ).
				"Use each language's WordPress.org terms: French: a WordPress post is 'article' ( a social media post stays 'publication' ), a non-breaking space before : ; ! ?, template part = 'partie de modèle'; Spanish: 'vídeo'; Brazilian Portuguese: 'e-mail'; Russian: category = 'рубрика', section = 'раздел'; Japanese: sticky ( position, header, menu ) = '張り付き', 先頭固定表示 only for sticky posts; German: sticky ( position, header, menu ) = 'oben gehalten', a sticky post 'angeheftet', AI credits = 'Guthaben'; Romanian: sticky ( position, header, menu ) = 'lipit' ( 'fix' / 'fixă' is the CSS fixed ), a sticky post 'fixat'; Swedish: slider = 'bildspel'; British English: exactly the English text, only British spelling ( colour, centre, customise, licence, grey, dialogue, basket for cart ).",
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
				context
					? `Where the text is used ( its gettext context ): ${ context }`
					: null,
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

	const model = ENV.OPENAI_MODEL_TRANSLATION_MODEL;
	const response = await openai.chat.completions.create( {
		model,
		messages,
		stream: false,
		// GPT-5 and later ( gpt-6-sol, gpt-6-luna… ) and the o-series take
		// only their default temperature.
		...( /^(gpt-[5-9]|o\d)/.test( model || '' ) ? {} : { temperature: 0 } ),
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
			return await translateText(
				msgid,
				comment,
				remainingReties - 1,
				context
			);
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
