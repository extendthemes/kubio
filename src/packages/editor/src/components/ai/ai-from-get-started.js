import { getAIInfo, useAIData, useAIServiceInfo } from '@kubio/ai';
import {
	useGetGlobalSessionProp,
	useGlobalSessionProp,
} from '@kubio/editor-data';
import { useEffect } from '@wordpress/element';
import { useIsAIPageGenerating } from './hooks/use-is-page-generator';

export const AIFromGetStarted = ( { enabled } ) => {
	const isReady = useGetGlobalSessionProp( 'ready', false );
	const [ triggered, setWasTriggered ] = useGlobalSessionProp(
		'AIFromGetStartedTriggered',
		false
	);
	const [ aiData ] = useAIData();
	const [ aiInfo, updateAIInfo ] = useAIServiceInfo();
	const [ , setIsAIGeneratingStarted ] = useIsAIPageGenerating();

	useEffect( () => {}, [ updateAIInfo ] );

	useEffect( () => {
		if ( ! enabled ) {
			return;
		}

		if ( triggered ) {
			return;
		}

		if ( aiInfo.state !== 'ready' ) {
			return;
		}

		if ( isReady && aiData.isAIConnected ) {
			async function init() {
				updateAIInfo( await getAIInfo() );
				setWasTriggered( true );
				setIsAIGeneratingStarted( true );
			}
			init();
		}
	}, [
		aiData.isAIConnected,
		aiInfo.state,
		enabled,
		isReady,
		setIsAIGeneratingStarted,
		setWasTriggered,
		triggered,
		updateAIInfo,
	] );

	return <></>;
};
