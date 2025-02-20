import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { WithDataPathTypes } from '@kubio/core';
import {
	TypographyControlPopupWithPath,
	ColorWithPath,
	RangeWithUnitWithPath,
	BordersAndRadiusWithPath,
	ToggleGroup,
	SeparatorHorizontalLine,
} from '@kubio/controls';
import { elementsEnum } from '../settings';

import { useState } from '@wordpress/element';
const Panel = () => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_BUTTON,
	};

	const pickerValues = {
		NORMAL: 'normal',
		HOVER: 'hover',
	};
	const [ state, setState ] = useState( pickerValues.NORMAL );
	const pickerOptions = [
		{ value: pickerValues.NORMAL, label: __( 'Normal', 'kubio' ) },
		{ value: pickerValues.HOVER, label: __( 'Hover', 'kubio' ) },
	];

	return (
		<PanelBody title={ __( 'Button Style', 'kubio' ) }>
			<ToggleGroup
				options={ pickerOptions }
				value={ state }
				onChange={ ( nextState ) => setState( nextState ) }
			/>

			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...commonOptions }
				state={ state }
			/>
			<ColorWithPath
				label={ __( 'Background color', 'kubio' ) }
				path={ 'background.color' }
				{ ...commonOptions }
				state={ state }
			/>
			<ColorWithPath
				label={ __( 'Border color', 'kubio' ) }
				path={ 'borderColor' }
				state={ state }
				{ ...commonOptions }
			/>
			<SeparatorHorizontalLine />

			<RangeWithUnitWithPath
				label={ __( 'Button width', 'kubio' ) }
				max={ 200 }
				path={ 'width' }
				{ ...commonOptions }
			/>
			<SeparatorHorizontalLine />
			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...commonOptions }
				withColor={ false }
			/>
			<SeparatorHorizontalLine />
			<TypographyControlPopupWithPath
				path={ 'typography' }
				withLineHeight={ false }
				{ ...commonOptions }
			/>
		</PanelBody>
	);
};

export default Panel;
