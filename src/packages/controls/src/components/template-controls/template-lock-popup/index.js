import { Popover } from '@wordpress/components';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';
import _ from 'lodash';
import { TemplateLockControls } from '../template-lock-controls';
import { TemplateLockModal } from '../template-lock-modal';
import { useMergeRefs } from '@wordpress/compose';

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
		containerRef = null,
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
		return {
			contextElement: ref.current,
			getBoundingClientRect() {
				return ref.current?.getBoundingClientRect?.();
			},
		};
	}, [ ref.current ] );

	const [ , setDummyState ] = useState();

	//Force a refresh so popover has the ref
	useEffect( () => {
		// eslint-disable-next-line no-restricted-syntax -- not an id, a new value that forces a re-render
		setDummyState( Math.random() );
	}, [] );

	const outerRefMerged = useMergeRefs( [ outerRef, containerRef ] );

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
						ref={ outerRefMerged }
						className="template-lock-modal__outer"
					>
						<TemplateLockModal
							title={ __( 'Choose editing mode', 'kubio' ) }
						>
							<TemplateLockControls
								isWizardShown={ isWizardShown }
								setIsWizardShown={ setIsWizardShown }
								onClose={ onClose }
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
