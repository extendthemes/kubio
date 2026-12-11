import { svgIcons } from '@kubio/constants';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classNames from 'classnames';
import { CanvasIcon } from '../canvas-icon';
import { PreviewBoxControl } from '../preview-box-control';
import { IconsList } from './icons/icons-list';

export const IconListPopupContent = ( {
	value,
	onChange,
	list = svgIcons,
	listHeight = 450,
} ) => {
	return (
		<IconsList
			list={ list }
			onChange={ onChange }
			value={ value }
			listHeight={ listHeight }
		/>
	);
};

const IconPickerList = ( props ) => {
	const { value, label = __( 'Icon', 'kubio' ) } = props;
	const ref = useRef();

	const [ iconName, setIconName ] = useState( value || 'font-awesome/star' );
	const previewBoxControlRef = useRef();
	const closePopup = () => {
		try {
			previewBoxControlRef.current.close();
		} catch ( e ) {}
	};
	useEffect( () => {
		if ( iconName !== value ) {
			setIconName( value );
		}
	}, [ value ] );

	const onIconChange = ( icon ) => {
		setIconName( icon );
		closePopup();
		if ( props.onChange ) {
			props.onChange( icon );
		}
	};

	const packAndIcon = iconName.split( '/' );
	const popupContent = (
		<IconListPopupContent
			list={ props.list }
			onChange={ onIconChange }
			value={ props.value }
		/>
	);

	const previewBoxContent = (
		<CanvasIcon
			className={ 'icon-picker__icon-preview' }
			name={ iconName }
		/>
	);
	const pickerLabel =
		packAndIcon[ 0 ].replace( '-', ' ' ) + ' / ' + packAndIcon[ 1 ];
	return (
		<div
			ref={ ref }
			className={ classNames( 'icon-preview', 'kubio-control' ) }
		>
			<div className={ 'icon-preview-header title' }>{ label }</div>
			<PreviewBoxControl
				ref={ previewBoxControlRef }
				popoverContent={ popupContent }
				previewContent={ previewBoxContent }
				label={ pickerLabel }
			/>
		</div>
	);
};

const IconPicker = ( { value, onChange, ...otherProps } ) => {
	const { afterIconChange } = otherProps;
	const valueIcon = useMemo( () => {
		let icon = value || 'font-awesome/star';

		// trim the icon name and replace all spaces with a dash
		icon = icon.trim().replace( /\s/g, '-' );

		return icon;
	}, [ value ] );

	const onIconChange = ( icon ) => {
		if ( onChange ) {
			onChange( icon );

			if ( afterIconChange ) {
				afterIconChange( icon );
			}
		}
	};

	return (
		<IconPickerList
			list={ svgIcons }
			onChange={ onIconChange }
			value={ valueIcon }
			{ ...otherProps }
		/>
	);
};

export { IconPicker };
