import { STORE_KEY as KUBIO_STORE_KEY } from '@kubio/constants';
import { KubioPopup } from '@kubio/controls';
import {
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	Button,
	Placeholder,
} from '@wordpress/components';
import {
	dispatch as globalDispatch,
	select as globalSelect,
} from '@wordpress/data';
import { useRef } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { closeSmall } from '@wordpress/icons';
import { noop } from 'lodash';

const PATTERNS_KEY = '__experimentalBlockPatterns';

const customSlotProps = {
	enabled: true,
	style: {
		zIndex: 99999999,
	},
};

const removeCustomPattern = ( sectionName ) => {
	const id = sectionName.split( '/' ).pop();

	globalDispatch( 'core' ).deleteEntityRecord(
		'postType',
		'kubio_section',
		parseInt( id )
	);

	const settings = globalSelect( KUBIO_STORE_KEY ).getSettings();
	const patterns = settings[ PATTERNS_KEY ];
	const nextPatterns = patterns.filter(
		( pattern ) => pattern.name !== sectionName
	);

	const { updateSettings } = globalDispatch( KUBIO_STORE_KEY );

	updateSettings( {
		...settings,
		[ PATTERNS_KEY ]: nextPatterns,
	} );
};

const RemoveSectionPopover = ( { buttonRef, pattern } ) => {
	const onClickDelete = async () => {
		await removeCustomPattern( pattern?.name );
	};

	const popupRef = useRef();

	const { close: closePopup = noop } = popupRef.current || {};

	return (
		<KubioPopup
			ref={ popupRef }
			className={ 'kubio-options-popover kubio-remove-section-popover' }
			buttonRef={ buttonRef }
			anchorRef={ buttonRef }
			customSlotProps={ customSlotProps }
		>
			<div
				className={ 'kubio-remove-section-popover-inner' }
				role={ 'button' }
				tabIndex={ 0 }
				onMouseDown={ ( event ) => {
					event.stopPropagation();
				} }
			>
				<Placeholder className="wp-block-navigation-placeholder kubio-remove-section-placeholder">
					{ pattern?.title && (
						<div className="kubio-remove-section-popover__header">
							<h1 className="kubio-remove-section-popover__header-heading">
								{ sprintf(
									/* translators: %s: pattern title */
									__( 'Remove "%s" section?', 'kubio' ),
									pattern?.title
								) }
							</h1>
							<Button
								onClick={ closePopup }
								icon={ closeSmall }
							/>
						</div>
					) }
					<p>
						{ __(
							'This will permanently delete the custom section.',
							'kubio'
						) }
					</p>
					<div
						className={
							'kubio-remove-section-popover__button-group'
						}
					>
						<Button isLink onClick={ closePopup }>
							{ __( 'Cancel', 'kubio' ) }
						</Button>
						<Button isPrimary onClick={ onClickDelete }>
							{ __( 'Delete', 'kubio' ) }
						</Button>
					</div>
				</Placeholder>
			</div>
		</KubioPopup>
	);
};

export { RemoveSectionPopover };
