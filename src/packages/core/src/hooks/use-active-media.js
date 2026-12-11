import { STORE_KEY } from '@kubio/constants';
import { deviceToMedia } from '@kubio/utils';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useIsBlockPreview } from './use-is-block-preview';

/**
 * The device previewed: the Kubio editor's own, otherwise core/editor's ( the edit-post / edit-site selectors are
 * deprecated since WP 6.5 ).
 *
 * @param {Function} registrySelect The registry `select`.
 * @return {string} Desktop, Tablet or Mobile.
 */
const getPreviewDeviceType = ( registrySelect ) => {
	const kubioStore = registrySelect( STORE_KEY );
	if ( kubioStore?.__experimentalGetPreviewDeviceType ) {
		return kubioStore.__experimentalGetPreviewDeviceType();
	}

	return registrySelect( 'core/editor' )?.getDeviceType?.();
};

const getActiveMediaFromRegistry = ( registrySelect ) => {
	return deviceToMedia( getPreviewDeviceType( registrySelect ) || 'desktop' );
};

const useActiveMedia = () => {
	const isBlockPreview = useIsBlockPreview();

	const editorMedia = useSelect( ( select ) => {
		return getActiveMediaFromRegistry( select );
	}, [] );

	return isBlockPreview ? 'desktop' : editorMedia;
};

const withActiveMedia = () =>
	createHigherOrderComponent(
		( WrappedComponent ) => ( ownProps ) => {
			const activeMedia = useActiveMedia();
			return (
				<WrappedComponent { ...ownProps } activeMedia={ activeMedia } />
			);
		},
		'withActiveMedia'
	);

export {
	getActiveMediaFromRegistry,
	getPreviewDeviceType,
	useActiveMedia,
	withActiveMedia,
};
