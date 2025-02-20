import { isAdvancedMode, toggleAdvancedMode } from '@kubio/utils';
import { BlockSettingsMenuControls } from '@wordpress/block-editor';
import { MenuGroup, MenuItem } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { memo } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';

const ToggleAdvancedMode = memo( ( { onClose } ) => {
	const label = isAdvancedMode()
		? __( 'Switch to quick mode', 'kubio' )
		: __( 'Switch to advanced mode', 'kubio' );
	const onClick = () => {
		onClose();
		toggleAdvancedMode();
	};

	return (
		<>
			<MenuGroup className={ 'kubio-block-settings-control' }>
				<MenuItem tag={ MenuItem } onClick={ onClick }>
					{ label }
				</MenuItem>
			</MenuGroup>
		</>
	);
} );
const withToggleAdvancedMode = createHigherOrderComponent( ( BlockEdit ) => {
	return ( props ) => {
		const { isSelected } = props;
		return (
			<>
				<BlockEdit { ...props } />
				{ isSelected && (
					<BlockSettingsMenuControls>
						{ ( { onClose } ) => (
							<ToggleAdvancedMode onClose={ onClose } />
						) }
					</BlockSettingsMenuControls>
				) }
			</>
		);
	};
} );

// addFilter(
// 	'editor.BlockListBlock',
// 	'kubio.withToggleAdvancedMode',
// 	withToggleAdvancedMode,
// 	9999
// );
