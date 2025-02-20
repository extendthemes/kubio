import { BlockControls } from '@wordpress/block-editor';
import { ToolbarButton, ToolbarGroup } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { image } from '@wordpress/icons';
import { useCurrentInspectorTab } from '@kubio/inspectors';
import { useUIOverlayFocus } from '../../common/hooks/use-ui-overlay-focus';
import { useCallback } from '@wordpress/element';
import { useDispatch } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
import _ from 'lodash';

const Background = () => {
	const [ , setDisplayedTab ] = useCurrentInspectorTab();
	const { debouncedShowOverlay } = useUIOverlayFocus();
	const { openSidebar = _.noop } = useDispatch( STORE_KEY ) || {};

	const onClick = useCallback( () => {
		openSidebar( 'block-inspector' );
		setDisplayedTab( 'style' );
		debouncedShowOverlay( '.kubio-section-background-panel' );
	}, [ debouncedShowOverlay, openSidebar, setDisplayedTab ] );

	if ( ! openSidebar ) {
		return <></>;
	}

	return (
		<BlockControls>
			<ToolbarGroup>
				<ToolbarButton
					icon={ image }
					label={ __( 'Change Background', 'kubio' ) }
					onClick={ onClick }
				/>
			</ToolbarGroup>
		</BlockControls>
	);
};

export { Background };
