import { STORE_KEY } from '@kubio/constants';
import { useOnClickOutside } from '@kubio/core';
import {
	Button,
	Dropdown,
	Flex,
	FlexItem,
	Icon,
	MenuItem,
} from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { forwardRef, useCallback, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { desktop, mobile, tablet } from '@wordpress/icons';
import classnames from 'classnames';
import { NavigationBackgroundGradient } from '../navigation-bg-container';

const devices = [
	{
		title: __( 'Desktop', 'kubio' ),
		name: 'Desktop',
		icon: desktop,
	},
	{
		title: __( 'Tablet', 'kubio' ),
		name: 'Tablet',
		icon: tablet,
	},

	{
		title: __( 'Mobile', 'kubio' ),
		name: 'Mobile',
		icon: mobile,
	},
];

const DeviceButton = forwardRef( ( { device, onClick }, ref ) => {
	return (
		<Button
			key={ device.name }
			className="kubio-navigation-button icon-and-text kubio-navigation-device-button"
			onClick={ onClick }
			showTooltip={ true }
			// label={ device.title }
			label={ __( 'Switch device', 'kubio' ) }
			ref={ ref }
		>
			<Icon size="30" icon={ device.icon } />
		</Button>
	);
} );

export const NavigationCurrentDevice = () => {
	const deviceType = useSelect( ( select ) => {
		return select( STORE_KEY ).__experimentalGetPreviewDeviceType();
	}, [] );

	const { __experimentalSetPreviewDeviceType: setPreviewDeviceType } =
		useDispatch( STORE_KEY );
	const { hideInsertionPoint } = useDispatch( 'core/block-editor' );

	const setDevice = useCallback(
		( value ) => {
			hideInsertionPoint();
			setPreviewDeviceType( value );
		},
		[ hideInsertionPoint, setPreviewDeviceType ]
	);

	const [ isFocused, setIsFocused ] = useState( false );

	const ref = useRef( null );

	const close = useCallback( () => {
		setIsFocused( false );
	}, [] );

	useOnClickOutside( ref, close );

	return (
		<Dropdown
			popoverProps={ {
				// 'top' centered: WP 7.2's floating-ui reads 'top-center' as 'top-start'
				placement: 'top',
				className: 'kubio-navigation-popover',
			} }
			renderToggle={ ( { onToggle } ) => (
				<DeviceButton
					device={ devices.find( ( d ) => d.name === deviceType ) }
					onClick={ () => {
						setIsFocused( ( prev ) => ! prev );
						onToggle();
					} }
					ref={ ref }
				/>
			) }
			isOpen={ isFocused }
			onClose={ close }
			className="kubio-navigation-device-dropdown"
			__nextHasNoMarginBottom={ true }
			renderContent={ ( { onClose } ) => (
				<NavigationBackgroundGradient>
					{ devices.map( ( device ) => (
						<MenuItem
							isSelected={ device.name === deviceType }
							key={ device.name }
							className={ classnames(
								'kubio-navigation-device-button',
								{
									'is-active': device.name === deviceType,
								}
							) }
							onClick={ () => {
								setDevice( device.name );
								onClose();
								close();
							} }
						>
							<Flex align="center" gap={ 4 } justify="flex-start">
								<FlexItem>
									<Icon size="24" icon={ device.icon } />
								</FlexItem>
								<FlexItem>
									<span>{ device.title }</span>
								</FlexItem>
							</Flex>
						</MenuItem>
					) ) }
				</NavigationBackgroundGradient>
			) }
		/>
	);
};

/**
 * All the devices side by side ( same icons as the device dropdown ), used in the panels bottom bar.
 */
export const NavigationDevices = () => {
	const deviceType = useSelect( ( select ) => {
		return select( STORE_KEY ).__experimentalGetPreviewDeviceType();
	}, [] );

	const { __experimentalSetPreviewDeviceType: setPreviewDeviceType } =
		useDispatch( STORE_KEY );
	const { hideInsertionPoint } = useDispatch( 'core/block-editor' );

	const setDevice = useCallback(
		( value ) => {
			hideInsertionPoint();
			setPreviewDeviceType( value );
		},
		[ hideInsertionPoint, setPreviewDeviceType ]
	);

	return (
		<div
			className="kubio-navigation-devices"
			role="group"
			aria-label={ __( 'Preview device', 'kubio' ) }
		>
			{ devices.map( ( device ) => (
				<Button
					key={ device.name }
					className="kubio-navigation-devices__button"
					icon={ <Icon size="24" icon={ device.icon } /> }
					label={ device.title }
					isPressed={ device.name === deviceType }
					onClick={ () => setDevice( device.name ) }
				/>
			) ) }
		</div>
	);
};
