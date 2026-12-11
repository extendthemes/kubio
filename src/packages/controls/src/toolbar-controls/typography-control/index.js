import { withColibriPath, WithDataPathTypes } from '@kubio/core';
import {
	useGlobalDataColors,
	useInheritedTypographyValue,
} from '@kubio/global-data';
import { Icon, ToolbarButton } from '@wordpress/components';
import { usePrevious } from '@wordpress/compose';
import { useLayoutEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import {
	formatBold,
	formatItalic,
	formatStrikethrough,
	formatUnderline,
	textColor as textColorIcon,
	typography,
} from '@wordpress/icons';
import classNames from 'classnames';
import _, { noop } from 'lodash';
import { useGradientText } from './gradient-text';
import { TextFillPicker, textFillIndicatorStyle } from './text-fill-picker';
import { WithInheritedTypography } from '../../hocs/with-inherited-typography';
import { TypographyControlWithPath } from '../../style-controls';
import TypographyControlWithInherit from '../../style-controls/typography-control';
import { ToolbarPopover } from '../toolbar-popover';

const FontControl = ( {
	dataHelper,
	type = WithDataPathTypes.STYLE,
	nodeType = 'p',
	path = 'typography',
	style,
} ) => {
	const controlProps = {
		type,
		nodeType,
		path,
	};

	const inherited = useInheritedTypographyValue( nodeType, '', {} );

	if ( style ) {
		controlProps.value = dataHelper.getStyle(
			path,
			{},
			{ styledComponent: _.isArray( style ) ? style[ 0 ] : style }
		);
		controlProps.onChange = ( obj ) => {
			const keys = Object.keys( obj );

			keys.forEach( ( key ) => {
				const value = obj[ key ];

				if ( _.isArray( style ) ) {
					style.forEach( ( styledComponent ) => {
						dataHelper.setStyle( `${ path }.${ key }`, value, {
							styledComponent,
						} );
					} );
				} else {
					dataHelper.setStyle( `${ path }.${ key }`, value, {
						styledComponent: style,
					} );
				}
			} );
		};
		controlProps.onReset = ( key ) => {
			if ( _.isArray( style ) ) {
				style.forEach( ( styledComponent ) => {
					dataHelper.setStyle(
						`${ path }.${ key }`,
						inherited[ key ],
						{
							styledComponent,
						}
					);
				} );
			} else {
				dataHelper.setStyle( `${ path }.${ key }`, inherited[ key ], {
					styledComponent: style,
				} );
			}
		};
	}

	return (
		<ToolbarPopover
			icon={ typography }
			label={ __( 'Typography Settings', 'kubio' ) }
		>
			<TypographyControlWithPath
				{ ...controlProps }
				withFamily={ true }
				withWeight={ false }
				withColor={ false }
				withSize={ true }
				withTransform={ false }
				withStyle={ false }
				withDecoration={ false }
				withLineHeight={ false }
				withLetterSpacing={ false }
			/>
		</ToolbarPopover>
	);
};

const BoldControlBase = ( { onChange = noop, readValue, value } ) => {
	const currentValue = readValue || value;
	const weight = Number( currentValue?.weight || 400 );
	const onClick = () => {
		const newWeight = weight === 700 ? 400 : 700;
		onChange( { weight: newWeight } );
	};

	return (
		<ToolbarButton
			icon={ formatBold }
			isPressed={ weight === 700 }
			label={ __( 'Bold', 'kubio' ) }
			onClick={ onClick }
		/>
	);
};

const ItalicControlBase = ( { onChange = noop, readValue, value } ) => {
	const currentValue = readValue || value;
	const style = currentValue?.style || 'normal';

	const onClick = () => {
		const newStyle = style === 'italic' ? 'normal' : 'italic';
		onChange( { style: newStyle } );
	};

	return (
		<ToolbarButton
			icon={ formatItalic }
			isPressed={ style === 'italic' }
			label={ __( 'Italic', 'kubio' ) }
			onClick={ onClick }
		/>
	);
};

const UnderlineControlBase = ( { onChange = noop, readValue, value } ) => {
	const currentValue = readValue || value;
	const decoration = currentValue?.decoration || 'none';
	const onClick = () => {
		const newDecoration = decoration === 'underline' ? 'none' : 'underline';

		onChange( { decoration: newDecoration } );
	};

	return (
		<ToolbarButton
			icon={ formatUnderline }
			isPressed={ decoration === 'underline' }
			label={ __( 'Underline', 'kubio' ) }
			onClick={ onClick }
		/>
	);
};

const StrikethroughControlBase = ( { onChange = noop, readValue, value } ) => {
	const currentValue = readValue || value;
	const decoration = currentValue?.decoration || 'none';
	const onClick = () => {
		const newDecoration =
			decoration === 'line-through' ? 'none' : 'line-through';

		onChange( { decoration: newDecoration } );
	};

	return (
		<ToolbarButton
			icon={ formatStrikethrough }
			isPressed={ decoration === 'line-through' }
			label={ __( 'Strikethrough', 'kubio' ) }
			onClick={ onClick }
		/>
	);
};

const ColorControlBase = ( {
	onChange = noop,
	onReset = noop,
	readValue,
	value,
	withLinkedNotice = true,
	anchorRef = null,
	// gradient or image text ( useGradientText for the whole text, inlineTextFill for a selection ): a Solid / Gradient /
	// Image switch on top ( TextFillPicker )
	gradientText = null,
} ) => {
	const currentValue = readValue || value;
	const [ localValue, seLocalValue ] = useState(
		currentValue?.color || undefined
	);
	const { parseVariableColor } = useGlobalDataColors();

	const setColor = ( newColor ) => {
		onChange( { color: newColor } );
		seLocalValue( newColor );
	};

	const prevCurrentValue = usePrevious( currentValue?.color );

	useLayoutEffect( () => {
		if (
			currentValue?.color !== prevCurrentValue &&
			currentValue?.color !== localValue
		) {
			seLocalValue( currentValue?.color || undefined );
		}
	}, [ currentValue?.color, localValue, prevCurrentValue ] );

	const onResetColor = () => {
		// a selection: the whole format in one change ( its color and its gradient or image )
		if ( gradientText?.inline ) {
			onReset();
			return;
		}
		// the fill too: back to solid on desktop, the desktop's on a tablet or a phone
		gradientText?.resetFill();
		onReset( 'color' );
	};

	const colorIndicatorStyle = textFillIndicatorStyle(
		gradientText,
		localValue,
		parseVariableColor
	);

	return (
		<ToolbarPopover
			// the small size, as the other color popovers ( 62375 ): the tabs on their own line fit it
			size="small"
			classNameBase={ 'kubio-typography-toolbar-color' }
			customButton={ ( { ref, className } ) => (
				<ToolbarButton
					className={ classNames(
						'kubio-format-library-text-color-button',
						className
					) }
					ref={ ref }
					icon={
						<>
							<Icon icon={ textColorIcon } />
							<span
								className="kubio-format-library-text-color-button__indicator"
								style={ colorIndicatorStyle }
							/>
						</>
					}
					label={ __( 'Text Color', 'kubio' ) }
				/>
			) }
			withLinkedNotice={ withLinkedNotice }
			anchorRef={ anchorRef }
			expectedHeight={ '390px' }
		>
			<TextFillPicker
				fill={ gradientText }
				color={ localValue }
				onColorChange={ setColor }
				onLiveChange={ seLocalValue }
				// the reset on the label line, above the Solid / Gradient / Image switch ( as the background type's )
				onReset={ onResetColor }
			/>
		</ToolbarPopover>
	);
};

const BoldControl = withColibriPath(
	WithInheritedTypography( BoldControlBase )
);

const ItalicControl = withColibriPath(
	WithInheritedTypography( ItalicControlBase )
);

const UnderlineControl = withColibriPath(
	WithInheritedTypography( UnderlineControlBase )
);

const ColorControl = withColibriPath(
	WithInheritedTypography( ColorControlBase )
);

// the color with Solid / Gradient / Image, on the element of the typography ( `style` ), as the panel's Text color
const GradientColorControl = ( { dataHelper, style, ...props } ) => {
	const gradientText = useGradientText( {
		dataHelper,
		styledComponent: _.isArray( style ) ? style[ 0 ] : style,
	} );
	return (
		<ColorControl
			{ ...props }
			dataHelper={ dataHelper }
			style={ style }
			gradientText={ gradientText }
		/>
	);
};

const StrikeThroughControl = withColibriPath(
	WithInheritedTypography( StrikethroughControlBase )
);

export const ToolbarTypographyControl = ( {
	dataHelper,
	type = WithDataPathTypes.STYLE,
	nodeType = 'p',
	path = 'typography',
	style,
	controls = [
		'font',
		'color',
		'bold',
		'italic',
		'underline',
		'strikethrough',
	],
	// the color with gradient or image text ( the blocks of TEXT_BLOCKS only, see useGradientText )
	withGradient = false,
} ) => {
	const showFontControl = controls.includes( 'font' );
	const showColorControl = controls.includes( 'color' );
	const showBoldControl = controls.includes( 'bold' );
	const showItalicControl = controls.includes( 'italic' );
	const showUnderlineControl = controls.includes( 'underline' );
	const showStrikethroughControl = controls.includes( 'strikethrough' );

	const commonProps = {
		dataHelper,
		type,
		nodeType,
		path,
		style,
	};

	return (
		<>
			{ showFontControl && <FontControl { ...commonProps } /> }
			{ showColorControl &&
				( withGradient ? (
					<GradientColorControl { ...commonProps } />
				) : (
					<ColorControl { ...commonProps } />
				) ) }
			{ showBoldControl && <BoldControl { ...commonProps } /> }
			{ showItalicControl && <ItalicControl { ...commonProps } /> }
			{ showUnderlineControl && <UnderlineControl { ...commonProps } /> }
			{ showStrikethroughControl && (
				<StrikeThroughControl { ...commonProps } />
			) }
		</>
	);
};

export const ToolbarTextColorControl =
	WithInheritedTypography( ColorControlBase );

export const ToolbarBoldControl = WithInheritedTypography( BoldControlBase );

export const ToolbarItalicControl =
	WithInheritedTypography( ItalicControlBase );

export const ToolbarFontFamilyAndSizeControl = ( {
	onChange = noop,
	onReset = noop,
	showSize = true,
	value,
	nodeType = 'p',
	withLinkedNotice = true,
} ) => {
	return (
		<ToolbarPopover
			icon={ typography }
			label={ __( 'Typography', 'kubio' ) }
			withLinkedNotice={ withLinkedNotice }
			expectedHeight={ '100px' }
		>
			<TypographyControlWithInherit
				nodeType={ nodeType }
				onChange={ onChange }
				onReset={ onReset }
				value={ value }
				withFamily={ true }
				withWeight={ false }
				withColor={ false }
				withSize={ showSize }
				withTransform={ false }
				withStyle={ false }
				withDecoration={ false }
				withLineHeight={ false }
				withLetterSpacing={ false }
				allowFontReset={ true }
			/>
		</ToolbarPopover>
	);
};

export const ToolbarUnderlineControl =
	WithInheritedTypography( UnderlineControlBase );

export const ToolbarStrikethroughControl = WithInheritedTypography(
	StrikethroughControlBase
);
export * from './gradient-text';
export * from './text-fill-picker';
