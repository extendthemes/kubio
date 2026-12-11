import { STORE_KEY as KUBIO_STORE_KEY } from '@kubio/constants';
import { useGlobalSessionProp } from '@kubio/editor-data';
import { select as storeSelect, useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import { SectionsListArea } from '../index';
import { LABEL_BY_TEMPLATE_PART_AREA } from '../constants';
import { PlaceholderSectionListArea } from './placeholder-section-list-area';
function ClassicThemeSectionList( props ) {
	const { selectBlock, removeBlocks, reorderBlocks } = props;
	const { blockTypes, getBlocks, isPage } = useSelect( ( select ) => {
		const { getPage } = select( KUBIO_STORE_KEY );
		const siteData = storeSelect( 'core' ).getEditedEntityRecord(
			'root',
			'site'
		);

		let currentPage;
		if ( getPage ) {
			currentPage = getPage();
		}

		const context = _.get( currentPage, 'context', {} );
		const { postType, postId } = context;
		const showPageOnFront = siteData?.show_on_front === 'page';
		const isBlogPage =
			showPageOnFront &&
			parseInt( siteData?.page_for_posts ) === parseInt( postId );
		const isPage_ = postType === 'page' && ! isBlogPage;

		return {
			isPage: isPage_,
			blockTypes: select( 'core/blocks' ).getBlockTypes(),
			getBlocks: select( 'core/block-editor' ).getBlocks,
		};
	} );

	// a header / footer template part edited on its own: its blocks are at the root, there is no wrapper block
	const templatePartArea = useSelect( ( select ) => {
		const { getEditedPostType, getEditedPostId } =
			select( KUBIO_STORE_KEY );
		if ( getEditedPostType?.() !== 'wp_template_part' ) {
			return null;
		}
		return (
			select( 'core' ).getEditedEntityRecord(
				'postType',
				'wp_template_part',
				getEditedPostId()
			)?.area || null
		);
	}, [] );

	const [ currentPageHasBlockContent ] = useGlobalSessionProp(
		'currentPageHasBlocksContent',
		true,
		[]
	);

	const classicThemeZone = useMemo( () => {
		const sectionsListAreaProps = {
			selectBlock,
			removeBlocks,
			reorderBlocks,
			innerBlocks: getBlocks(),
			templatePart: templatePartArea ? { area: templatePartArea } : {},
			blockTypes,
			label:
				LABEL_BY_TEMPLATE_PART_AREA[ templatePartArea ] ||
				__( 'Content', 'kubio' ),
		};

		return (
			currentPageHasBlockContent && (
				<SectionsListArea { ...sectionsListAreaProps } />
			)
		);
	}, [
		selectBlock,
		removeBlocks,
		reorderBlocks,
		getBlocks,
		blockTypes,
		currentPageHasBlockContent,
		templatePartArea,
	] );
	return (
		<>
			{ isPage && <PlaceholderSectionListArea area={ 'header' } /> }
			{ classicThemeZone }
			{ isPage && <PlaceholderSectionListArea area={ 'footer' } /> }
		</>
	);
}

export { ClassicThemeSectionList };
