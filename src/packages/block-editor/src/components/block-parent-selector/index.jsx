/**
 * WordPress dependencies
 */
import { ToolbarButton } from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';
import { arrowUpLeft } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import useBlockDisplayInformation from '../use-block-display-information';
import { store as blockEditorStore } from '../../store';
import { unlock } from '../../lock-unlock';

/**
 * Block parent selector component, a single button to "go up" a level.
 *
 * kubio: Kubio's version of core's selector: an arrow pointing to the top left instead of the parent block's icon
 * ( Horea's review, 2026-11-16 ), a soft dark box of its own left of the bar, no inserter next to it and no parent outline on hover ( Kubio's toolbar has no
 * hover / focus gestures ).
 *
 * @return {Component} Parent block selector.
 */
export default function BlockParentSelector() {
	const { selectBlock } = useDispatch( blockEditorStore );
	const parentClientId = useSelect( ( select ) => {
		const { getSelectedBlockClientIds, getEnabledBlockParents } = unlock(
			select( blockEditorStore )
		);
		const [ selectedBlockClientId ] = getSelectedBlockClientIds();
		// The parent is the nearest one shown in List View and the
		// breadcrumb, skipping any disabled blocks in between.
		return getEnabledBlockParents( selectedBlockClientId, true )[ 0 ];
	}, [] );
	const blockInformation = useBlockDisplayInformation( parentClientId );

	return (
		<div
			className="block-editor-block-parent-selector"
			key={ parentClientId }
		>
			<ToolbarButton
				className="block-editor-block-parent-selector__button"
				onClick={ () => selectBlock( parentClientId ) }
				label={ sprintf(
					/* translators: %s: Name of the block's parent. */
					__( 'Select parent block ( %s )', 'kubio' ),
					blockInformation?.title
				) }
				showTooltip
				icon={ arrowUpLeft }
			/>
		</div>
	);
}
