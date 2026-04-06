import { useAutoConnecToKubioCloud } from './use-autoconnect-to-kubio-cloud';
import { Save } from './save';
import { useEffect } from '@wordpress/element';
import { onAddAiGeneratedSitesFilters } from './filters';

const GuestAiGeneratedSitesEditorInner = () => {
	const { isConnectedToCloud } = useAutoConnecToKubioCloud();

	useEffect( () => {
		onAddAiGeneratedSitesFilters();
	}, [] );

	if ( ! isConnectedToCloud ) {
		return <></>;
	}

	return (
		<>
			<Save />
		</>
	);
};

export { GuestAiGeneratedSitesEditorInner };
