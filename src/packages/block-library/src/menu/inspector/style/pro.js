import { WithDataPathTypes } from '@kubio/core';
import { ElementsEnum as DropdownElementsEnum } from '../../dropdown-menu/elements';
import {
	SelectControlWithPath,
	GradientColorPickerWithPath,
	RangeControl,
} from '@kubio/controls';
import { HOVER_EFFECT_BACKGROUND_TRANSITION_OPTIONS } from './../../config';
import { isObject } from 'lodash';
import { __ } from '@wordpress/i18n';

const BackgroundEffectsSettings = ( { dataHelper: menuDataHelper } ) => {
	const dropDownMenuBackgroundEffectOptions = {
		type: WithDataPathTypes.STYLE,
		style: DropdownElementsEnum.HOVER_EFFECT_BACKGROUND,
	};

	const getStyle = (
		prop,
		styledComponent = DropdownElementsEnum.HOVER_EFFECT_BACKGROUND
	) => {
		return menuDataHelper?.getStyle( prop, '', {
			type: WithDataPathTypes.STYLE,
			styledComponent,
		} );
	};

	const setStyle = (
		prop,
		value,
		styledComponent = DropdownElementsEnum.HOVER_EFFECT_BACKGROUND
	) => {
		return menuDataHelper?.setStyle( prop, value, {
			type: WithDataPathTypes.STYLE,
			styledComponent,
		} );
	};

	const roundedValue = getStyle( 'border.top.radius.left.value' );

	const setRoundedCorners = ( value ) => {
		const newCorners = isObject( value )
			? value
			: {
					top: {
						radius: {
							left: { value, unit: 'px' },
							right: { value, unit: 'px' },
						},
					},
					bottom: {
						radius: {
							right: { value, unit: 'px' },
							left: { value, unit: 'px' },
						},
					},
			  };

		setStyle( 'border', newCorners );
	};

	return (
		<>
			<SelectControlWithPath
				label={ __( 'Button hover effect', 'kubio' ) }
				path={ 'hoverEffect.background.effect' }
				type={ WithDataPathTypes.PROP }
				options={ HOVER_EFFECT_BACKGROUND_TRANSITION_OPTIONS }
			/>

			<GradientColorPickerWithPath
				path={ 'background' }
				label={ __( 'Background Color', 'kubio' ) }
				{ ...dropDownMenuBackgroundEffectOptions }
			/>

			<RangeControl
				label={ __( 'Rounded corners', 'kubio' ) }
				value={ roundedValue }
				onChange={ setRoundedCorners }
				capMin={ true }
				min={ 0 }
				max={ 100 }
			/>
		</>
	);
};

export { BackgroundEffectsSettings };
