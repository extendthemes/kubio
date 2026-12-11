import {
	forwardRef,
	useCallback,
	useEffect,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';
import _, { isString, noop, omit } from 'lodash';
/**
 * Internal dependencies
 */
import { Root, ValueInput } from './styles/unit-control-styles';
import UnitSelectControl from './unit-select-control';
import { CSS_UNITS, getValidParsedUnit } from './utils';
import { useDebounce, useEvent } from '@wordpress/compose';

function UnitControl_(
	{
		autoComplete = 'off',
		className,
		disabled = false,
		disableUnits = false,
		isPressEnterToChange = false,
		isUnitSelectTabbable = true,
		label,
		onChange: onChangeBase = noop,
		size = 'default',
		style,
		units = CSS_UNITS,
		value: valueProp,
		capMin = false,
		min,
		...props
	},
	ref
) {
	const [ currentValue, setCurrentValue ] = useState( () => ( {
		value: _.get( valueProp, 'value' ),
		unit: _.get( valueProp, 'unit' ),
	} ) );

	const { value, unit } = currentValue;
	const [ isFocused, setIsFocused ] = useState( false );

	const onChange = useEvent( onChangeBase );
	const onChangeDebounced = useDebounce( onChange, 300 );

	useEffect( () => {
		if ( isFocused ) {
			return;
		}

		setCurrentValue( ( prevValue ) => {
			const newValue = isString( valueProp )
				? getValidParsedUnit( valueProp )
				: valueProp;

			if ( _.isEqual( prevValue, newValue ) ) {
				return prevValue;
			}

			return newValue;
		} );
	}, [ isFocused, valueProp ] );

	const classes = classnames( 'components-unit-control', className );

	const handleOnChange = useCallback(
		( nextValue, changeProps ) => {
			setCurrentValue( ( prevValue ) => {
				const { unit: prevUnit } = prevValue;
				if ( nextValue === '' ) {
					onChangeDebounced( { value: '', unit: prevUnit } );
					return { value: '', unit: prevUnit };
				}

				const parsedValue = parseFloat( nextValue );

				if ( isNaN( parsedValue ) ) {
					return prevValue;
				}

				const parsedMin = parseFloat( min );

				if ( capMin && parsedValue < parsedMin ) {
					onChangeDebounced(
						{ value: parsedMin, unit: prevUnit },
						changeProps
					);
					return { value: parsedMin, unit: prevUnit };
				}

				const valueWithUnit = {
					value: parsedValue,
					unit: prevUnit,
				};

				onChangeDebounced( valueWithUnit, changeProps );

				return valueWithUnit;
			} );
		},
		[ capMin, min, onChangeDebounced ]
	);

	const handleOnUnitChange = useCallback(
		( newUnit, changeProps ) => {
			setCurrentValue( ( prevValue ) => {
				const valueWithUnit = {
					value: prevValue.value,
					unit: newUnit,
				};

				onChange( valueWithUnit, changeProps );

				return valueWithUnit;
			} );
		},
		[ onChange ]
	);

	const inputSuffix = ! disableUnits ? (
		<UnitSelectControl
			aria-label={ __( 'Select unit', 'kubio' ) }
			disabled={ disabled }
			isTabbable={ isUnitSelectTabbable }
			options={ units }
			onChange={ handleOnUnitChange }
			size={ size }
			value={ unit }
		/>
	) : null;

	let step = props.step;

	/*
	 * If no step prop has been passed, lookup the active unit and
	 * try to get step from `units`, or default to a value of `1`
	 */
	if ( ! step && units ) {
		const activeUnit = units.find( ( option ) => option.value === unit );
		step = activeUnit?.step ?? 1;
	}

	const onFocus = useEvent( () => {
		setIsFocused( true );
		props.onFocus?.();
	} );

	const onBlur = useEvent( () => {
		setIsFocused( false );
		props.onBlur?.();
	} );

	return (
		<Root
			className={ classnames(
				'components-unit-control-wrapper',
				'kubio-components-unit-control-wrapper',
				'kubio-control'
			) }
			style={ style }
		>
			<ValueInput
				aria-label={ label }
				type={ 'number' }
				{ ...omit( props, [ 'children' ] ) }
				autoComplete={ autoComplete }
				className={ classes }
				disabled={ disabled }
				disableUnits={ disableUnits }
				isPressEnterToChange={ isPressEnterToChange }
				label={ label }
				onChange={ handleOnChange }
				ref={ ref }
				size={ size }
				suffix={ inputSuffix }
				value={ value }
				min={ min }
				onFocus={ onFocus }
				onBlur={ onBlur }
			/>
		</Root>
	);
}

const UnitControl = forwardRef( UnitControl_ );

export { UnitControl };
