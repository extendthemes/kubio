import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../elements';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import {
	ColorWithPath,
	BoxUnitValueControlWithPath,
	TypographyControlPopupWithPath,
	SeparatorHorizontalLine,
} from '@kubio/controls';
import { useMemo } from '@wordpress/element';
import { getFormIs, getFormType, properties } from '../../config';

const Panel_ = ( { computed } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.VALIDATION_ERRORS,
	};

	const { formIs, currentStateIsError } = computed;
	if (
		! currentStateIsError ||
		! ( formIs.forminator || formIs.contactForm )
	) {
		return <></>;
	}
	return (
		<PanelBody
			title={ __( 'Validation errors', 'kubio' ) }
			initialOpen={ false }
		>
			<ColorWithPath
				label={ __( 'Background color', 'kubio' ) }
				path={ 'background.color' }
				{ ...commonOptions }
			/>
			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...commonOptions }
			/>

			<SeparatorHorizontalLine />

			<TypographyControlPopupWithPath
				path={ 'typography' }
				{ ...commonOptions }
			/>

			<SeparatorHorizontalLine />

			<BoxUnitValueControlWithPath
				label={ __( 'Padding', 'kubio' ) }
				path={ 'padding' }
				capMin={ true }
				min={ 0 }
				{ ...commonOptions }
			/>
			<BoxUnitValueControlWithPath
				label={ __( 'Margin', 'kubio' ) }
				path={ 'margin' }
				{ ...commonOptions }
			/>
		</PanelBody>
	);
};

const useComputed = ( dataHelper ) => {
	const shortcode = dataHelper.getAttribute( 'shortcode', '' );
	const currentNoticeState = dataHelper.getContextProp(
		'currentState.notice'
	);
	const currentStateIsError =
		currentNoticeState === properties.notices.values.ERROR;
	const formType = useMemo( () => {
		return getFormType( shortcode );
	}, [ shortcode ] );

	const formIs = useMemo( () => {
		return getFormIs( formType );
	}, [ formType ] );

	return {
		currentStateIsError,
		formIs,
	};
};

const Panel = withComputedData( useComputed )( Panel_ );
export default Panel;
