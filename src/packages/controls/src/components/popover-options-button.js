import { noop, isFunction, isNumber } from 'lodash';

import { Button, FormToggle } from '@wordpress/components';
import { useEffect, useRef, useState, useCallback } from '@wordpress/element';
import { KubioPopover } from './kubio-popover';
import { InlineLabeledControl } from './inline-labeled-control/inline-labeled-control';
import { CogIcon, ResetIcon } from '@kubio/icons';
import classNames from 'classnames';
import { useUIVersion } from '@kubio/core-hooks';

// the cog button and its settings popover ( a KubioPopover: the cog opens / closes it, click outside closes it )
const OptionsPopover = ( {
	toggable,
	toggleValue,
	onToggleChange,
	showReset = false,
	onReset,
	children,
	popoverClass = '',
	position,
	iconSize,
	onPopoverClose,
	onPopoverOpen,
	popoverWidth,
	popoverAnchorRef,
	minWidth = false,
} ) => {
	const [ localToggleValue, setToggleValue ] = useState( toggleValue );
	const ref = useRef();
	const popupRef = useRef();

	const updateToggleValue = () => {
		const newValue = ! localToggleValue;
		setToggleValue( newValue );
		onToggleChange( newValue );
	};

	useEffect( () => setToggleValue( toggleValue ), [ toggleValue ] );

	const closePopover = useCallback( () => popupRef.current?.close(), [] );

	const popupContent = isFunction( children )
		? children( closePopover )
		: children;

	const anchorRef = useRef();
	// the cog is disabled while the option is off, the popover does not open then
	const disabledSettingsButton = ! localToggleValue;

	if ( minWidth !== false ) {
		minWidth = isNumber( minWidth ) ? `${ minWidth }px` : minWidth;
	}

	const buttonRef = popoverAnchorRef || ref;

	return (
		<div className={ 'kubio-popover-options-button__button-wrapper' }>
			{ toggable && (
				<div
					ref={ anchorRef }
					className={ 'kubio-popover-options-button__toggle' }
				>
					<FormToggle
						checked={ localToggleValue }
						onChange={ ( newValue ) => {
							updateToggleValue( newValue );
						} }
					/>
				</div>
			) }
			<div className={ 'kubio-popover-options-button__options-button' }>
				<Button
					disabled={ disabledSettingsButton }
					icon={ CogIcon }
					className={ classNames(
						'kubio-popover-options-button__options-item',
						'kubio-popover-options-icon',
						{
							'disabled-icon': disabledSettingsButton,
						}
					) }
					isSmall
					iconSize={ iconSize }
					ref={ ref }
				/>
				{ showReset && (
					<Button
						disabled={ ! localToggleValue }
						className={
							'kubio-popover-options-button__options-item ' +
							( localToggleValue
								? 'kubio-popover-options-icon'
								: 'kubio-popover-options-icon disabled-icon' )
						}
						icon={ ResetIcon }
						isSmall
						onClick={ onReset }
					/>
				) }
				<KubioPopover
					ref={ popupRef }
					buttonRef={ ref }
					anchorRef={ buttonRef }
					position={ position }
					size={ popoverWidth ? undefined : 'auto' }
					width={ popoverWidth }
					className={ classNames(
						'kubio-options-popover',
						popoverClass
					) }
					onOpen={ onPopoverOpen || noop }
					onClose={ onPopoverClose || noop }
					resize={ false }
					// in a popup ( a toolbar popover ): beside it, not over it ( 62554 )
					besideParent
				>
					<div
						className="kubio-options-popover-components-wrapper"
						style={ minWidth ? { minWidth } : undefined }
					>
						{ popupContent }
					</div>
				</KubioPopover>
			</div>
		</div>
	);
};

const PopoverOptionsButton = ( {
	label,
	toggable = false,
	enabled = true,
	onToggleChange = noop,
	showReset = false,
	onReset = noop,
	beforeOptionsButton = null,
	popupContent,
	popoverClass = '',
	position: initialPosition = null,
	iconSize = 24,
	onPopoverClose = null,
	onPopoverOpen = null,
	popoverWidth,
	popoverAnchorRef,
	minWidth = false,
} ) => {
	const { uiVersion: KUBIO_UI_VERSION } = useUIVersion();

	let position = initialPosition;
	if ( position === null ) {
		if ( KUBIO_UI_VERSION === 2 ) {
			position = 'bottom right';
		} else {
			position = 'bottom left';
		}
	}

	return (
		<InlineLabeledControl
			className={ classNames(
				'kubio-popover-options-button',
				'kubio-control'
			) }
			label={ label }
		>
			<div className={ 'kubio-popover-options-button__options-wrapper' }>
				{ beforeOptionsButton && (
					<div
						className={
							'kubio-popover-options-button__options-item'
						}
					>
						{ beforeOptionsButton }
					</div>
				) }

				<div className={ 'kubio-popover-options-button__options-item' }>
					<OptionsPopover
						showReset={ showReset }
						onReset={ onReset }
						toggable={ toggable }
						toggleValue={ enabled }
						onToggleChange={ onToggleChange }
						popoverClass={ popoverClass }
						position={ position }
						iconSize={ iconSize }
						onPopoverClose={ onPopoverClose }
						onPopoverOpen={ onPopoverOpen }
						popoverWidth={ popoverWidth }
						popoverAnchorRef={ popoverAnchorRef }
						minWidth={ minWidth }
					>
						{ popupContent }
					</OptionsPopover>
				</div>
			</div>
		</InlineLabeledControl>
	);
};

export default PopoverOptionsButton;
// the cog and its popover alone ( no label row ): a cog in a line of other controls
export { OptionsPopover };
