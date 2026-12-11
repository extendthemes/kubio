import {
	horizontalTextAlignOptionsSimple,
	horizontalTextAlignOptions,
	horizontalAlignFlexOptionsText,
} from '../ui-utils';
import { HorizontalAlignBase } from './horizontal-align-base';

import { HorizontalTextAlignValues } from '@kubio/style-manager';
import { justifyCenter, justifyLeft, justifyRight } from '@wordpress/icons';
import { useMemo } from '@wordpress/element';

const textAlignWithHorizontalAlignIcons = horizontalTextAlignOptionsSimple.map(
	( alignOption ) => {
		let icon = alignOption.icon;
		switch ( alignOption.value ) {
			case HorizontalTextAlignValues.LEFT:
				icon = justifyLeft;
				break;
			case HorizontalTextAlignValues.CENTER:
				icon = justifyCenter;
				break;
			case HorizontalTextAlignValues.RIGHT:
				icon = justifyRight;
		}
		return {
			...alignOption,
			icon,
		};
	}
);

const HorizontalTextAlign = ( props = {} ) => {
	const {
		useContentAlignIcons = true,
		useHorizontalAlignFlexOptions = false,
		skipJustify = false,
		...rest
	} = props;

	const options = useMemo( () => {
		let nextOptions;
		if ( useContentAlignIcons ) {
			nextOptions = textAlignWithHorizontalAlignIcons;
		} else if ( useHorizontalAlignFlexOptions ) {
			nextOptions = horizontalAlignFlexOptionsText;
		} else {
			nextOptions = horizontalTextAlignOptions;
			if ( skipJustify ) {
				nextOptions = nextOptions.slice( 0, 3 );
			}
		}

		return nextOptions;
	}, [ useContentAlignIcons, useHorizontalAlignFlexOptions, skipJustify ] );

	return <HorizontalAlignBase options={ options } { ...rest } />;
};

export { HorizontalTextAlign };
