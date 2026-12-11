import { __ } from '@wordpress/i18n';
import {
	HorizontalTextAlignControlWithPath,
	IconPickerWithPath,
	InlineLabeledControl,
	ToggleControl,
	KubioPanelBody,
	SeparatorHorizontalLine,
} from '@kubio/controls';
import { BaseControl } from '@wordpress/components';
import { ElementsEnum } from '../../elements';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { dividerTypes } from '../../config';

const IconControls = ( { computed, inToolbar = false } ) => {
	const { withIcon, setWithIcon } = computed;

	const iconPicker = (
		<IconPickerWithPath
			path="iconName"
			type={ WithDataPathTypes.ATTRIBUTE }
		/>
	);

	return (
		<>
			<InlineLabeledControl label={ __( 'With icon', 'kubio' ) }>
				<ToggleControl value={ withIcon } onChange={ setWithIcon } />
			</InlineLabeledControl>
			{ withIcon && ! inToolbar && iconPicker }
			{ withIcon && inToolbar && (
				<>
					<SeparatorHorizontalLine />
					<BaseControl>{ iconPicker }</BaseControl>
				</>
			) }
		</>
	);
};

const useIconComputed = ( dataHelper ) => ( {
	withIcon: dataHelper.getProp( 'type' ) === dividerTypes.ICON,
	setWithIcon: ( value ) =>
		dataHelper.setProp(
			'type',
			value ? dividerTypes.ICON : dividerTypes.LINE
		),
} );

// The "With icon" switch and the icon picker, shared by the inspector and the
// block toolbar. Both read the `type` prop, so they always show the same state.
const DividerIconControls = withComputedData( useIconComputed )( IconControls );

const Panel = () => {
	return (
		<KubioPanelBody title={ __( 'Divider Properties', 'kubio' ) }>
			<DividerIconControls />
			<HorizontalTextAlignControlWithPath
				path="textAlign"
				type={ WithDataPathTypes.STYLE }
				style={ ElementsEnum.OUTER }
			/>
		</KubioPanelBody>
	);
};

export { DividerIconControls };
export default Panel;
