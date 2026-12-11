import { KubioAI } from '@kubio/icons';
import { Button, Icon } from '@wordpress/components';
import { __, _x } from '@wordpress/i18n';
import { useIsAIPageGenerating } from '../../ai/hooks/use-is-page-generator';
import { useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import _ from 'lodash';
import { STORE_KEY } from '../../../store/constants';
import { AIWizard } from '@kubio/ai';

export const NavigationAIButton = () => {
	const [ isAIModalVisible, toggleAIModal ] = useState( false );

	const [ , setIsAIGeneratingStarted ] = useIsAIPageGenerating();
	const onWizardFinished = () => {
		toggleAIModal( false );
		setIsAIGeneratingStarted( true );
	};
	const { isPage, isBlog, isWooPage } = useSelect( ( select ) => {
		const { getPage = _.noop, getIsBlogPage = _.noop } =
			select( 'kubio/edit-site' ) || {};
		const page = getPage();

		return {
			isPage: _.get( page, 'context.postType' ) === 'page',
			isBlog: getIsBlogPage(),
			isWooPage: select( STORE_KEY ).getIsWooCommercePage(),
		};
	}, [] );

	const pageSupportsAIGenerate = isPage && ! isBlog && ! isWooPage;

	const isAICapabilityEnabled = useSelect( ( select ) => {
		const { isAICapabilityEnabled: isAICap } = select( STORE_KEY );
		return isAICap();
	}, [] );
	return (
		<>
			{ pageSupportsAIGenerate && isAICapabilityEnabled && (
				<Button
					className="kubio-navigation-button kubio-navigation-structure-button icon-and-text skip-active-arrow"
					label={ __( 'Generate page with AI', 'kubio' ) }
					showTooltip
					tooltipPosition="middle right"
					onClick={ () => toggleAIModal( true ) }
				>
					<Icon size="30" icon={ KubioAI } />
					<span>
						{ _x( 'AI', 'editor sidebar button', 'kubio' ) }
					</span>
				</Button>
			) }

			{ isAIModalVisible && (
				<AIWizard
					onFinish={ onWizardFinished }
					onCancel={ () => toggleAIModal( false ) }
					isRegenerate={ true }
				/>
			) }
		</>
	);
};
