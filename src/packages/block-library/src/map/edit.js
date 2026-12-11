import { Map } from './component';
import { Content } from './inspector/content';
import { Toolbar } from './toolbar';

const BlockEdit = ( props ) => {
	return (
		<>
			<Content />
			<Toolbar />
			<Map { ...props } />
		</>
	);
};
export default BlockEdit;
