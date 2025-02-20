import {
	GLOBAL_SESSION_ID,
	SESSION_STORE_KEY,
	STORE_KEY,
} from '@kubio/constants';
import { useGlobalSessionProp } from '@kubio/editor-data';
import { normalizeVariation, queueCall } from '@kubio/utils';
import { dispatch, select, subscribe } from '@wordpress/data';
import { useEffect } from '@wordpress/element';
import { applyFilters, doAction } from '@wordpress/hooks';
import _, { flatten, isArray, isEmpty, isObject, isString } from 'lodash';
import { initFirebaseData } from './firebase-patterns';

let registerPatternInStore = null;
let registerPatternCategoryInStore = null;
let registerPatternTagInStore = null;
let registerBlockPresetInStore = null;

const PATTERNS_KEY = '__experimentalBlockPatterns';
const PATTERN_CATEGORIES_KEY = '__experimentalBlockPatternCategories';
const PATTERN_TAGS_KEY = 'kubioBlockTags';
const BLOCK_PRESETS_KEY = 'kubioBlockPresets';
let preregisteredPatterns = [];
let preregisteredCategories = [];
let preregisteredTags = [];
let preregisteredBlockPresets = [];

const registerStyle = ( blockName, variation ) => {
	const filter =
		select( 'core/blocks' ).getBlockType( blockName )?.stylesFilter ||
		_.identity;
	dispatch( 'core/blocks' ).addBlockStyles( blockName, filter( variation ) );
};

const registerVariation = ( blockName, variation ) => {
	const blockType = select( 'core/blocks' ).getBlockType( blockName );
	const filter = blockType?.variationsFilter || _.identity;

	if ( blockType && blockType.isPro ) {
		return;
	}

	const variationValue = applyFilters(
		'kubio.register-variation',
		filter( variation ),
		blockType
	);
	const { addBlockVariations } = dispatch( 'core/blocks' );

	addBlockVariations( blockName, normalizeVariation( variationValue ) );

	const addRefreshedBLockVariation = ( name, blockVariation ) => {
		addBlockVariations( name, normalizeVariation( blockVariation ) );
	};

	doAction(
		'kubio.variation-added',
		blockName,
		variationValue,
		addRefreshedBLockVariation
	);
};

const kubioVariationLoadedEvent = new Event( 'kubioVariationLoaded', {
	bubbles: true,
} );
const signalVariationsRegistrationsReady = () => {
	dispatch( SESSION_STORE_KEY ).setProp(
		GLOBAL_SESSION_ID,
		'variations-loaded',
		true
	);

	document.body.dispatchEvent( kubioVariationLoadedEvent );
	setTimeout( () => {
		doAction( 'kubio.blockPatterns.variationsRegistered' );
	}, 1000 );
};

const registerPattern = ( pattern ) => {
	if ( ! Array.isArray( pattern ) ) {
		pattern = [ pattern ];
	}
	if ( registerPatternInStore ) {
		registerPatternInStore( pattern );
	} else {
		pattern.forEach( ( patternItem ) => {
			preregisteredPatterns.push( patternItem );
		} );
	}
};
const registerBlockPreset = ( preset ) => {
	if ( ! Array.isArray( preset ) ) {
		preset = [ preset ];
	}
	if ( registerBlockPresetInStore ) {
		registerBlockPresetInStore( preset );
	} else {
		preset.forEach( ( patternItem ) => {
			preregisteredBlockPresets.push( patternItem );
		} );
	}
};

const registerPatternCategory = ( category ) => {
	if ( ! Array.isArray( category ) ) {
		category = [ category ];
	}
	if ( registerPatternCategoryInStore ) {
		registerPatternCategoryInStore( category );
	} else {
		category.forEach( ( categoryItem ) => {
			preregisteredCategories.push( categoryItem );
		} );
	}
};

const registerPatternTag = ( tag ) => {
	if ( ! Array.isArray( tag ) ) {
		tag = [ tag ];
	}
	if ( registerPatternTagInStore ) {
		registerPatternTagInStore( tag );
	} else {
		tag.forEach( ( tagItem ) => {
			preregisteredTags.push( tagItem );
		} );
	}
};

