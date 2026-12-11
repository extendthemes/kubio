/**
 * WordPress dependencies
 */
import { Button, Tooltip } from '@wordpress/components';
import { Icon, info } from '@wordpress/icons';

import { SitePanelItem } from './site-panel-list';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classNames from 'classnames';
import { STORE_NAME } from '../../../store/constants';
import { ChangeEntityModal } from './modals/change-entity-modal';
import { useGlobalSessionProp } from '@kubio/editor-data';

export default function TemplateNavigationItem( { item } ) {
	const { title, description, isActive } = useSelect( ( select ) => {
		const { getPage, getTemplateId, getTemplatePartId } =
			select( STORE_NAME );

		const currentEntities = [
			getPage()?.context?.postId?.toString(),
			getTemplateId(),
			getTemplatePartId(),
		].filter( Boolean );

		const titleAndDesc =
			'wp_template' === item.type
				? select( 'core/editor' ).__experimentalGetTemplateInfo( item )
				: {
						title: item?.title?.rendered || item?.slug,
						description: '',
				  };

		return {
			...titleAndDesc,
			isActive: currentEntities.includes( item.id.toString() ),
		};
	}, [] );

	const { setTemplate, setTemplatePart, setIsNavigationPanelOpened } =
		useDispatch( STORE_NAME );

	const [ displayModal, setDisplayModal ] = useState( false );

	const onNavigationItemClick = useCallback( () => {
		if ( isActive ) {
			return;
		}

		setDisplayModal( true );
	}, [ setDisplayModal, isActive ] );

	const [ , setDisplayEmptyPageChecker ] = useGlobalSessionProp(
		'displayingEmptyPageChecked'
	);

	if ( ! item ) {
		return null;
	}

	const onActivateItem = () => {
		if ( 'wp_template' === item.type ) {
			setTemplate( item.id, item.slug, true );
		} else {
			setTemplatePart( item.id );
		}
		// setPage(null);
		setDisplayEmptyPageChecker( false );
		setIsNavigationPanelOpened( false );
	};

	const className = classNames( 'edit-site-navigation-panel__template-item', {
		'kubio-navigation-item-active': isActive,
	} );

	return (
		<SitePanelItem className={ className }>
			<div className="edit-site-navigation-panel__template-item-row">
				<Button
					className="edit-site-navigation-panel__template-item-button"
					onClick={ onNavigationItemClick }
				>
					<span className="edit-site-navigation-panel__info-wrapper">
						<div className="edit-site-navigation-panel__template-item-title">
							{ 'draft' === item.status && (
								<em>{ __( '[Draft]', 'kubio' ) }</em>
							) }
							{ title }
						</div>
					</span>
				</Button>
				{ /* the template description, in a tooltip on hover; outside the row button, so a click on it does not open the template */ }
				{ description && (
					<Tooltip
						text={ description }
						placement="top"
						hideOnClick={ false }
						className="edit-site-navigation-panel__template-item-info-tooltip"
					>
						{ /* not interactive: the click handler only keeps the click from reaching the row */ }
						{ /* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */ }
						<span
							className="edit-site-navigation-panel__template-item-info"
							onClick={ ( event ) => event.stopPropagation() }
						>
							<Icon icon={ info } size={ 18 } />
						</span>
					</Tooltip>
				) }
			</div>

			{ displayModal && (
				<ChangeEntityModal
					onComplete={ onActivateItem }
					closeModal={ () => setDisplayModal( false ) }
					entityName={ title }
					changePage={ false }
				/>
			) }
		</SitePanelItem>
	);
}
