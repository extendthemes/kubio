import { addUIEvents } from './ui';
import { getDemosData, setDemosData } from './global';
export { installPlugin, activatePlugin } from './import-plugins';

const initDemoImport = ( data ) => {
	setDemosData( data );
	addUIEvents();
};

const initAdminData = ( data ) => {
	setDemosData( data );
};

const getAdminData = () => {
	return getDemosData();
};

export { initDemoImport, initAdminData, getAdminData };
