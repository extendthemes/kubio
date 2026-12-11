import { initAdminData } from '../demo-import';
import { addUIEvents } from './ui';

export const initNoticePluginInstall = ( data ) => {
	initAdminData( data );
	addUIEvents();
};
