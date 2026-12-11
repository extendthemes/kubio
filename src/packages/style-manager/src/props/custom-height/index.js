import groups from '../../styles/value-unit-styles';
import { createGroup } from '../../utils';
import { types } from '../../types';

const { minHeight: minHeightStyle } = groups;
const HeightTypes = types.props.customHeight.enums.types;

const defaultValue = types.props.customHeight.default;

const computeHeightStyle = function ( type ) {
	const style = {};
	switch ( type ) {
		case HeightTypes.FIT_TO_CONTENT:
			style.height = 'auto';
			style[ 'min-height' ] = 'unset';
			break;
	}
	return style;
};

const computeStyle = (
	style = {},
	value
	// { node, htmlSupport = true, styledComponent } = {}
) => {
	switch ( value.type ) {
		case HeightTypes.MIN_HEIGHT:
			style = minHeightStyle.parser( value[ HeightTypes.MIN_HEIGHT ] );
			break;
		case HeightTypes.FULL_SCREEN:
			style = minHeightStyle.parser( {
				value: 100,
				unit: 'vh',
			} );
			break;
		// Screen below navigation: the screen as it is seen (svh: with a phone's browser bars shown,
		// `--kubio-screen-height`, 100vh where svh isn't known) less a navigation standing above, not over
		// (`--kubio-navigation-above`, written by the navigation) — Full screen (100vh) under a 70px bar put a hero's
		// buttons below a phone's screen. A type of its own: Full screen stays 100vh on every site made with it. Twin of
		// CustomHeight.php, both from types.json
		case HeightTypes.SCREEN_BELOW_NAVIGATION:
			style = {
				minHeight:
					types.props.customHeight.config.minHeightByType
						.SCREEN_BELOW_NAVIGATION.value,
			};
			break;
		case HeightTypes.FIT_TO_CONTENT:
			style = computeHeightStyle( value.type );
			break;
	}

	return style;
};

export default createGroup( {
	groupName: 'customHeight',
	toStyle: computeStyle,
	default: defaultValue,
} );

export {
	computeStyle,
	computeHeightStyle,
	HeightTypes,
	HeightTypes as HeightTypesEnum,
	defaultValue,
};
