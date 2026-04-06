import { useSelect } from '@wordpress/data';
import _ from 'lodash';
import { STORE_KEY } from '@kubio/constants';
import { getInnerHeaderBlocks } from '../../../components/ai/hooks/set-inner-header';
import {
	cleanFontFamilyFromBlocks,
	transformBlockToTemplate,
	getSectionIsHeroAccent,
} from '@kubio/utils';

import { useOnValidateContentBeforeSave } from './use-on-validate-content-before-save';
import { useOnMenuItemsWithoutHomeAndBlog } from './use-on-menu-items-without-home-and-blog';

const useGetContentForSave = ( {
	saveForAllThemesWithCurrentStyle,
	currentImportDesignConfig,
	importDesignIndex,
} = {} ) => {
	const { menuItemsLabels } = useOnMenuItemsWithoutHomeAndBlog();
	const { contentSectionsBlocks } = useSelect( ( select ) => {
		const { getClientIdsWithDescendants, getBlock, getBlocks } =
			select( 'core/block-editor' );

		const { currentPageHasFSETemplate } = select( STORE_KEY ) || {};

		const isCurrentTemplateFSE = currentPageHasFSETemplate?.();

		let postContentClientId = null;
		let contentSectionsBlocks = [];
		if ( isCurrentTemplateFSE ) {
			postContentClientId = getClientIdsWithDescendants().find(
				( clientId ) =>
					getBlock( clientId )?.name === 'core/post-content'
			);

			if ( postContentClientId ) {
				contentSectionsBlocks = getBlocks( postContentClientId );
			}
		}

		return {
			contentSectionsBlocks,
		};
	}, [] );
	const frontHeaderBlocks = useSelect( ( select ) => {
		const { getClientIdsWithDescendants, getBlock, getBlockOrder } =
			select( 'core/block-editor' );

		const getClientIdByBlockName = ( blockName ) => {
			const names = _.castArray( blockName );
			const block = getClientIdsWithDescendants()
				.map( ( clientId ) => getBlock( clientId ) )
				.find( ( b ) => names.includes( b.name ) );

			return block?.clientId;
		};
		const getHeaderClientId = () => {
			return getClientIdByBlockName( 'kubio/header' );
		};
		const headerClientId = getHeaderClientId();
		if ( ! headerClientId ) {
			return null;
		}

		const frontHeaderBlocks =
			getBlockOrder( headerClientId ).map( getBlock );

		return frontHeaderBlocks;
	}, [] );

	const { getContentIsValidAndNotifyUserIfNot } =
		useOnValidateContentBeforeSave();
	const getContentForSave = async () => {
		const innerHeaderBlocks = await getInnerHeaderBlocks();

		const isValid = getContentIsValidAndNotifyUserIfNot( {
			contentSectionsBlocks,
			frontHeaderBlocks,
			innerHeaderBlocks,
		} );
		if ( ! isValid ) {
			return null;
		}
		const heroAccentSectionBlock = contentSectionsBlocks.find(
			getSectionIsHeroAccent
		);
		const contentSectionsBlocksWithoutHeroAccent =
			contentSectionsBlocks.filter( ( sectionBlock ) => {
				//also works if no heroAccentIsPResent
				return (
					sectionBlock?.clientId !== heroAccentSectionBlock?.clientId
				);
			} );
		if ( heroAccentSectionBlock ) {
		}
		const contentToSave = cleanFontFamilyFromBlocks(
			contentSectionsBlocksWithoutHeroAccent || []
		).map( transformBlockToTemplate );
		const frontHeaderToSave = cleanFontFamilyFromBlocks(
			frontHeaderBlocks || []
		).map( transformBlockToTemplate );
		const innerHeaderToSave = cleanFontFamilyFromBlocks(
			innerHeaderBlocks || []
		).map( transformBlockToTemplate );

		//hero accent is optional
		let heroAccentToSave = false;
		if ( heroAccentSectionBlock ) {
			heroAccentToSave = transformBlockToTemplate(
				cleanFontFamilyFromBlocks( heroAccentSectionBlock )
			);
		}

		if (
			_.isEmpty( contentToSave ) ||
			_.isEmpty( frontHeaderToSave ) ||
			_.isEmpty( innerHeaderToSave ) ||
			_.isEmpty( menuItemsLabels )
		) {
			return null;
		}

		const isPrimaryIndex = currentImportDesignConfig.isPrimary;
		const content = {};
		//saving for all themes and import design index
		if ( saveForAllThemesWithCurrentStyle ) {
			//save content
			content.content = contentToSave;
			if ( ! _.isEmpty( menuItemsLabels ) ) {
				//save menu if exist
				content.innerPages = menuItemsLabels;
			}
			//For second and third front page index also save the headers to reused for all themes of that style
			if ( ! isPrimaryIndex ) {
				_.set(
					content,
					//the index:actualIndex is used to no be converted by php to indexed array so we stay with associative array.
					`dataByImportDesignIndex.index:${ importDesignIndex }`,
					{
						frontHeader: frontHeaderToSave,
						innerHeader: innerHeaderToSave,
					}
				);
			}
		} else {
			if ( isPrimaryIndex ) {
				content.frontHeader = frontHeaderToSave;
				content.innerHeader = innerHeaderToSave;
			}

			content.heroAccent = heroAccentToSave;
		}

		return content;
	};

	return {
		getContentForSave,
	};
};

export { useGetContentForSave };
