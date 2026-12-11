import { useKubioBlockContext, withColibriPath } from '@kubio/core';
import { useGlobalDataColors } from '@kubio/global-data';
import { ResetIcon } from '@kubio/icons';
import { BaseControl, Button } from '@wordpress/components';
import { useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { noop } from 'lodash';
import { ColorIndicatorPopover } from '../../components';
import { KubioPopover } from '../../components/kubio-popover';
import { useGradientText } from '../../toolbar-controls/typography-control/gradient-text';
import {
	TextFillPicker,
	textFillIndicatorStyle,
} from '../../toolbar-controls/typography-control/text-fill-picker';

/**
 * The panel's Text color, as the toolbar's: on the blocks that can have gradient or image text ( useGradientText ) the
 * swatch opens Solid / Gradient / Image ( TextFillPicker ) and shows the gradient or the image; on the others the color
 * row ( ColorIndicatorPopover ).
 *
 * @param {Object}   props
 * @param {string}   props.value    the color
 * @param {Function} props.onChange ( color ) => void
 * @param {Function} props.onReset  () => void
 * @param {string}   props.label    the row's label
 */
const TextColor = ( {
	value,
	onChange,
	onReset,
	label = __( 'Text color', 'kubio' ),
	...rest
} ) => {
	const { dataHelper } = useKubioBlockContext() || {};
	// the element of the color ( the `style` of the path ): the gradient or image goes on the same one
	const fill = useGradientText( {
		dataHelper,
		styledComponent: rest.styledComponent,
	} );
	const { parseVariableColor } = useGlobalDataColors();
	const buttonRef = useRef();

	if ( ! fill ) {
		return (
			<ColorIndicatorPopover
				showReset={ true }
				label={ label }
				value={ value }
				onChange={ onChange }
				onReset={ onReset }
				{ ...rest }
			/>
		);
	}

	// the color back to its default, and no gradient or image through the letters; on a tablet or a phone back to the
	// desktop's
	const reset = () => {
		fill.resetFill();
		onReset();
	};

	return (
		<BaseControl className={ 'kubio-color-popover-control kubio-control' }>
			<div className={ 'kubio-color-popover-labeled' }>
				<div className={ 'kubio-color-popover-label' } title={ label }>
					{ label }
				</div>
				<div className={ 'kubio-color-popover-wrapper' }>
					<Button
						ref={ buttonRef }
						className={ 'kubio-color-popover-button' }
					>
						<span className="component-color-indicator kubio-color-popover-indicator">
							<div
								className={
									'kubio-color-popover-indicator-preview'
								}
								style={ textFillIndicatorStyle(
									fill,
									value,
									parseVariableColor
								) }
							/>
						</span>
					</Button>
					{ /* the small size, as the other color popovers ( 62375 ) */ }
					<KubioPopover
						size="small"
						className={ 'kubio-color-popover kubio-control' }
						buttonRef={ buttonRef }
						anchorRef={ buttonRef }
					>
						<TextFillPicker
							fill={ fill }
							color={ value }
							onColorChange={ onChange }
							onLiveChange={ noop }
						/>
					</KubioPopover>
					<Button
						isSmall
						icon={ ResetIcon }
						label={ __( 'Reset', 'kubio' ) }
						className={
							'kubio-popover-options-icon kubio-color-indicator-popover-reset-icon'
						}
						onClick={ reset }
					/>
				</div>
			</div>
		</BaseControl>
	);
};

const TextColorWithPath = withColibriPath( TextColor );
export default TextColorWithPath;
