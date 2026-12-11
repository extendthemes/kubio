import { STORE_KEY } from '@kubio/constants';
import { wpVersionCompare } from '@kubio/utils';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect } from '@wordpress/element';

const VIEWPORT_STATE_BY_DEVICE_TYPE = {
	Desktop: 'default',
	Tablet: '@tablet',
	Mobile: '@mobile',
};

const supportsResponsiveEditing = wpVersionCompare( '7.1', '>=' );

/**
 * WP 7.1 responsive editing of the core blocks follows the Kubio device: on tablet / mobile a core block is edited in
 * that viewport's style state ( its styles for that viewport, the style controls without the Content tab, like the WP
 * editor ), on desktop in the default one. Synced from the device type, so every device switch counts: the panels
 * bottom bar, the device menu, the keyboard shortcuts.
 */
export const useResponsiveEditingSync = () => {
	const deviceType = useSelect(
		( select ) => select( STORE_KEY ).__experimentalGetPreviewDeviceType(),
		[]
	);
	const blockEditorActions = useDispatch( 'core/block-editor' );

	useEffect( () => {
		// the private actions of the block editor fork ( block-editor/src/lock-unlock.js )
		if ( ! supportsResponsiveEditing || ! window.kubioEditorUnlock ) {
			return;
		}

		const { setResponsiveEditing, setStyleStateViewport } =
			window.kubioEditorUnlock( blockEditorActions );
		if ( ! setResponsiveEditing || ! setStyleStateViewport ) {
			return;
		}

		const viewport =
			VIEWPORT_STATE_BY_DEVICE_TYPE[ deviceType ] || 'default';
		setResponsiveEditing( viewport !== 'default' );
		setStyleStateViewport( viewport );
	}, [ deviceType, blockEditorActions ] );
};
