import { useGetGlobalSessionProp } from '@kubio/editor-data';
import {
	kubioCloneDeep,
	onOpenTemplateGalleryWithParams,
	transformTemplateToBlock,
} from '@kubio/utils';
import {
	select as globalSelect,
	useDispatch,
	useSelect,
} from '@wordpress/data';
import { useEffect, useMemo, useState } from '@wordpress/element';
import { get } from 'lodash';
import { scrollToBlockId } from '../header/predefined-layouts/utils';

const getKubioCategories = ( area ) => {
	let categories =
		globalSelect( 'core/block-editor' ).getSettings()
			?.__experimentalBlockPatternCategories || [];

	categories = categories
		.filter( ( { name } ) => name.startsWith( `${ area }/` ) )
		.map( ( { name } ) =>
			name
				.replace( `${ area }/`, '' )
				.replace( /\./gim, '' )
				.toLowerCase()
		);

	return categories;
};

const openSectionsLibrary = ( block, replaceFunction ) => {
	let categoryType = 'kubio-content';

	switch ( block.name ) {
		case 'kubio/hero':
		case 'kubio/header':
		case 'kubio/navigation-section':
			categoryType = 'kubio-header';
			break;
		case 'kubio/footer':
			categoryType = 'kubio-footer';
			break;
	}

	const onActionFunc = async ( pattern ) => {
		const template = kubioCloneDeep( pattern.content );
		const blocks = transformTemplateToBlock( template );
		replaceFunction( block.clientId, blocks );
	};

	let category = get( block, 'attributes.kubioAI.meta.category' );

	// try to guess the category based on the block anchor
	if ( ! category ) {
		const categories = getKubioCategories( categoryType );
		const anchor = get( block, 'attributes.anchor', '' )
			.replace( /-\d+$/, '' )
			.replace( /\./gim, '' )
			.toLowerCase();

		if ( categories.includes( anchor ) ) {
			category = anchor;
		}
	}

	if ( category ) {
		category = `${ categoryType }/${ category }`;
	}

	onOpenTemplateGalleryWithParams( {
		page: 'sections',
		disabledPages: [ 'starterSite', 'pages' ],
		sections: {
			categoryType,
			category,
			onActionFunc,
		},
	} );
};

const defaultSectionActionData = {
	sectionAction: null,
	sectionId: null,
};

export default function InitialSectionAction() {
	const isEditorReady = useGetGlobalSessionProp( 'ready', false );
	const variationsLoaded = useGetGlobalSessionProp( 'variations-loaded' );
	const [ variationsRegistered, setVariationsRegistered ] = useState( false );
	const [ sectionActionData, setSectionActionData ] = useState(
		defaultSectionActionData
	);

	const blocksIdsMap = useSelect( ( select ) => {
		const { getClientIdsWithDescendants, getBlock } =
			select( 'core/block-editor' );
		const ids = getClientIdsWithDescendants();
		const blocks = ids.map( ( id ) => getBlock( id ) );

		return blocks
			.map( ( block ) => {
				const anchor = block.attributes?.anchor;
				if ( anchor ) {
					return {
						anchor,
						block,
					};
				}

				return null;
			} )
			.filter( Boolean );
	} );

	const { selectBlock, replaceBlocks } = useDispatch( 'core/block-editor' );

	const waitForVariations = useMemo( () => {
		return sectionActionData.sectionAction === 'replace';
	}, [ sectionActionData ] );

	useEffect( () => {
		if ( isEditorReady ) {
			const url = new URL( window.location.href );

			const action = url.searchParams.get( 'section_action' );
			const id = url.searchParams.get( 'section_id' );

			setSectionActionData( ( prevValue ) => {
				if ( prevValue === defaultSectionActionData ) {
					return {
						sectionAction: action,
						sectionId: id,
					};
				}
				return prevValue;
			} );

			url.searchParams.delete( 'section_action' );
			url.searchParams.delete( 'section_id' );
			window.history.replaceState( null, '', url.toString() );
		}
	}, [ isEditorReady ] );

	// we do this because the patterns registry is delayed
	useEffect( () => {
		if ( variationsLoaded ) {
			const toutId = setTimeout( () => {
				setVariationsRegistered( true );
			}, 200 );

			return () => clearTimeout( toutId );
		}
	}, [ variationsLoaded ] );

	useEffect( () => {
		const { sectionAction, sectionId } = sectionActionData;
		if ( ! sectionAction || ! sectionId ) {
			return;
		}

		const variationsOK = waitForVariations ? variationsRegistered : true;

		if ( isEditorReady ) {
			const block = blocksIdsMap.find(
				( b ) => b.anchor === sectionId
			)?.block;

			if ( ! block ) {
				return;
			}

			scrollToBlockId( block.clientId );

			switch ( sectionAction ) {
				case 'select':
				case 'edit':
					selectBlock( block.clientId );
					setSectionActionData( defaultSectionActionData );
					break;
				case 'replace':
					selectBlock( block.clientId );
					if ( variationsOK ) {
						openSectionsLibrary( block, replaceBlocks );
						setSectionActionData( defaultSectionActionData );
					}
					break;
			}
		}
	}, [
		blocksIdsMap,
		isEditorReady,
		replaceBlocks,
		selectBlock,
		variationsLoaded,
		variationsRegistered,
		waitForVariations,
		sectionActionData,
	] );

	return null;
}
