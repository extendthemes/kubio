import { createContext, useContext, useState } from '@wordpress/element';
import { useInstanceId } from '@wordpress/compose';
import { chevronDown, chevronUp, Icon } from '@wordpress/icons';
import classnames from 'classnames';
import { isFunction } from 'lodash';

const FoldGroupContext = createContext( null );

/**
 * The sections inside it fold in place, one open at a time: opening one folds the others. All folded at first, or the
 * one named by `initialOpen`.
 *
 * @param {Object}                    props
 * @param {string}                    props.initialOpen the name of the section open at first
 * @param {string}                    props.className   extra classes
 * @param {import('react').ReactNode} props.children    the sections
 */
const FoldGroup = ( { initialOpen = null, className, children } ) => {
	const [ open, setOpen ] = useState( initialOpen );
	return (
		<FoldGroupContext.Provider value={ { open, setOpen } }>
			{ /* one block: its sections stacked without a gap, sharing their lines */ }
			<div className={ classnames( 'kubio-fold-group', className ) }>
				{ children }
			</div>
		</FoldGroupContext.Provider>
	);
};

/**
 * A section that folds in place, like a PanelBody without its box: a flat header as wide as its container ( edge to
 * edge in a Kubio popover ), with the section's title, a summary of what it holds while folded ( "Custom · Cover", a
 * swatch ) and a chevron, its content under it. Open, it takes the sidebar's ground. A line above and below; sections
 * in a row share theirs.
 *
 * Its state: its FoldGroup's ( one open at a time ), `opened` + `onToggle` when the caller keeps it, else its own.
 *
 * @param {Object}                             props
 * @param {string}                             props.name        its key in its FoldGroup
 * @param {import('react').ReactNode}          props.title       the header
 * @param {import('react').ReactNode}          props.summary     shown while folded
 * @param {boolean}                            props.initialOpen open at first ( its own state )
 * @param {boolean}                            props.opened      open, when the caller keeps the state
 * @param {Function}                           props.onToggle    ( nextOpened ) => void
 * @param {string}                             props.className   extra classes
 * @param {import('react').ReactNode|Function} props.children    the content, or () => content ( rendered only open )
 */
const FoldSection = ( {
	name,
	title,
	summary,
	initialOpen = false,
	opened,
	onToggle,
	className,
	children,
} ) => {
	const group = useContext( FoldGroupContext );
	const [ ownOpen, setOwnOpen ] = useState( initialOpen );
	const instanceId = useInstanceId( FoldSection );
	const key = name ?? instanceId;

	let isOpen = ownOpen;
	if ( opened !== undefined ) {
		isOpen = opened;
	} else if ( group ) {
		isOpen = group.open === key;
	}

	const toggle = () => {
		const next = ! isOpen;
		if ( onToggle ) {
			onToggle( next );
		}
		if ( opened !== undefined ) {
			return;
		}
		if ( group ) {
			group.setOpen( next ? key : null );
		} else {
			setOwnOpen( next );
		}
	};

	const contentId = `kubio-fold-section-${ instanceId }`;

	return (
		<div
			className={ classnames( 'kubio-fold-section', className, {
				'is-open': isOpen,
			} ) }
		>
			<button
				type="button"
				className="kubio-fold-section__header"
				aria-expanded={ isOpen }
				aria-controls={ contentId }
				onClick={ toggle }
			>
				<span className="kubio-fold-section__title">{ title }</span>
				{ ! isOpen && !! summary && (
					<span className="kubio-fold-section__summary">
						{ summary }
					</span>
				) }
				<Icon icon={ isOpen ? chevronUp : chevronDown } size={ 20 } />
			</button>
			{ isOpen && (
				<div id={ contentId } className="kubio-fold-section__content">
					{ isFunction( children ) ? children() : children }
				</div>
			) }
		</div>
	);
};

export { FoldGroup, FoldSection };
