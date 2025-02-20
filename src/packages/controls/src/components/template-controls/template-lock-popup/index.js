import { wpVersionCompare } from '@kubio/utils';
import { Popover } from '@wordpress/components';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';
import _ from 'lodash';
import { TemplateLockControls } from '../template-lock-controls';
import { TemplateLockModal } from '../template-lock-modal';

// eslint-disable-next-line camelcase
const isBelowWp6_3 = wpVersionCompare( '6.3.1', '<' );

const TemplateLockPopup = ( props ) => {
	const {
		instanceId,
		position,
		onMouseOut = _.noop,
		onMouseOver = _.noop,
		onDragEnter = _.noop,
		onDragLeave = _.noop,
		onClose = _.noop,
		setIsWizardShown,
		isWizardShown,
		displayPopover = false,
		isEditForAllProLocked = false,
		...rest
	} = props;

	const ref = useRef();
	const outerRef = useRef();

	useEffect( () => {
		const node = outerRef.current;

		if ( ! node ) {
			return;
		}

		node.addEventListener( 'mouseover', onMouseOver, true );
		node.addEventListener( 'mouseout', onMouseOut, true );

		node.addEventListener( 'dragenter', onDragEnter, true );
		node.addEventListener( 'dragleave', onDragLeave, true );

		return () => {
			node.removeEventListener( 'mouseover', onMouseOver, true );
			node.removeEventListener( 'mouseout', onMouseOut, true );

			node.removeEventListener( 'dragenter', onMouseOver, true );
			node.removeEventListener( 'dragleave', onMouseOut, true );
		};
	}, [ onDragLeave, onDragEnter, onMouseOver, onMouseOut ] );

	const anchor = useMemo( () => {
		const extraProps = {};

		if ( isBelowWp6_3 ) {
			extraProps.ownerDocument = ref.current?.ownerDocument;
		}
		return {
			contextElement: ref.current,
			getBoundingClientRect() {
				return ref.current?.getBoundingClientRect?.();
			},
			...extraProps,
		};
	}, [ ref.current ] );

	const [ , setDummyState ] = useState();

	//Force a refresh so popover has the ref
	//https://mantis.iconvert.pro/view.php?id=51469
	useEffect( () => {
		setDummyState( Math.random() );
	}, [] );

	return (
		<div className="kubio-template-lock-popup__container">
			<div ref={ ref } className="kubio-template-lock-popup" />
			{ displayPopover && ref.current && (
				<Popover
					position={ position }
					placement="left-start"
					className={ classnames(
						'kubio-options-popover kubio-template-controls-popover kubio-template-controls-canvas-popover',
						{
							'kubio-template-controls-canvas-popover--hovered':
								displayPopover,
						},
						`${ instanceId }-popover`
					) }
					shift={ true }
					flip={ true }
					anchor={ anchor }
					resize={ false }
				>
					<div
						ref={ outerRef }
						className="template-lock-modal__outer"
					>
						<TemplateLockModal
							title={
								isEditForAllProLocked
									? null
									: __( 'Choose editing mode', 'kubio' )
							}
						>
							<TemplateLockControls
								isWizardShown={ isWizardShown }
								setIsWizardShown={ setIsWizardShown }
								onClose={ onClose }
								isEditForAllProLocked={ isEditForAllProLocked }
								{ ...rest }
							/>
						</TemplateLockModal>
					</div>
				</Popover>
			) }
		</div>
	);
};

export { TemplateLockPopup };
