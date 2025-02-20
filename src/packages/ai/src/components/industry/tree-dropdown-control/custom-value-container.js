import Select, { components } from 'react-select';

import _ from 'lodash';

const { ValueContainer, SingleValue, Placeholder } = components;

// Set custom `SingleValue` and `Placeholder` to keep them when searching
const CustomValueContainer = ( { children, selectProps, ...props } ) => {
	const commonProps = {
		cx: props.cx,
		clearValue: props.clearValue,
		getStyles: props.getStyles,
		getValue: props.getValue,
		hasValue: props.hasValue,
		isMulti: props.isMulti,
		isRtl: props.isRtl,
		options: props.options,
		selectOption: props.selectOption,
		setValue: props.setValue,
		selectProps,
		theme: props.theme,
	};

	return (
		<ValueContainer { ...props } selectProps={ selectProps }>
			{ children.map( ( child ) => {
				return child ? (
					child
				) : props.hasValue ? (
					<SingleValue
						{ ...commonProps }
						isFocused={ selectProps.isFocused }
						isDisabled={ selectProps.isDisabled }
					>
						{ selectProps.getOptionLabel( props.getValue()[ 0 ] ) }
					</SingleValue>
				) : (
					<Placeholder
						{ ...commonProps }
						key="placeholder"
						isDisabled={ selectProps.isDisabled }
						data={ props.getValue() }
					>
						{ selectProps.placeholder }
					</Placeholder>
				);
			} ) }
		</ValueContainer>
	);
};

export { CustomValueContainer };
