import { memo, useMemo } from '@wordpress/element';

import { ModalLayout } from '../../../../modal-layout';
import { DisabledNotice } from '../../disabled-notice';

const Footer = memo( () => {
	return (
		<ModalLayout.Sidebar.Footer>
			<DisabledNotice />
		</ModalLayout.Sidebar.Footer>
	);
} );

export { Footer };
