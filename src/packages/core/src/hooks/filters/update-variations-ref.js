import { GLOBAL_SESSION_ID, SESSION_STORE_KEY } from '@kubio/constants';
import { generateId, hasKubioSupport, queueCall } from '@kubio/utils';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useRegistry, useSelect } from '@wordpress/data';
import { useLayoutEffect } from '@wordpress/element';
import _, { find, get, isArray, set } from 'lodash';
import { isKubioEditor, useIsBlockPreview } from '../..';

const walkTemplateInnerBlocks = ( blocks, callback ) => {
	blocks = ! isArray( blocks ) ? [ blocks ] : blocks;

	blocks.forEach( ( block ) => {
		if ( ! block ) {
			return;
		}
		callback( block );
		walkTemplateInnerBlocks( block[ 2 ] || [], callback );
	} );
};

const updateBlocksDefaultVariations = ( blockName, registry ) =>
	window.requestIdleCallback( () => {
		const state = registry.stores[ 'core/blocks' ]?.store.getState();

		if ( ! state ) {
			return;
		}

		if ( blockName.startsWith( 'kubio/' ) ) {
			//Clone deep is used on purpose
			const variations = _.cloneDeep(
				state.blockVariations[ blockName ] || []
			);
			const defaultVariation = find( variations, { isDefault: true } );

			if ( defaultVariation ) {
				set(
					defaultVariation,
					`attributes.kubio.styleRef`,
					generateId()
				);
				set( defaultVariation, `attributes.kubio.hash`, generateId() );

				const refsMap = {};
				walkTemplateInnerBlocks(
					defaultVariation.innerBlocks,
					( block ) => {
						const currentRef = get(
							block,
							`1.kubio.styleRef`,
							generateId()
						);

						if ( currentRef ) {
							refsMap[ currentRef ] =
								refsMap[ currentRef ] || generateId();
							set(
								block,
								`1.kubio.styleRef`,
								refsMap[ currentRef ]
							);
						} else {
							set( block, `1.kubio.styleRef`, generateId() );
						}
						set( block, `1.kubio.hash`, generateId() );
					}
				);
			}
			state.blockVariations[ blockName ] = variations;
		}
	} );

const updateBlocksVariationsQueue = queueCall( ( queue ) => {
	const processed = [];

	for ( const pair of queue ) {
		if ( processed.includes( pair[ 0 ] ) ) {
			continue;
		}

		processed.push( pair[ 0 ] );

		updateBlocksDefaultVariations( ...pair );
	}
}, 100 );

const KubioUpdateVariationsRef = ( { BlockListBlock, ...props } ) => {
	const { wasBlockJustInserted } = useSelect( ( select ) =>
		select( 'core/block-editor' )
	);

	const registry = useRegistry();
	const justInserted = wasBlockJustInserted?.( props.clientId );
	useLayoutEffect( () => {
		if ( ! justInserted || ! isKubioEditor() ) {
			return;
		}

		// read when needed, not subscribed: every block rendered again when the variations finished loading
		const variationsLoaded = registry
			.select( SESSION_STORE_KEY )
			.getProp( GLOBAL_SESSION_ID, 'variations-loaded' );

		if ( variationsLoaded ) {
			updateBlocksVariationsQueue( props.name, registry );
		}
	}, [ justInserted, props.name, registry ] );

	return <BlockListBlock { ...props } />;
};

const withUpdateVariationsRef = createHigherOrderComponent(
	( BlockListBlock ) => {
		return ( props ) => {
			const isBlockPreview = useIsBlockPreview();

			if ( isBlockPreview || ! hasKubioSupport( props.name ) ) {
				return <BlockListBlock { ...props } />;
			}

			return (
				<KubioUpdateVariationsRef
					BlockListBlock={ BlockListBlock }
					{ ...props }
				/>
			);
		};
	},
	'withLocalId'
);

export { withUpdateVariationsRef };
