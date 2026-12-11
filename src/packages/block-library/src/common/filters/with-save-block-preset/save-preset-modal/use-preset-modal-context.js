import { memo, useState, useMemo } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
import _ from 'lodash';
import { useKubioGlobalDataContext } from '@kubio/global-data';
import { useKubioCloudConnect } from '@kubio/core';

const { createContext, useContext } = require( '@wordpress/element' );
import { parse } from '@wordpress/blocks';
const PresetModalContext = createContext();
const blocksForInserter = [ 'kubio/header', 'kubio/footer', 'kubio/section' ];
const PresetModalContextWrapper = memo( ( { clientId, onClose, children } ) => {
	const [ state, setState ] = useState( {
		isVisible: false,
		isValid: true,
		name: null,
		category: null,
		screenshot: null,
		screenshot_preview: null,
		editState: 'add_new',
		selectedPreset: null,
	} );
	const [ apiData, connectToKubioCloud, disconnectFromKubioCloud ] =
		useKubioCloudConnect();

	const {
		sectionPresets = [],
		patternCategories = [],
		currentBlockPreview = null,
		isTemplatePart = false,
		templatePartEntity = null,
		blockPresets = [],
	} = useSelect( ( select ) => {
		const { getSettings = _.noop } = select( STORE_KEY ) || {};
		const { getBlock } = select( 'core/block-editor' );
		const { getCurrentTheme, getEditedEntityRecord, getEntityRecord } =
			select( 'core' );

		const settings = getSettings();
		const presetsFromSettings =
			settings?.__experimentalBlockPatterns?.filter( ( pattern ) => {
				return pattern.isGutentagPattern; //pattern.cloudPresetId;
			} );

		const blockPresetsFromSettings = settings?.kubioBlockPresets || [];

		const block = getBlock( clientId );
		let partEntity;

		const templatePartsBlocks = [ 'kubio/header', 'kubio/footer' ];
		const blockIsTemplatePart = templatePartsBlocks.includes( block?.name );
		if ( blockIsTemplatePart ) {
			const currentTheme = getCurrentTheme()?.stylesheet;
			const templatePartSlug = _.get( block, 'attributes.slug' );
			const templatePartId = `${ currentTheme }//${ templatePartSlug }`;
			partEntity = getEditedEntityRecord(
				'postType',
				'wp_template_part',
				templatePartId
			);
			if ( _.isEmpty( partEntity?.blocks ) ) {
				const entity = getEntityRecord(
					'postType',
					'wp_template_part',
					templatePartId
				);
				const blocks = parse( entity?.content?.raw );
				partEntity.blocks = blocks;
			}
		}

		return {
			sectionPresets: presetsFromSettings,
			patternCategories: settings.__experimentalBlockPatternCategories,
			currentBlockPreview: block,
			isTemplatePart: blockIsTemplatePart,
			templatePartEntity: partEntity,
			blockPresets: blockPresetsFromSettings,
		};
	}, [] );
	const { globalData } = useKubioGlobalDataContext()?.global || {};
	const blockName = currentBlockPreview.name;
	let blockNameLabel = currentBlockPreview.name
		.replace( 'kubio/', '' )
		.replace( '-', ' ' );
	blockNameLabel =
		blockNameLabel[ 0 ].toUpperCase() + blockNameLabel.slice( 1 );

	const blocksWithCategory = blocksForInserter;
	const currentBlockSupportsCategory =
		blocksWithCategory.includes( blockName );

	const categoryTypeByBlock = {
		'kubio/section': 'kubio-content',
		'kubio/header': 'kubio-header',
		'kubio/footer': 'kubio-footer',
	};
	const categoryOptions = useMemo( () => {
		return patternCategories
			.filter( ( { cloudId, name } ) => {
				if ( ! cloudId ) {
					return false;
				}
				//else is our category
				const categoryType = name.split( '/' )[ 0 ];

				//Only get categories supported by the block type. There are different categories for section, headers, footer
				const currentBlockCategoryType =
					categoryTypeByBlock[ blockName ];
				return categoryType === currentBlockCategoryType;
			} )
			.map( ( { cloudId, label } ) => {
				return {
					value: cloudId,
					label,
				};
			} );
	}, [ patternCategories, blockName ] );

	const globalPresetData = useMemo( () => {
		const globalStyle = _.get( globalData, 'globalStyle', {} );
		const globalColors = _.get( globalData, 'colors', [] );
		const parsedColors = globalColors.map(
			( { color } ) => `rgb(${ color.join( ',' ) })`
		);

		return {
			theme: {
				colors: parsedColors,
				globalStyle,
			},
		};
	}, [ globalData ] );

	const contextValue = useMemo( () => {
		return {
			state,
			setState,
			sectionPresets,
			patternCategories,
			onClose,
			currentBlockPreview,
			isTemplatePart,
			templatePartEntity,
			blockName,
			blockNameLabel,
			currentBlockSupportsCategory,
			categoryOptions,
			blockPresets,
			globalPresetData,
			apiData,
			connectToKubioCloud,
			disconnectFromKubioCloud,
			blocksForInserter,
		};
	}, [
		state,
		setState,
		sectionPresets,
		patternCategories,
		currentBlockPreview,
		isTemplatePart,
		templatePartEntity,
		blockName,
		blockNameLabel,
		currentBlockSupportsCategory,
		categoryOptions,
		blockPresets,
		globalPresetData,
		apiData,
		connectToKubioCloud,
		disconnectFromKubioCloud,
		blocksForInserter,
	] );
	return (
		<PresetModalContext.Provider value={ contextValue }>
			{ children }
		</PresetModalContext.Provider>
	);
} );

const usePresetModalContext = () => {
	return useContext( PresetModalContext );
};

export { usePresetModalContext, PresetModalContextWrapper };
