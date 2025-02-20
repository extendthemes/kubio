import _ from 'lodash';
import { generateColorVariants } from '@kubio/global-data';
import tinycolor from 'tinycolor2';
import { getObjectDifference } from '@kubio/utils';
import { getColibriData } from '@kubio/core';
import { getBlockDefaultElement } from '@kubio/core';
import { blogPostTemplatesSlugs, blogTemplatesSlugs } from '../../../config';
import { extraBodyStyleDefaultStyle } from './default-body-style';
/**
 * Used to clean up the values saved in the shortcodes for different blocks. Because we don't also import those shortcodes
 *
 * @param blocks
 */
const cleanShortcodeFromBlocks = ( blocks ) => {
	blocks.forEach( ( block ) => {
		const blockName = block?.name;

		switch ( blockName ) {
			case 'kubio/contact':
			case 'kubio/subscribe-form':
				_.set( block, [ 'attributes', 'shortcode' ], '' );
				_.set( block, [ 'attributes', 'formId' ], '' );
				break;

			case 'kubio/shortcode':
				_.set( block, [ 'attributes', 'shortcode' ], '' );
				break;
		}

		const innerBocks = _.get( block, 'innerBlocks', [] );
		cleanShortcodeFromBlocks( innerBocks );
	} );

	return blocks;
};

const getNewTemplateTitleAndSlug = ( {
	isFrontPageClassic,
	isClassicTemplate,
	classicTemplateSlug,
	postType,
	currentPostTitle,
} ) => {
	let assignTemplateToPage = postType === 'page';
	let title = `${ currentPostTitle } template`;
	let slug = title;
	const blogTemplates = blogTemplatesSlugs;
	const blogPostTemplates = blogPostTemplatesSlugs;
	const isSearchTemplate = 'search' === classicTemplateSlug;
	const isNotFoundTemplate = '404' === classicTemplateSlug;
	const isClassicBlog =
		isClassicTemplate && blogTemplates.includes( classicTemplateSlug );

	const isClassicBlogPost =
		isClassicTemplate && blogPostTemplates.includes( classicTemplateSlug );
	if ( isFrontPageClassic ) {
		title = 'Front page';
		slug = 'front-page';
		assignTemplateToPage = false;
	} else if ( isClassicBlog ) {
		title = 'Index';
		slug = 'index';
		assignTemplateToPage = false;
	} else if ( isClassicBlogPost ) {
		title = 'Single Post';
		slug = 'single';
		assignTemplateToPage = false;
	} else if ( isSearchTemplate ) {
		title = 'Search';
		slug = 'search';
		assignTemplateToPage = false;
	} else if ( isNotFoundTemplate ) {
		title = '404';
		slug = '404';
		assignTemplateToPage = false;
	} else if ( postType ) {
		slug = `${ postType }-${ slug }`;
	}

	return { title, slug, assignTemplateToPage };
};

