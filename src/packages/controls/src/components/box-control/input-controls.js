/**
 * External dependencies
 */
import classnames from 'classnames';
import { noop } from 'lodash';

/**
 * Internal dependencies
 */
import UnitControl from './unit-control';
import { LABELS } from './utils';
import { LayoutContainer } from './styles/box-control-styles';

export default function BoxInputControls( {
	onChange = noop,
	onFocus = noop,
	onHoverOn = noop,
	onHoverOff = noop,
	values,
	isRadius,
	...props
} ) {
	const createHandleOnFocus = ( side ) => ( event ) => {
		onFocus( event, { side } );
	};

	const createHandleOnHoverOn = ( side ) => () => {
		onHoverOn( { [ side ]: true } );
	};

	const createHandleOnHoverOff = ( side ) => () => {
		onHoverOff( { [ side ]: false } );
	};

	const handleOnChange = ( nextValues ) => {
		onChange( nextValues );
	};

	const createHandleOnChange =
		( side ) =>
		( next, { event } ) => {
			const { altKey } = event;
			const nextValues = {};

			nextValues[ side ] = next;

			/**
			 * Supports changing pair sides. For example, holding the ALT key
			 * when changing the TOP will also update BOTTOM.
			 */
			if ( altKey ) {
				switch ( side ) {
					case 'top':
						nextValues.bottom = next;
						break;
					case 'bottom':
						nextValues.top = next;
						break;
					case 'left':
						nextValues.right = next;
						break;
					case 'right':
						nextValues.left = next;
						break;
				}
			}

			handleOnChange( nextValues );
		};

	// the inputs sit where they apply: on the four sides of a box ( padding, margin ), or in its four corners ( the
	// radius stores the corners as top: top left, right: top right, bottom: bottom right, left: bottom left ). The dom
	// order is the reading order, so the tab order follows the layout.
	const items = isRadius
		? [
				[ 'top', 'top-left', LABELS.topLeft ],
				[ 'right', 'top-right', LABELS.topRight ],
				[ 'left', 'bottom-left', LABELS.bottomLeft ],
				[ 'bottom', 'bottom-right', LABELS.bottomRight ],
		  ]
		: [
				[ 'top', 'top', LABELS.top ],
				[ 'left', 'left', LABELS.left ],
				[ 'right', 'right', LABELS.right ],
				[ 'bottom', 'bottom', LABELS.bottom ],
		  ];

	return (
		<LayoutContainer
			className={ classnames(
				'component-box-control__input-controls-wrapper kubio-box-control-unlinked',
				isRadius ? 'is-corners' : 'is-sides'
			) }
		>
			<div className="component-box-control__input-controls kubio-box-control-unlinked__grid">
				<div
					className="kubio-box-control-unlinked__box"
					aria-hidden="true"
				/>
				{ items.map( ( [ side, area, label ] ) => (
					<div
						key={ side }
						className={ `kubio-box-control-unlinked__${ area }` }
					>
						<UnitControl
							{ ...props }
							isOnly
							value={ values[ side ] }
							onChange={ createHandleOnChange( side ) }
							onFocus={ createHandleOnFocus( side ) }
							onHoverOn={ createHandleOnHoverOn( side ) }
							onHoverOff={ createHandleOnHoverOff( side ) }
							label={ label }
						/>
					</div>
				) ) }
			</div>
		</LayoutContainer>
	);
}