const cleanObject = ( blockName, value, property = null, path = [] ) => {
	if ( ! value ) {
		return value;
	}

	if (
		isEmpty( path ) &&
		property === 'imagesData' &&
		blockName === 'kubio/image-gallery'
	) {
		return value.map( ( { caption, alt, url } ) => ( {
			caption,
			alt,
			url,
			id: 0,
		} ) );
	}

	if (
		isEmpty( path ) &&
		property === 'kubioAI' &&
		value?.meta?.initialValues
	) {
		delete value.meta.initialValues;
	}

	if ( isEmpty( path ) && property === 'id' && blockName === 'kubio/image' ) {
		return 0;
	}

	if ( isString( value ) ) {
		// some heading and texts have a weird meta, you remove that. Limit the regex execution to the content property only as they might be expensive on cpu
		if ( property === 'content' ) {
			value = value.replaceAll( `<meta charset="utf-8"></meta>`, '' );
		}
		return value;
	}

	if ( isArray( value ) ) {
		for ( let i = 0; i < value.length; i++ ) {
			value[ i ] = cleanObject(
				blockName,
				value[ i ],
				i,
				[ ...path, property ].filter( Boolean )
			);
		}

		return value;
	}

	if ( isObject( value ) ) {
		for ( const i in value ) {
			value[ i ] = cleanObject(
				blockName,
				value[ i ],
				i,
				[ ...path, property ].filter( Boolean )
			);
		}

		return value;
	}

	return value;
};

const cleanup = ( template ) => {
	const [ name, attributes = {}, innerBlocks = [] ] = template;
	const nextInnerBlocks = innerBlocks.map( cleanup );
	return [ name, cleanObject( name, attributes ), nextInnerBlocks ];
};

const initialize = () => {
	const { updateSettings } = dispatch( STORE_KEY );

	const registerPatternsQueueProcess = ( queue ) => {
		const settings = select( STORE_KEY ).getSettings();
		const patterns = settings[ PATTERNS_KEY ] || [];
		const nextPatterns = flatten( flatten( queue ) );

		const cleanedPatterns = nextPatterns.map( ( p ) => ( {
			...p,
			content: cleanup( p.content ),
		} ) );

		updateSettings( {
			...settings,
			[ PATTERNS_KEY ]: _.uniqBy(
				[ ...patterns, ...cleanedPatterns ],
				'name'
			),
		} );
	};

	const registerPatternCategoryQueueProcess = ( queue = [] ) => {
		const settings = select( STORE_KEY ).getSettings();
		const patternCategories = settings[ PATTERN_CATEGORIES_KEY ] || [];
		const kubioCategories = flatten( flatten( queue ) );

		const mergedCategories = _.uniqBy(
			[ ...kubioCategories, ...patternCategories ],
			'name'
		);

		updateSettings( {
			...settings,
			[ PATTERN_CATEGORIES_KEY ]: mergedCategories,
		} );
	};

	const registerBlockPresetsQueueProcess = ( queue = [] ) => {
		const settings = select( STORE_KEY ).getSettings();
		const presets = settings[ BLOCK_PRESETS_KEY ] || [];
		const nextPresets = flatten( flatten( queue ) );

		updateSettings( {
			...settings,
			[ BLOCK_PRESETS_KEY ]: _.uniqBy(
				[ ...presets, ...nextPresets ],
				'name'
			),
		} );
	};

	const registerPatternTagsQueueProcess = ( queue = [] ) => {
		const settings = select( STORE_KEY ).getSettings();
		const tags = settings[ PATTERN_TAGS_KEY ] || [];
		const nextTags = flatten( flatten( queue ) );

		updateSettings( {
			...settings,
			[ PATTERN_TAGS_KEY ]: _.uniqBy( [ ...tags, ...nextTags ], 'slug' ),
		} );
	};

	registerPatternInStore = queueCall( registerPatternsQueueProcess, 100 );

	registerPatternCategoryInStore = queueCall(
		registerPatternCategoryQueueProcess,
		100
	);
	registerBlockPresetInStore = queueCall(
		registerBlockPresetsQueueProcess,
		100
	);

	registerPatternTagInStore = queueCall(
		registerPatternTagsQueueProcess,
		100
	);

	registerPatternInStore( preregisteredPatterns );
	registerPatternCategoryInStore( preregisteredCategories );
	registerPatternTagInStore( preregisteredTags );
	registerBlockPresetInStore( preregisteredBlockPresets );

	preregisteredPatterns = [];
	preregisteredCategories = [];
	preregisteredTags = [];
	preregisteredBlockPresets = [];
	window.kubioPatternsRegistered = true;
};

const initializeGutentagPatterns = () => {
	const unsubscribe = subscribe( () => {
		const { getProp } = select( SESSION_STORE_KEY );
		if ( getProp( GLOBAL_SESSION_ID, 'ready', false ) ) {
			unsubscribe();
			initialize();
		}
	} );
};

const useInitializeCloudPatterns = () => {
	useEffect( () => {
		initFirebaseData();
	}, [] );

	const [ variationsLoaded ] = useGlobalSessionProp( 'variations-loaded' );

	useEffect( () => {
		if ( variationsLoaded ) {
			initialize();
		}
	}, [ variationsLoaded ] );
};

export {
	initializeGutentagPatterns,
	normalizeVariation,
	registerBlockPreset,
	registerPattern,
	registerPatternCategory,
	registerPatternTag,
	registerStyle,
	registerVariation,
	signalVariationsRegistrationsReady,
	useInitializeCloudPatterns,
};
