import { Button } from '@wordpress/components';
import { useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { useProModal } from './pro-modal';
import { DISABLE_TRY_ONLY } from './strings-by-id';
import { upgradeToPro } from './utils';

/**
 * A small link under a control to Kubio PRO. A click opens the PRO popover when it has two buttons ( Upgrade and
 * Try online ), else the upgrade page directly. The PRO build draws nothing.
 *
 * @param {Object} props
 * @param {Object} props.urlArgs the upgrade link's utm args ( source, content )
 * @param {string} props.label   the link's text, e.g. "More background options available in PRO"
 */
const ProMoreOptions = ( { urlArgs = {}, label } ) => {
	/* eslint-disable no-unreachable, react-hooks/rules-of-hooks */
	const ref = useRef();
	const [ ProModal, showProModal ] = useProModal();

	return (
		<span className="kubio-pro-more-options" ref={ ref }>
			<Button
				variant="link"
				className="kubio-pro-more-options__link"
				onClick={ ( event ) => {
					event.preventDefault();
					event.stopPropagation();
					if ( DISABLE_TRY_ONLY ) {
						upgradeToPro( urlArgs );
					} else {
						showProModal( true );
					}
				} }
			>
				<span className="kubio-pro-more-options__text">
					{ label || __( 'More options available in PRO', 'kubio' ) }
				</span>
				<span
					className="kubio-pro-more-options__arrow"
					aria-hidden="true"
				>
					↗
				</span>
			</Button>
			<ProModal anchorRef={ ref } urlArgs={ urlArgs } />
		</span>
	);
	/* eslint-enable no-unreachable, react-hooks/rules-of-hooks */
};

export { ProMoreOptions };
