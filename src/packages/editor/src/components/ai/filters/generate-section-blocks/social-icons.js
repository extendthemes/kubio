import { getNamesOfBlocks } from '@kubio/block-library';
import { cloneBlock } from '@wordpress/blocks';
import { addFilter } from '@wordpress/hooks';
import _, { filter } from 'lodash';
import { defaultIconsByType, iconGroupByIconName } from './social-icons-config';
import { kubioCloneDeep } from '@kubio/utils';

const { SECTION, SOCIAL_ICONS } = getNamesOfBlocks();
const getNewIconName = ( iconType, iconReference ) => {
	const iconGroup = _.get( iconGroupByIconName, iconReference );
	const defaultIcon = defaultIconsByType[ iconType ];
	if ( ! iconGroup ) {
		return defaultIcon;
	}
	return _.get( iconGroup, iconType, defaultIcon );
};
const getUpdatedSocialIconsWithAi = ( { block, siteContext } ) => {
	const socialIconsData = _.get( siteContext, 'contact.socials', [] );
	const aSocialUrlIsSet = filter( socialIconsData, ( { url } ) => !! url );
	if (
		! socialIconsData ||
		_.isEmpty( socialIconsData ) ||
		! aSocialUrlIsSet.length
	) {
		return block;
	}

	const iconNamePath = 'attributes.icon.name';
	const socialsWithLinks = socialIconsData.filter( ( { url } ) => url );

	//only get the social blocks that have url set in the ai wizard
	const socialBlocks = block.innerBlocks;

	const filteredSocialBlocks = socialBlocks.filter( ( socialBlock ) => {
		const blockIconName = _.get( socialBlock, iconNamePath );
		return socialsWithLinks.find( ( { type } ) =>
			blockIconName.includes( type )
		);
	} );

	const missingIcons = [];

	//we get one icon used in the block so we know what new icons we should add that look similar
	let iconUsedInBlock = null;
	socialsWithLinks.forEach( ( { type, url } ) => {
		const blockForCurrentType = filteredSocialBlocks.find(
			( socialBlock ) => {
				const iconName = _.get( socialBlock, iconNamePath );
				return iconName.includes( type );
			}
		);
		if ( blockForCurrentType ) {
			_.set( blockForCurrentType, 'attributes.link.value', url );
			iconUsedInBlock = _.get(
				blockForCurrentType,
				'attributes.icon.name'
			);
		} else {
			missingIcons.push( {
				type,
				url,
			} );
		}
	} );

	//add missing icons
	missingIcons.forEach( ( { type, url } ) => {
		const referenceBlock = socialBlocks[ socialBlocks.length - 1 ];

		//for some reason even if the block is cloned the object is the same so when you change something in the new
		//block the reference block is also modified
		const newSocialBlock = kubioCloneDeep( cloneBlock( referenceBlock ) );

		//remove stylref so the blocks won't get linked
		_.unset( newSocialBlock, 'attributes.kubio.styleRef' );
		_.set( newSocialBlock, 'attributes.link.value', url );
		const newIcon = getNewIconName( type, iconUsedInBlock );
		_.set( newSocialBlock, 'attributes.icon.name', newIcon );
		filteredSocialBlocks.push( newSocialBlock );
	} );
	block.innerBlocks = filteredSocialBlocks;
	return block;
};
addFilter(
	'kubio.ai.generateSectionBlocks.afterBlockGenerated',
	'social-icons',
	( block, siteContext, pageContext, rootBlocks ) => {
		if ( block.name !== SOCIAL_ICONS ) {
			return block;
		}
		const rootBlock = Array.isArray( rootBlocks )
			? rootBlocks[ 0 ]
			: rootBlocks;
		const isSection = rootBlock.name === SECTION;

		//For content and footer. The top bar social blocks will be in the navigation block so it will skip this check
		if ( isSection ) {
			const allowedCategories = [ 'contact', 'footer-section', 'footer' ];
			const category = _.get(
				rootBlock,
				'attributes.kubioAI.meta.category'
			);
			if ( ! allowedCategories.includes( category ) ) {
				return block;
			}
		}

		return getUpdatedSocialIconsWithAi( {
			block,
			siteContext,
		} );
	}
);
addFilter(
	'kubio.navigation.topBarBlockBeforeInsert',
	'social-icons',
	( block, siteContext ) => {
		if ( block.name !== SOCIAL_ICONS ) {
			return block;
		}

		return getUpdatedSocialIconsWithAi( {
			block,
			siteContext,
		} );
	}
);
