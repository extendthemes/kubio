import { __ } from '@wordpress/i18n';

import { PanelWrapper } from '../../../common/components/panel-wrapper';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import {
	ColorWithPath,
	BoxUnitValueControlWithPath,
	BordersAndRadiusWithPath,
	ColorIndicatorPopover,
	SeparatorHorizontalLine,
	TypographyControlPopupWithPath,
	ToggleGroup,
	ControlNotice,
	KubioPanelBody,
} from '@kubio/controls';
import { setSidesData } from '@kubio/utils';
import { getFormType, getFormIs, properties } from '../../config';
import { useMemo } from '@wordpress/element';
import FieldErrors from './validation-errors';

const currentNoticeMapperToStyledElements = {
	info: 'infoNotice',
	error: 'errorNotice',
	success: 'successNotice',
	fieldErrors: 'validationErrors',
};

const Panel_ = ( { computed, withPanel = true, colorsAndAlign = false } ) => {
	const {
		borderColor,
		currentNoticeState,
		onChangeCurrentNoticeState,
		showCFUnsupportedNotice,
		noticesOptions,
	} = computed;

	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: currentNoticeMapperToStyledElements[ currentNoticeState ],
	};

	let controls;
	if ( currentNoticeState === properties.notices.values.FIELD_ERRORS ) {
		controls = <FieldErrors colorsAndAlign={ colorsAndAlign } />;
	} else if ( ! showCFUnsupportedNotice ) {
		controls = (
			<>
				<ColorWithPath
					label={ __( 'Typography color', 'kubio' ) }
					path={ 'typography.color' }
					{ ...commonOptions }
				/>
				<ColorWithPath
					label={ __( 'Background color', 'kubio' ) }
					path={ 'background.color' }
					{ ...commonOptions }
				/>
				<ColorIndicatorPopover
					showReset={ true }
					label={ __( 'Border color', 'kubio' ) }
					value={ borderColor.value }
					onChange={ borderColor.onChange }
				/>
				<SeparatorHorizontalLine />

				<TypographyControlPopupWithPath
					path={ 'typography' }
					{ ...commonOptions }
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
						/>

						<BoxUnitValueControlWithPath
							label={ __( 'Margin', 'kubio' ) }
							path={ 'margin' }
							{ ...commonOptions }
						/>

						<SeparatorHorizontalLine />

						<BordersAndRadiusWithPath
							path={ 'border' }
							withColor={ false }
							{ ...commonOptions }
						/>
					</>
				) }
			</>
		);
	} else {
		controls = (
			<ControlNotice
				content={ __(
					'These properties are not supported by current form type',
					'kubio'
				) }
			/>
		);
	}

	return (
		<PanelWrapper
			as={ KubioPanelBody }
			withPanel={ withPanel }
			title={ __( 'Notices', 'kubio' ) }
			initialOpen={ false }
		>
			<ToggleGroup
				options={ noticesOptions }
				value={ currentNoticeState }
				onChange={ onChangeCurrentNoticeState }
			/>
			{ controls }
		</PanelWrapper>
	);
};

const useComputed = ( dataHelper ) => {
	const savedNoticeState = dataHelper.getContextProp( 'currentState.notice' );
	const setCurrentNoticeState = ( newValue ) => {
		dataHelper.setContextProp( 'currentState.notice', newValue );
	};
	const shortcode = dataHelper.getAttribute( 'shortcode', '' );
	const formType = useMemo( () => {
		return getFormType( shortcode );
	}, [ shortcode ] );

	const formIs = useMemo( () => {
		return getFormIs( formType );
	}, [ formType ] );

	// the field errors are styled for Contact Form 7 and Forminator only ( the validationErrors selector )
	const hasFieldErrors = formIs.forminator || formIs.contactForm;
	const noticesOptions = useMemo(
		() =>
			properties.notices.options.filter(
				( option ) =>
					hasFieldErrors ||
					option.value !== properties.notices.values.FIELD_ERRORS
			),
		[ hasFieldErrors ]
	);

	// the field errors picked, then the form changed to one without them
	const currentNoticeState =
		savedNoticeState === properties.notices.values.FIELD_ERRORS &&
		! hasFieldErrors
			? properties.notices.values.INFO
			: savedNoticeState;

	const storeOptions = {
		styledComponent:
			currentNoticeMapperToStyledElements[ currentNoticeState ],
	};

	const showCFUnsupportedNotice =
		formIs.wpForm && currentNoticeState !== 'success';

	const borderColor = {
		value: dataHelper.getStyle(
			'border.top.color',
			undefined,
			storeOptions
		),
		onChange: ( newValue ) => {
			const border = setSidesData( 'color', newValue );
			dataHelper.setStyle( 'border', border, storeOptions );
		},
	};

	return {
		currentNoticeState,
		onChangeCurrentNoticeState: setCurrentNoticeState,
		borderColor,
		showCFUnsupportedNotice,
		noticesOptions,
	};
};

const Panel = withComputedData( useComputed )( Panel_ );
export default Panel;
