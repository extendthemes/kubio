import { getAIInfo, useAIServiceInfo, useIsAIConnected } from '@kubio/ai';
import { useGetGlobalSessionProp } from '@kubio/editor-data';
import { useEffect, useRef } from '@wordpress/element';

export const useAIInit = () => {
	const [ isAIConnected ] = useIsAIConnected();
	const [ aiInfo, setAIInfo ] = useAIServiceInfo();
	const isReady = useGetGlobalSessionProp( 'ready' );

	const started = useRef( false );

	// grab ai info
	useEffect( () => {
		if ( started.current ) {
			return;
		}

		if ( ! isReady || ! isAIConnected ) {
			return;
		}

		started.current = true;

		if ( aiInfo.state === 'started' ) {
			return;
		}

		if ( aiInfo.state !== 'ready' ) {
			setAIInfo( {
				remainingCredits: 0,
				perPageCredits: Infinity,
				state: 'started',
			} );

			const load = async () => {
				const {
					remaining_credits: remainingCredits = 0,
					per_page_credits: perPageCredits = 480,
					account_email: email = null,
					ai_image_cost: aiImageCost = 150,
					ai_section_cost: aiSectionCost = 30,
				} = await getAIInfo();

				setAIInfo( {
					...aiInfo,
					state: 'ready',
					remainingCredits,
					perPageCredits,
					email,
					aiImageCost,
					aiSectionCost,
				} );
			};
			load();
		}
	}, [ isReady, isAIConnected, aiInfo ] );
};
