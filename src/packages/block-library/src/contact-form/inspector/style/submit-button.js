import {
	BordersAndRadiusWithPath,
	BoxShadowWithPath,
	BoxUnitValueControlWithPath,
	ColorWithPath,
	HorizontalTextAlign,
	KubioPanelBody,
	SeparatorHorizontalLine,
	ToggleGroup,
	TypographyControlPopupWithPath,
} from '@kubio/controls';
import { PanelWrapper } from '../../../common/components/panel-wrapper';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { useGetFormDataWithInherited } from '@kubio/global-data';
import { __ } from '@wordpress/i18n';
import { properties } from '../../config';
import { ElementsEnum } from '../../elements';

const Panel_ = ( { computed, withPanel = true, colorsAndAlign = false } ) => {
	const { currentState, getFormData, getFormDataWithState, buttonAlign } =
		computed;
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.SUBMIT_BUTTON,
	};

	return (
		<PanelWrapper
			as={ KubioPanelBody }
			withPanel={ withPanel }
			title={ __( 'Submit button', 'kubio' ) }
			initialOpen={ false }
		>
			<ToggleGroup
				options={ properties.buttonStates.options }
				{ ...currentState }
			/>

			<ColorWithPath
				label={ __( 'Background color', 'kubio' ) }
				path={ 'background.color' }
				state={ currentState.value }
				{ ...getFormDataWithState( 'background.color' ) }
				{ ...commonOptions }
			/>

			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				state={ currentState.value }
				{ ...getFormDataWithState( 'typography.color' ) }
				{ ...commonOptions }
			/>

			<ColorWithPath
				label={ __( 'Border color', 'kubio' ) }
				path={ [
					'border.top.color',
					'border.right.color',
					'border.bottom.color',
					'border.left.color',
				] }
				state={ currentState.value }
				{ ...getFormDataWithState( 'border.top.color' ) }
				{ ...commonOptions }
			/>

			<SeparatorHorizontalLine />

			<TypographyControlPopupWithPath
				nodeType={ false }
				path={ 'typography' }
				type={ WithDataPathTypes.STYLE }
				{ ...commonOptions }
				{ ...getFormData( 'typography' ) }
			/>

			{ ! colorsAndAlign && (
				<>
					<SeparatorHorizontalLine />

					<BoxUnitValueControlWithPath
						label={ __( 'Padding', 'kubio' ) }
						path={ 'padding' }
						capMin={ true }
						min={ 0 }
						{ ...commonOptions }
						{ ...getFormData( 'padding' ) }
					/>

					<BordersAndRadiusWithPath
						path={ 'border' }
						withColor={ false }
						{ ...commonOptions }
						{ ...getFormData( 'border' ) }
					/>

					<SeparatorHorizontalLine />

					<BoxShadowWithPath
						path={ 'boxShadow' }
						showReset={ true }
						{ ...commonOptions }
						{ ...getFormData( 'boxShadow' ) }
					/>
				</>
			) }
			<SeparatorHorizontalLine />

			<HorizontalTextAlign
				label={ __( 'Button align', 'kubio' ) }
				{ ...buttonAlign }
			/>
		</PanelWrapper>
	);
};

const useComputed = ( dataHelper ) => {
	const currentState = dataHelper.useContextPath( 'currentState.button' );

	const globalFormElement = 'form-submit-button';
	const baseStoreOptions = {
		styledComponent: ElementsEnum.SUBMIT_BUTTON,
	};
	const storeOptionsWithState = {
		...baseStoreOptions,
		state: currentState.value,
	};
	const getFormData = useGetFormDataWithInherited( {
		dataHelper,
		storeOptions: baseStoreOptions,
		globalFormElement,
	} );
	const getFormDataWithState = useGetFormDataWithInherited( {
		dataHelper,
		storeOptions: storeOptionsWithState,
		globalFormElement,
	} );

	const buttonAlignChange = ( event ) => {
		const buttonStoreOptions = {
			styledComponent: ElementsEnum.SUBMIT_BUTTON,
		};
		dataHelper.setStyle( 'textAlign', event, buttonStoreOptions );
		//The align is left this way using marginLeft/marginRight instead of margin.left so it will not use the gutentag
		//parser. The parser and margin control does not handle the auto option. Because of this the margin option of
		//button from advanced will overwrite this options but the colibri content uses margin to align buttons and this
		// is an ok compromise
		switch ( event ) {
			case 'left':
				dataHelper.setStyle( 'marginLeft', '0', buttonStoreOptions );
				dataHelper.setStyle(
					'marginRight',
					'auto',
					buttonStoreOptions
				);
				break;
			case 'center':
				dataHelper.setStyle( 'marginLeft', 'auto', buttonStoreOptions );
				dataHelper.setStyle(
					'marginRight',
					'auto',
					buttonStoreOptions
				);
				break;
			case 'right':
				dataHelper.setStyle( 'marginLeft', 'auto', buttonStoreOptions );
				dataHelper.setStyle( 'marginRight', '0', buttonStoreOptions );
				break;
		}
	};
	const buttonAlign = {
		value: dataHelper.getStyle( 'textAlign', null, {
			styledComponent: ElementsEnum.SUBMIT_BUTTON,
		} ),
		onChange: buttonAlignChange,
		onReset: () => {
			const buttonStoreOptions = {
				styledComponent: ElementsEnum.SUBMIT_BUTTON,
				unset: true,
			};
			dataHelper.setStyle( 'marginLeft', null, buttonStoreOptions );
			dataHelper.setStyle( 'marginRight', null, buttonStoreOptions );
			dataHelper.setStyle( 'textAlign', null, buttonStoreOptions );
		},
	};

	return {
		currentState,
		buttonAlign,
		getFormData,
		getFormDataWithState,
	};
};

const Panel = withComputedData( useComputed )( Panel_ );
export default Panel;
