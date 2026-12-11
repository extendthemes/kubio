import { Button } from '@wordpress/components';
import {
	createContext,
	forwardRef,
	useCallback,
	useContext,
	useMemo,
} from '@wordpress/element';
import { isRTL } from '@wordpress/i18n';
import classnames from 'classnames';

const RadioGroupContext = createContext( {} );

const getArrowStep = ( key ) => {
	switch ( key ) {
		case 'ArrowDown':
			return 1;
		case 'ArrowUp':
			return -1;
		// left and right follow the reading direction
		case 'ArrowRight':
			return isRTL() ? -1 : 1;
		case 'ArrowLeft':
			return isRTL() ? 1 : -1;
	}
	return 0;
};

/**
 * A row of buttons that work as radios: the checked one is the primary button. Replaces wp.components
 * __experimentalRadioGroup ( deprecated since WP 6.8 ) with the same markup ( a `components-button-group` of
 * `role="radio"` buttons ), so the styles written for it still apply. Tab reaches the checked radio, the arrow keys
 * move between the radios, Enter or Space checks one ( not the arrows: a PRO option opens its modal on click ).
 */
const RadioGroup = forwardRef(
	(
		{
			label,
			checked,
			defaultChecked,
			disabled,
			onChange,
			className,
			children,
			...props
		},
		ref
	) => {
		const value = checked !== undefined ? checked : defaultChecked;

		const onKeyDown = useCallback( ( event ) => {
			const step = getArrowStep( event.key );
			if ( ! step ) {
				return;
			}
			const radios = [
				...event.currentTarget.querySelectorAll(
					'[role="radio"]:not(:disabled)'
				),
			];
			const index = radios.indexOf(
				event.target.closest( '[role="radio"]' )
			);
			if ( index === -1 ) {
				return;
			}
			event.preventDefault();
			radios[ ( index + step + radios.length ) % radios.length ].focus();
		}, [] );

		const contextValue = useMemo(
			() => ( { value, disabled, onChange } ),
			[ value, disabled, onChange ]
		);

		return (
			<RadioGroupContext.Provider value={ contextValue }>
				{ /* the radios inside take the focus, the group only moves it */ }
				{ /* eslint-disable-next-line jsx-a11y/interactive-supports-focus */ }
				<div
					ref={ ref }
					role="radiogroup"
					aria-label={ label }
					className={ classnames(
						'components-button-group',
						className
					) }
					onKeyDown={ onKeyDown }
					{ ...props }
				>
					{ children }
				</div>
			</RadioGroupContext.Provider>
		);
	}
);

const Radio = forwardRef( ( { value, children, onClick, ...props }, ref ) => {
	const {
		value: checkedValue,
		disabled,
		onChange,
	} = useContext( RadioGroupContext );
	const isChecked = checkedValue !== undefined && checkedValue === value;

	const onRadioClick = ( event ) => {
		onClick?.( event );
		if ( event.defaultPrevented || isChecked ) {
			return;
		}
		onChange?.( value );
	};

	return (
		<Button
			ref={ ref }
			role="radio"
			aria-checked={ isChecked }
			tabIndex={ isChecked || checkedValue === undefined ? 0 : -1 }
			disabled={ disabled }
			variant={ isChecked ? 'primary' : 'secondary' }
			__next40pxDefaultSize
			{ ...props }
			onClick={ onRadioClick }
		>
			{ children || value }
		</Button>
	);
} );

export { RadioGroup, Radio };
