import { AIWizard } from '@kubio/ai';
import { STORE_KEY } from '@kubio/constants';
import { useGetGlobalSessionProp } from '@kubio/editor-data';
import { useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { useIsAIPageGenerating } from './hooks/use-is-page-generator';

const StartWithAIFrontPage = () => {
	const [ isModalVisible, setIsModalVisible ] = useState( true );
	const [ , setIsAIGeneratingStarted ] = useIsAIPageGenerating();
	const isReady = useGetGlobalSessionProp( 'ready' );

	const onWizardFinished = () => {
		setIsModalVisible( false );
		setIsAIGeneratingStarted( true );
	};

	const isAIEnabled = useSelect( ( select ) => {
		return select( STORE_KEY ).isAICapabilityEnabled();
	}, [] );

	return (
		isAIEnabled &&
		isReady &&
		isModalVisible && (
			<AIWizard
				onFinish={ onWizardFinished }
				onCancel={ () => setIsModalVisible( false ) }
				isFrontPage={ true }
				startWithAIFrontPage={ true }
			/>
		)
	);
};

export { StartWithAIFrontPage };
