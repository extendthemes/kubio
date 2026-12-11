import {
	BordersAndRadiusWithPath,
	BoxUnitValueControlWithPath,
	ColorWithPath,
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
	const { currentState, getFormData, getFormDataWithState } = computed;
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.FIELDS,
	};

	return (
		<PanelWrapper
			as={ KubioPanelBody }
			withPanel={ withPanel }
			title={ __( 'Fields', 'kubio' ) }
			initialOpen={ false }
		>
			<ToggleGroup
				options={ properties.fieldsStates.options }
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
				path={ 'typography' }
				nodeType={ false }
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

					<BoxUnitValueControlWithPath
						label={ __( 'Margin', 'kubio' ) }
						path={ 'margin' }
						{ ...commonOptions }
						{ ...getFormData( 'margin' ) }
					/>

					<SeparatorHorizontalLine />

					<BordersAndRadiusWithPath
						path={ 'border' }
						withColor={ false }
						{ ...commonOptions }
						{ ...getFormData( 'border' ) }
					/>
				</>
			) }
		</PanelWrapper>
	);
};

const useComputed = ( dataHelper ) => {
	const currentState = dataHelper.useContextPath( 'currentState.fields' );
	const globalFormElement = 'form-fields';
	const baseStoreOptions = {
		styledComponent: ElementsEnum.FIELDS,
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

	return {
		currentState,
		getFormData,
		getFormDataWithState,
	};
};

const Panel = withComputedData( useComputed )( Panel_ );
export default Panel;
