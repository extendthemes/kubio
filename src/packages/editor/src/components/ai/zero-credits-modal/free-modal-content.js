import { useAIServiceInfo } from '@kubio/ai';
import { useUnloadStoreEntities } from '@kubio/core';
import {
	DashiconCheckedIcon,
	DashiconUncheckedIcon,
	KubioAI,
} from '@kubio/icons';
import { upgradeToPro as upgradeToProBase } from '@kubio/pro';
import { getBackendData } from '@kubio/utils';
import {
	Button,
	Flex,
	FlexBlock,
	Icon,
	Popover,
	Tooltip,
} from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { memo, useCallback, useRef, useState } from '@wordpress/element';
import { __, sprintf, _x } from '@wordpress/i18n';
import { close, info } from '@wordpress/icons';
import { isFunction } from 'lodash';

const starterPlanCredits = 7500;

const AvailableIcon = memo( () => (
	<Icon
		icon={ DashiconCheckedIcon }
		className="kubio-comparison-check-icon"
	/>
) );

const upgradeToPro = () =>
	upgradeToProBase( {
		source: 'ai_upgrade_modal',
		content: 'ai_upgrade_modal',
	} );

const UnavailableIcon = memo( () => (
	<Icon
		icon={ DashiconUncheckedIcon }
		className="kubio-comparison-close-icon"
	/>
) );

const ComparisonTooltip = ( { children } ) => {
	return <div className="kubio-comparison-tooltip">{ children }</div>;
};

const excludedPostTypes = [ 'attachment', 'kubio_changeset' ];

const CreditUsageTooltip = () => {
	const [ aiInfo ] = useAIServiceInfo();

	const { aiImageCost = 150, aiSectionCost = 30 } = aiInfo;

	return (
		<ComparisonTooltip>
			<p>
				{ sprintf(
					// translators: %s is the number of credits
					__( "With %s credits you'll benefit of:", 'kubio' ),
					Intl.NumberFormat().format( starterPlanCredits )
				) }
			</p>
			<ul>
				<li>
					{ sprintf(
						// translators: %d is the number
						__( '%d full page generations', 'kubio' ),
						Math.ceil( starterPlanCredits / ( aiSectionCost * 10 ) )
					) }
				</li>
				<li>
					{ sprintf(
						// translators: %d is the number
						__( '%d page sections generations', 'kubio' ),
						Math.ceil( starterPlanCredits / aiSectionCost )
					) }
				</li>
				<li>
					{ sprintf(
						// translators: %d is the number
						__( '%d text generations', 'kubio' ),
						Math.ceil( starterPlanCredits / 10 )
					) }
				</li>

				<li>
					{ sprintf(
						// translators: %d is the number
						__( '%d image generations', 'kubio' ),
						Math.ceil( starterPlanCredits / aiImageCost )
					) }
				</li>
			</ul>
			<p>
				{ __(
					'The numbers provided are approximations and may vary based on the size and complexity of the generated content',
					'kubio'
				) }
			</p>
		</ComparisonTooltip>
	);
};

