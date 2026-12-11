import { __ } from '@wordpress/i18n';
import { UNSET_VALUE } from '@kubio/constants';

import {
	ToggleControlWithPath,
	SelectControlWithPath,
	ColorWithPath,
	RangeWithUnitControl,
	KubioPanelBody,
} from '@kubio/controls';

import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { ProMoreOptions } from '@kubio/pro';
import { ElementsEnum } from './../../blocks/image/elements';

import { hoverEffectOptions, hoverEffectValues } from '../../config';

const imageComponentEnum = {
	styledComponent: ElementsEnum.IMAGE,
};

const imageOverlayComponentEnum = {
	styledComponent: ElementsEnum.IMAGE_OVERLAY,
};

const imageWrapperEnum = {
	styledComponent: ElementsEnum.IMAGE_CAPTION_WRAPPER,
};

const ImageStyleControls_ = ( {
	computed,
	withSpacing = true,
	withHoverEffect = true,
} ) => {
	const { hoverEffect, spacingProps, effectDurationProps } = computed;

	// the hover effect toggle: shown when the build has the option, or while the effect is on
	let showHoverToggle = !! hoverEffect?.enabled;

	return (
		<>
			{ withSpacing && (
				<RangeWithUnitControl
					label={ __( 'Spacing', 'kubio' ) }
					min={ 0 }
					max={ 50 }
					capMin={ true }
					capMax={ true }
					{ ...spacingProps }
				/>
			) }

			{ withHoverEffect && (
				<>
					{ showHoverToggle && (
						<ToggleControlWithPath
							label={ __( 'Show hover effect', 'kubio' ) }
							type={ WithDataPathTypes.PROP }
							path="hoverEffect.enabled"
						/>
					) }
					<ProMoreOptions
						label={ __( 'More hover effects in PRO', 'kubio' ) }
						urlArgs={ {
							source: 'gallery',
							content: 'hover-effect',
						} }
					/>

					{ hoverEffect?.enabled && (
						<>
							<SelectControlWithPath
								label={ __( 'Hover effect types', 'kubio' ) }
								type={ WithDataPathTypes.PROP }
								options={ hoverEffectOptions }
								path="hoverEffect.type"
							/>

							{ [
								hoverEffectValues.removeOverlay,
								hoverEffectValues.addOverlay,
							].includes( hoverEffect.type ) && (
								<ColorWithPath
									label={ __( 'Color', 'kubio' ) }
									path={ 'background.color' }
									type={ WithDataPathTypes.STYLE }
									style={ ElementsEnum.IMAGE_OVERLAY }
								/>
							) }

							<RangeWithUnitControl
								label={ __( 'Effect duration', 'kubio' ) }
								{ ...effectDurationProps }
								defaultUnit="s"
								min={ 0 }
								max={ 5 }
							/>
						</>
					) }
				</>
			) }
		</>
	);
};
const useComputed = ( dataHelper ) => {
	const hoverEffect = dataHelper.getProp( 'hoverEffect' );

	const spacingProps = {
		value: dataHelper.getStyle(
			'margin.left',
			{
				value: 10,
				unit: 'px',
			},
			imageWrapperEnum
		),
		onChange: ( newValue ) => {
			const data = {
				top: newValue,
				right: newValue,
				bottom: newValue,
				left: newValue,
			};
			dataHelper.setStyle( 'margin', data, imageWrapperEnum );
		},
		onReset: () => {
			dataHelper.setStyle( 'margin', UNSET_VALUE, imageWrapperEnum );
		},
	};

	const effectDurationProps = {
		value: dataHelper.getStyle(
			'transition.duration',
			{},
			imageComponentEnum
		),
		onChange: ( transitionDuration ) => {
			dataHelper.setStyle(
				'transition.duration',
				transitionDuration,
				imageComponentEnum
			);

			dataHelper.setStyle(
				'transition.duration',
				transitionDuration,
				imageOverlayComponentEnum
			);
		},
		onReset: () => {
			const newValue = {
				value: 1,
				unit: 's',
			};

			dataHelper.setStyle(
				'transition.duration',
				newValue,
				imageComponentEnum
			);
			dataHelper.setStyle(
				'transition.duration',
				newValue,
				imageOverlayComponentEnum
			);
		},
	};

	return {
		hoverEffect,
		spacingProps,
		effectDurationProps,
	};
};

const ImageStyleControls =
	withComputedData( useComputed )( ImageStyleControls_ );

const ImageStyleProperties = () => {
	return (
		<KubioPanelBody title={ __( 'Image', 'kubio' ) }>
			<ImageStyleControls />
		</KubioPanelBody>
	);
};

export { ImageStyleProperties, ImageStyleControls };
