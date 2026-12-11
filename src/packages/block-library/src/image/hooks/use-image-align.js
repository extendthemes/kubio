import { useInheritedTextAlign } from '@kubio/global-data';
import { ElementsEnum } from '../elements';

/**
 * The image's alignment on the device being edited, for the toolbar's Align and the Content tab's Horizontal align.
 * The picture is placed by the outer element's textAlign, a style per device ( a tablet without its own takes the
 * desktop's ); the `align` attribute is one value for all devices, the last one picked on any of them, so the controls
 * showed another device's alignment ( image review, 2026-12-02 ). Read the style first, the attribute for images saved
 * before the style was written.
 *
 * @param {Object} dataHelper
 * @return {string} left | center | right
 */
const useImageAlign = ( dataHelper ) => {
	const inherited = useInheritedTextAlign( dataHelper );
	const style = dataHelper.getStyle( 'textAlign', null, {
		styledComponent: ElementsEnum.OUTER,
	} );
	return style || dataHelper.getAttribute( 'align', inherited );
};

export { useImageAlign };
