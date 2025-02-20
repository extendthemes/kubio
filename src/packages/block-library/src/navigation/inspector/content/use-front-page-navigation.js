import { STORE_KEY } from '@kubio/constants';
import { refreshBlockStyleRefs } from '@kubio/utils';
import { parse } from '@wordpress/blocks';
import { useDispatch, useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import _ from 'lodash';

const blockEditorStore = 'core/block-editor';

function useFrontPageNavigation( dataHelper ) {
	const { replaceBlock, selectBlock } = useDispatch( blockEditorStore );
	const { isGutentag } = useSelect( ( select ) => {
		return {
			isGutentag: select( STORE_KEY ) ? true : false,
		};
	}, [] );

	if ( ! isGutentag ) {
		return {
			showCopyFrontpage: false,
			copyNavFromFrontpage: _.noop(),
			isNavigationLinkedToFrontPage: false,
			onCopyFrontNavigationChange: _.noop(),
		};
	}

	const {
		currentFrontEntity,
		getEntityRecords,
		currentSlug,
		getEntityRecordEdits,
	} = useSelect( ( select ) => {
		// eslint-disable-next-line no-shadow
		const {
			getEntityRecords,
			getEntityRecordEdits,
			getEditedEntityRecord,
		} = select( 'core' );
		// eslint-disable-next-line no-shadow
		const currentSlug = _.get( select( STORE_KEY ).getPage(), 'slug', '' );

		// eslint-disable-next-line no-shadow
		const currentFrontEntity = getEditedEntityRecord(
			'root',
			'site'
		).show_on_front;

		return {
			currentSlug,
			getEntityRecordEdits,
			getEntityRecords,
			currentFrontEntity,
		};
	}, [] );

	const { frontendHeaderSlug, frontendNavigation } = useMemo( () => {
		if ( currentFrontEntity !== 'page' ) {
			return { frontendHeaderSlug: '', frontendNavigation: false };
		}

		const hooks = { getEntityRecordEdits, getEntityRecords };
		const frontPageTemplateBlocks = getBlocksForSlug( {
			slug: 'front-page',
			type: 'wp_template',
			hooks,
		} );
		if ( ! frontPageTemplateBlocks ) {
			return { frontendHeaderSlug: '', frontendNavigation: false };
		}
		const frontendHeaderBlock = frontPageTemplateBlocks.filter(
			function ( value ) {
				return value.name === 'kubio/header';
			}
		)[ 0 ];

		// eslint-disable-next-line no-shadow
		const frontendHeaderSlug = _.get(
			frontendHeaderBlock,
			'attributes.slug'
		);

		// is edited?
		// eslint-disable-next-line @wordpress/no-unused-vars-before-return
		const frontHeaderBlocks = getBlocksForSlug( {
			slug: frontendHeaderSlug,
			type: 'wp_template_part',
			hooks,
		} );

		if ( ! frontPageTemplateBlocks ) {
			return { frontendHeaderSlug: '', frontendNavigation: false };
		}
		// eslint-disable-next-line no-shadow
		const frontendNavigation = frontHeaderBlocks?.filter(
			function ( value ) {
				return value.name === 'kubio/navigation';
			}
		)[ 0 ];

		return {
			frontendHeaderSlug,
			frontendNavigation,
		};
	}, [] );

	const showCopyFrontpage = useMemo( () => {
		const headerElement = dataHelper.withParent();
		return (
			currentSlug !== 'front_page' &&
			frontendHeaderSlug !== headerElement.getAttribute( 'slug' ) &&
			frontendNavigation !== false
		);
	}, [ frontendHeaderSlug, currentSlug ] );

	const copyNavFromFrontpage = () => {
		if ( frontendNavigation !== false ) {
			let clonedNavigation = _.cloneDeep( frontendNavigation );
			clonedNavigation = refreshBlockStyleRefs( clonedNavigation );
			//Replace current Navigation block
			replaceBlock( dataHelper.clientId, clonedNavigation );
			selectBlock( clonedNavigation?.clientId );
		}
	};

	const onCopyFrontNavigationChange = () => {
		copyNavFromFrontpage();
	};

	return {
		frontendNavigation,
		showCopyFrontpage,
		copyNavFromFrontpage,
		onCopyFrontNavigationChange,
	};
}

function getBlocksForSlug( { slug, type, hooks } ) {
	const { getEntityRecords, getEntityRecordEdits } = hooks;
	const posts = getEntityRecords( 'postType', type, {
		per_page: -1,
	} );
	const post = posts.find( function ( value ) {
		return value.slug === slug;
	} );

	if ( ! post ) {
		return;
	}
	const editedPost = getEntityRecordEdits( 'postType', post, post.id );
	let blocks;
	if ( editedPost ) {
		blocks = editedPost.blocks;
	} else {
		blocks = parse( post?.content?.raw );
	}

	return blocks;
}

export { useFrontPageNavigation };
