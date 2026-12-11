import { Button, Icon, VisuallyHidden } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { chevronLeft } from '@wordpress/icons';

/**
 * Header shown on top of every panel: an optional back button, the panel title and optional actions.
 *
 * @param {Object}                    props
 * @param {import('react').ReactNode} props.title   Panel title
 * @param {Function}                  props.onBack  Makes the arrow and the title a back button when set
 * @param {import('react').ReactNode} props.actions Buttons shown on the right
 */
export const PanelHeader = ( { title, onBack = null, actions = null } ) => {
	return (
		<div className="kubio-panel-header">
			<h2 className="kubio-panel-header__title">
				{ /* the arrow and the title are one back button */ }
				{ onBack ? (
					<Button
						className="kubio-panel-header__back"
						onClick={ onBack }
					>
						<Icon icon={ chevronLeft } />
						<VisuallyHidden>
							{ __( 'Back:', 'kubio' ) }
						</VisuallyHidden>
						<span className="kubio-panel-header__back-title">
							{ title }
						</span>
					</Button>
				) : (
					title
				) }
			</h2>
			{ actions && (
				<div className="kubio-panel-header__actions">{ actions }</div>
			) }
		</div>
	);
};

/**
 * Icon button used in the panel header actions.
 *
 * @param {Object}   props
 * @param {Object}   props.icon    Icon
 * @param {string}   props.label   Tooltip and accessible label
 * @param {Function} props.onClick Click handler
 */
export const PanelHeaderAction = ( { icon, label, onClick } ) => {
	return (
		<Button
			className="kubio-panel-header__action"
			icon={ icon }
			label={ label }
			showTooltip
			onClick={ onClick }
		/>
	);
};
