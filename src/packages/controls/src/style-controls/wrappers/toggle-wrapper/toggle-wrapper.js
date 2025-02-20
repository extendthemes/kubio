import { ToggleControl } from '@wordpress/components';
import { withColibriPath } from '@kubio/core';
import { useProModal, isFreeVersion } from '@kubio/pro';
import { useRef } from '@wordpress/element';

const spanStyle = {
	height: '0px',
	display: 'block',
	marginRight: '0',
	marginLeft: 'auto',
	position: 'relative',
	transform: 'translate(10px, 30px)',
	pointerEvents: 'none',
	float: 'right',
};

const ToggleControlWithPath_ = ( props ) => {
	const {
		value,
		onChange,
		isProOnly = false,
		upgradeUrlArgs = {},
		...rest
	} = props;
	const [ ProModal, showModal ] = useProModal();

	const changeHandler = ( newValue ) => {
		if ( isProOnly && isFreeVersion() ) {
			showModal( true );
			return;
		}
		onChange( newValue );
	};

	const modalRef = useRef();

	return (
		<>
			<ProModal
				urlArgs={ upgradeUrlArgs }
				anchorRef={ modalRef.current }
			/>
			<ToggleControl
				className={ 'kubio-toggle-control' }
				{ ...rest }
				label={
					<>
						{ rest.label }
						<span style={ spanStyle } ref={ modalRef }></span>
					</>
				}
				checked={ value }
				onChange={ changeHandler }
			/>
		</>
	);
};

const ToggleControlWithPath = withColibriPath( ToggleControlWithPath_ );
export { ToggleControlWithPath };
