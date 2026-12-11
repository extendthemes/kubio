import _ from 'lodash';
import { useMemo } from '@wordpress/element';
import { ATTRIBUTES } from '../edit/constants';
import { useInheritedTextAlign } from '@kubio/global-data';

const useComputed = ( dataHelper ) => {
	const defaultTextAlign = useInheritedTextAlign();

	return useMemo( () => {
		const data = dataHelper.getAttributes( ATTRIBUTES );
		const align = dataHelper.getAttribute( 'align', defaultTextAlign );
		const overlay = dataHelper.getStyle(
			'background.overlay',
			{},
			{
				styledComponent: 'overlay',
			}
		);
		const overlayEnabled = _.get( overlay, 'enabled' );
		const frameEnabled = dataHelper.getPropInMedia( 'frame.enabled' );
		const frameType = dataHelper.getPropInMedia( 'frame.type' );

		return {
			...data,
			align,
			showFrameImage: frameEnabled,
			overlayEnabled,
			overlayBackground: overlay,
			frameType,
		};
	}, [ dataHelper, defaultTextAlign ] );
};

export { useComputed };
