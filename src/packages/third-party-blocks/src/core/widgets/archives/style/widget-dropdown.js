import {
	BordersAndRadiusWithPath,
	RangeWithUnitWithPath,
	SeparatorHorizontalLine,
	ToggleGroup,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { elementsEnum } from '../settings';
import { useState } from '@wordpress/element';

const WidgetDropdownPanel = ( { computed } ) => {
	const widgetDropdownOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_DROPDOWN,
	};

	const toggleValues = {
		DEFAULT: 'default',
		CUSTOM: 'custom',
	};

	const AUTO = 'auto';

	const toggleOptions = [
		{ label: __( 'Default', 'kubio' ), value: toggleValues.DEFAULT },
		{ label: __( 'Custom', 'kubio' ), value: toggleValues.CUSTOM },
	];

	const { setWidthAuto, width } = computed;

	const [ currentToggle, setCurrentToggle ] = useState(
		width === AUTO ? toggleValues.DEFAULT : toggleValues.CUSTOM
	);

	const handleToggle = ( value ) => {
		setCurrentToggle( value );
		if ( value === toggleValues.DEFAULT ) {
			setWidthAuto();
		}
	};

	return (
		<PanelBody title={ __( 'Widget Dropdown', 'kubio' ) }>
			<ToggleGroup
				label={ __( 'Width', 'kubio' ) }
				options={ toggleOptions }
				value={ currentToggle }
				onChange={ handleToggle }
			/>
			{ currentToggle === toggleValues.CUSTOM && (
				<RangeWithUnitWithPath
					label={ __( 'Custom width', 'kubio' ) }
					path={ 'width' }
					units={ [ 'px', '%' ] }
					min={ {
						px: 0,
						'%': 0,
					} }
					max={ {
						px: 500,
						'%': 100,
					} }
					{ ...widgetDropdownOptions }
				/>
			) }

			<SeparatorHorizontalLine />
			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...widgetDropdownOptions }
			/>
		</PanelBody>
	);
};

export default withComputedData( ( dataHelper, ownProps ) => {
	return {
		setWidthAuto: () => {
			dataHelper.setStyle( 'width', 'auto', {
				styledComponent: ownProps.styledElement,
			} );
		},
		width: dataHelper.getStyle( 'width', 'auto', {
			styledComponent: ownProps.styledElement,
		} ),
	};
} )( WidgetDropdownPanel );
