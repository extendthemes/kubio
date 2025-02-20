import { isFreeVersion, proBadgeClasses } from '@kubio/pro';
import { __ } from '@wordpress/i18n';

export const AIProItemOnFreeClass = isFreeVersion()
	? proBadgeClasses.proItem
	: '';

export const AIProItemOnFreeWrapperClass = isFreeVersion()
	? `${ proBadgeClasses.proItem }-wrapper`
	: '';

export const AIProBadge = () => {
	return ! isFreeVersion() ? null : (
		<span className={ proBadgeClasses.badgeClass }>
			{ __( 'PRO', 'kubio' ) }
		</span>
	);
};
