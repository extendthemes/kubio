import { BlockControls } from '@wordpress/block-editor';
import { ToolbarButton, ToolbarGroup } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { edit } from '@wordpress/icons';

const LoopItemToolbar = ( {
	isEditingTemplate,
	toggleIsEditingTemplate,
	slug,
} ) => {
	const label = isEditingTemplate
		? __( 'Done editing', 'kubio' )
		: __( 'Edit item', 'kubio' );

	const onClick = () => {
		if ( isEditingTemplate ) {
			toggleIsEditingTemplate( false );
		} else {
			toggleIsEditingTemplate( slug );
		}
	};

	return (
		<BlockControls>
			<ToolbarGroup>
				<ToolbarButton
					icon={ edit }
					label={ label }
					onClick={ onClick }
				/>
			</ToolbarGroup>
		</BlockControls>
	);
};

export { LoopItemToolbar };
