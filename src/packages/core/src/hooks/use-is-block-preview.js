import { useRegistry } from '@wordpress/data';

export const useIsBlockPreview = () => {
	const registry = useRegistry();
	const settings = registry.select( 'core/block-editor' ).getSettings();

	// isPreviewMode since WP 6.8; reading __unstableIsPreviewMode logs a deprecation
	return !! settings.isPreviewMode;
};
