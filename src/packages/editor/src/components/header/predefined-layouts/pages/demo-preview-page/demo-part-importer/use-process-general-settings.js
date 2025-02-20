import { getBlockDefaultElement } from '@kubio/core';
import {
	generateColorVariants,
	useGlobalDataColors,
	useGlobalDataStyle,
} from '@kubio/global-data';
import {
	findBlockByName,
	getObjectDifference,
	removeThemeColorsFromBlocks,
	removeThemeColorsFromObject,
} from '@kubio/utils';
import { parse, serialize } from '@wordpress/blocks';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useMemo, useRef } from '@wordpress/element';
import _ from 'lodash';
import { supportedTemplatesSlugs, whatToImportValues } from '../../../config';
import { extraBodyStyleDefaultStyle } from './default-body-style';
import {
	getBodyStyleFromGlobalData,
	removeEmptyObjects,
	replaceColorWithKubioColorInBlock,
	replaceHardcodedBodyStyle,
} from './utils';

const useProcessGeneralSettings = ( {
	shouldConvertGlobalColors,
	whatToImport,
	contentClientId,
	isClassicTemplate,
} ) => {
	const { parseVariableColor, setPalette, getPalette } =
		useGlobalDataColors();

	const { updateBlockAttributes } = useDispatch( 'core/block-editor' );
	const { editEntityRecord } = useDispatch( 'core' );
	/**
	 * The demo part importer component only gets created when something is imported. So we can safely say that if we updated
	 * the global data once we don't need to updated again. If the user wants to import some other page/template this component
	 * will be remounted so the useRef resets it's value
	 */
	const updatedGeneralSettings = useRef( false );
	const updatedCurrentContent = useRef( false );
	const dataHelperTypographyPath = '';
	const globalBodyStylePath = 'globalStyle.style.descendants.body';
	const { globalStyle } = useGlobalDataStyle();

	const currentColorPalette = useMemo( () => {
		return getPalette();
	}, [] );

	const currentBodyStyle = useMemo( () => {
		return globalStyle.getStyle(
			dataHelperTypographyPath,
			{},
			{
				styledComponent: 'body',
				fromRoot: true,
			}
		);
	}, [ globalStyle ] );

	const currentSectionSpacingStyle = useMemo( () => {
		return globalStyle.getStyle(
			'',
			{},
			{
				styledComponent: 'sectionSpacing',
				fromRoot: true,
			}
		);
	}, [ globalStyle ] );

	const { getBlocks, pages, templateParts, templates, currentPostId } =
		useSelect( ( select ) => {
			const { getBlocks } = select( 'core/block-editor' );
			const { getEntityRecords } = select( 'core' );
			const { getPage = _.noop } = select( 'kubio/edit-site' ) || {};
			const page = getPage();
			const { postId: currentPostId } = page?.context || {};
			const postTypeGetter = ( postType ) => {
				return getEntityRecords( 'postType', postType, {
					per_page: -1,
				} );
			};
			const pages = postTypeGetter( 'page' );
			const templateParts = postTypeGetter( 'wp_template_part' );
			const templates = postTypeGetter( 'wp_template' ).filter(
				( { slug } ) => {
					return supportedTemplatesSlugs.includes( slug );
				}
			);
			return {
				currentPostId,
				getBlocks,
				pages,
				templateParts,
				templates,
			};
		} );

	/**
	 * The functions to update the global data or to hardcode the colors, typography are being called for each template part
	 * But we only need to update the global data only one time. So we check if we updated the global data before and if did
	 * we don't do anything more.
	 *
	 */
	const onUpdateColorScheme = useCallback(
		( colorPalette ) => {
			setPalette( colorPalette );
		},
		[ setPalette ]
	);

	/**
	 * Same as the onUpdateColorScheme but for typography
	 */
	const onUpdateBodyStyle = useCallback(
		( newValue ) => {
			globalStyle.setStyle( dataHelperTypographyPath, newValue, {
				styledComponent: 'body',
			} );
		},
		[ globalStyle ]
	);

	const onUpdateSectionSpacingStyle = useCallback(
		( newValue ) => {
			globalStyle.setStyle( '', newValue, {
				styledComponent: 'sectionSpacing',
			} );
		},
		[ globalStyle ]
	);

	/**
	 * We go in each block and replace the kubio-color-1,... etc.. to the actual color for example red,blue
	 *
	 */
	const onReplaceGlobalColorsInBlocks = useCallback(
		( blocks, globalData ) => {
			const colorPalette = globalData.colors;

			const colorPalletsAreEqual = _.isEqual(
				colorPalette,
				currentColorPalette
			);

			if ( ! colorPalletsAreEqual ) {
				blocks = removeThemeColorsFromBlocks( {
					blocks,
					colorPalette,
					parseVariableColor,
					generateColorVariants,
					shouldUpdateAttributes: false,
				} );
			}

			return blocks;
		},
		[ currentColorPalette, onUpdateColorScheme, parseVariableColor ]
	);
	/**
	 * We go in each block and check what difference are between the current global typographgy and what is set in the template
	 * We save the difference in the sections/hero/navigation blocks. This way the typography is the same as in the demo site
	 * imported but it won't affect other pages, like it would have done if the general settings would have been changed.
	 *
	 */
	const onReplaceGlobalTypographyInBlocks = useCallback(
		( blocks, globalData ) => {
			const newBodyStyle = getBodyStyleFromGlobalData( globalData );

			let bodyStyleWithDefaults = _.merge(
				{},
				extraBodyStyleDefaultStyle,
				newBodyStyle
			);
			const colorPalette = globalData.colors;
			bodyStyleWithDefaults = removeThemeColorsFromObject(
				bodyStyleWithDefaults,
				{
					colorPalette,
					parseVariableColor,
					generateColorVariants,
				}
			);

			const currentBodyStyleWithDefaults = _.merge(
				{},
				extraBodyStyleDefaultStyle,
				currentBodyStyle
			);

			let bodyStyleDifferences = getObjectDifference(
				bodyStyleWithDefaults,
				currentBodyStyleWithDefaults
			);

			bodyStyleDifferences = removeEmptyObjects( bodyStyleDifferences );

			const stylesAreEqual = _.isEmpty( bodyStyleDifferences );

			if ( stylesAreEqual ) {
				return blocks;
			}

			const leadPath = 'typography.holders.lead';

			//add the differences for lead from general settings. This is needed so style like font size from body
			//do not overwrite the lead. The body text also apply to the lead. And because we only set what is different
			//from general settings if tin the design the lead font size did not change it will be overwritten by the body
			// font size if it changed. This will be claned up when the user imports with the general settings check on
			_.set(
				bodyStyleDifferences,
				leadPath,
				_.merge(
					{},
					_.get( currentBodyStyle, leadPath ),
					_.get( bodyStyleDifferences, leadPath )
				)
			);

			//if the font family is set in the difference but not the weight we will also add the weight for the
			//font renderer to work properly
			_.each(
				_.get( bodyStyleDifferences, 'typography.holders' ),
				( holderValue, holderName ) => {
					if ( _.isEmpty( holderValue ) ) {
						return;
					}

					if ( holderValue?.family && ! holderValue?.weight ) {
						holderValue.weight = _.get(
							newBodyStyle,
							`typography.holders.${ holderName }.weight`
						);
					}
				}
			);

			const templatePartsBlocks = [
				'kubio/header',
				'kubio/footer',
				'kubio/sidebar',
				'core/post-content',
			];

			const leadColorPath = 'typography.holders.lead.color';
			const pColorPath = 'typography.holders.p.color';

			const leadDifferenceColor = _.get(
				bodyStyleDifferences,
				leadColorPath
			);
			blocks.forEach( ( block ) => {
				const isKubioBlock = !! _.get( block, 'attributes.kubio' );
				//we dont set typography on template parts, only inside the content of the template parts
				if (
					templatePartsBlocks.includes( block?.name ) ||
					! isKubioBlock
				) {
					return;
				}
				const defaultStyledComponent = getBlockDefaultElement(
					block?.name
				)?.name;
				const descendantPath = `attributes.kubio.style.descendants.${ defaultStyledComponent }`;
				let currentBlockDescendant = _.get( block, descendantPath, {} );

				const currentBlockParagraphColor = _.get(
					currentBlockDescendant,
					pColorPath
				);

				//if the section has paragraph color set and the template changed the lead text color. We will update
				// the text color of the lead to be the same as the one from the paragraph
				if ( currentBlockParagraphColor && leadDifferenceColor ) {
					currentBlockDescendant = _.cloneDeep(
						currentBlockDescendant
					);
					_.set(
						currentBlockDescendant,
						leadColorPath,
						currentBlockParagraphColor
					);
				}

				const mergedData = _.merge(
					{},
					bodyStyleDifferences,
					currentBlockDescendant
				);
				_.set( block, descendantPath, mergedData );
			} );

			return blocks;
		},
		[ currentBodyStyle, parseVariableColor, generateColorVariants ]
	);

	/**
	 * Updates the color palette in the global data.
	 *
	 */
	const onUpdateGeneralSettingsColors = useCallback(
		( globalData ) => {
			const colorPalette = globalData.colors;

			const colorPalletsAreEqual = _.isEqual(
				colorPalette,
				currentColorPalette
			);
			if ( ! colorPalletsAreEqual ) {
				onUpdateColorScheme( colorPalette );
			}
		},
		[ currentColorPalette, onUpdateColorScheme ]
	);

	/**
	 * Updates the general typography in the global data
	 *
	 */
	const onUpdateGeneralSettingsTypography = useCallback(
		( globalData ) => {
			const newBodyStyle = _.get( globalData, globalBodyStylePath, {} );

			const newBodyStyleWithDefaults = _.merge(
				{},
				extraBodyStyleDefaultStyle,
				newBodyStyle
			);

			const currentBodyStyleWithDefaults = _.merge(
				{},
				extraBodyStyleDefaultStyle,
				currentBodyStyle
			);
			const differences = removeEmptyObjects(
				getObjectDifference(
					newBodyStyleWithDefaults,
					currentBodyStyleWithDefaults
				)
			);
			const stylesAreEqual = _.isEmpty( differences );
			if ( ! stylesAreEqual ) {
				onUpdateBodyStyle( newBodyStyleWithDefaults );
			}
		},
		[ currentBodyStyle, globalBodyStylePath ]
	);

	const onUpdateGeneralSettingsSectionSpacing = useCallback(
		( globalData ) => {
			const newSectionSpacing = _.get(
				globalData,
				'globalStyle.style.descendants.sectionSpacing',
				{}
			);

			const sectionSpacingIsEqual = _.isEqual(
				currentSectionSpacingStyle,
				newSectionSpacing
			);
			if ( sectionSpacingIsEqual ) {
				return;
			}

			onUpdateSectionSpacingStyle( newSectionSpacing );
		},
		[ currentSectionSpacingStyle, onUpdateSectionSpacingStyle ]
	);

	/**
	 * Updated the global data if the user selected the option to replace the color scheme an the typography
	 *
	 */
	const onUpdateGeneralSettings = useCallback(
		( globalData ) => {
			if ( updatedGeneralSettings.current ) {
				return;
			}
			updatedGeneralSettings.current = true;
			onUpdateGeneralSettingsColors( globalData );
			onUpdateGeneralSettingsTypography( globalData );
			onUpdateGeneralSettingsSectionSpacing( globalData );
		},
		[
			onUpdateGeneralSettingsColors,
			onUpdateGeneralSettingsTypography,
			onUpdateGeneralSettingsSectionSpacing,
			updatedGeneralSettings,
		]
	);

	const updateCurrentContentWithGlobalDataForBlocks = useCallback(
		( blocks, globalData, shouldUpdateBlockAttributes = true ) => {
			const colorPalette = globalData.colors;
			let blocksHaveChanges = false;
			const updatedBlocks = blocks.map( ( block ) => {
				const isKubioBlock = !! _.get( block, 'attributes.kubio' );

				//if the block does not support kubio do nothing
				if ( ! isKubioBlock ) {
					return block;
				}
				const {
					updatedBlock: updatedColorsBlock,
					hasUpdates: hasColorUpdates,
				} = replaceColorWithKubioColorInBlock( {
					block,
					colorPalette,
				} );

				const generalBodyStyle =
					getBodyStyleFromGlobalData( globalData );

				const { updatedBlock, hasUpdates: hasTypographyUpdates } =
					replaceHardcodedBodyStyle( {
						block: updatedColorsBlock,
						generalBodyStyle,
					} );
				blocksHaveChanges =
					blocksHaveChanges ||
					hasTypographyUpdates ||
					hasColorUpdates;
				if (
					shouldUpdateBlockAttributes &&
					( hasTypographyUpdates || hasColorUpdates )
				) {
					updateBlockAttributes(
						updatedBlock?.clientId,
						updatedBlock.attributes
					);
				}

				return updatedBlock;
			} );

			return {
				blocks: updatedBlocks,
				blocksHaveChanges,
			};
		},
		[ updateBlockAttributes ]
	);

	/**
	 * In case the user added some content from the current template without the replace global style check. We check
	 * all the content and replace the global colors from the hardcoded version of #ffff to kubio-color-1. And we remove
	 * the typography added on the sections that can be found in the general settings
	 *
	 */
	const updateCurrentContentWithGlobalDataForCurrentPage = useCallback(
		( globalData ) => {
			updatedCurrentContent.current = true;

			if ( whatToImport === whatToImportValues.wholePage ) {
				return;
			}

			let templatePartsBlocks = [];
			let templateBlocks = [];
			if ( ! isClassicTemplate ) {
				templateBlocks = getBlocks();
				const templatePartBlockNames = [
					'kubio/header',
					'kubio/footer',
					'kubio/sidebar',
				];
				templatePartBlockNames.forEach( ( blockName ) => {
					const block = findBlockByName( templateBlocks, blockName );
					if ( ! block ) {
						return;
					}
					const currentTemplatePartInnerBlocks = getBlocks(
						block?.clientId
					);
					templatePartsBlocks = templatePartsBlocks.concat(
						currentTemplatePartInnerBlocks
					);
				} );
			}

			const contentBlocks = getBlocks( contentClientId );

			const blocksToUpdate = templateBlocks.concat(
				templatePartsBlocks,
				contentBlocks
			);

			updateCurrentContentWithGlobalDataForBlocks(
				blocksToUpdate,
				globalData
			);
		},
		[
			whatToImport,
			contentClientId,
			isClassicTemplate,
			updateCurrentContentWithGlobalDataForBlocks,
		]
	);

	const updateCurrentContentWithGlobalDataForAllPages = useCallback(
		( globalData ) => {
			const elementsToUpdate = pages.concat( templateParts, templates );
			elementsToUpdate.forEach( ( post ) => {
				//the current page is handled in another function
				//TODO use getBlocks to also see the what template parts are used on the current page to not updated them
				if ( post.id === currentPostId ) {
					return;
				}
				const content = _.get( post, 'content.raw', '' );

				const blocks = parse( content );
				if ( _.isEmpty( blocks ) ) {
					return;
				}
				const { blocks: updatedBlocks, blocksHaveChanges } =
					updateCurrentContentWithGlobalDataForBlocks(
						blocks,
						globalData,
						false
					);
				if ( ! blocksHaveChanges ) {
					return;
				}
				const updatedContent = serialize( updatedBlocks );
				const changes = {
					content: updatedContent,
				};
				const { id: postId, type: postType } = post;
				editEntityRecord( 'postType', postType, postId, changes );
			} );
		},
		[
			updateCurrentContentWithGlobalDataForBlocks,
			pages,
			templateParts,
			templates,
			currentPostId,
		]
	);
	const updateCurrentContentWithGlobalData = useCallback(
		( globalData ) => {
			if ( updatedCurrentContent.current ) {
				return;
			}
			updateCurrentContentWithGlobalDataForCurrentPage( globalData );
			//updateCurrentContentWithGlobalDataForAllPages(globalData);
		},
		[ updateCurrentContentWithGlobalDataForCurrentPage ]
	);

	const onReplaceGlobalSpacingInBlocks = useCallback(
		( blocks, globalData ) => {
			const newSectionSpacing = _.get(
				globalData,
				'globalStyle.style.descendants.sectionSpacing',
				{}
			);

			const sectionSpacingIsEqual = _.isEqual(
				currentSectionSpacingStyle,
				newSectionSpacing
			);
			if ( sectionSpacingIsEqual ) {
				return blocks;
			}

			let styleDifferences = getObjectDifference(
				newSectionSpacing,
				currentSectionSpacingStyle
			);

			styleDifferences = removeEmptyObjects( styleDifferences );

			const allowedBlocks = [
				'kubio/section',
				'kubio/navigation',
				'kubio/hero',
				'kubio/query-layout',
			];

			blocks.forEach( ( block ) => {
				const isKubioBlock = !! _.get( block, 'attributes.kubio' );
				//we dont set typography on template parts, only inside the content of the template parts
				if (
					! allowedBlocks.includes( block?.name ) ||
					! isKubioBlock
				) {
					return;
				}
				const defaultStyledComponent = getBlockDefaultElement(
					block?.name
				)?.name;
				const descendantPath = `attributes.kubio.style.descendants.${ defaultStyledComponent }`;
				const currentBlockDescendant = _.get(
					block,
					descendantPath,
					{}
				);

				const mergedData = _.merge(
					{},
					styleDifferences,
					currentBlockDescendant
				);
				_.set( block, descendantPath, mergedData );
			} );

			return blocks;
		},
		[ currentSectionSpacingStyle ]
	);
	/**
	 * Updated the global data if the user selected so. If the user did not want to update the global colors then replace the
	 * kubio colors with hardcoded colors and and the general typography to the sections/hero/navigation blocks found.
	 *
	 */
	const onProcessGlobalDataSettings = useCallback(
		( blocks, globalData ) => {
			if ( shouldConvertGlobalColors ) {
				onUpdateGeneralSettings( globalData );
				updateCurrentContentWithGlobalData( globalData );
			} else {
				blocks = onReplaceGlobalColorsInBlocks( blocks, globalData );
				blocks = onReplaceGlobalTypographyInBlocks(
					blocks,
					globalData
				);
				blocks = onReplaceGlobalSpacingInBlocks( blocks, globalData );
			}

			return blocks;
		},
		[
			onReplaceGlobalColorsInBlocks,
			onReplaceGlobalTypographyInBlocks,
			onReplaceGlobalSpacingInBlocks,
			updateCurrentContentWithGlobalData,
			shouldConvertGlobalColors,
			onUpdateGeneralSettings,
		]
	);

	return {
		onProcessGlobalDataSettings,
	};
};

export { useProcessGeneralSettings };
