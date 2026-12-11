import { useMemo } from '@wordpress/element';
import { ATTRIBUTES } from '../edit/constants';
import { ElementsEnum } from '../elements';

const useComputedEdit = ( dataHelper ) => {
	return useMemo( () => {
		const withDataBinds = {
			...dataHelper.useAttributes( ATTRIBUTES ),
			overlayEnabled: dataHelper.getStyle(
				'background.overlay.enabled',
				false,
				{ styledComponent: ElementsEnum.OVERLAY }
			),

			frameImage: dataHelper.getPropInMedia( 'frame' ),
			useCustomDimensions: dataHelper.usePropPath(
				'useCustomDimensions'
			),
		};

		return {
			...dataHelper.getAttributes( ATTRIBUTES ),
			maxWidth: dataHelper.getStyle( 'maxWidth', null, {
				styledComponent: ElementsEnum.IMAGE,
			} ),
			maxHeight: dataHelper.getStyle( 'maxHeight', null, {
				styledComponent: ElementsEnum.IMAGE,
			} ),
			withDataBinds,
			frameImageEnabledByMedia: dataHelper.getPropByMedia(
				'frame.enabled',
				false
			),
		};
	}, [ dataHelper ] );
};

export { useComputedEdit };
