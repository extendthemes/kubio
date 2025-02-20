import { BlockSettingsMenuControls } from '@wordpress/block-editor';
import { MenuGroup, MenuItem } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../../blocks-list';
import { getNextSectionNameAndId, getSectionBlock } from '../config';

const BlockSettingsControls = ( { dataHelper } ) => {
	const hooks = useSelect( ( select ) => ( {
		getClientIdsWithDescendants:
			select( 'core/block-editor' ).getClientIdsWithDescendants,
		getBlock: select( 'core/block-editor' ).getBlock,
	} ) );

	const { canInsertBlockType } = useSelect(
		( select ) => select( 'core/block-editor' ),
		[]
	);

	const { clientId } = dataHelper;
	const { clientId: parentClientId } = dataHelper.withParent();

	const { insertBlock } = useDispatch( 'core/block-editor' );
	const { sectionIndex } = useSelect( ( select ) => {
		const index = select( 'core/block-editor' )
			.getBlocks( parentClientId )
			.map( ( { clientId: blockClientId } ) => blockClientId )
			.indexOf( clientId );

		return {
			sectionIndex: index,
		};
	} );

	const addNew = ( { after = false } = {} ) => {
		const index = after ? sectionIndex + 1 : sectionIndex;
		const block = getSectionBlock();

		// Change Block Title
		const { anchor, name } = getNextSectionNameAndId(
			__( 'Custom section', 'kubio' ),
			hooks
		);
		block.attributes = {
			anchor,
			attrs: { name },
		};

		insertBlock( block, Math.max( index, 0 ), parentClientId );
	};

	const canInsert = canInsertBlockType(
		NamesOfBlocks.SECTION,
		parentClientId
	);

	if ( ! canInsert ) {
		return <></>;
	}

	return (
		<BlockSettingsMenuControls>
			<MenuGroup className={ 'kubio-block-settings-control' }>
				<MenuItem onClick={ () => addNew() }>
					{ __( 'Add section before', 'kubio' ) }
				</MenuItem>
				<MenuItem onClick={ () => addNew( { after: true } ) }>
					{ __( 'Add section after', 'kubio' ) }
				</MenuItem>
			</MenuGroup>
		</BlockSettingsMenuControls>
	);
};

export { BlockSettingsControls };
