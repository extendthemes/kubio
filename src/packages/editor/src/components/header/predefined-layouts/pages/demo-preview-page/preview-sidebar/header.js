import { memo, useMemo } from '@wordpress/element';
import { Button, Dashicon } from '@wordpress/components';
import { ModalLayout } from '../../../modal-layout';
import { __ } from '@wordpress/i18n';
import { useModalPages, modalPagesValues } from '../../page-renderer';

const Header = memo( ( { onSelectDemo } ) => {
	const { activePage } = useModalPages();

	const label = useMemo( () => {
		switch ( activePage ) {
			case modalPagesValues.starterSite:
				return __( 'Back to Starter Sites', 'kubio' );
			case modalPagesValues.pages:
				return __( 'Back to Pages', 'kubio' );
		}
		return __( 'Back', 'kubio' );
	}, [ activePage ] );

	return (
		<ModalLayout.Sidebar.Header>
			<Button
				className="kubio-predefined-layouts__preview-page__sidebar__back"
				icon={ <Dashicon icon="redo" /> }
				onClick={ () => onSelectDemo( null ) }
			>
				{ label }
			</Button>
		</ModalLayout.Sidebar.Header>
	);
} );

export { Header };
