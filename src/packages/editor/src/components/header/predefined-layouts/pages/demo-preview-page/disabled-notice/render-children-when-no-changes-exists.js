import { useGlobalSessionProp } from '@kubio/editor-data';
import { memo, useCallback, useMemo, useState } from '@wordpress/element';
import _ from 'lodash';
import { ChangeEntityModal } from '../../../../../navigation-sidebar/navigation-panel/modals/change-entity-modal';
import { PredefinedLayoutsInnerModal } from '../../../common';

const RenderChildrenWhenNoChangesExists = memo(
	( { onClose = _.noop, children } ) => {
		const [ showChildren, setShowChildren ] = useState( false );

		const [ , setDisplayEmptyPageChecker ] = useGlobalSessionProp(
			'displayingEmptyPageChecked'
		);

		const modalProps = useMemo( () => {
			return {
				onClose,
			};
		}, [ onClose ] );
		const onComplete = useCallback( () => {
			setShowChildren( true );
			setDisplayEmptyPageChecker( true );
		}, [ setDisplayEmptyPageChecker ] );

		return (
			<>
				<ChangeEntityModal
					onComplete={ onComplete }
					onClose={ onClose }
					ModalComponent={ PredefinedLayoutsInnerModal }
					modalProps={ modalProps }
					changeReadyState={ false }
				/>
				{ showChildren && children }
			</>
		);
	}
);

export { RenderChildrenWhenNoChangesExists };
