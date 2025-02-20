import { __ } from '@wordpress/i18n';
import classnames from 'classnames';
import { isFunction } from 'lodash';
import { useDispatch, useSelect } from '@wordpress/data';
import { Animate, Button } from '@wordpress/components';
import { useLayoutEffect } from '@wordpress/element';
import { Icon } from '@wordpress/icons';
import { ArrowRight } from '@kubio/icons';
import { STORE_KEY } from '../../store/constants';
import { renderSidebars } from './sidebars-registry';
import SidebarArea from './sidebar-area';
import { ProItem } from '@kubio/pro';

const preloadedAreas = [];

export default function SubSidebarArea( {
	title,
	label,
	children,
	areaIdentifier,
	className,
	backCallback,
	parentAreaIdentifier,
	onOpen,
	buttonOnly = false,
	showArrow = true,
	proOnly = false,
	urlArgs,
} ) {
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );
	const { openSidebar } = useDispatch( STORE_KEY );

	const back = () => {
		clearSelectedBlock().then( () =>
			openSidebar( parentAreaIdentifier || `document` )
		);
	};

	const returnFunction = backCallback ? () => backCallback( back ) : back;

	const hasSubsidebar = useSelect(
		( select ) => select( STORE_KEY ).getSubSidebars[ areaIdentifier ]
	);
	const { addSubSidebar } = useDispatch( STORE_KEY );

	useLayoutEffect( () => {
		if ( ! hasSubsidebar ) {
			addSubSidebar( {
				areaIdentifier,
				sidebar: (
					<Animate type={ 'slide-in' }>
						{ /* eslint-disable-next-line no-shadow */ }
						{ ( { className } ) => (
							<SidebarArea
								title={ title }
								backCallback={ returnFunction }
								areaIdentifier={ areaIdentifier }
								className={ `${ className } kubio-subsidebar-content` }
							>
								{ children }

								{ renderSidebars( areaIdentifier ) }
							</SidebarArea>
						) }
					</Animate>
				),
			} );
			preloadedAreas.push( areaIdentifier );
		}
	}, [ hasSubsidebar ] );

	const handleOnOpen = () => {
		if ( ! buttonOnly ) {
			clearSelectedBlock().then( () => openSidebar( areaIdentifier ) );
		}

		if ( isFunction( onOpen ) ) onOpen();
	};

	const ButtonComponent = proOnly ? ProItem : Button;

	return (
		<>
			<div className={ 'kubio-subsidebar-container' }>
				<div
					className={ classnames(
						'components-panel__header',
						'interface-complementary-area-header',
						'kubio-subsidebar-title',
						className
					) }
					tabIndex={ -1 }
				>
					<ButtonComponent
						isProItem={ proOnly }
						tag={ Button }
						urlArgs={ urlArgs }
						label={ __( 'Open', 'kubio' ) }
						onClick={ () => handleOnOpen() }
					>
						<strong>{ label || title }</strong>
						{ showArrow && (
							<Icon
								icon={ ArrowRight }
								className={
									'components-panel__arrow arrow_general_settings'
								}
							/>
						) }
					</ButtonComponent>
				</div>
			</div>

			{ /*Preload SubSidebar content to register nested sidebars*/ }
			<div style={ { display: 'none' } }>{ children }</div>
		</>
	);
}
