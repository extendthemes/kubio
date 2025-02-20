import { Button, Icon, Modal } from '@wordpress/components';
import { plus } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { KubioAI, KubioLogo } from '@kubio/icons';
import classnames from 'classnames';
import { useSelect } from '@wordpress/data';
import { STORE_KEY } from '../../../build/store/constants';
import _ from 'lodash';
import { ProItem } from '@kubio/pro';
import { AI_IN_PRO } from '@kubio/utils';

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

	if ( ! isAIEnabled && showButton ) {
		return (
			<Button
				className="kubio-navigation-new-page__button"
				icon={ plus }
				variant="primary"
				iconSize={ 24 }
				onClick={ () => onNewKubioPage() }
			>
				{ __( 'New Page', 'kubio' ) }
			</Button>
		);
	}

	return (
		<>
			{ showButton && (
				<Button
					className="kubio-navigation-new-page__button"
					icon={ plus }
					variant="primary"
					iconSize={ 24 }
					onClick={ () => setShowModal( true ) }
				>
					{ __( 'New Page', 'kubio' ) }
				</Button>
			) }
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
								isProItem={ AI_IN_PRO }
								iconClassName="kubio-ai-logo-animated kubio-ai-logo-colored"
								title={ __(
									'Generate with Kubio AI',
									'kubio'
								) }
								description={ __(
									'Get a head start by letting Kubio Al generate a first draft of the page for you. Then you can further customize the page to your liking.',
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
	isProItem = false,
} ) => {
	return (
		<ProItem
			isProItem={ isProItem }
			className="kubio-navigation-new-page__modal__card"
			onClick={ onClick }
			urlArgs={ {
				source: 'AI',
				content: 'ai-settings',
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
		</ProItem>
	);
};

export { NewPageButtonAndModal };
