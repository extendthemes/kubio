import { createHigherOrderComponent } from '@wordpress/compose';
import { useDispatch } from '@wordpress/data';
import { useEffect } from '@wordpress/element';
import { get } from 'lodash';
import { useUndoTrapDispatch } from '../../utils';
import { generateId } from '@kubio/utils';

const KubioEnsureStyleRef = ( { BlockListBlock, ...props } ) => {
	const applyUndoTrap = useUndoTrapDispatch();
	const { updateBlockAttributes } = useDispatch( 'core/block-editor' );
	const { clientId } = props;
	useEffect( () => {
		if (
			props.name.startsWith( 'kubio/' ) &&
			! get( props, 'attributes.kubio.styleRef' )
		) {
			applyUndoTrap( () =>
				updateBlockAttributes( clientId, {
					kubio: {
						...( props.attributes?.kubio || {} ),
						styleRef: generateId(),
						hash: generateId(),
					},
				} )
			);
		}
	}, [] );

	return <BlockListBlock { ...props } />;
};

const withEnsureStyleRef = createHigherOrderComponent( ( BlockListBlock ) => {
	return ( props ) => {
		if ( ! props.name.startsWith( 'kubio/' ) ) {
			return <BlockListBlock { ...props } />;
		}

		return (
			<KubioEnsureStyleRef
				BlockListBlock={ BlockListBlock }
				{ ...props }
			/>
		);
	};
}, 'withEnsureStyleRef' );

export { withEnsureStyleRef };
