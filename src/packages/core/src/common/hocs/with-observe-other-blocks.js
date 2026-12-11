import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { castArray, isEmpty, isString } from 'lodash';
import isEqual from 'react-fast-compare';
import { useKubioBlockContext } from '../../context';

const withObserveOtherBlocks = ( mapSelectObserverBlockClientIds ) =>
	compose(
		createHigherOrderComponent(
			( WrappedComponent ) => ( ownProps ) => {
				const [ observedBlocks, setObservedBlocks ] = useState( null );
				const observedBlocksHashes = useRef( null );
				const { dataHelper } = useKubioBlockContext();

				const mapSelect = useCallback(
					( select, registry ) =>
						mapSelectObserverBlockClientIds( select, ownProps, {
							dataHelper,
							registry,
						} ),
					[ ownProps, dataHelper ]
				);

				const previousRef = useRef( {
					ids: [],
					hashes: [],
				} );

				const { nextHashes, clientIDs } = useSelect(
					( select, registry ) => {
						let ids = castArray(
							mapSelect( select, registry )
						).filter(
							( clientID ) =>
								isString( clientID ) &&
								clientID !== ownProps.clientId
						);

						if ( isEqual( previousRef.current.ids, ids ) ) {
							ids = previousRef.current.ids;
						}

						let hashes = ids
							.map( select( 'core/block-editor' ).getBlock )
							.filter( Boolean )
							.map(
								( { attributes } ) => attributes?.kubio?.hash
							)
							.filter( Boolean );

						if ( isEqual( hashes, previousRef.current.hashes ) ) {
							hashes = previousRef.current.hashes;
						}

						previousRef.current.ids = ids;
						previousRef.current.hashes = hashes;

						return {
							nextHashes: isEmpty( hashes ) ? null : hashes,
							clientIDs: ids,
						};
					},
					[ mapSelect, ownProps.clientId ]
				);

				useEffect( () => {
					if (
						nextHashes?.length &&
						! isEqual( observedBlocksHashes.current, nextHashes )
					) {
						observedBlocksHashes.current = nextHashes;

						setObservedBlocks(
							clientIDs.reduce(
								( acc, clientID ) => ( {
									...acc,
									[ clientID ]:
										dataHelper?.withClientId?.( clientID ),
								} ),
								{}
							)
						);
					}
				}, [ clientIDs, dataHelper, nextHashes ] );

				return (
					<WrappedComponent
						{ ...ownProps }
						observedBlocks={ observedBlocks }
					/>
				);
			},
			'withObserveAnotherBlocks'
		)
	);

export { withObserveOtherBlocks };
