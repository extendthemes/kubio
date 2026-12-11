import { useKubioCloudConnect } from '@kubio/core';
import { useEffect } from '@wordpress/element';

let autoConnectedToCloud = false;
const useAutoConnecToKubioCloud = () => {
	const [ apiData, connectToKubioCloud, , retrievedInitialKey ] =
		useKubioCloudConnect();

	const isConnectedToCloud = apiData?.status === 'connected';

	useEffect( () => {
		if (
			retrievedInitialKey &&
			! autoConnectedToCloud &&
			! isConnectedToCloud
		) {
			autoConnectedToCloud = true;

			connectToKubioCloud();
		}
	}, [ retrievedInitialKey ] );

	return {
		isConnectedToCloud,
	};
};

export { useAutoConnecToKubioCloud };
