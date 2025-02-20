import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../elements';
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

const currentNoticeMapperToStyledElements = {
	info: 'infoNotice',
	error: 'errorNotice',
	success: 'successNotice',
};

const Panel_ = ( { computed } ) => {
	const {
		borderColor,
		currentNoticeState,
		onChangeCurrentNoticeState,
		showCFUnsupportedNotice,
	} = computed;

	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: currentNoticeMapperToStyledElements[ currentNoticeState ],
	};

	let controls;
	if ( ! showCFUnsupportedNotice ) {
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
		<KubioPanelBody
			title={ __( 'Notices', 'kubio' ) }
			initialOpen={ false }
		>
			<ToggleGroup
				options={ properties.notices.options }
				value={ currentNoticeState }
				onChange={ onChangeCurrentNoticeState }
			/>
			{ controls }
		</KubioPanelBody>
	);
};

const useComputed = ( dataHelper ) => {
	const currentNoticeState = dataHelper.getContextProp(
		'currentState.notice'
	);
	const setCurrentNoticeState = ( newValue ) => {
		dataHelper.setContextProp( 'currentState.notice', newValue );
	};
	const storeOptions = {
		styledComponent:
			currentNoticeMapperToStyledElements[ currentNoticeState ],
	};
	const shortcode = dataHelper.getAttribute( 'shortcode', '' );
	const formType = useMemo( () => {
		return getFormType( shortcode );
	}, [ shortcode ] );

	const formIs = useMemo( () => {
		return getFormIs( formType );
	}, [ formType ] );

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
	};
};

const Panel = withComputedData( useComputed )( Panel_ );
export default Panel;
