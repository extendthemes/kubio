import { __ } from '@wordpress/i18n';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import {
	InputControlWithPath,
	ToggleGroupWithPath,
	IconPickerWithPath,
} from '@kubio/controls';
const buttonTypes = [
	{ label: __( 'Icon', 'kubio' ), value: 'icon' },
	{ label: __( 'Text', 'kubio' ), value: 'text' },
];

const Button = ( { computed: { buttonType, showButtonOptions } } ) => {
	return (
		showButtonOptions && (
			<>
				<ToggleGroupWithPath
					options={ buttonTypes }
					label={ __( 'Button type', 'kubio' ) }
					type={ WithDataPathTypes.PROP }
					path="buttonType"
				/>
				{ 'text' === buttonType && (
					<InputControlWithPath
						label={ __( 'Button text', 'kubio' ) }
						type={ WithDataPathTypes.PROP }
						path="buttonText"
					/>
				) }
				{ 'icon' === buttonType && (
					<IconPickerWithPath
						path="iconName"
						type={ WithDataPathTypes.ATTRIBUTE }
					/>
				) }
			</>
		)
	);
};
const computed = ( dataHelper ) => {
	const layout = dataHelper.getProp( 'layout' );

	return {
		buttonType: dataHelper.getProp( 'buttonType' ),
		showButtonOptions: 'inputAndButton' === layout,
	};
};

const ButtonProperties = withComputedData( computed )( Button );

export { ButtonProperties };