const replaceColorWithKubioColorInBlock = ( { block, colorPalette } ) => {
	colorPalette = _.cloneDeep( colorPalette );
	const updatedBlock = _.cloneDeep( block );
	let hasUpdates = false;

	const colorPaletteVariants = generateColorVariants( colorPalette );
	const convertArrayColorToHexString = ( rgbColor ) => {
		if ( ! Array.isArray( rgbColor ) ) {
			return rgbColor;
		}
		let type;
		if ( rgbColor.length === 4 ) {
			type = 'rgba';
		} else {
			type = 'rgb';
		}
		const rgbValue = `${ type }(${ rgbColor.join( ', ' ) })`;

		//when converting from kubio colors to rgb colors we store them as hex
		return rgbValue;
	};

	colorPalette.forEach( ( item ) => {
		item.color = convertArrayColorToHexString( item.color );
	} );
	colorPaletteVariants.forEach( ( item ) => {
		item.color = convertArrayColorToHexString( item.color );
	} );

	const onReplaceColorWithKubioColorsInner = ( block ) => {
		const kubioAttribute = _.get( block, 'attributes.kubio', {} );
		_.eachDeep(
			kubioAttribute,
			( value, key, parentValue ) => {
				if ( typeof value !== 'string' ) {
					return;
				}
				if ( value.startsWith( '#' ) ) {
					value = tinycolor( value ).toRgbString();
				}
				if ( value.startsWith( 'rgb' ) ) {
					const replaceColorFunc = ( { color, slug } ) => {
						if ( color === value ) {
							hasUpdates = true;
							const tColor = tinycolor( color );
							parentValue[
								key
							] = `rgba(var(--${ slug }),${ tColor.getAlpha() })`;
							return true;
						}
						return false;
					};
					const replacedColor = colorPalette.find( replaceColorFunc );

					//first search in the kubio colors then in the variants
					if ( ! replacedColor ) {
						colorPaletteVariants.find( replaceColorFunc );
					}
				}
			},
			{ leavesOnly: true }
		);
		const { innerBlocks } = block;
		innerBlocks.forEach( ( innerBlock ) => {
			onReplaceColorWithKubioColorsInner( innerBlock );
		} );
	};

	onReplaceColorWithKubioColorsInner( updatedBlock );

	return { updatedBlock, hasUpdates };
};

const getBodyStyleFromGlobalData = ( globalData ) => {
	const globalBodyPath = 'globalStyle.style.descendants.body';
	const bodyStyle = _.cloneDeep( _.get( globalData, globalBodyPath, {} ) );
	return bodyStyle;
};

const getTypographyDataHelperAndOptions = ( {
	block,
	dataHelperHooksData,
} ) => {
	const dataHelper = getColibriData(
		{
			autoSave: true,
			loadColibriData: false,
			ownProps: block,
		},
		dataHelperHooksData
	);
	const defaultStyledComponent = getBlockDefaultElement( block?.name )?.name;
	const storeOptions = {
		styledComponent: defaultStyledComponent,
	};

	return {
		dataHelper,
		storeOptions,
		defaultStyledComponent,
	};
};

//no need to deepCopy the block because it was already done by the color palette logic
const replaceHardcodedBodyStyle = ( { block, generalBodyStyle } ) => {
	let hasUpdates = false;
	const defaultStyledComponent = getBlockDefaultElement( block?.name )?.name;
	const descendantPath = `attributes.kubio.style.descendants.${ defaultStyledComponent }`;
	const currentBlockDescendant = _.get( block, descendantPath, {} );

	const generalBodyStyleWithDefaults = _.merge(
		{},
		extraBodyStyleDefaultStyle,
		generalBodyStyle
	);

	const styleDiff = removeEmptyObjects(
		getObjectDifference(
			currentBlockDescendant,
			generalBodyStyleWithDefaults
		)
	);

	//if there are any differences between the current style and the defaults.
	//Check if the difference object is the same with the current object. If it is no need to update
	if (
		! _.isEmpty( styleDiff ) &&
		! _.isEqual( styleDiff, currentBlockDescendant )
	) {
		_.set( block, descendantPath, styleDiff );
		hasUpdates = true;
	}

	return { updatedBlock: block, hasUpdates };
};
function removeEmptyObjects( obj ) {
	return _( obj )
		.pickBy( _.isObject ) // pick objects only
		.mapValues( removeEmptyObjects ) // call only for object values
		.omitBy( _.isEmpty ) // remove all empty objects
		.assign(
			_.omitBy(
				obj,
				( item ) => _.isObject( item ) && ! Array.isArray( item )
			)
		) // assign back primitive values
		.value();
}
export {
	getNewTemplateTitleAndSlug,
	cleanShortcodeFromBlocks,
	replaceColorWithKubioColorInBlock,
	getBodyStyleFromGlobalData,
	replaceHardcodedBodyStyle,
	getTypographyDataHelperAndOptions,
	removeEmptyObjects,
};
