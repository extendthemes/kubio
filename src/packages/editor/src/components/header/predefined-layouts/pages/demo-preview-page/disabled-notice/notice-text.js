import { RenderChildrenWhenNoChangesExists } from './render-children-when-no-changes-exists';
import _ from 'lodash';
import { useCallback } from '@wordpress/element';
import { Button } from '@wordpress/components';
const { memo, useState } = require( '@wordpress/element' );

const NoticeText = memo(
	( {
		actionLabel,
		description,
		NoticeActionComponent,
		onClose = _.noop,
		onAction = _.noop,
		onShowAction = _.noop,
		fromPopup = false,
		...props
	} ) => {
		const [ showActionComponent, setShowActionComponent ] =
			useState( false );

		const onCloseModal = useCallback( () => {
			onClose();
			setShowActionComponent( false );
		}, [ onClose, setShowActionComponent ] );

		const onClickAction = ( e ) => {
			e.stopPropagation();
			e.preventDefault();
			onShowAction();
			setShowActionComponent( true );
		};

		return (
			<>
				<div className="kubio-predefined-layouts__disabled-notice__description">
					{ description }
				</div>
				<div>
					{ ! fromPopup && (
						<a
							className="kubio-predefined-layouts__disabled-notice__action"
							onClick={ onClickAction }
						>
							{ actionLabel }
						</a>
					) }
					{ fromPopup && (
						<Button isSecondary onClick={ onClickAction }>
							{ actionLabel }
						</Button>
					) }
				</div>
				{ showActionComponent && (
					<RenderChildrenWhenNoChangesExists onClose={ onCloseModal }>
						<NoticeActionComponent
							onAction={ onAction }
							{ ...props }
						/>
					</RenderChildrenWhenNoChangesExists>
				) }
			</>
		);
	}
);

export { NoticeText };
