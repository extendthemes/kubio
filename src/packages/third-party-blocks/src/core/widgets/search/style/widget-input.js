import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { WithDataPathTypes } from '@kubio/core';
import {
	TypographyControlPopupWithPath,
	ColorWithPath,
	ColorIndicatorPopover,
	BordersAndRadiusWithPath,
	ToggleGroup,
	SeparatorHorizontalLine,
} from '@kubio/controls';
import { useState } from '@wordpress/element';
import { elementsEnum } from '../settings';

const Panel = () => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_INPUT,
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
		<PanelBody title={ __( 'Input Style', 'kubio' ) }>
			<ToggleGroup
				options={ pickerOptions }
				value={ state }
				onChange={ ( nextState ) => setState( nextState ) }
			/>
			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'color' }
				state={ state }
				showReset={ true }
				{ ...commonOptions }
			/>
			<ColorWithPath
				label={ __( 'Background color', 'kubio' ) }
				path={ 'background.color' }
				state={ state }
				{ ...commonOptions }
			/>
			<ColorWithPath
				label={ __( 'Border color', 'kubio' ) }
				path={ [
					'border.top.color',
					'border.bottom.color',
					'border.left.color',
					'border.right.color',
				] }
				state={ state }
				{ ...commonOptions }
			/>
			<SeparatorHorizontalLine />
			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...commonOptions }
				// defaults={borderDefaults}
				withColor={ false }
			/>
			<SeparatorHorizontalLine />
			<TypographyControlPopupWithPath
				path={ 'typography' }
				type={ WithDataPathTypes.STYLE }
				withLineHeight={ false }
				{ ...commonOptions }
			/>
		</PanelBody>
	);
};

export default Panel;