const comparisonTableContent = [
	{
		label: __( 'Generate pages with AI', 'kubio' ),
		free: __( 'Homepage only', 'kubio' ),
		pro: __( 'Multiple pages', 'kubio' ),
	},
	{
		label: __( 'Regenerate page section', 'kubio' ),
		free: <AvailableIcon />,
		pro: <AvailableIcon />,
	},
	// {
	// 	label: __('Regenerate text with AI', 'kubio'),
	// 	free: <AvailableIcon />,
	// 	pro: <AvailableIcon />,
	// },
	{
		label: __( 'Search images on Pexels', 'kubio' ),
		free: <AvailableIcon />,
		pro: <AvailableIcon />,
	},
	{
		// translators: a feature in the free vs PRO table: creating images with artificial intelligence
		label: __( 'Generate images with AI', 'kubio' ),
		free: <UnavailableIcon />,
		pro: <AvailableIcon />,
	},
	{
		label: __( 'Kubio AI credits', 'kubio' ),
		tooltip: () => <CreditUsageTooltip />,
		free: 500,
		pro: sprintf(
			// translators: %s is the amount of credits, e.g 7500
			__( 'Starting from %s', 'kubio' ),
			Intl.NumberFormat().format( starterPlanCredits ) // Intl.NumberFormat will format the number to the current browser local e.g. 7,500 or 7.500
		),
	},
	{
		label: __( 'Design variety on AI generated pages', 'kubio' ),
		free: __( 'Limited', 'kubio' ),
		// translators: table cell in the Free vs PRO comparison: the PRO plan gives the complete, unlimited feature; opposite of Limited
		pro: _x(
			'Full',
			'Free vs PRO table: the full feature, opposite of Limited',
			'kubio'
		),
	},
	{
		label: __( 'Customize footer text', 'kubio' ),
		free: <UnavailableIcon />,
		pro: <AvailableIcon />,
	},
	{
		label: __( 'Sticky navigation', 'kubio' ),
		free: <UnavailableIcon />,
		pro: <AvailableIcon />,
	},
	{
		label: __( 'High converting navigation layouts', 'kubio' ),
		tooltip: () => (
			<ComparisonTooltip>
				{ __(
					'Navigation layouts containing “call to action” buttons that will lead to better conversion rates.',
					'kubio'
				) }
			</ComparisonTooltip>
		),
		free: <UnavailableIcon />,
		pro: <AvailableIcon />,
	},
	{
		label: __( 'Beautiful hero sections', 'kubio' ),
		free: '9',
		pro: '35+',
	},
	{
		label: __( 'Different hero image for each page', 'kubio' ),
		free: <UnavailableIcon />,
		pro: <AvailableIcon />,
	},
	{
		label: __( 'Newsletter subscription forms', 'kubio' ),
		free: <UnavailableIcon />,
		pro: <AvailableIcon />,
	},
	{
		label: __( 'Pricing tables', 'kubio' ),
		free: <UnavailableIcon />,
		pro: <AvailableIcon />,
	},

	// {
	// 	label: __('Sliders, carousels and image collages', 'kubio'),
	// 	free: <UnavailableIcon />,
	// 	pro: <AvailableIcon />,
	// },

	{
		label: __( 'Technical support', 'kubio' ),
		free: __( 'Best effort', 'kubio' ),
		pro: __( 'Priority support', 'kubio' ),
	},
];

