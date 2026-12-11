import { Button, Icon, Modal } from '@wordpress/components';
import { plus } from '@wordpress/icons';
import { __, _x } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { KubioAI, KubioLogo } from '@kubio/icons';
import classnames from 'classnames';
import { useSelect } from '@wordpress/data';
import { STORE_KEY } from '../../store/constants';
import _ from 'lodash';

const NewPageButtonAndModal = ( {
	onNewAiPage,
	onNewKubioPage,
	showButton = true,
	initialModalIsVisible = false,
	title = __( 'How would you like to create your new page?', 'kubio' ),
	description = __(
		'Choose one of the two methods below for creating your new page.',
		'kubio'
	),
	onCancel = _.noop,
} ) => {
	const [ showModal, setShowModal ] = useState( initialModalIsVisible );

	const isAIEnabled = useSelect( ( select ) => {
		return select( STORE_KEY ).isAICapabilityEnabled();
	}, [] );

	// the "New +" button of the Site panel pages list ( like the new template one )
	const renderButton = ( onClick ) => (
		<Button
			variant="primary"
			icon={ plus }
			iconPosition="right"
			className="kubio-new-page-btn"
			label={ __( 'New Page', 'kubio' ) }
			showTooltip={ false }
			onClick={ onClick }
		>
			{
				// translators: button label to create a new page with AI; "New" as an adjective used as a short action label
				_x( 'New', 'a new page', 'kubio' )
			}
		</Button>
	);

	if ( ! isAIEnabled && showButton ) {
		return renderButton( () => onNewKubioPage() );
	}

	return (
		<>
			{ showButton && renderButton( () => setShowModal( true ) ) }
			{ showModal && (
				<Modal
					title={ __( 'Add page', 'kubio' ) }
					onRequestClose={ () => {
						setShowModal( false );
						onCancel();
					} }
					className="kubio-navigation-new-page__modal"
				>
					<div className="kubio-navigation-new-page__modal__content">
						<h2 className="kubio-navigation-new-page__modal__title">
							{ title }
						</h2>
						<span className="kubio-navigation-new-page__modal__description">
							{ description }
						</span>
						<div className="kubio-navigation-new-page__modal__cards">
							<NewPageCard
								icon={ KubioLogo }
								title={ __( 'Create from scratch', 'kubio' ) }
								description={ __(
									'Build your page by hand starting from a blank canvas. This option is recommended for advanced users who wish to create their own, custom design.',
									'kubio'
								) }
								onClick={ () => {
									setShowModal( false );
									onNewKubioPage();
								} }
							/>
							<NewPageCard
								icon={ KubioAI }
								iconClassName="kubio-ai-logo-animated kubio-ai-logo-colored"
								title={ __(
									'Generate with Kubio AI',
									'kubio'
								) }
								description={ __(
									'Get a head start by letting Kubio AI generate a first draft of the page for you. Then you can further customize the page to your liking.',
									'kubio'
								) }
								onClick={ () => {
									setShowModal( false );
									onNewAiPage();
								} }
							/>
						</div>
					</div>
				</Modal>
			) }
		</>
	);
};

const NewPageCard = ( {
	icon,
	title,
	description,
	onClick,
	iconClassName,
} ) => {
	return (
		<div
			className="kubio-navigation-new-page__modal__card"
			role="button"
			tabIndex={ 0 }
			onClick={ onClick }
			onKeyDown={ ( event ) => {
				if ( event.key === 'Enter' || event.key === ' ' ) {
					event.preventDefault();
					onClick();
				}
			} }
		>
			<Icon
				className={ classnames(
					'kubio-navigation-new-page__modal__card__icon',
					iconClassName
				) }
				icon={ icon }
			/>

			<h2 className="kubio-navigation-new-page__modal__card__title">
				{ title }
			</h2>
			<span className="kubio-navigation-new-page__modal__card__description">
				{ description }
			</span>
		</div>
	);
};

export { NewPageButtonAndModal };
