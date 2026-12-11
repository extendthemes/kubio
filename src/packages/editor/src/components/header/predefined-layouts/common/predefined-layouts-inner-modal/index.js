import {
	memo,
	createPortal,
	useMemo,
	useCallback,
	useRef,
} from '@wordpress/element';
import { Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { closeSmall } from '@wordpress/icons';
import _ from 'lodash';
import { useOnClickOutside } from '@kubio/core';
import classnames from 'classnames';
//this is needed to not trigger the onClose of the parent modal
const preventDefault = ( e ) => e.preventDefault();

const PredefinedLayoutsInnerModal = memo(
	( { title, onClose = _.noop, className, children, ...props } ) => {
		const ref = useRef();

		const slotNode = useMemo( () => {
			return document.querySelector(
				'.kubio-predefined-layouts__popup-slot'
			);
		}, [] );

		const onClickOutside = useCallback(
			( e ) => {
				if (
					e?.target?.closest(
						'.kubio-predefined-layouts__inner-modal'
					)
				) {
					return;
				}
				onClose();
			},
			[ onClose ]
		);

		useOnClickOutside( ref, onClickOutside );

		return createPortal(
			// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the overlay only stops the clicks from reaching the parent modal
			<div
				className={ classnames(
					'kubio-predefined-layouts__inner-modal__overlay',
					className
				) }
				onClick={ preventDefault }
				onMouseDown={ preventDefault }
				{ ...props }
			>
				<div
					className="kubio-predefined-layouts__inner-modal"
					ref={ ref }
				>
					<div className=" components-modal__content">
						<div className="components-modal__header">
							<div className="components-modal__header-heading-container">
								<h1 className="components-modal__header-heading">
									{ title }
								</h1>
							</div>
							<Button
								onClick={ onClose }
								icon={ closeSmall }
								label={ __( 'Close dialog', 'kubio' ) }
							/>
						</div>
						{ children }
					</div>
				</div>
			</div>,
			slotNode
		);
	}
);

export { PredefinedLayoutsInnerModal };
