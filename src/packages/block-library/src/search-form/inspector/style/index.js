import { withComputedData } from '@kubio/core';
import { StyleInspectorControls } from '@kubio/inspectors';
import InputStyle from './input-style';
import ButtonStyle from './button-style';
const Panel = ( { computed: { layout, buttonType } } ) => {
	return (
		<>
			<InputStyle />
			{ 'inputAndButton' === layout && (
				<ButtonStyle buttonType={ buttonType } />
			) }
		</>
	);
};

const useComputed = ( dataHelper ) => {
	const layout = dataHelper.getProp( 'layout' );
	const buttonType = dataHelper.getProp( 'buttonType' );

	return {
		layout,
		buttonType,
	};
};
const ComposedStyle = withComputedData( useComputed )( Panel );

const Style = () => {
	return (
		<StyleInspectorControls>
			<ComposedStyle />
		</StyleInspectorControls>
	);
};

export { Style };
