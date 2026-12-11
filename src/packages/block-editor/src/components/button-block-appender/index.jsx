// kubio: the strings the fork translated use the 'kubio' text domain
import clsx from 'clsx';
import { Button } from '@wordpress/components';
// kubio: the hooks of the inserter anchor
import { forwardRef, useMemo, useState } from '@wordpress/element';
// kubio: the merged button ref
import { useMergeRefs } from '@wordpress/compose';
import { _x, sprintf } from '@wordpress/i18n';
import { Icon, plus } from '@wordpress/icons';
import deprecated from '@wordpress/deprecated';
import Inserter from '../inserter';

function ButtonBlockAppender(
	{ rootClientId, className, onFocus, tabIndex, onSelect },
	ref
) {
	// kubio start: anchor the quick inserter popover to the appender button
	const [ buttonRef, setButtonRef ] = useState( null );
	const mergedRefs = useMergeRefs( [ ref, setButtonRef ] );

	const anchor = useMemo( () => {
		return {
			getBoundingClientRect() {
				return buttonRef?.getBoundingClientRect?.();
			},
			contextElement: buttonRef,
		};
	}, [ buttonRef ] );
	// kubio end

	return (
		<Inserter
			position="bottom center"
			rootClientId={ rootClientId }
			__experimentalIsQuick
			// kubio start: the popover anchor
			anchor={ anchor }
			anchorRef={ buttonRef }
			// kubio end
			onSelectOrClose={ ( ...args ) => {
				if ( onSelect && typeof onSelect === 'function' ) {
					onSelect( ...args );
				}
			} }
			renderToggle={ ( {
				onToggle,
				disabled,
				isOpen,
				blockTitle,
				hasSingleBlockType,
				appenderLabel,
			} ) => {
				const isToggleButton = ! hasSingleBlockType;

				let label;
				if ( appenderLabel ) {
					// Block returns the full label; use directly (consistent with getBlockLabel).
					label = appenderLabel;
				} else if ( hasSingleBlockType ) {
					label = sprintf(
						// translators: %s: the name of the block when there is only one
						_x( 'Add %s', 'directly add the only allowed block', 'kubio' ),
						blockTitle.toLowerCase()
					);
				} else {
					label = _x(
						'Add block',
						'Generic label for block inserter button',
						'kubio'
					);
				}

				return (
					// Disable reason: There shouldn't be a case where this button is disabled but not visually hidden.
					// eslint-disable-next-line @wordpress/components-no-unsafe-button-disabled
					<Button
						__next40pxDefaultSize
						// kubio: the merged ref ( the inserter anchor )
						ref={ mergedRefs }
						onFocus={ onFocus }
						tabIndex={ tabIndex }
						className={ clsx(
							className,
							'block-editor-button-block-appender'
						) }
						onClick={ onToggle }
						aria-haspopup={ isToggleButton ? 'true' : undefined }
						aria-expanded={ isToggleButton ? isOpen : undefined }
						disabled={ disabled }
						label={ label }
						showTooltip
					>
						<Icon icon={ plus } />
					</Button>
				);
			} }
			isAppender
		/>
	);
}

/**
 * Use `ButtonBlockAppender` instead.
 *
 * @deprecated
 */
export const ButtonBlockerAppender = forwardRef( ( props, ref ) => {
	deprecated( `wp.blockEditor.ButtonBlockerAppender`, {
		alternative: 'wp.blockEditor.ButtonBlockAppender',
		since: '5.9',
	} );

	return ButtonBlockAppender( props, ref );
} );

/**
 * @see https://github.com/WordPress/gutenberg/blob/HEAD/packages/block-editor/src/components/button-block-appender/README.md
 */
export default forwardRef( ButtonBlockAppender );
