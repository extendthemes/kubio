import { useSelect, useDispatch, select as rootSelect } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
import { getBlackWizardSectionCategory } from '../../ai/components/black-wizard-onboarding/wizard/black-wizard-generator';
import { normalizeSection } from '@kubio/ai';
import { transformBlockToTemplate } from '@kubio/utils';
import _ from 'lodash';
import { parse } from '@wordpress/blocks';
import { getInnerHeaderBlocks } from '../../ai/hooks/set-inner-header';
import { INNER_HERO_ANCHOR } from '@kubio/constants';

const useExportAiStructure = () => {
	const { contentSectionsBlocks } = useSelect( ( select ) => {
		const { getClientIdsWithDescendants, getBlock, getBlocks } =
			select( 'core/block-editor' );

		const { currentPageHasFSETemplate } = select( STORE_KEY ) || {};

		const isCurrentTemplateFSE = currentPageHasFSETemplate?.();

		let postContentClientId = null;

		if ( isCurrentTemplateFSE ) {
			postContentClientId = getClientIdsWithDescendants().find(
				( clientId ) =>
					getBlock( clientId )?.name === 'core/post-content'
			);

			if ( postContentClientId ) {
				return {
					contentSectionsBlocks: getBlocks( postContentClientId ),
				};
			}
		}

		return {
			contentSectionsBlocks: [],
		};
	}, [] );

	const heroBlock = useSelect( ( select ) => {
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

		const headerInnerBlocks =
			getBlockOrder( headerClientId ).map( getBlock );
		const heroBlock = headerInnerBlocks.find(
			( block ) => block.name === 'kubio/hero'
		);
		return heroBlock;
	}, [] );

	const onExportAiStructure = async () => {
		const innerHero = await getInnerHeroBlock();
		const sectionsBlocksToExport = [
			heroBlock,
			innerHero,
			...contentSectionsBlocks,
		].filter( Boolean );
		let hasError = false;
		const aiStructureById = {};

		sectionsBlocksToExport.forEach( ( sectionBlock ) => {
			if ( hasError ) {
				return;
			}
			const sectionId = _.get( sectionBlock, 'attributes.anchor' );
			if ( ! sectionId ) {
				// eslint-disable-next-line no-alert
				window.alert(
					`Section with clientId: ${ sectionBlock.clientId } does not have anchor. Please update the design and reexport`
				);
				hasError = true;
				return;
			}
			//if the same id is used on two sections give error as it will break our caching because we use the anchor id
			if ( aiStructureById[ sectionId ] ) {
				// eslint-disable-next-line no-alert
				window.alert(
					`Multiple sections use the anchor ${ sectionId }, the id should be unique. Please update the design and reexport`
				);
				hasError = true;
				return;
			}
			const sectionTemplate = transformBlockToTemplate( sectionBlock );
			const category = getBlackWizardSectionCategory( sectionBlock );
			const structure = normalizeSection( sectionTemplate, category, {
				includeContent: true,
			} );
			aiStructureById[ sectionId ] = structure;
		} );
		if ( hasError ) {
			return;
		}
		const aiStructureByIdJsonString = JSON.stringify( aiStructureById );
		const blob = new Blob( [ aiStructureByIdJsonString ], {
			type: 'application/json',
		} );
		const link = document.createElement( 'a' );
		link.href = URL.createObjectURL( blob );
		link.download = 'ai-structure.json'; // Set the file name

		// Trigger the download by clicking the link
		link.click();

		// Clean up the URL object
		URL.revokeObjectURL( link.href );
	};
	return {
		onExportAiStructure,
	};
};

const getInnerHeroBlock = async () => {
	const innerHeaderBlocks = await getInnerHeaderBlocks();
	if ( _.isEmpty( innerHeaderBlocks ) ) {
		return null;
	}
	const innerHeroBlock = innerHeaderBlocks[ 1 ];
	_.set( innerHeroBlock, 'attributes.anchor', INNER_HERO_ANCHOR );
	return innerHeroBlock;
};

export { useExportAiStructure };
