import { __ } from '@wordpress/i18n';
import {
	ColorWithPath,
	RangeWithUnitControl,
	RangeWithUnitWithPath,
	TypographyControlPopupWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { withColibriDataAutoSave, WithDataPathTypes } from '@kubio/core';
import { useInheritedTypographyValue } from '@kubio/global-data';
import { ElementsEnum } from '../../elements';

export const commonOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.TEXT,
};

export const linkOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.METADATALINKS,
};
export const iconOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.ICONS,
};

const Panel = ( { computed } ) => {
	const { spaceBetween, typography } = computed;
	return (
		<KubioPanelBody title={ __( 'Metadata', 'kubio' ) }>
			<ColorWithPath
				label={ __( 'Background color', 'kubio' ) }
				path={ 'background.color' }
				{ ...commonOptions }
			/>

			<ColorWithPath
				label={ __( 'Link color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...linkOptions }
				defaultValue={ useInheritedTypographyValue( 'a', 'color' ) }
			/>
			<ColorWithPath
				label={ __( 'Link hover color', 'kubio' ) }
				path={ 'typography.color' }
				state={ 'hover' }
				{ ...linkOptions }
				defaultValue={ useInheritedTypographyValue(
					'a.states.hover',
					'color'
				) }
			/>

			<ColorWithPath
				label={ __( 'Icon color', 'kubio' ) }
				path="fill"
				{ ...iconOptions }
				defaultValue={ useInheritedTypographyValue( 'a', 'color' ) }
			/>

			<RangeWithUnitWithPath
				label={ __( 'Icon size', 'kubio' ) }
				path={ [ 'width', 'height' ] }
				max={ 50 }
				{ ...iconOptions }
			/>

			<RangeWithUnitWithPath
				label={ __( 'Icon space', 'kubio' ) }
				path={ 'margin.right' }
				max={ 50 }
				{ ...iconOptions }
			/>

			<RangeWithUnitControl
				label={ __( 'Space between items', 'kubio' ) }
				{ ...spaceBetween }
				max={ 100 }
			/>

			<TypographyControlPopupWithPath
				path={ 'typography' }
				{ ...linkOptions }
				{ ...typography }
				nodeType={ 'a' }
			/>
		</KubioPanelBody>
	);
};

export const useComputed = ( dataHelper ) => {
	function getSpaceBetween() {
		const options = {
			styledComponent: ElementsEnum.SEPARATORS,
		};
		const paddingLeft = dataHelper.getStyle(
			'padding.left',
			null,
			options
		);
		// a copy: getStyle returns the block data object itself ( the defaults too ), doubling it in place doubled
		// the separators' padding on every render ( a block drag re-renders many times )
		const value = isNaN( paddingLeft?.value )
			? paddingLeft
			: { ...paddingLeft, value: paddingLeft.value * 2 };
		return {
			value,
			onChange: ( newValue ) => {
				const halfValue = parseInt( parseInt( newValue?.value ) / 2 );
				const horizontalValue = {
					value: halfValue,
					unit: 'px',
				};
				const padding = {
					left: horizontalValue,
					right: horizontalValue,
				};
				dataHelper.setStyle( 'padding', padding, options );
			},
			onReset: () => {
				const resetOptions = {
					...options,
					unset: true,
				};
				dataHelper.setStyle( 'padding.left', null, resetOptions );
				dataHelper.setStyle( 'padding.right', null, resetOptions );
			},
		};
	}
	const spaceBetween = getSpaceBetween();

	const typography = {
		onChange: ( newValue ) => {
			dataHelper.setStyle( 'typography', newValue, {
				styledComponent: ElementsEnum.METADATALINKS,
			} );
			dataHelper.setStyle( 'typography', newValue, {
				styledComponent: ElementsEnum.METADATAPREFIX,
			} );
			dataHelper.setStyle( 'typography', newValue, {
				styledComponent: ElementsEnum.METADATASUFFIX,
			} );
		},
		onReset: () => {
			const baseOptions = {
				unset: true,
				ignoredPathOnUnset: 'color',
			};
			dataHelper.setStyle( 'typography', null, {
				...baseOptions,
				styledComponent: ElementsEnum.METADATALINKS,
			} );
			dataHelper.setStyle( 'typography', null, {
				...baseOptions,
				styledComponent: ElementsEnum.METADATAPREFIX,
			} );
			dataHelper.setStyle( 'typography', null, {
				...baseOptions,
				styledComponent: ElementsEnum.METADATASUFFIX,
			} );
		},
	};
	return {
		typography,
		spaceBetween,
	};
};

const PanelWithData = withColibriDataAutoSave( useComputed )( Panel );

export default PanelWithData;
