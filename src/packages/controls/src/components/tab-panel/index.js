import classnames from 'classnames';
import { partial, noop, find } from 'lodash';
import {
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from '@wordpress/element';
import { useInstanceId } from '@wordpress/compose';
import { NavigableMenu, Button } from '@wordpress/components';

const TabButton = ( { tabId, onClick, children, selected, ...rest } ) => (
	<Button
		role="tab"
		tabIndex={ selected ? null : -1 }
		aria-selected={ selected }
		id={ tabId }
		onClick={ onClick }
		{ ...rest }
	>
		{ children }
	</Button>
);

const TabPanel = ( {
	className,
	children,
	tabs,
	initialTabName,
	currentTab,
	orientation = 'horizontal',
	activeClass = 'is-active',
	onSelect = noop,
} ) => {
	const instanceId = useInstanceId( TabPanel, 'tab-panel' );
	const [ selected, setSelected ] = useState(
		initialTabName || ( tabs.length > 0 ? tabs[ 0 ].name : null )
	);

	const handleClick = ( tabKey ) => {
		setSelected( tabKey );
		onSelect( tabKey );
	};

	useEffect( () => {
		const tabsKeys = tabs.map( ( { name } ) => name );
		if ( tabsKeys.includes( currentTab ) ) {
			setSelected( currentTab );
		}
	}, [ currentTab, tabs ] );

	const onNavigate = ( childIndex, child ) => {
		child.click();
	};

	let selectedTab = find( tabs, { name: selected } );

	//for when the advanced tab is removed https://mantis.iconvert.pro/view.php?id=50516
	if ( ! selectedTab ) {
		selectedTab = find( tabs, { name: 'content' } );
		setSelected( 'content' );
	}
	const selectedId = `${ instanceId }-${ selectedTab.name }`;

	const ref = useRef();

	// useLayoutEffect(() => {
	// 	const sidebar = ref.current?.closest?.('#kubio-main-sidebar');

	// 	if (sidebar) {
	// 		const scrollListener = () => {
	// 			ref.current.style.top = sidebar.scrollTop + 'px';
	// 		};
	// 		sidebar.addEventListener('scroll', scrollListener);

	// 		return () => sidebar.removeEventListener('scroll', scrollListener);
	// 	}
	// }, []);

	return (
		<div className={ className }>
			<NavigableMenu
				ref={ ref }
				role="tablist"
				orientation={ orientation }
				onNavigate={ onNavigate }
				className="components-tab-panel__tabs kubio-inspector-tabs"
			>
				{ tabs.map( ( tab ) => (
					<TabButton
						className={ classnames(
							'components-tab-panel__tabs-item',
							tab.className,
							{
								[ activeClass ]: tab.name === selected,
							}
						) }
						tabId={ `${ instanceId }-${ tab.name }` }
						aria-controls={ `${ instanceId }-${ tab.name }-view` }
						selected={ tab.name === selected }
						key={ tab.name }
						onClick={ partial( handleClick, tab.name ) }
					>
						{ typeof tab.title === 'function'
							? tab.title()
							: tab.title }
					</TabButton>
				) ) }
			</NavigableMenu>
			{ selectedTab && (
				<div
					aria-labelledby={ selectedId }
					role="tabpanel"
					id={ `${ selectedId }-view` }
					className="components-tab-panel__tab-content"
				>
					{ children( selectedTab ) }
				</div>
			) }
		</div>
	);
};
export { TabPanel };