export const FreeModalContent = ( { onCancel } ) => {
	const [ isSaving, setIsSaving ] = useState( false );

	const [ displayActionPopover, setDisplayActionPopover ] = useState( false );

	const alreadyBoughtRef = useRef();
	const { hasDirtyEntities, entitiesToSave } = useSelect( ( select ) => {
		const { __experimentalGetDirtyEntityRecords: getDirtyEntityRecords } =
			select( 'core' );

		const hasContentDirtyEntities =
			getDirtyEntityRecords().filter( ( { kind, name } ) => {
				return (
					kind === 'postType' && ! excludedPostTypes.includes( name )
				);
			} ).length > 0;

		const dirtyEntitiesIds = getDirtyEntityRecords();

		return {
			hasDirtyEntities: hasContentDirtyEntities,
			entitiesToSave: dirtyEntitiesIds,
		};
	} );

	const { saveEditedEntityRecord } = useDispatch( 'core' );
	const resetEntities = useUnloadStoreEntities();

	const discardAndActivate = useCallback( () => {
		resetEntities();
		window.location = getBackendData( 'wpAdminUpgradePage' );
	}, [ resetEntities ] );

	const saveAndActivate = useCallback( async () => {
		setIsSaving( true );
		const promises = entitiesToSave.map( ( { kind, name, key } ) =>
			saveEditedEntityRecord( kind, name, key )
		);

		await Promise.all( promises );

		window.location = getBackendData( 'wpAdminUpgradePage' );
	}, [ entitiesToSave, saveEditedEntityRecord ] );

	const onActivate = useCallback( () => {
		if ( ! hasDirtyEntities ) {
			window.location = getBackendData( 'wpAdminUpgradePage' );
		} else {
			setDisplayActionPopover( true );
		}
	}, [ hasDirtyEntities ] );

	return (
		<div className="kubio-ai-zero-credits-upgrade">
			<div className="kubio-ai-zero-credits-upgrade__content">
				<div className="kubio-ai-zero-credits-upgrade__close-modal">
					<Button icon={ close } onClick={ onCancel } />
				</div>
				<Flex>
					<FlexBlock
						className={
							'kubio-ai-zero-credits-upgrade__content-column'
						}
					>
						<div
							className={
								'kubio-ai-zero-credits-upgrade__content-column__content'
							}
						>
							<Icon
								icon={ KubioAI }
								className="kubio-ai-logo-colored kubio-ai-logo-animated"
							/>
							<h1>
								{
									// translators: Kubio AI is the product name; credits are the account's balance of AI generations ( German: Guthaben )
									__(
										'Looks like you have used all your free Kubio AI credits.',
										'kubio'
									)
								}
							</h1>
							<p>
								{ __(
									'To continue generating website content with Kubio AI you will need to upgrade to Kubio PRO.',
									'kubio'
								) }
							</p>

							<p>
								{ __(
									"You can also continue using the Kubio builder for free and you can keep the generated content, but you won't be able to enjoy the AI features anymore.",
									'kubio'
								) }
							</p>

							<p>
								{ __(
									'On the right, you can see a few advantages offered by the PRO version.',
									'kubio'
								) }
							</p>

							<Flex
								className="buttons-wrapper"
								justify="flex-start"
							>
								<Button
									variant="primary"
									onClick={ upgradeToPro }
									className="kubio-ai-button"
								>
									{ __( 'Upgrade to PRO', 'kubio' ) }
								</Button>
								<Button
									onClick={ onCancel }
									className="kubio-ai-button-tertiary"
								>
									{ __( 'Maybe later', 'kubio' ) }
								</Button>
							</Flex>
							<Flex
								align="center"
								className="kubio-zero-credits-already-purchased-wrapper"
							>
								<span>
									{ __( 'Already purchased?', 'kubio' ) }
								</span>
								<Button
									ref={ alreadyBoughtRef }
									onClick={ onActivate }
									variant="link"
									className="kubio-ai-button-link is-small kubio-ai-activate-pro"
								>
									{ __( 'Activate PRO now', 'kubio' ) }
								</Button>
								{ displayActionPopover && (
									<Popover
										inline={ true }
										anchor={ alreadyBoughtRef.current }
										placement="top"
										offset={ 10 }
										focusOnMount={ false }
										className="kubio-ai-wizard-confirmation"
										shift={ true }
										flip={ true }
										onClose={ () =>
											! isSaving &&
											setDisplayActionPopover( false )
										}
									>
										<Flex
											className="kubio-ai-wizard-confirmation__message"
											align="flex-start"
											direction={ 'column' }
										>
											<h3>
												{ __(
													'The current page has unsaved changes',
													'kubio'
												) }
											</h3>
											<p>
												{ __(
													'The Kubio PRO license activation process will take you to the WordPress admin area and the page you are currently editing has unsaved changes.',
													'kubio'
												) }
											</p>
											<p>
												{ __(
													'Would you like to save these changes or discard them?',
													'kubio'
												) }
											</p>
										</Flex>
										<Flex justify="flex-start" gap={ 5 }>
											<Button
												className="kubio-ai-button-tertiary has-text"
												onClick={ discardAndActivate }
											>
												{
													// translators: a button: drops the unsaved changes, then opens the page where Kubio PRO is bought and activated
													__(
														'Discard & activate',
														'kubio'
													)
												}
											</Button>

											<Button
												className={
													'kubio-ai-button has-text'
												}
												isBusy={ isSaving }
												onClick={ saveAndActivate }
											>
												{ __(
													'Save & activate',
													'kubio'
												) }
											</Button>
										</Flex>
									</Popover>
								) }
							</Flex>
						</div>
					</FlexBlock>

					<FlexBlock
						className={ 'kubio-ai-zero-credits-upgrade__bg-column' }
					>
						<table>
							<thead>
								<tr>
									<th className="clear-border"></th>
									<th className="kubio-comparison-header-free">
										{ __( 'FREE', 'kubio' ) }
									</th>
									<th className="kubio-comparison-header-pro">
										{ __( 'PRO', 'kubio' ) }
									</th>
								</tr>
							</thead>
							<tbody>
								{ comparisonTableContent.map( ( row ) => {
									return (
										<tr key={ row.label }>
											<th className="label-column">
												<span>
													{ ! row.tooltip && (
														<span>
															{ row.label }
														</span>
													) }
													{ !! row.tooltip && (
														<Tooltip
															delay={ 100 }
															className={
																'kubio-comparison-tooltip-title'
															}
															placement="right"
															text={
																isFunction(
																	row.tooltip
																)
																	? row.tooltip()
																	: row.tooltip
															}
														>
															<span className="item-has-tooltip">
																{ row.label }
																<Icon
																	className="tooltip-icon"
																	icon={
																		info
																	}
																/>
															</span>
														</Tooltip>
													) }
												</span>
											</th>
											<td className="content-column">
												{ row.free }
											</td>
											<td className="content-column content-column--pro">
												{ row.pro }
											</td>
										</tr>
									);
								} ) }
							</tbody>
						</table>
					</FlexBlock>
				</Flex>
			</div>
		</div>
	);
};
