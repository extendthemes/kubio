import { __ } from '@wordpress/i18n';
import {
	BoxUnitValueControlWithPath,
	RangeWithUnitWithPath,
	ColorWithPath,
	TypographyControlPopupWithPath,
	HorizontalFlexAlign,
	KubioPanelBody,
} from '@kubio/controls';
import { withColibriDataAutoSave, WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../elements';
import { useInheritedTypographyValue } from '@kubio/global-data';

// withPanel / showAlign: the toolbar style popover shows the controls without the panel, its own align is in the toolbar
const Panel = ( { computed, withPanel = true, showAlign = true } ) => {
	const { layoutType, textAlign } = computed;

	const textCommonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.TEXT,
	};
	const defaultTypographyColor = useInheritedTypographyValue( 'p', 'color' );
	let logoStyling;
	if ( layoutType === 'image' ) {
		logoStyling = (
			<>
				<RangeWithUnitWithPath
					label={ __( 'Max image height', 'kubio' ) }
					path="maxHeight"
					max={ 150 }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.GENERAL_IMAGE_STYLE }
				/>
			</>
		);
	} else if ( layoutType === 'text' ) {
		logoStyling = (
			<>
				<ColorWithPath
					label={ __( 'Logo text color', 'kubio' ) }
					path={ 'typography.color' }
					defaultValue={ defaultTypographyColor }
					{ ...textCommonOptions }
				/>
				<TypographyControlPopupWithPath
					path={ 'typography' }
					{ ...textCommonOptions }
				/>
			</>
		);
	} else {
		logoStyling = (
			<>
				<RangeWithUnitWithPath
					label={ __( 'Max image height', 'kubio' ) }
					max={ 150 }
					path="maxHeight"
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.GENERAL_IMAGE_STYLE }
				/>

				<ColorWithPath
					label={ __( 'Logo text color', 'kubio' ) }
					path={ 'typography.color' }
					defaultValue={ defaultTypographyColor }
					{ ...textCommonOptions }
				/>

				<TypographyControlPopupWithPath
					path={ 'typography' }
					{ ...textCommonOptions }
				/>

				<RangeWithUnitWithPath
					label={ __( 'Text distance', 'kubio' ) }
					min={ 0 }
					capMin
					max={ 50 }
					path="gap"
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.CONTAINER }
				/>
			</>
		);
	}

	const controls = (
		<>
			{ logoStyling }
			<BoxUnitValueControlWithPath
				label={ __( 'Padding', 'kubio' ) }
				path={ 'padding' }
				capMin={ true }
				min={ 0 }
			/>

			{ showAlign && (
				<HorizontalFlexAlign
					label={ __( 'Align', 'kubio' ) }
					{ ...textAlign }
				/>
			) }
		</>
	);

	if ( ! withPanel ) {
		return controls;
	}

	return (
		<KubioPanelBody title={ __( 'Logo', 'kubio' ) }>
			{ controls }
		</KubioPanelBody>
	);
};

const useComputed = ( dataHelper ) => {
	const layoutType = dataHelper.getProp( 'layoutType' );

	const textAlign = {
		value: dataHelper.getStyle( `justifyContent` ),
		onChange: ( value ) => {
			dataHelper.setStyle( `justifyContent`, value );
			dataHelper.setStyle( `alignItems`, value );
		},
		onReset: () => {
			dataHelper.setStyle( `justifyContent`, 'center' );
			dataHelper.setStyle( `alignItems`, 'center' );
		},
	};

	return {
		layoutType,
		maxHeight: dataHelper.getAttribute( 'maxHeight' ),
		textAlign,
	};
};

const PanelWithData = withColibriDataAutoSave( useComputed )( Panel );

export default PanelWithData;
